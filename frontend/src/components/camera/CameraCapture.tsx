import React, { useRef, useState, useEffect } from 'react';
import { Button } from '../common/Button';

interface CameraCaptureProps {
  onCapture: (file: File) => void;
  onCancel: () => void;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({
  onCapture,
  onCancel,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [captured, setCaptured] = useState(false);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Unable to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    if (context) {
      context.drawImage(video, 0, 0);
      setCaptured(true);
    }
  };

  const retake = () => {
    setCaptured(false);
  };

  const confirmCapture = () => {
    if (!canvasRef.current) return;

    canvasRef.current.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `photo-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        onCapture(file);
        stopCamera();
      }
    }, 'image/jpeg');
  };

  return (
    <div className="space-y-4">
      <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: '4/3' }}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className={`w-full h-full object-cover ${captured ? 'hidden' : ''}`}
        />
        <canvas
          ref={canvasRef}
          className={`w-full h-full object-cover ${!captured ? 'hidden' : ''}`}
        />
      </div>

      <div className="flex gap-2">
        {!captured ? (
          <>
            <Button onClick={capturePhoto} className="flex-1">
              Capture Photo
            </Button>
            <Button onClick={onCancel} variant="secondary" className="flex-1">
              Cancel
            </Button>
          </>
        ) : (
          <>
            <Button onClick={confirmCapture} className="flex-1" variant="success">
              Use This Photo
            </Button>
            <Button onClick={retake} variant="secondary" className="flex-1">
              Retake
            </Button>
          </>
        )}
      </div>
    </div>
  );
};