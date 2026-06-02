import FileTypeIcon from './FileTypeIcon';

const SUPPORTED_FILES = [
  { kind: 'spreadsheet', text: 'CSV, XLSX → Sheets' },
  { kind: 'document', text: 'DOCX, TXT → Docs' },
  { kind: 'presentation', text: 'PPTX → Slides' },
];

function fileNameForKind(kind) {
  if (kind === 'spreadsheet') return 'data.csv';
  if (kind === 'presentation') return 'deck.pptx';
  return 'notes.docx';
}

export default function ConnectGoogleDrive({ isLoading, onSignIn }) {
  return (
    <section className="connect-card" aria-labelledby="connect-heading">
      <div className="connect-card-status">
        <div className="connect-card-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m19 5 3-3" />
            <path d="m2 22 3-3" />
            <path d="M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z" />
            <path d="M7.5 13.5 10 11" />
            <path d="M10.5 16.5 13 14" />
            <path d="m12 6 6 6 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0Z" />
          </svg>
        </div>
        <div>
          <h2 id="connect-heading" className="connect-card-title">
            Connect your Google account to get started
          </h2>
        </div>
      </div>

      <button
        type="button"
        className="btn btn-google btn-lg"
        onClick={onSignIn}
        disabled={isLoading}
      >
        {isLoading ? (
          <svg className="spinner" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10" stroke="#64748b" strokeWidth="3" fill="none" strokeDasharray="60" strokeDashoffset="20" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
        )}
        {isLoading ? 'Opening sign-in…' : 'Sign in with Google'}
      </button>

      <div className="connect-card-formats">
        <p className="connect-card-formats-label">Works with</p>
        <ul className="feature-list">
          {SUPPORTED_FILES.map((item) => (
            <li key={item.text} className="feature-item">
              <FileTypeIcon fileName={fileNameForKind(item.kind)} size="sm" />
              {item.text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
