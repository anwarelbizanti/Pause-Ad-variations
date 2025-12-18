import './RemoteControl.css';

function RemoteControl({ onAction, isPlaying }) {
  const handleButtonClick = (action) => {
    onAction(action);
  };

  return (
    <div className="remote-control glass">
      <div className="remote-header">
        <h3>Remote Control</h3>
      </div>

      <div className="remote-body">
        <button
          className="remote-btn power-btn"
          onClick={() => handleButtonClick('POWER')}
          title="Power"
        >
          <span className="btn-icon">⏻</span>
        </button>

        <button
          className="remote-btn"
          onClick={() => handleButtonClick('BACK')}
          title="Back"
        >
          <span className="btn-icon">←</span>
          <span className="btn-label">Back</span>
        </button>

        <div className="dpad">
          <button
            className="dpad-btn dpad-up"
            onClick={() => handleButtonClick('UP')}
            title="Up"
          >
            ▲
          </button>
          <button
            className="dpad-btn dpad-left"
            onClick={() => handleButtonClick('LEFT')}
            title="Left"
          >
            ◀
          </button>
          <button
            className="dpad-btn dpad-ok"
            onClick={() => handleButtonClick('OK')}
            title="OK"
          >
            OK
          </button>
          <button
            className="dpad-btn dpad-right"
            onClick={() => handleButtonClick('RIGHT')}
            title="Right"
          >
            ▶
          </button>
          <button
            className="dpad-btn dpad-down"
            onClick={() => handleButtonClick('DOWN')}
            title="Down"
          >
            ▼
          </button>
        </div>

        <button
          className="remote-btn play-pause-btn"
          onClick={() => handleButtonClick('PLAY_PAUSE')}
          title={isPlaying ? 'Pause' : 'Play'}
        >
          <span className="btn-icon">{isPlaying ? '⏸' : '▶'}</span>
          <span className="btn-label">{isPlaying ? 'Pause' : 'Play'}</span>
        </button>
      </div>
    </div>
  );
}

export default RemoteControl;
