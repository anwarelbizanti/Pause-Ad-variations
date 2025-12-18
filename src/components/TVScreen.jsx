import { useEffect, useRef, useState } from 'react';
import './TVScreen.css';
import { getPauseAdImage } from '../utils/vastParser';

function TVScreen({ parsedVast, isPlaying, onVideoStart, onVideoComplete, onPlayStateChange, pauseAdLayout }) {
  const videoRef = useRef(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // ALWAYS use Big Buck Bunny as the base video content
  // The VAST only provides the pause ad creative (JPG image)
  const baseVideoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

  // Get pause ad image from VAST (JPG from MediaFiles or Companion)
  const pauseAdImageUrl = getPauseAdImage(parsedVast);

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play().catch(err => {
          console.log('Play error:', err);
          setVideoError('Failed to play video');
        });
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Reset hasStarted when VAST changes
  useEffect(() => {
    setHasStarted(false);
    setVideoError(null);
  }, [parsedVast]);

  // Handle animated expand: start small, expand after 3 seconds
  useEffect(() => {
    if (!isPlaying && hasStarted && pauseAdLayout === 'expand') {
      // Start collapsed
      setIsExpanded(false);
      
      // Expand after 3 seconds
      const timer = setTimeout(() => {
        setIsExpanded(true);
      }, 3000);

      return () => clearTimeout(timer);
    } else {
      setIsExpanded(false);
    }
  }, [isPlaying, hasStarted, pauseAdLayout]);

  const handleVideoPlay = () => {
    if (!hasStarted) {
      setHasStarted(true);
      onVideoStart?.();
    }
    onPlayStateChange?.(true);
  };

  const handleVideoPause = () => {
    onPlayStateChange?.(false);
  };

  const handleVideoEnded = () => {
    onVideoComplete?.();
    onPlayStateChange?.(false);
  };

  const handleVideoError = (e) => {
    console.error('Video error:', e);
    setVideoError('Failed to load video');
  };

  // Determine pause ad overlay class based on layout
  const getPauseAdClass = () => {
    const baseClass = 'pause-ad-overlay animate-fade-in';
    
    if (pauseAdLayout === 'fullscreen') {
      return `${baseClass} layout-fullscreen`;
    } else if (pauseAdLayout === 'expand') {
      return `${baseClass} layout-expand ${isExpanded ? 'expanded' : ''}`;
    } else {
      return `${baseClass} layout-centered`;
    }
  };

  return (
    <div className="tv-screen">
      <div className="tv-bezel">
        <div className="tv-header">
          <div className="app-logo">StreamNow</div>
          <div className="tv-indicators">
            <span className="indicator">HD</span>
            <span className="indicator">WIFI</span>
            {parsedVast && (
              <span className="indicator success">VAST</span>
            )}
          </div>
        </div>

        <div className="tv-display">
          {parsedVast ? (
            <div className="video-container">
              <video
                ref={videoRef}
                className="video-player"
                controls
                onPlay={handleVideoPlay}
                onPause={handleVideoPause}
                onEnded={handleVideoEnded}
                onError={handleVideoError}
                poster="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450'%3E%3Crect fill='%23000' width='800' height='450'/%3E%3C/svg%3E"
                key={baseVideoUrl}
              >
                <source src={baseVideoUrl} type="video/mp4" />
              </video>
              
              {!isPlaying && hasStarted && pauseAdImageUrl && (
                <div className={getPauseAdClass()}>
                  <div className="pause-ad-content glass">
                    <div className="pause-ad-header">
                      <span className="ad-badge">AD</span>
                      <span className="ad-label">Pause Advertisement</span>
                    </div>
                    <div className="pause-ad-body">
                      <div className="ad-image-container">
                        <img 
                          src={pauseAdImageUrl} 
                          alt="Pause Ad"
                          className="ad-image"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!isPlaying && hasStarted && !pauseAdImageUrl && (
                <div className={getPauseAdClass()}>
                  <div className="pause-ad-content glass">
                    <div className="pause-ad-header">
                      <span className="ad-badge">AD</span>
                      <span className="ad-label">Pause Advertisement</span>
                    </div>
                    <div className="pause-ad-body">
                      <div className="ad-placeholder">
                        <div className="ad-icon">▶</div>
                        <p>Your pause ad content would appear here</p>
                        {parsedVast.hasPauseAd && (
                          <p className="ad-note">VAST contains pause ad extension</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {videoError && (
                <div className="video-error">
                  <p>{videoError}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="tv-idle">
              <div className="idle-content">
                <div className="samsung-logo">SAMSUNG</div>
                <p className="idle-text">Paste VAST XML and click "Apply VAST" to begin</p>
              </div>
            </div>
          )}
        </div>

        <div className="tv-footer">
          <div className="samsung-branding">SAMSUNG</div>
          <div className="platform-badge">TIZEN</div>
        </div>
      </div>
    </div>
  );
}

export default TVScreen;
