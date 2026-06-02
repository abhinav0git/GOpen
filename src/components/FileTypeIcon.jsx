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
          <path d="M4 4h16v16H4V4zm2 2v12h12V6H6zm2 2h3v3H8V8zm4 0h3v3h-3V8zM8 13h3v3H8v-3zm4 0h3v3h-3v-3z" />
        </svg>
      )}
      {kind === 'document' && (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M6 2h8l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 1.5V8h4.5L13 3.5zM8 11h8v2H8v-2zm0 4h8v2H8v-2z" />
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
