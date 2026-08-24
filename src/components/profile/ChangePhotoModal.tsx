import React, { useRef, useState } from 'react';
import {
  Image as ImageIcon,
  Camera,
  Trash2,
  X,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import {
  validateImageFile,
  compressAndResizeImage,
  readFileAsDataUrl,
  DEFAULT_AVATAR_URL,
} from '../../utils/imageUtils';
import { CameraCaptureModal } from './CameraCaptureModal';

interface ChangePhotoModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatarUrl: string;
  onPhotoUpdated: (newAvatarUrl: string) => Promise<boolean> | boolean;
  onShowToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const ChangePhotoModal: React.FC<ChangePhotoModalProps> = ({
  isOpen,
  onClose,
  currentAvatarUrl,
  onPhotoUpdated,
  onShowToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  if (!isOpen) return null;

  // Process and upload file
  const processAndUpload = async (fileOrDataUrl: File | string) => {
    setErrorMessage(null);
    setIsUploading(true);
    setUploadProgress(15);

    try {
      let dataUrl: string;
      if (typeof fileOrDataUrl !== 'string') {
        const validation = validateImageFile(fileOrDataUrl);
        if (!validation.valid) {
          setErrorMessage(validation.error || 'Invalid file format. Please upload a JPG, JPEG, or PNG image.');
          setIsUploading(false);
          return;
        }
        dataUrl = await readFileAsDataUrl(fileOrDataUrl);
      } else {
        dataUrl = fileOrDataUrl;
      }

      setUploadProgress(40);

      // Compress and resize to 512x512 square avatar
      const compressedAvatar = await compressAndResizeImage(dataUrl, 512, 0.85);
      setPreviewUrl(compressedAvatar);
      setUploadProgress(70);

      // Simulating Firebase Storage upload progress
      await new Promise((resolve) => setTimeout(resolve, 350));
      setUploadProgress(95);

      // Save to profile and Firestore persistence
      const success = await onPhotoUpdated(compressedAvatar);
      setUploadProgress(100);

      if (success) {
        onShowToast('Profile photo updated and saved!', 'success');
        setTimeout(() => {
          setIsUploading(false);
          setPreviewUrl(null);
          onClose();
        }, 300);
      } else {
        throw new Error('Could not save photo to user profile document.');
      }
    } catch (err: any) {
      console.error('Photo upload failed:', err);
      const msg = err.message || 'Failed to upload profile photo. Please try again.';
      setErrorMessage(msg);
      onShowToast(msg, 'error');
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processAndUpload(file);
    }
    // reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processAndUpload(file);
    }
  };

  const handleRemovePhoto = async () => {
    if (confirm('Are you sure you want to remove your custom profile photo?')) {
      setIsUploading(true);
      setUploadProgress(50);
      try {
        const success = await onPhotoUpdated(DEFAULT_AVATAR_URL);
        if (success) {
          onShowToast('Profile photo reset to default avatar.', 'info');
          setIsUploading(false);
          onClose();
        } else {
          throw new Error('Failed to reset photo');
        }
      } catch (err: any) {
        setErrorMessage('Failed to remove photo.');
        setIsUploading(false);
      }
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          className={`w-full max-w-md rounded-t-[32px] sm:rounded-3xl bg-[#121212] border border-white/10 p-6 shadow-2xl overflow-hidden text-white transition-all ${
            isDragOver ? 'border-[#FF0000] ring-2 ring-[#FF0000]/50 bg-[#181212]' : ''
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-[#FF0000]/10 text-[#FF0000] border border-[#FF0000]/20">
                <UploadCloud className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-white">
                  Change Profile Photo
                </h3>
                <p className="text-[10px] text-gray-400 font-mono">
                  JPG, JPEG or PNG • Auto-compressed
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              disabled={isUploading}
              className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer disabled:opacity-40"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Current Avatar Preview & Status */}
          <div className="my-5 flex flex-col items-center justify-center space-y-3">
            <div className="relative group">
              <img
                src={previewUrl || currentAvatarUrl}
                alt="Profile Preview"
                className="w-24 h-24 rounded-full object-cover border-3 border-[#FF0000] shadow-[0_0_25px_rgba(255,0,0,0.35)]"
              />
              {isUploading ? (
                <div className="absolute inset-0 rounded-full bg-black/70 flex flex-col items-center justify-center text-white">
                  <Loader2 className="w-6 h-6 animate-spin text-[#FF0000]" />
                  <span className="text-[10px] font-mono font-bold mt-1">
                    {uploadProgress}%
                  </span>
                </div>
              ) : (
                <span className="absolute -bottom-1 -right-1 p-1 rounded-full bg-[#FF0000] text-black shadow">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </span>
              )}
            </div>

            {isUploading && (
              <div className="w-full max-w-xs space-y-1.5 text-center">
                <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-[#FF0000] h-full transition-all duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-[11px] text-gray-400 font-mono">
                  Compressing & uploading to Firebase Storage...
                </p>
              </div>
            )}

            {errorMessage && (
              <div className="w-full p-3 rounded-2xl bg-red-950/60 border border-red-500/30 text-red-200 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[#FF0000] shrink-0 mt-0.5" />
                <span className="leading-tight">{errorMessage}</span>
              </div>
            )}
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png, image/jpeg, image/jpg"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Action Options */}
          <div className="space-y-2.5 pt-2">
            {/* Option 1: Choose from Gallery */}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="w-full p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition flex items-center justify-between text-left group cursor-pointer disabled:opacity-50"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 group-hover:scale-105 transition">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase text-white tracking-wide">
                    1. Choose from Gallery
                  </p>
                  <p className="text-[10px] text-gray-400 font-mono">
                    Select JPG, JPEG or PNG from your files
                  </p>
                </div>
              </div>
              <span className="text-[10px] bg-white/5 border border-white/10 px-2 py-1 rounded-full text-gray-400 font-mono">
                Browse
              </span>
            </button>

            {/* Option 2: Take Photo */}
            <button
              onClick={() => setIsCameraOpen(true)}
              disabled={isUploading}
              className="w-full p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition flex items-center justify-between text-left group cursor-pointer disabled:opacity-50"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-105 transition">
                  <Camera className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase text-white tracking-wide">
                    2. Take Photo
                  </p>
                  <p className="text-[10px] text-gray-400 font-mono">
                    Capture instant snapshot using your camera
                  </p>
                </div>
              </div>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded-full font-mono">
                Camera
              </span>
            </button>

            {/* Option 3: Remove Photo */}
            <button
              onClick={handleRemovePhoto}
              disabled={isUploading}
              className="w-full p-3.5 rounded-2xl bg-white/5 hover:bg-red-500/10 border border-white/10 hover:border-red-500/30 transition flex items-center justify-between text-left group cursor-pointer disabled:opacity-50"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-red-500/10 text-[#FF0000] border border-red-500/20 group-hover:scale-105 transition">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase text-white tracking-wide group-hover:text-[#FF0000] transition">
                    3. Remove Photo
                  </p>
                  <p className="text-[10px] text-gray-400 font-mono">
                    Revert back to default warrior avatar
                  </p>
                </div>
              </div>
              <span className="text-[10px] bg-red-500/10 text-[#FF0000] border border-red-500/20 px-2 py-1 rounded-full font-mono">
                Reset
              </span>
            </button>
          </div>

          <div className="mt-4 pt-3 border-t border-white/5 text-center">
            <p className="text-[10px] text-gray-500 font-mono">
              Changes update immediately across Battles, Clips, Leaderboards & Chat
            </p>
          </div>
        </div>
      </div>

      {/* Camera Capture Modal */}
      <CameraCaptureModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={(dataUrl) => {
          setIsCameraOpen(false);
          processAndUpload(dataUrl);
        }}
      />
    </>
  );
};
