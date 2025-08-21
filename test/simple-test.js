/**
 * Simple Face Engine Test
 * Tests basic face engine functionality without complex UI
 */

function log(message) {
    const logDiv = document.getElementById('log');
    const timestamp = new Date().toLocaleTimeString();
    logDiv.textContent += `[${timestamp}] ${message}\n`;
    logDiv.scrollTop = logDiv.scrollHeight;
}

function updateStatus(message, type = 'info') {
    const statusDiv = document.getElementById('status');
    statusDiv.className = `status ${type}`;
    statusDiv.textContent = message;
}

async function testFaceEngine() {
    log('=== Simple Face Engine Test ===');
    updateStatus('Testing face engine...', 'info');
    
    try {
        // Check if we're in extension context
        if (typeof chrome === 'undefined' || !chrome.runtime) {
            throw new Error('Not in Chrome extension context');
        }
        
        log('✓ Chrome extension context detected');
        
        // Test model path accessibility
        const modelPath = chrome.runtime.getURL('dist/models');
        log(`Testing model path: ${modelPath}`);
        
        // Test if we can access a model file
        const testUrl = chrome.runtime.getURL('dist/models/ssd_mobilenetv1_model-weights_manifest.json');
        log(`Testing model file: ${testUrl}`);
        
        const response = await fetch(testUrl);
        if (!response.ok) {
            throw new Error(`Cannot access model file: ${response.status}`);
        }
        
        log('✓ Model file is accessible');
        
        // Try to parse the JSON
        const modelData = await response.json();
        log(`✓ Model manifest loaded (${Object.keys(modelData).length} keys)`);
        
        // Test if face-api.js is available
        if (typeof faceapi === 'undefined') {
            log('⚠ face-api.js not loaded in this context');
            log('This is expected - face-api.js is only available in the popup context');
        } else {
            log('✓ face-api.js is available');
        }
        
        updateStatus('✅ Basic tests passed - models are accessible', 'success');
        log('=== Test Complete ===');
        log('The face engine should work in the popup context.');
        
    } catch (error) {
        log(`❌ Test failed: ${error.message}`);
        updateStatus(`❌ Test failed: ${error.message}`, 'error');
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('testBtn').addEventListener('click', testFaceEngine);
    log('Simple test page loaded');
});