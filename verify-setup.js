#!/usr/bin/env node

/**
 * Verification script to check that the face recognition engine setup is working
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verifying Face Recognition Engine Setup...\n');

// Check if required files exist
const requiredFiles = [
  'dist/popup.js',
  'dist/popup.html',
  'dist/background.js',
  'dist/content.js',
  'dist/vendors.js',
  'dist/models/ssd_mobilenetv1_model-weights_manifest.json',
  'dist/models/ssd_mobilenetv1_model-shard1',
  'dist/models/face_landmark_68_model-weights_manifest.json',
  'dist/models/face_landmark_68_model-shard1',
  'dist/models/face_recognition_model-weights_manifest.json',
  'dist/models/face_recognition_model-shard1',
  'dist/models/face_recognition_model-shard2',
  'dist/test/test-face-engine.html',
  'manifest.json',
  'src/faceEngine.js',
  'src/utils/imageUtils.js'
];

let allFilesExist = true;

console.log('📁 Checking required files:');
requiredFiles.forEach(file => {
  const exists = fs.existsSync(file);
  console.log(`  ${exists ? '✅' : '❌'} ${file}`);
  if (!exists) allFilesExist = false;
});

console.log();

// Check model file sizes
console.log('📊 Checking model file sizes:');
const modelFiles = [
  'dist/models/ssd_mobilenetv1_model-shard1',
  'dist/models/face_landmark_68_model-shard1', 
  'dist/models/face_recognition_model-shard1',
  'dist/models/face_recognition_model-shard2'
];

modelFiles.forEach(file => {
  if (fs.existsSync(file)) {
    const stats = fs.statSync(file);
    const sizeMB = (stats.size / (1024 * 1024)).toFixed(1);
    console.log(`  📦 ${path.basename(file)}: ${sizeMB} MB`);
  }
});

console.log();

// Check package.json dependencies
console.log('📦 Checking dependencies:');
const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const requiredDeps = [
  'face-api.js',
  '@tensorflow/tfjs',
  '@tensorflow/tfjs-backend-webgl'
];

requiredDeps.forEach(dep => {
  const version = packageJson.dependencies[dep];
  console.log(`  ${version ? '✅' : '❌'} ${dep}: ${version || 'NOT FOUND'}`);
});

console.log();

// Check manifest.json configuration
console.log('⚙️  Checking manifest configuration:');
const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));

const checks = [
  {
    name: 'Content Security Policy includes wasm-unsafe-eval',
    check: manifest.content_security_policy?.extension_pages?.includes('wasm-unsafe-eval')
  },
  {
    name: 'Web accessible resources includes models',
    check: manifest.web_accessible_resources?.[0]?.resources?.includes('dist/models/*')
  },
  {
    name: 'Background service worker configured',
    check: manifest.background?.service_worker === 'dist/background.js'
  },
  {
    name: 'Popup configured',
    check: manifest.action?.default_popup === 'dist/popup.html'
  }
];

checks.forEach(({ name, check }) => {
  console.log(`  ${check ? '✅' : '❌'} ${name}`);
});

console.log();

// Check source code structure
console.log('🏗️  Checking source code structure:');
const sourceChecks = [
  {
    name: 'Face engine exports singleton',
    check: () => {
      const content = fs.readFileSync('src/faceEngine.js', 'utf8');
      return content.includes('export default new FaceEngine()');
    }
  },
  {
    name: 'Image utils exports functions',
    check: () => {
      const content = fs.readFileSync('src/utils/imageUtils.js', 'utf8');
      return content.includes('export function fileToImage') && content.includes('export function validateImageFile');
    }
  },
  {
    name: 'Popup imports face engine',
    check: () => {
      const content = fs.readFileSync('src/popup/popup.js', 'utf8');
      return content.includes("import faceEngine from '../faceEngine.js'");
    }
  }
];

sourceChecks.forEach(({ name, check }) => {
  try {
    const result = check();
    console.log(`  ${result ? '✅' : '❌'} ${name}`);
  } catch (error) {
    console.log(`  ❌ ${name} (Error: ${error.message})`);
  }
});

console.log();

// Summary
if (allFilesExist) {
  console.log('🎉 All required files are present!');
} else {
  console.log('⚠️  Some required files are missing. Run "npm run build" to generate them.');
}

console.log();
console.log('📋 Next steps to test:');
console.log('  1. Load the extension in Chrome:');
console.log('     - Open chrome://extensions/');
console.log('     - Enable "Developer mode"');
console.log('     - Click "Load unpacked" and select this directory');
console.log('  2. Test the popup interface');
console.log('  3. Open the test page from the popup');
console.log('  4. Try face detection with sample images');

console.log();
console.log('🔧 Troubleshooting:');
console.log('  - If models fail to load: Check browser console for CORS errors');
console.log('  - If face detection is slow: Ensure WebGL is enabled in browser');
console.log('  - If extension won\'t load: Check manifest.json syntax');

console.log('\n✨ Face Recognition Engine setup verification complete!');