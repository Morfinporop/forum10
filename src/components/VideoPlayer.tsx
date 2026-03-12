import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface VideoPlayerProps {
  src: string;
}

export default function VideoPlayer({ src }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fullscreenVideoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeVideoRef = isFullscreen ? fullscreenVideoRef : videoRef;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      setProgress((video.currentTime / video.duration) * 100);
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
    };

    const handleEnded = () => {
      setIsPlaying(false);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('ended', handleEnded);
    };
  }, []);

  // Sync fullscreen video with main video
  useEffect(() => {
    if (isFullscreen && fullscreenVideoRef.current && videoRef.current) {
      fullscreenVideoRef.current.currentTime = videoRef.current.currentTime;
      fullscreenVideoRef.current.volume = volume;
      if (isPlaying) {
        fullscreenVideoRef.current.play();
      }

      const handleTimeUpdate = () => {
        if (fullscreenVideoRef.current) {
          setCurrentTime(fullscreenVideoRef.current.currentTime);
          setProgress((fullscreenVideoRef.current.currentTime / fullscreenVideoRef.current.duration) * 100);
        }
      };

      const handleEnded = () => {
        setIsPlaying(false);
      };

      fullscreenVideoRef.current.addEventListener('timeupdate', handleTimeUpdate);
      fullscreenVideoRef.current.addEventListener('ended', handleEnded);

      return () => {
        fullscreenVideoRef.current?.removeEventListener('timeupdate', handleTimeUpdate);
        fullscreenVideoRef.current?.removeEventListener('ended', handleEnded);
      };
    }
  }, [isFullscreen]);

  // Sync back to main video when exiting fullscreen
  useEffect(() => {
    if (!isFullscreen && videoRef.current && fullscreenVideoRef.current) {
      videoRef.current.currentTime = currentTime;
    }
  }, [isFullscreen]);

  // Handle ESC key to exit fullscreen
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
      if (e.key === ' ' && isFullscreen) {
        e.preventDefault();
        togglePlay();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, isPlaying]);

  const togglePlay = () => {
    const video = activeVideoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = activeVideoRef.current;
    if (!video) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    video.currentTime = pos * video.duration;
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = activeVideoRef.current;
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (video) video.volume = val;
  };

  const toggleFullscreen = () => {
    if (isFullscreen) {
      // Exit fullscreen - sync time back
      if (videoRef.current && fullscreenVideoRef.current) {
        videoRef.current.currentTime = fullscreenVideoRef.current.currentTime;
        if (isPlaying) {
          videoRef.current.play();
        }
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  const handleDownload = async () => {
    try {
      const link = document.createElement('a');
      link.href = src;
      link.download = `LostRP_video_${Date.now()}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Download error:', err);
      // Fallback
      window.open(src, '_blank');
    }
  };

  const formatTime = (time: number) => {
    if (!isFinite(time)) return '0:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    hideTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  const PlayerControls = ({ inFullscreen = false }: { inFullscreen?: boolean }) => (
    <div className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
      {/* Progress bar */}
      <div 
        className="h-1.5 bg-white/20 rounded-full mb-4 cursor-pointer group"
        onClick={handleProgressClick}
      >
        <div 
          className="h-full bg-white rounded-full relative transition-all"
          style={{ width: `${progress}%` }}
        >
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"></div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={togglePlay} 
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-all hover:scale-110"
          >
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              {isPlaying ? (
                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
              ) : (
                <path d="M8 5v14l11-7z"/>
              )}
            </svg>
          </button>

          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-white/70" fill="currentColor" viewBox="0 0 24 24">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
            </svg>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={volume}
              onChange={handleVolumeChange}
              className="w-20 h-1 accent-white cursor-pointer"
            />
          </div>

          <span className="text-sm text-white/70 font-mono">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleDownload}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            title="Скачать"
          >
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
            </svg>
          </button>
          <button 
            onClick={toggleFullscreen}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            title={inFullscreen ? "Выйти из полного экрана" : "Полный экран"}
          >
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              {inFullscreen ? (
                <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z"/>
              ) : (
                <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
              )}
            </svg>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div 
        className="relative rounded-xl overflow-hidden bg-black group"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => isPlaying && setShowControls(false)}
      >
        <video
          ref={videoRef}
          src={src}
          className="w-full h-48 object-cover cursor-pointer"
          onClick={togglePlay}
          playsInline
        />

        {/* Watermark */}
        <span className="absolute bottom-12 right-3 text-white/40 text-xs font-bold tracking-wider pointer-events-none">
          LostRP
        </span>

        {/* Play button overlay */}
        {!isPlaying && (
          <button
            onClick={togglePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/40"
          >
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 hover:scale-110 transition-all">
              <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
          </button>
        )}

        <PlayerControls />
      </div>

      {/* Fullscreen Portal */}
      {isFullscreen && createPortal(
        <div 
          className="fixed inset-0 z-[99999] bg-black flex items-center justify-center"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => isPlaying && setShowControls(false)}
        >
          <video
            ref={fullscreenVideoRef}
            src={src}
            className="w-full h-full object-contain cursor-pointer"
            onClick={togglePlay}
            autoPlay={isPlaying}
            playsInline
          />

          {/* Close button */}
          <button
            onClick={() => setIsFullscreen(false)}
            className={`absolute top-4 right-4 p-3 bg-black/50 hover:bg-black/70 rounded-full transition-all ${showControls ? 'opacity-100' : 'opacity-0'}`}
          >
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>

          {/* Watermark */}
          <span className="absolute bottom-20 right-6 text-white/30 text-sm font-bold tracking-wider pointer-events-none">
            LostRP
          </span>

          {/* Play button overlay */}
          {!isPlaying && (
            <button
              onClick={togglePlay}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 hover:scale-110 transition-all">
                <svg className="w-12 h-12 text-white ml-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z"/>
                </svg>
              </div>
            </button>
          )}

          <PlayerControls inFullscreen />
        </div>,
        document.body
      )}
    </>
  );
}
