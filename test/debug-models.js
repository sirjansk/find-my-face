/**
 * Debug Models JavaScript
 * External script file to avoid CSP issues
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

function clearLog() {
    document.getElementById('log').textContent = '';
}

async function testModelPaths() {
    log('=== Testing Model Paths ===');
    updateStatus('Testing model paths...', 'info');

    // Test if we're in extension context
    if (typeof chrome === 'undefined' || !chrome.runtime) {
        log('❌ Not in Chrome extension context');
        updateStatus('Not in extension context - open this from the extension', 'error');
        return;
    }

    log('✓ Chrome extension context detected');

    // Test different model paths
    const testPaths = [
        'dist/models',
        'models',
        'dist/models/ssd_mobilenetv1_model-weights_manifest.json',
        'models/ssd_mobilenetv1_model-weights_manifest.json'
    ];

    for (const path of testPaths) {
        try {
            const url = chrome.runtime.getURL(path);
            log(`Testing path: ${path}`);
            log(`  Full URL: ${url}`);

            const response = await fetch(url);
            if (response.ok) {
                log(`  ✓ Accessible (${response.status})`);

                // If it's a JSON file, try to parse it
                if (path.includes('.json')) {
                    try {
                        const data = await response.json();
                        log(`  ✓ JSON parsed successfully (${Object.keys(data).length} keys)`);
                    } catch (e) {
                        log(`  ⚠ Failed to parse JSON: ${e.message}`);
                    }
                }
            } else {
                log(`  ❌ Not accessible (${response.status})`);
            }
        } catch (error) {
            log(`  ❌ Error: ${error.message}`);
        }
    }

    updateStatus('Model path testing complete', 'success');
}

async function testExtensionContext() {
    log('=== Testing Extension Context ===');
    updateStatus('Testing extension context...', 'info');

    // Test Chrome APIs
    log('Chrome APIs available:');
    log(`  chrome: ${typeof chrome !== 'undefined' ? '✓' : '❌'}`);
    log(`  chrome.runtime: ${typeof chrome?.runtime !== 'undefined' ? '✓' : '❌'}`);
    log(`  chrome.runtime.getURL: ${typeof chrome?.runtime?.getURL === 'function' ? '✓' : '❌'}`);

    if (chrome?.runtime?.getManifest) {
        const manifest = chrome.runtime.getManifest();
        log(`  Extension name: ${manifest.name}`);
        log(`  Extension version: ${manifest.version}`);
        log(`  Manifest version: ${manifest.manifest_version}`);
    }

    // Test web accessible resources
    if (chrome?.runtime?.getURL) {
        const testUrls = [
            chrome.runtime.getURL('dist/'),
            chrome.runtime.getURL('dist/models/'),
            chrome.runtime.getURL('models/')
        ];

        log('Testing web accessible resource URLs:');
        for (const url of testUrls) {
            log(`  ${url}`);
        }
    }

    updateStatus('Extension context testing complete', 'success');
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    // Set up button event listeners
    document.getElementById('testPathsBtn').addEventListener('click', testModelPaths);
    document.getElementById('testContextBtn').addEventListener('click', testExtensionContext);
    document.getElementById('clearLogBtn').addEventListener('click', clearLog);

    // Auto-run basic tests when page loads
    log('Debug tool loaded');
    if (typeof chrome !== 'undefined' && chrome.runtime) {
        log('Extension context detected - ready for testing');
    } else {
        log('⚠ Not in extension context - some tests may not work');
    }
});