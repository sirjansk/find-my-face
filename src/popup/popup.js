// Import CSS
import './popup.css';

// Import face engine for testing
import faceEngine from '../faceEngine.js';
import { fileToImage, validateImageFile } from '../utils/imageUtils.js';

console.log('Face Finder popup loaded');

// State management
let engineInitialized = false;

// Utility functions
function updateStatus(elementId, message, type = 'info') {
  const element = document.getElementById(elementId);
  if (element) {
    element.className = `status ${type}`;
    element.textContent = message;
  }
}

function showResults(elementId, content) {
  const element = document.getElementById(elementId);
  if (element) {
    element.classList.remove('hidden');
    element.textContent = typeof content === 'string' ? content : JSON.stringify(content, null, 2);
  }
}

function hideResults(elementId) {
  const element = document.getElementById(elementId);
  if (element) {
    element.classList.add('hidden');
  }
}

// Event handlers
document.addEventListener('DOMContentLoaded', () => {
  // Initialize button
  document.getElementById('initBtn').addEventListener('click', async () => {
    const btn = document.getElementById('initBtn');
    btn.disabled = true;
    btn.textContent = 'Initializing...';
    
    updateStatus('initStatus', 'Loading face recognition models...', 'info');
    hideResults('initResults');
    
    try {
      const startTime = performance.now();
      await faceEngine.initialize();
      const endTime = performance.now();
      
      engineInitialized = true;
      
      updateStatus('initStatus', `✅ Engine initialized in ${Math.round(endTime - startTime)}ms`, 'success');
      showResults('initResults', faceEngine.getStatus());
      
      // Enable other buttons
      document.getElementById('testBtn').disabled = false;
      document.getElementById('scanPageBtn').disabled = false;
      
      btn.textContent = 'Re-initialize';
      
    } catch (error) {
      console.error('Face engine initialization failed:', error);
      updateStatus('initStatus', `❌ Initialization failed: ${error.message}`, 'error');
      showResults('initResults', error.stack);
      btn.textContent = 'Retry Initialization';
    }
    
    btn.disabled = false;
  });

  // Test button
  document.getElementById('testBtn').addEventListener('click', async () => {
    const fileInput = document.getElementById('testImage');
    if (!fileInput.files[0]) {
      updateStatus('testStatus', 'Please select an image first', 'error');
      return;
    }

    const btn = document.getElementById('testBtn');
    btn.disabled = true;
    btn.textContent = 'Processing...';
    
    hideResults('testResults');
    
    try {
      const file = fileInput.files[0];
      
      // Validate file
      const validation = validateImageFile(file);
      if (!validation.valid) {
        throw new Error(validation.errors.join(', '));
      }
      
      updateStatus('testStatus', 'Processing image...', 'info');
      
      const img = await fileToImage(file);
      const startTime = performance.now();
      const faces = await faceEngine.detectFaces(img);
      const endTime = performance.now();
      
      updateStatus('testStatus', `✅ Found ${faces.length} face(s) in ${Math.round(endTime - startTime)}ms`, 'success');
      
      const results = {
        processingTime: Math.round(endTime - startTime) + 'ms',
        imageSize: `${img.width}x${img.height}`,
        facesFound: faces.length,
        faces: faces.map((face, index) => ({
          index: index + 1,
          confidence: Math.round(face.confidence * 100) + '%',
          boundingBox: `${face.boundingBox.width}x${face.boundingBox.height}`,
          descriptorLength: face.descriptor.length
        }))
      };
      
      showResults('testResults', results);
      
    } catch (error) {
      console.error('Face detection test failed:', error);
      updateStatus('testStatus', `❌ Test failed: ${error.message}`, 'error');
      showResults('testResults', error.stack);
    }
    
    btn.disabled = false;
    btn.textContent = 'Test Face Detection';
  });

  // Scan page button
  document.getElementById('scanPageBtn').addEventListener('click', async () => {
    const btn = document.getElementById('scanPageBtn');
    btn.disabled = true;
    btn.textContent = 'Scanning...';
    
    updateStatus('actionStatus', 'Scanning current page for images...', 'info');
    
    try {
      // Get current tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      // Inject content script to scan for images
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        function: () => {
          const images = document.querySelectorAll('img');
          return {
            totalImages: images.length,
            visibleImages: Array.from(images).filter(img => 
              img.offsetWidth > 50 && img.offsetHeight > 50
            ).length,
            url: window.location.href
          };
        }
      });
      
      const scanResult = results[0].result;
      updateStatus('actionStatus', `✅ Found ${scanResult.totalImages} images (${scanResult.visibleImages} visible)`, 'success');
      
    } catch (error) {
      console.error('Page scan failed:', error);
      updateStatus('actionStatus', `❌ Scan failed: ${error.message}`, 'error');
    }
    
    btn.disabled = false;
    btn.textContent = 'Scan Current Page';
  });

  // Simple test button
  document.getElementById('simpleTestBtn').addEventListener('click', () => {
    chrome.tabs.create({
      url: chrome.runtime.getURL('test/simple-test.html')
    });
  });

  // Check initial engine status
  updateStatus('initStatus', faceEngine.isReady() ? 'Engine ready' : 'Click to initialize', 'info');
  if (faceEngine.isReady()) {
    engineInitialized = true;
    document.getElementById('testBtn').disabled = false;
    document.getElementById('scanPageBtn').disabled = false;
    showResults('initResults', faceEngine.getStatus());
  }
});