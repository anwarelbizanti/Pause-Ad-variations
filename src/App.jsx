import { useState } from 'react';
import './App.css';
import TVScreen from './components/TVScreen';
import RemoteControl from './components/RemoteControl';
import ConfigPanel from './components/ConfigPanel';
import { parseVAST, getBestMediaFile, fireTrackingEvents } from './utils/vastParser';

function App() {
  const [vastXml, setVastXml] = useState('');
  const [parsedVast, setParsedVast] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [lastKey, setLastKey] = useState('');
  const [error, setError] = useState(null);
  const [pauseAdLayout, setPauseAdLayout] = useState('centered'); // 'fullscreen', 'centered', 'expand'


  const handleApplyVast = () => {
    setError(null);

    if (!vastXml.trim()) {
      setError('Please enter VAST XML');
      return;
    }

    const result = parseVAST(vastXml);

    if (!result.success) {
      setError(result.error);
      setParsedVast(null);
      return;
    }

    setParsedVast(result);
    setIsPlaying(false);

    // Fire impression tracking
    if (result.trackingEvents) {
      fireTrackingEvents(result.trackingEvents, 'impression');
    }
  };

  const handleRemoteAction = (action) => {
    setLastKey(action);

    switch (action) {
      case 'PLAY_PAUSE':
        const newPlayingState = !isPlaying;
        setIsPlaying(newPlayingState);

        // Fire tracking events
        if (parsedVast?.trackingEvents) {
          if (newPlayingState) {
            fireTrackingEvents(parsedVast.trackingEvents, 'resume');
          } else {
            fireTrackingEvents(parsedVast.trackingEvents, 'pause');
          }
        }
        break;

      case 'POWER':
        // Reset everything
        setParsedVast(null);
        setIsPlaying(false);
        setVastXml('');
        setError(null);
        break;

      default:
        break;
    }
  };

  const handleVideoStart = () => {
    if (parsedVast?.trackingEvents) {
      fireTrackingEvents(parsedVast.trackingEvents, 'start');
    }
  };

  const handleVideoComplete = () => {
    if (parsedVast?.trackingEvents) {
      fireTrackingEvents(parsedVast.trackingEvents, 'complete');
    }
    setIsPlaying(false);
  };

  return (
    <div className="app">
      <div className="app-layout">
        <ConfigPanel
          vastXml={vastXml}
          onVastChange={setVastXml}
          onApplyVast={handleApplyVast}
          lastKey={lastKey}
          error={error}
          pauseAdLayout={pauseAdLayout}
          onLayoutChange={setPauseAdLayout}
        />

        <TVScreen
          parsedVast={parsedVast}
          isPlaying={isPlaying}
          onVideoStart={handleVideoStart}
          onVideoComplete={handleVideoComplete}
          onPlayStateChange={setIsPlaying}
          pauseAdLayout={pauseAdLayout}
        />

        <RemoteControl
          onAction={handleRemoteAction}
          isPlaying={isPlaying}
        />
      </div>
    </div>
  );
}

export default App;


