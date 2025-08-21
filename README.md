# Face Finder Extension

A Chrome browser extension that enables users to search for similar faces across images in web pages using local face recognition technology.

## Project Structure

```
face-finder-extension/
├── src/
│   ├── popup/          # Extension popup UI
│   │   ├── popup.html
│   │   ├── popup.css
│   │   └── popup.js
│   ├── content/        # Content scripts for web page interaction
│   │   └── content.js
│   ├── background/     # Background service worker
│   │   └── background.js
│   └── assets/         # Icons and static assets
├── dist/               # Built extension files (generated)
├── manifest.json       # Chrome extension manifest
├── package.json        # Node.js dependencies and scripts
├── webpack.config.js   # Build configuration
└── README.md
```

## Development Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build the extension:
   ```bash
   npm run build
   ```

3. Load the extension in Chrome:
   - Open Chrome and navigate to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked" and select the project root directory

## Build Scripts

- `npm run build` - Production build
- `npm run dev` - Development build with watch mode
- `npm run clean` - Clean build artifacts

## Requirements Addressed

This setup addresses the following requirements:
- **4.1**: Extension works across different websites and image layouts
- **4.2**: Handles dynamically loaded images and various platforms
- **4.3**: Compatible with Google Drive, Google Photos, and other image galleries