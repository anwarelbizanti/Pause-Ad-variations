import './ConfigPanel.css';

function ConfigPanel({ vastXml, onVastChange, onApplyVast, lastKey, error, pauseAdLayout, onLayoutChange }) {
  return (
    <div className="config-panel glass">
      <div className="config-header">
        <h3>Configuration</h3>
        <div className="platform-info">
          <span className="platform-label">Platform:</span>
          <span className="platform-value">TIZEN</span>
        </div>
      </div>

      <div className="config-body">
        <div className="form-group">
          <label htmlFor="vast-input" className="form-label">
            VAST XML Input
            <span className="label-badge">Pause Ads</span>
          </label>
          <textarea
            id="vast-input"
            className="vast-textarea"
            placeholder="Paste your VAST XML here..."
            value={vastXml}
            onChange={(e) => onVastChange(e.target.value)}
            rows={12}
          />
          {error && (
            <div className="error-message animate-fade-in">
              <span className="error-icon">⚠</span>
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="layout-select" className="form-label">
            Pause Ad Layout
          </label>
          <select
            id="layout-select"
            className="layout-select"
            value={pauseAdLayout}
            onChange={(e) => onLayoutChange(e.target.value)}
          >
            <option value="fullscreen">Fullscreen (100%)</option>
            <option value="centered">Centered (50%)</option>
            <option value="expand">Animated Expand (25% → 80%)</option>
          </select>
        </div>

        <button
          className="apply-btn"
          onClick={onApplyVast}
          disabled={!vastXml.trim()}
        >
          <span className="btn-icon">✓</span>
          <span>Apply VAST</span>
        </button>

        {lastKey && (
          <div className="last-key-display animate-fade-in">
            <span className="last-key-label">Last Key:</span>
            <span className="last-key-value">{lastKey}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default ConfigPanel;


