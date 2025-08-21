/**
 * Example usage of the Face Engine
 * This demonstrates how to use the face recognition functionality
 */

import faceEngine from '../faceEngine.js';
import { fileToImage, validateImageFile, resizeImage } from '../utils/imageUtils.js';

/**
 * Example: Process a reference image and find similar faces
 */
export async function processReferenceImageExample(file) {
  console.log('=== Face Engine Example ===');
  
  try {
    // Step 1: Validate the image file
    console.log('1. Validating image file...');
    const validation = validateImageFile(file);
    if (!validation.valid) {
      throw new Error(`Invalid image: ${validation.errors.join(', ')}`);
    }
    console.log('✓ Image file is valid');

    // Step 2: Convert file to image element
    console.log('2. Loading image...');
    const img = await fileToImage(file);
    console.log(`✓ Image loaded: ${img.width}x${img.height}`);

    // Step 3: Resize if too large (optional)
    let processedImg = img;
    if (img.width > 800 || img.height > 600) {
      console.log('3. Resizing large image...');
      processedImg = resizeImage(img, 800, 600);
      console.log(`✓ Image resized to: ${processedImg.width}x${processedImg.height}`);
    } else {
      console.log('3. Image size is acceptable, no resizing needed');
    }

    // Step 4: Initialize face engine
    console.log('4. Initializing face recognition engine...');
    await faceEngine.initialize();
    console.log('✓ Face engine initialized');

    // Step 5: Detect faces in the reference image
    console.log('5. Detecting faces in reference image...');
    const faces = await faceEngine.detectFaces(processedImg);
    console.log(`✓ Found ${faces.length} face(s) in reference image`);

    if (faces.length === 0) {
      throw new Error('No faces found in the reference image');
    }

    // Step 6: Display face information
    faces.forEach((face, index) => {
      console.log(`Face ${index + 1}:`);
      console.log(`  - Confidence: ${(face.confidence * 100).toFixed(1)}%`);
      console.log(`  - Bounding box: ${face.boundingBox.x}, ${face.boundingBox.y}, ${face.boundingBox.width}x${face.boundingBox.height}`);
      console.log(`  - Descriptor length: ${face.descriptor.length}`);
    });

    return {
      success: true,
      faces: faces,
      imageInfo: {
        width: processedImg.width,
        height: processedImg.height,
        originalWidth: img.width,
        originalHeight: img.height
      }
    };

  } catch (error) {
    console.error('❌ Face processing failed:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Example: Compare two face descriptors
 */
export function compareFacesExample(descriptor1, descriptor2) {
  console.log('=== Face Comparison Example ===');
  
  try {
    const similarity = faceEngine.compareFaces(descriptor1, descriptor2);
    const percentage = (similarity * 100).toFixed(1);
    
    console.log(`Similarity score: ${similarity.toFixed(3)} (${percentage}%)`);
    
    let interpretation;
    if (similarity > 0.8) {
      interpretation = 'Very likely the same person';
    } else if (similarity > 0.6) {
      interpretation = 'Likely the same person';
    } else if (similarity > 0.4) {
      interpretation = 'Possibly the same person';
    } else {
      interpretation = 'Likely different people';
    }
    
    console.log(`Interpretation: ${interpretation}`);
    
    return {
      similarity,
      percentage: parseFloat(percentage),
      interpretation
    };
    
  } catch (error) {
    console.error('❌ Face comparison failed:', error.message);
    return {
      error: error.message
    };
  }
}

/**
 * Example: Find similar faces from a collection
 */
export function findSimilarFacesExample(referenceDescriptor, candidateFaces, threshold = 0.6) {
  console.log('=== Find Similar Faces Example ===');
  console.log(`Searching ${candidateFaces.length} candidate faces with threshold ${threshold}`);
  
  try {
    const matches = faceEngine.findSimilarFaces(referenceDescriptor, candidateFaces, threshold);
    
    console.log(`Found ${matches.length} matching faces:`);
    matches.forEach((match, index) => {
      console.log(`  ${index + 1}. ID: ${match.id || 'unknown'}`);
      console.log(`     Similarity: ${(match.similarity * 100).toFixed(1)}%`);
      console.log(`     Distance: ${match.distance.toFixed(3)}`);
    });
    
    return {
      matches,
      totalCandidates: candidateFaces.length,
      matchCount: matches.length
    };
    
  } catch (error) {
    console.error('❌ Finding similar faces failed:', error.message);
    return {
      error: error.message
    };
  }
}

/**
 * Example: Batch process multiple images
 */
export async function batchProcessExample(images, batchSize = 3) {
  console.log('=== Batch Processing Example ===');
  console.log(`Processing ${images.length} images in batches of ${batchSize}`);
  
  try {
    await faceEngine.initialize();
    
    const results = await faceEngine.batchProcessImages(
      images, 
      batchSize, 
      (progress) => {
        console.log(`Progress: ${progress}%`);
      }
    );
    
    let totalFaces = 0;
    results.forEach((faces, index) => {
      console.log(`Image ${index + 1}: ${faces.length} face(s)`);
      totalFaces += faces.length;
    });
    
    console.log(`✓ Batch processing complete. Total faces found: ${totalFaces}`);
    
    return {
      results,
      totalImages: images.length,
      totalFaces,
      averageFacesPerImage: (totalFaces / images.length).toFixed(1)
    };
    
  } catch (error) {
    console.error('❌ Batch processing failed:', error.message);
    return {
      error: error.message
    };
  }
}

/**
 * Complete workflow example
 */
export async function completeWorkflowExample(referenceFile, candidateImages) {
  console.log('=== Complete Workflow Example ===');
  
  try {
    // Process reference image
    const referenceResult = await processReferenceImageExample(referenceFile);
    if (!referenceResult.success) {
      throw new Error(`Reference processing failed: ${referenceResult.error}`);
    }
    
    const referenceFace = referenceResult.faces[0]; // Use first face
    console.log('✓ Reference face processed');
    
    // Process candidate images
    const candidateResults = await batchProcessExample(candidateImages);
    if (candidateResults.error) {
      throw new Error(`Candidate processing failed: ${candidateResults.error}`);
    }
    
    // Flatten candidate faces and add metadata
    const allCandidateFaces = [];
    candidateResults.results.forEach((faces, imageIndex) => {
      faces.forEach((face, faceIndex) => {
        allCandidateFaces.push({
          ...face,
          id: `image_${imageIndex}_face_${faceIndex}`,
          imageIndex,
          faceIndex
        });
      });
    });
    
    console.log(`✓ Found ${allCandidateFaces.length} candidate faces`);
    
    // Find matches
    const matchResults = findSimilarFacesExample(
      referenceFace.descriptor, 
      allCandidateFaces, 
      0.6
    );
    
    if (matchResults.error) {
      throw new Error(`Matching failed: ${matchResults.error}`);
    }
    
    console.log('✅ Complete workflow finished successfully');
    
    return {
      success: true,
      reference: referenceResult,
      candidates: candidateResults,
      matches: matchResults
    };
    
  } catch (error) {
    console.error('❌ Complete workflow failed:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

// Export all examples
export default {
  processReferenceImageExample,
  compareFacesExample,
  findSimilarFacesExample,
  batchProcessExample,
  completeWorkflowExample
};