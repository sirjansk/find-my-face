/**
 * Script to download face-api.js models
 * Run with: node scripts/download-models.js
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

const MODEL_BASE_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';
const MODELS_DIR = path.join(__dirname, '..', 'src', 'models');

// Required model files
const MODELS = [
  // SSD MobileNet v1 for face detection
  'ssd_mobilenetv1_model-weights_manifest.json',
  'ssd_mobilenetv1_model-shard1',
  
  // Face Landmark 68 Point Model
  'face_landmark_68_model-weights_manifest.json',
  'face_landmark_68_model-shard1',
  
  // Face Recognition Model
  'face_recognition_model-weights_manifest.json',
  'face_recognition_model-shard1',
  'face_recognition_model-shard2'
];

// Ensure models directory exists
if (!fs.existsSync(MODELS_DIR)) {
  fs.mkdirSync(MODELS_DIR, { recursive: true });
}

/**
 * Download a file from URL
 * @param {string} url - File URL
 * @param {string} filepath - Local file path
 * @returns {Promise<void>}
 */
function downloadFile(url, filepath) {
  return new Promise((resolve, reject) => {
    console.log(`Downloading ${path.basename(filepath)}...`);
    
    const file = fs.createWriteStream(filepath);
    
    https.get(url, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to download ${url}: ${response.statusCode}`));
        return;
      }
      
      response.pipe(file);
      
      file.on('finish', () => {
        file.close();
        console.log(`✓ Downloaded ${path.basename(filepath)}`);
        resolve();
      });
      
      file.on('error', (err) => {
        fs.unlink(filepath, () => {}); // Delete partial file
        reject(err);
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
}

/**
 * Download all required models
 */
async function downloadModels() {
  console.log('Downloading face-api.js models...\n');
  
  try {
    for (const modelFile of MODELS) {
      const url = `${MODEL_BASE_URL}/${modelFile}`;
      const filepath = path.join(MODELS_DIR, modelFile);
      
      // Skip if file already exists
      if (fs.existsSync(filepath)) {
        console.log(`⚠ ${modelFile} already exists, skipping...`);
        continue;
      }
      
      await downloadFile(url, filepath);
    }
    
    console.log('\n✅ All models downloaded successfully!');
    console.log(`Models saved to: ${MODELS_DIR}`);
    
  } catch (error) {
    console.error('\n❌ Failed to download models:', error.message);
    process.exit(1);
  }
}

// Run the download
downloadModels();