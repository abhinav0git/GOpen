const FILE_TYPES = {
  spreadsheet: {
    color: '#0f9d58',
    bg: '#e6f4ea',
    label: 'Sheets',
  },
  document: {
    color: '#1a73e8',
    bg: '#e8f0fe',
    label: 'Docs',
  },
  presentation: {
    color: '#f9ab00',
    bg: '#fef7e0',
    label: 'Slides',
  },
};

function getFileKind(fileName = '', targetLabel = '') {
  const ext = fileName.split('.').pop()?.toLowerCase();

  if (ext === 'csv' || ext === 'xlsx' || targetLabel.includes('Sheets')) {
    return 'spreadsheet';
  }

  if (ext === 'pptx' || targetLabel.includes('Slides')) {
    return 'presentation';
  }

  return 'document';
}

export default function FileTypeIcon({ fileName, targetLabel, size = 'md' }) {
  const kind = getFileKind(fileName, targetLabel);
  const type = FILE_TYPES[kind];
  const dimension = size === 'sm' ? 32 : 40;

  return (
    <div
      className="file-type-icon"
      style={{
        width: dimension,
        height: dimension,
        background: type.bg,
        color: type.color,
      }}
      title={type.label}
      aria-hidden="true"
    >
      {kind === 'spreadsheet' && (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path fillRule="evenodd" d="M5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4ZM6 6v5h5V6H6Zm7 0v5h5V6h-5Zm-7 7v5h5v-5H6Zm7 0v5h5v-5h-5Z" />
        </svg>
      )}
      {kind === 'document' && (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path fillRule="evenodd" d="M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm2 9v2h8v-2H8Zm0 4v2h8v-2H8Z" />
        </svg>
      )}
      {kind === 'presentation' && (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M4 4h16v12H4V4zm2 2v8h12V6H6zm-2 12h16v2H4v-2zm4-1h8v1H8v-1z" />
        </svg>
      )}
    </div>
  );
}

export function FormatBadge({ kind }) {
  const type = FILE_TYPES[kind];

  return (
    <div className="format-badge" style={{ borderColor: `${type.color}33`, background: type.bg }}>
      <FileTypeIcon fileName={kind === 'spreadsheet' ? 'file.csv' : kind === 'presentation' ? 'file.pptx' : 'file.docx'} size="sm" />
      <div className="format-badge-copy">
        <span className="format-badge-title" style={{ color: type.color }}>{type.label}</span>
        <span className="format-badge-ext">
          {kind === 'spreadsheet' ? 'CSV · XLSX' : kind === 'presentation' ? 'PPTX' : 'DOCX · TXT'}
        </span>
      </div>
    </div>
  );
}
