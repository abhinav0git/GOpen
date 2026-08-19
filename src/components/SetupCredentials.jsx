export default function SetupCredentials({ credentialsPath, onCheckAgain, onOpenFolder }) {
  return (
    <section className="connect-card" aria-labelledby="setup-heading">
      <div className="connect-card-status">
        <div className="connect-card-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="7.5" cy="15.5" r="5.5" />
            <path d="m21 2-9.6 9.6" />
            <path d="m15.5 7.5 3 3L22 7l-3-3" />
          </svg>
        </div>
        <div>
          <h2 id="setup-heading" className="connect-card-title">
            Set up your Google credentials
          </h2>
        </div>
      </div>

      <ol className="setup-steps">
        <li>Create a project in the <strong>Google Cloud Console</strong>.</li>
        <li>Enable the <strong>Google Drive API</strong>.</li>
        <li>Create an OAuth client ID of type <strong>Desktop app</strong>.</li>
        <li>Download the JSON and rename it to <code>credentials.json</code>.</li>
        <li>Place it here: <code>{credentialsPath || '…'}</code></li>
      </ol>

      <div className="setup-actions">
        <button type="button" className="btn btn-google btn-lg" onClick={onOpenFolder}>
          Open credentials folder
        </button>
        <button type="button" className="btn btn-text" onClick={onCheckAgain}>
          I've added it — check again
        </button>
      </div>
    </section>
  );
}
