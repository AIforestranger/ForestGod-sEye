import React, { useEffect, useRef, useState } from 'react';

// Declare JSMpeg global
declare global {
  interface Window {
    JSMpeg: any;
  }
}

interface JSMpegPlayerProps {
  url: string;
  className?: string;
  style?: React.CSSProperties;
  canvasId?: string; // New prop to allow capturing images
}

export default function JSMpegPlayer({ url, className = '', style, canvasId }: JSMpegPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playerRef = useRef<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    
    if (!window.JSMpeg) {
      setError('JSMpeg script not loaded.');
      return;
    }

    try {
      playerRef.current = new window.JSMpeg.Player(url, {
        canvas: canvasRef.current,
        autoplay: true,
        audio: false,
        loop: true,
        disableGl: true, // Forces Canvas2D to allow image capture via toDataURL
        onStalled: () => console.log('JSMpeg player stalled'),
        onPlay: () => setError(null),
      });
    } catch (err: any) {
      console.error('Error initializing JSMpeg:', err);
      setError('Failed to connect to stream.');
    }

    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch (e) {
          // ignore
        }
        playerRef.current = null;
      }
    };
  }, [url]);

  return (
    <div className={`relative w-full h-full ${className}`} style={{ ...style, overflow: 'hidden' }}>
      <canvas id={canvasId} ref={canvasRef} className="w-full h-full object-cover" />
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 text-white p-4 text-center text-sm font-mono text-red-400">
          {error}
        </div>
      )}
    </div>
  );
}
