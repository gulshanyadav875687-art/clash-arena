import React, { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, X, AlertCircle, Check } from 'lucide-react';
import { compressAndResizeImage } from '../../utils/imageUtils';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (compressedDataUrl: string) => void;
}

export const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({
  isOpen,
  onClose,
  onCapture,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Start camera stream
  const startCamera = async (mode: 'user' | 'environment') => {
    stopCamera();
    setErrorMessage(null);
    setHasPermission(null);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera access is not supported in this browser environment.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 720 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setHasPermission(true);
    } catch (err: any) {
      console.error('Camera access error:', err);
      setHasPermission(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setErrorMessage('Camera permission was denied. Please allow camera access in your browser settings to take a battle photo.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setErrorMessage('No camera device found on this device.');
      } else {
        setErrorMessage(err.message || 'Unable to open camera. Please use "Choose from Gallery" instead.');
      }
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    if (isOpen && !capturedPreview) {
      startCamera(facingMode);
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, facingMode, capturedPreview]);

  if (!isOpen) return null;

  const handleTakeSnapshot = async () => {
    if (!videoRef.current) return;
    try {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      const side = Math.min(video.videoWidth || 640, video.videoHeight || 640);
      canvas.width = side;
      canvas.height = side;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const cropX = ((video.videoWidth || 640) - side) / 2;
      const cropY = ((video.videoHeight || 640) - side) / 2;

      ctx.drawImage(video, cropX, cropY, side, side, 0, 0, side, side);
      const rawDataUrl = canvas.toDataURL('image/jpeg', 0.95);
      setCapturedPreview(rawDataUrl);
      stopCamera();
    } catch (err: any) {
      console.error('Snapshot capture error:', err);
      setErrorMessage('Failed to capture snapshot from camera.');
    }
  };

  const handleConfirmCapturedPhoto = async () => {
    if (!capturedPreview) return;
    setIsProcessing(true);
    try {
      const compressed = await compressAndResizeImage(capturedPreview, 512, 0.85);
      onCapture(compressed);
      onClose();
    } catch (err: any) {
      console.error('Compression error:', err);
      onCapture(capturedPreview);
      onClose();
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetake = () => {
    setCapturedPreview(null);
    startCamera(facingMode);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-3xl bg-[#121212] border border-white/10 p-6 shadow-2xl overflow-hidden text-white flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#FF0000]/10 text-[#FF0000] border border-[#FF0000]/20">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-white">
                Take Warrior Photo
              </h3>
              <p className="text-[11px] text-gray-400 font-mono">
                Capture new avatar for Free Fire profile
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Viewfinder Body */}
        <div className="my-4 relative w-full aspect-square bg-black rounded-2xl overflow-hidden border border-white/10 flex items-center justify-center">
          {capturedPreview ? (
            <img
              src={capturedPreview}
              alt="Snapshot preview"
              className="w-full h-full object-cover"
            />
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {/* Circular Target Overlay Guide */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                <div className="w-48 h-48 rounded-full border-2 border-dashed border-white/40 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
              </div>
            </>
          )}

          {/* Permission / Error Screen */}
          {hasPermission === false && (
            <div className="absolute inset-0 bg-[#121212]/95 p-6 flex flex-col items-center justify-center text-center space-y-3 z-20">
              <div className="p-3 rounded-full bg-red-500/10 text-[#FF0000] border border-red-500/20">
                <AlertCircle className="w-8 h-8" />
              </div>
              <p className="text-xs font-bold text-white max-w-xs">
                Camera Permission Needed
              </p>
              <p className="text-[11px] text-gray-400 max-w-xs font-sans">
                {errorMessage || 'Please allow camera access in your browser or choose a picture from your device gallery.'}
              </p>
              <button
                onClick={() => startCamera(facingMode)}
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-white transition flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Permission</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-3 pt-2">
          {capturedPreview ? (
            <>
              <button
                onClick={handleRetake}
                disabled={isProcessing}
                className="flex-1 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-gray-300 hover:text-white transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retake</span>
              </button>
              <button
                onClick={handleConfirmCapturedPhoto}
                disabled={isProcessing}
                className="flex-1 py-2.5 rounded-full bg-[#FF0000] hover:bg-[#FF0000]/90 text-black text-xs font-black uppercase tracking-wider transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isProcessing ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                <span>{isProcessing ? 'Processing...' : 'Use Photo'}</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'))}
                disabled={!hasPermission}
                className="p-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition cursor-pointer disabled:opacity-40"
                title="Switch Camera (Front / Back)"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                onClick={handleTakeSnapshot}
                disabled={!hasPermission}
                className="flex-1 py-3 rounded-full bg-[#FF0000] hover:bg-[#FF0000]/90 text-black text-xs font-black uppercase tracking-wider transition shadow-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
              >
                <Camera className="w-4 h-4" />
                <span>Capture Snapshot</span>
              </button>

              <button
                onClick={() => {
                  stopCamera();
                  onClose();
                }}
                className="px-4 py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-gray-400 hover:text-white transition cursor-pointer"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
