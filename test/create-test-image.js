/**
 * Create Test Image JavaScript
 * External script file to avoid CSP issues
 */

function createCanvas(width, height, label) {
    const container = document.getElementById('canvasContainer');
    const faceDiv = document.createElement('div');
    faceDiv.className = 'face-canvas';
    
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    
    const labelDiv = document.createElement('div');
    labelDiv.textContent = label;
    labelDiv.style.marginTop = '5px';
    labelDiv.style.fontSize = '12px';
    
    const downloadBtn = document.createElement('button');
    downloadBtn.textContent = 'Download';
    downloadBtn.style.fontSize = '10px';
    downloadBtn.style.padding = '5px 10px';
    downloadBtn.addEventListener('click', () => downloadCanvas(canvas, label));
    
    faceDiv.appendChild(canvas);
    faceDiv.appendChild(labelDiv);
    faceDiv.appendChild(downloadBtn);
    container.appendChild(faceDiv);
    
    return canvas;
}

function downloadCanvas(canvas, filename) {
    const link = document.createElement('a');
    link.download = filename.replace(/\s+/g, '_').toLowerCase() + '.png';
    link.href = canvas.toDataURL();
    link.click();
}

function drawFace(ctx, x, y, size, skinTone = '#fdbcb4') {
    // Face
    ctx.fillStyle = skinTone;
    ctx.fillRect(x, y, size, size * 1.2);
    
    // Eyes
    ctx.fillStyle = '#000';
    const eyeSize = size * 0.08;
    const eyeY = y + size * 0.3;
    ctx.fillRect(x + size * 0.25, eyeY, eyeSize, eyeSize); // Left eye
    ctx.fillRect(x + size * 0.65, eyeY, eyeSize, eyeSize); // Right eye
    
    // Nose
    ctx.fillRect(x + size * 0.45, y + size * 0.5, size * 0.1, size * 0.15);
    
    // Mouth
    ctx.fillRect(x + size * 0.35, y + size * 0.75, size * 0.3, size * 0.08);
    
    // Hair
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(x, y - size * 0.1, size, size * 0.2);
}

function generateSingleFace() {
    const canvas = createCanvas(300, 400, 'Single Face Test');
    const ctx = canvas.getContext('2d');
    
    // Background
    ctx.fillStyle = '#e6f3ff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw face
    drawFace(ctx, 75, 100, 150);
}

function generateMultipleFaces() {
    const canvas = createCanvas(600, 400, 'Multiple Faces Test');
    const ctx = canvas.getContext('2d');
    
    // Background
    ctx.fillStyle = '#f0f8ff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw multiple faces
    drawFace(ctx, 50, 50, 120, '#fdbcb4');   // Face 1
    drawFace(ctx, 300, 50, 120, '#d4a574');  // Face 2 (different skin tone)
    drawFace(ctx, 175, 200, 120, '#f4c2a1'); // Face 3
}

function generateNoFace() {
    const canvas = createCanvas(300, 400, 'No Face Test');
    const ctx = canvas.getContext('2d');
    
    // Background
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw some geometric shapes (no faces)
    ctx.fillStyle = '#ff6b6b';
    ctx.fillRect(50, 50, 100, 100);
    
    ctx.fillStyle = '#4ecdc4';
    ctx.beginPath();
    ctx.arc(200, 150, 50, 0, 2 * Math.PI);
    ctx.fill();
    
    ctx.fillStyle = '#45b7d1';
    ctx.beginPath();
    ctx.moveTo(150, 250);
    ctx.lineTo(200, 300);
    ctx.lineTo(100, 300);
    ctx.closePath();
    ctx.fill();
}

function clearCanvases() {
    document.getElementById('canvasContainer').innerHTML = '';
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    // Set up button event listeners
    document.getElementById('singleFaceBtn').addEventListener('click', generateSingleFace);
    document.getElementById('multipleFacesBtn').addEventListener('click', generateMultipleFaces);
    document.getElementById('noFaceBtn').addEventListener('click', generateNoFace);
    document.getElementById('clearBtn').addEventListener('click', clearCanvases);
    
    // Generate initial test images
    generateSingleFace();
    generateMultipleFaces();
    generateNoFace();
});