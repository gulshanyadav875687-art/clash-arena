/**
 * Image Utilities for Clash Arena
 * Handles format validation (JPG, JPEG, PNG), resizing, canvas compression, and camera capture.
 */

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
export const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png'];
export const DEFAULT_AVATAR_URL = 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80';
export const FALLBACK_AVATAR_URL = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates whether the selected file is an allowed image format (JPG, JPEG, PNG).
 */
export function validateImageFile(file: File): ValidationResult {
  if (!file) {
    return { valid: false, error: 'No image file selected.' };
  }

  const fileType = file.type.toLowerCase();
  const fileName = file.name.toLowerCase();

  const hasValidType = ALLOWED_IMAGE_TYPES.includes(fileType);
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => fileName.endsWith(ext));

  if (!hasValidType && !hasValidExt) {
    return {
      valid: false,
      error: 'Invalid file format. Please choose a JPG, JPEG, or PNG image.',
    };
  }

  // 15MB hard safety limit before compression
  const MAX_RAW_SIZE_BYTES = 15 * 1024 * 1024;
  if (file.size > MAX_RAW_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Image is too large (max 15MB). Please choose a smaller photo.',
    };
  }

  return { valid: true };
}

/**
 * Reads a File object as a base64 Data URL.
 */
export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read file as data URL.'));
      }
    };
    reader.onerror = () => reject(new Error('Error reading image file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Resizes and compresses an image (File or base64 Data URL) using HTML5 Canvas.
 * Crops to a 1:1 square aspect ratio suitable for avatars, capped at maxDimension (default 512x512).
 */
export function compressAndResizeImage(
  source: File | string,
  maxDimension: number = 512,
  quality: number = 0.85
): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      let dataUrl: string;
      if (typeof source === 'string') {
        dataUrl = source;
      } else {
        dataUrl = await readFileAsDataUrl(source);
      }

      const img = new Image();
      img.crossOrigin = 'anonymous';

      img.onload = () => {
        try {
          const width = img.naturalWidth || img.width;
          const height = img.naturalHeight || img.height;

          if (!width || !height) {
            reject(new Error('Unable to read image dimensions.'));
            return;
          }

          // Calculate center square crop
          const minSide = Math.min(width, height);
          const cropX = (width - minSide) / 2;
          const cropY = (height - minSide) / 2;

          // Target output square size
          const outputSize = Math.min(minSide, maxDimension);

          const canvas = document.createElement('canvas');
          canvas.width = outputSize;
          canvas.height = outputSize;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            // Fallback to source dataUrl if canvas context is unavailable
            resolve(dataUrl);
            return;
          }

          // Image smoothing for high quality downscaling
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';

          // Draw cropped & resized square image
          ctx.drawImage(
            img,
            cropX,
            cropY,
            minSide,
            minSide,
            0,
            0,
            outputSize,
            outputSize
          );

          // Export as optimized JPEG/WebP base64 string
          const compressedResult = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedResult);
        } catch (canvasErr) {
          console.warn('Canvas compression error, using raw image data:', canvasErr);
          resolve(dataUrl);
        }
      };

      img.onerror = () => {
        reject(new Error('Failed to load image for processing.'));
      };

      img.src = dataUrl;
    } catch (err) {
      reject(err);
    }
  });
}
