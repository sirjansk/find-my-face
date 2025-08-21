# Face Recognition Engine

This module provides face detection, recognition, and similarity comparison functionality using face-api.js and TensorFlow.js.

## Features

- **Face Detection**: Detect faces in images with bounding boxes and confidence scores
- **Face Recognition**: Extract 128-dimensional face descriptors for comparison
- **Similarity Comparison**: Compare faces using Euclidean distance
- **Batch Processing**: Process multiple images efficiently
- **Local Processing**: All processing happens locally in the browser (privacy-focused)

## Quick Start

```javascript
import faceEngine from './faceEngine.js';
import { fileToImage } from './utils/imageUtils.js';

// Initialize the engine
await faceEngine.initialize();

// Process an image
const img = await fileToImage(imageFile);
const faces = await faceEngine.detectFaces(img);

console.log(`Found ${faces.length} faces`);
```

## API Reference

### Core Methods

#### `initialize()`
Initialize the face recognition models. Must be called before using other methods.

```javascript
await faceEngine.initialize();
```

#### `detectFaces(input)`
Detect faces in an image and extract descriptors.

**Parameters:**
- `input` (HTMLImageElement|HTMLCanvasElement|ImageData): Image to process

**Returns:** `Promise<Array<FaceDescriptor>>`

```javascript
const faces = await faceEngine.detectFaces(imageElement);
```

#### `compareFaces(descriptor1, descriptor2)`
Compare two face descriptors using Euclidean distance.

**Parameters:**
- `descriptor1` (Float32Array): First face descriptor
- `descriptor2` (Float32Array): Second face descriptor

**Returns:** `number` - Similarity score (0-1, where 1 is identical)

```javascript
const similarity = faceEngine.compareFaces(face1.descriptor, face2.descriptor);
```

#### `findSimilarFaces(referenceDescriptor, candidates, threshold)`
Find similar faces from a collection of candidates.

**Parameters:**
- `referenceDescriptor` (Float32Array): Reference face descriptor
- `candidates` (Array): Array of objects with `descriptor` property
- `threshold` (number): Similarity threshold (default: 0.6)

**Returns:** `Array<Object>` - Matching faces sorted by similarity

```javascript
const matches = faceEngine.findSimilarFaces(
  referenceFace.descriptor, 
  candidateFaces, 
  0.6
);
```

#### `batchProcessImages(images, batchSize, progressCallback)`
Process multiple images in batches to avoid blocking the main thread.

**Parameters:**
- `images` (Array<HTMLImageElement>): Images to process
- `batchSize` (number): Batch size (default: 5)
- `progressCallback` (Function): Optional progress callback

**Returns:** `Promise<Array<Array<FaceDescriptor>>>`

```javascript
const results = await faceEngine.batchProcessImages(
  images, 
  5, 
  (progress) => console.log(`${progress}% complete`)
);
```

### Utility Methods

#### `isReady()`
Check if the engine is initialized and ready to use.

```javascript
if (faceEngine.isReady()) {
  // Engine is ready
}
```

#### `getStatus()`
Get engine status and model information.

```javascript
const status = faceEngine.getStatus();
console.log(status);
// {
//   initialized: true,
//   models: { ssdMobilenetv1: true, faceLandmark68Net: true, faceRecognitionNet: true },
//   backend: 'webgl'
// }
```

## Data Types

### FaceDescriptor
```javascript
{
  descriptor: Float32Array,    // 128-dimensional face encoding
  boundingBox: {              // Face location in image
    x: number,
    y: number,
    width: number,
    height: number
  },
  confidence: number,         // Detection confidence (0-1)
  landmarks: Object          // Facial landmarks (68 points)
}
```

## Usage Examples

### Basic Face Detection
```javascript
import faceEngine from './faceEngine.js';

await faceEngine.initialize();

const faces = await faceEngine.detectFaces(imageElement);
faces.forEach((face, index) => {
  console.log(`Face ${index + 1}:`);
  console.log(`  Confidence: ${(face.confidence * 100).toFixed(1)}%`);
  console.log(`  Location: ${face.boundingBox.x}, ${face.boundingBox.y}`);
});
```

### Face Comparison
```javascript
const face1 = await faceEngine.detectFaces(image1);
const face2 = await faceEngine.detectFaces(image2);

if (face1.length > 0 && face2.length > 0) {
  const similarity = faceEngine.compareFaces(
    face1[0].descriptor, 
    face2[0].descriptor
  );
  
  console.log(`Similarity: ${(similarity * 100).toFixed(1)}%`);
  
  if (similarity > 0.6) {
    console.log('Likely the same person');
  } else {
    console.log('Likely different people');
  }
}
```

### Finding Similar Faces
```javascript
// Process reference image
const referenceImage = await fileToImage(referenceFile);
const referenceFaces = await faceEngine.detectFaces(referenceImage);

if (referenceFaces.length === 0) {
  throw new Error('No face found in reference image');
}

// Process candidate images
const candidateResults = await faceEngine.batchProcessImages(candidateImages);

// Flatten all candidate faces
const allCandidates = [];
candidateResults.forEach((faces, imageIndex) => {
  faces.forEach((face, faceIndex) => {
    allCandidates.push({
      ...face,
      imageIndex,
      faceIndex
    });
  });
});

// Find matches
const matches = faceEngine.findSimilarFaces(
  referenceFaces[0].descriptor,
  allCandidates,
  0.6 // 60% similarity threshold
);

console.log(`Found ${matches.length} matching faces`);
```

## Performance Considerations

- **Model Loading**: Models are ~10MB total and take 2-3 seconds to load initially
- **Processing Speed**: ~1-2 seconds per image for face detection and descriptor extraction
- **Memory Usage**: Each face descriptor uses ~512 bytes (128 floats × 4 bytes)
- **Batch Processing**: Use batch processing for multiple images to maintain UI responsiveness

## Browser Compatibility

- Chrome 88+ (required for Chrome extension)
- WebGL support required for optimal performance
- Minimum 2GB RAM recommended for processing large images

## Error Handling

The face engine includes comprehensive error handling:

```javascript
try {
  await faceEngine.initialize();
  const faces = await faceEngine.detectFaces(image);
} catch (error) {
  if (error.message.includes('initialization failed')) {
    // Handle model loading errors
  } else if (error.message.includes('Face detection failed')) {
    // Handle processing errors
  }
}
```

## Similarity Thresholds

Recommended similarity thresholds:
- **0.8+**: Very likely the same person
- **0.6-0.8**: Likely the same person  
- **0.4-0.6**: Possibly the same person
- **<0.4**: Likely different people

## Privacy & Security

- All processing happens locally in the browser
- No image data is sent to external servers
- Face descriptors are cleared when the extension is closed
- Models are loaded from local files, not CDN

## Troubleshooting

### Common Issues

1. **"Face engine not initialized"**
   - Call `await faceEngine.initialize()` before using other methods

2. **"Failed to load models"**
   - Ensure model files are in the correct directory (`src/models/`)
   - Check that webpack is copying models to `dist/models/`

3. **"No faces detected"**
   - Ensure image contains clear, front-facing faces
   - Try with higher resolution images
   - Check image lighting and quality

4. **Poor performance**
   - Use batch processing for multiple images
   - Resize large images before processing
   - Ensure WebGL backend is available

### Debug Information

```javascript
// Check engine status
console.log(faceEngine.getStatus());

// Check if models are loaded
console.log(faceEngine.isReady());

// Monitor processing time
const start = performance.now();
const faces = await faceEngine.detectFaces(image);
console.log(`Processing took ${performance.now() - start}ms`);
```