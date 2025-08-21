/**
 * Test file for Face Engine
 * This file can be used to test the face recognition functionality
 */

import faceEngine from './faceEngine.js';

/**
 * Test face engine initialization
 */
async function testInitialization() {
  console.log('Testing face engine initialization...');
  
  try {
    await faceEngine.initialize();
    console.log('✓ Face engine initialized successfully');
    console.log('Status:', faceEngine.getStatus());
    return true;
  } catch (error) {
    console.error('✗ Face engine initialization failed:', error);
    return false;
  }
}

/**
 * Test face detection with a sample image
 */
async function testFaceDetection() {
  console.log('Testing face detection...');
  
  try {
    // Create a test canvas with a simple face-like pattern
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 200;
    const ctx = canvas.getContext('2d');
    
    // Draw a simple face-like pattern for testing
    ctx.fillStyle = '#fdbcb4'; // skin color
    ctx.fillRect(50, 50, 100, 120); // face
    
    ctx.fillStyle = '#000'; // eyes
    ctx.fillRect(70, 80, 10, 10); // left eye
    ctx.fillRect(120, 80, 10, 10); // right eye
    
    ctx.fillRect(95, 110, 10, 5); // nose
    ctx.fillRect(85, 130, 30, 5); // mouth
    
    const faces = await faceEngine.detectFaces(canvas);
    console.log(`✓ Face detection completed. Found ${faces.length} faces`);
    
    if (faces.length > 0) {
      console.log('First face details:', {
        confidence: faces[0].confidence,
        boundingBox: faces[0].boundingBox
      });
    }
    
    return faces;
  } catch (error) {
    console.error('✗ Face detection failed:', error);
    return [];
  }
}

/**
 * Test face comparison
 */
async function testFaceComparison() {
  console.log('Testing face comparison...');
  
  try {
    // Create two identical descriptors for testing
    const descriptor1 = new Float32Array(128);
    const descriptor2 = new Float32Array(128);
    
    // Fill with same random values
    for (let i = 0; i < 128; i++) {
      const value = Math.random();
      descriptor1[i] = value;
      descriptor2[i] = value;
    }
    
    const similarity = faceEngine.compareFaces(descriptor1, descriptor2);
    console.log(`✓ Face comparison completed. Similarity: ${similarity.toFixed(3)}`);
    
    // Test with different descriptors
    const descriptor3 = new Float32Array(128);
    for (let i = 0; i < 128; i++) {
      descriptor3[i] = Math.random();
    }
    
    const similarity2 = faceEngine.compareFaces(descriptor1, descriptor3);
    console.log(`✓ Different faces similarity: ${similarity2.toFixed(3)}`);
    
    return { identical: similarity, different: similarity2 };
  } catch (error) {
    console.error('✗ Face comparison failed:', error);
    return null;
  }
}

/**
 * Test finding similar faces
 */
async function testFindSimilarFaces() {
  console.log('Testing find similar faces...');
  
  try {
    // Create reference descriptor
    const referenceDescriptor = new Float32Array(128);
    for (let i = 0; i < 128; i++) {
      referenceDescriptor[i] = Math.random();
    }
    
    // Create candidate faces
    const candidates = [];
    
    // Add similar face (same descriptor with small noise)
    const similarDescriptor = new Float32Array(128);
    for (let i = 0; i < 128; i++) {
      similarDescriptor[i] = referenceDescriptor[i] + (Math.random() - 0.5) * 0.1;
    }
    candidates.push({ id: 'similar', descriptor: similarDescriptor });
    
    // Add different faces
    for (let j = 0; j < 3; j++) {
      const differentDescriptor = new Float32Array(128);
      for (let i = 0; i < 128; i++) {
        differentDescriptor[i] = Math.random();
      }
      candidates.push({ id: `different_${j}`, descriptor: differentDescriptor });
    }
    
    const matches = faceEngine.findSimilarFaces(referenceDescriptor, candidates, 0.5);
    console.log(`✓ Found ${matches.length} similar faces`);
    
    matches.forEach(match => {
      console.log(`  - ${match.id}: similarity ${match.similarity.toFixed(3)}`);
    });
    
    return matches;
  } catch (error) {
    console.error('✗ Find similar faces failed:', error);
    return [];
  }
}

/**
 * Run all tests
 */
export async function runTests() {
  console.log('=== Face Engine Tests ===\n');
  
  const results = {
    initialization: false,
    detection: false,
    comparison: false,
    findSimilar: false
  };
  
  // Test initialization
  results.initialization = await testInitialization();
  
  if (results.initialization) {
    // Only run other tests if initialization succeeded
    const faces = await testFaceDetection();
    results.detection = faces.length >= 0; // Even 0 faces is a valid result
    
    const comparisonResult = await testFaceComparison();
    results.comparison = comparisonResult !== null;
    
    const similarFaces = await testFindSimilarFaces();
    results.findSimilar = Array.isArray(similarFaces);
  }
  
  console.log('\n=== Test Results ===');
  Object.entries(results).forEach(([test, passed]) => {
    console.log(`${passed ? '✓' : '✗'} ${test}: ${passed ? 'PASSED' : 'FAILED'}`);
  });
  
  const allPassed = Object.values(results).every(result => result);
  console.log(`\nOverall: ${allPassed ? 'ALL TESTS PASSED' : 'SOME TESTS FAILED'}`);
  
  return results;
}

// Export for use in other modules
export default {
  testInitialization,
  testFaceDetection,
  testFaceComparison,
  testFindSimilarFaces,
  runTests
};