/**
 * Image utility functions for face recognition
 */

/**
 * Convert a File or Blob to an HTMLImageElement
 * @param {File|Blob} file - Image file
 * @returns {Promise<HTMLImageElement>} Image element
 */
export function fileToImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Invalid file type. Expected image file.'));
      return;
    }

    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

/**
 * Convert an image URL to an HTMLImageElement
 * @param {string} url - Image URL
 * @returns {Promise<HTMLImageElement>} Image element
 */
export function urlToImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image from URL: ${url}`));
    
    // Handle CORS for cross-origin images
    img.crossOrigin = 'anonymous';
    img.src = url;
  });
}

/**
 * Resize an image to fit within maximum dimensions while maintaining aspect ratio
 * @param {HTMLImageElement} img - Source image
 * @param {number} maxWidth - Maximum width
 * @param {number} maxHeight - Maximum height
 * @returns {HTMLCanvasElement} Resized image as canvas
 */
export function resizeImage(img, maxWidth = 800, maxHeight = 600) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  // Calculate new dimensions maintaining aspect ratio
  let { width, height } = img;
  
  if (width > maxWidth) {
    height = (height * maxWidth) / width;
    width = maxWidth;
  }
  
  if (height > maxHeight) {
    width = (width * maxHeight) / height;
    height = maxHeight;
  }

  canvas.width = width;
  canvas.height = height;

  ctx.drawImage(img, 0, 0, width, height);
  return canvas;
}

/**
 * Convert canvas to blob
 * @param {HTMLCanvasElement} canvas - Canvas element
 * @param {string} type - MIME type (default: 'image/jpeg')
 * @param {number} quality - Quality for JPEG (0-1)
 * @returns {Promise<Blob>} Image blob
 */
export function canvasToBlob(canvas, type = 'image/jpeg', quality = 0.8) {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, type, quality);
  });
}

/**
 * Get image data from an image element
 * @param {HTMLImageElement|HTMLCanvasElement} img - Image element
 * @returns {ImageData} Image data
 */
export function getImageData(img) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  canvas.width = img.width || img.videoWidth;
  canvas.height = img.height || img.videoHeight;
  
  ctx.drawImage(img, 0, 0);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

/**
 * Check if an image format is supported
 * @param {string} mimeType - MIME type to check
 * @returns {boolean} True if supported
 */
export function isSupportedImageFormat(mimeType) {
  const supportedFormats = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/bmp'
  ];
  
  return supportedFormats.includes(mimeType.toLowerCase());
}

/**
 * Validate image file
 * @param {File} file - File to validate
 * @returns {Object} Validation result
 */
export function validateImageFile(file) {
  const result = {
    valid: true,
    errors: []
  };

  if (!file) {
    result.valid = false;
    result.errors.push('No file provided');
    return result;
  }

  if (!isSupportedImageFormat(file.type)) {
    result.valid = false;
    result.errors.push(`Unsupported format: ${file.type}. Supported formats: JPEG, PNG, WebP, GIF, BMP`);
  }

  // Check file size (max 10MB)
  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    result.valid = false;
    result.errors.push(`File too large: ${(file.size / 1024 / 1024).toFixed(1)}MB. Maximum size: 10MB`);
  }

  return result;
}

/**
 * Create a thumbnail from an image
 * @param {HTMLImageElement} img - Source image
 * @param {number} size - Thumbnail size (square)
 * @returns {HTMLCanvasElement} Thumbnail canvas
 */
export function createThumbnail(img, size = 150) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  canvas.width = size;
  canvas.height = size;
  
  // Calculate crop dimensions for square thumbnail
  const minDimension = Math.min(img.width, img.height);
  const cropX = (img.width - minDimension) / 2;
  const cropY = (img.height - minDimension) / 2;
  
  ctx.drawImage(
    img,
    cropX, cropY, minDimension, minDimension,
    0, 0, size, size
  );
  
  return canvas;
}

/**
 * Extract dominant colors from an image
 * @param {HTMLImageElement|HTMLCanvasElement} img - Image element
 * @param {number} sampleSize - Number of pixels to sample
 * @returns {Array<string>} Array of hex color strings
 */
export function extractDominantColors(img, sampleSize = 1000) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  // Use small canvas for color sampling
  const size = Math.min(100, Math.min(img.width, img.height));
  canvas.width = size;
  canvas.height = size;
  
  ctx.drawImage(img, 0, 0, size, size);
  const imageData = ctx.getImageData(0, 0, size, size);
  const data = imageData.data;
  
  const colorCounts = {};
  const step = Math.max(1, Math.floor(data.length / (sampleSize * 4)));
  
  for (let i = 0; i < data.length; i += step * 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const alpha = data[i + 3];
    
    // Skip transparent pixels
    if (alpha < 128) continue;
    
    // Quantize colors to reduce noise
    const qr = Math.round(r / 32) * 32;
    const qg = Math.round(g / 32) * 32;
    const qb = Math.round(b / 32) * 32;
    
    const color = `#${qr.toString(16).padStart(2, '0')}${qg.toString(16).padStart(2, '0')}${qb.toString(16).padStart(2, '0')}`;
    colorCounts[color] = (colorCounts[color] || 0) + 1;
  }
  
  // Sort by frequency and return top colors
  return Object.entries(colorCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([color]) => color);
}