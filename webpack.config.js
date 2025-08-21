const path = require('path');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  entry: {
    popup: './src/popup/popup.js',
    content: './src/content/content.js',
    background: './src/background/background.js'
  },
  
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].js',
    clean: true
  },
  
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader']
      },
      {
        test: /\.(png|svg|jpg|jpeg|gif)$/i,
        type: 'asset/resource'
      },
      {
        test: /\.wasm$/,
        type: 'asset/resource'
      }
    ]
  },
  
  plugins: [
    new HtmlWebpackPlugin({
      template: './src/popup/popup.html',
      filename: 'popup.html',
      chunks: ['popup']
    }),
    
    new CopyWebpackPlugin({
      patterns: [
        {
          from: 'manifest.json',
          to: '../manifest.json'
        },
        {
          from: 'src/assets',
          to: 'assets',
          noErrorOnMissing: true
        },
        {
          from: 'src/models',
          to: 'models',
          noErrorOnMissing: true
        },
        {
          from: 'test',
          to: 'test',
          noErrorOnMissing: true
        }
      ]
    })
  ],
  
  resolve: {
    extensions: ['.js', '.json'],
    fallback: {
      "fs": false,
      "path": false,
      "crypto": false
    }
  },
  
  optimization: {
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          chunks: 'all'
        }
      }
    }
  },
  
  // Specific configuration for face-api.js and TensorFlow.js
  externals: {
    // These will be loaded from CDN or bundled separately if needed
  },
  
  devtool: 'source-map'
};