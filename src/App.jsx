import { useEffect, useState } from 'react';
import ConnectGoogleDrive from './components/ConnectGoogleDrive';
import FileTypeIcon from './components/FileTypeIcon';
import UserAvatar from './components/UserAvatar';
import SetupCredentials from './components/SetupCredentials';

function App() {
  const [authStatus, setAuthStatus] = useState({
    hasCredentials: false,
    isAuthenticated: false,
    user: null,
  });
  const [recentFiles, setRecentFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    checkAuth();
    loadRecentFiles();

    if (!window.electronAPI) {
      return undefined;
    }

    const removeFileErrorListener = window.electronAPI.onFileError((message) => {
      showError(message);
    });

    const removeAuthSuccessListener = window.electronAPI.onAuthSuccess(() => {
      showSuccess('Connected to Google Drive');
      checkAuth();
    });

    const removeRecentFilesUpdatedListener = window.electronAPI.onRecentFilesUpdated((files) => {
      setRecentFiles(Array.isArray(files) ? files : []);
    });

    return () => {
      removeFileErrorListener?.();
      removeAuthSuccessListener?.();
      removeRecentFilesUpdatedListener?.();
    };
  }, []);

  useEffect(() => {
    if (!notice || notice.sticky) {
      return undefined;
    }

    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  const checkAuth = async () => {
    try {
      const status = await window.electronAPI?.checkAuth();
      if (status) {
        setAuthStatus(status);
      }
    } catch (err) {
      console.error('Error checking auth:', err);
    } finally {
      setAuthChecked(true);
    }
  };

  const loadRecentFiles = async () => {
    try {
      const files = await window.electronAPI?.getRecentFiles?.();
      setRecentFiles(Array.isArray(files) ? files : []);
    } catch (err) {
      console.error('Error loading recent files:', err);
    }
  };

  const handleAuth = async () => {
    setIsLoading(true);
    setNotice(null);

    try {
      const result = await window.electronAPI?.getAuthUrl();
      if (result?.error) {
        showError(result.error);
        return;
      }
      showSuccess('Complete sign-in in your browser, then return here.', { sticky: true });
    } catch (err) {
      showError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearAuth = async () => {
    try {
      const result = await window.electronAPI?.clearAuth();
      await checkAuth();
      if (result?.error) {
        showError(result.error);
        return;
      }
      showSuccess(
        result?.revoked
          ? 'Signed out.'
          : 'Signed out here. To remove access fully, visit myaccount.google.com/connections.'
      );
    } catch (err) {
      showError(err.message);
    }
  };

  const handleOpenRecentFile = async ({ filePath, fileName }) => {
    try {
      showSuccess(`Opening ${fileName}…`, { sticky: true });
      const result = await window.electronAPI?.uploadFile(filePath);

      if (result?.error) {
        showError(result.error);
        return;
      }

      showSuccess(`Opened ${fileName}`);
    } catch (err) {
      showError(err.message);
    }
  };

  const handleQuitApp = async () => {
    try {
      await window.electronAPI?.quitApp?.();
    } catch (err) {
      showError(err.message);
    }
  };

  const handleOpenCredentialsFolder = async () => {
    try {
      const result = await window.electronAPI?.openCredentialsFolder?.();
      if (result?.error) {
        showError(result.error);
      }
    } catch (err) {
      showError(err.message);
    }
  };

  const showSuccess = (text, { sticky = false } = {}) => {
    setNotice({ type: 'success', text, sticky });
  };

  const showError = (message) => {
    // Electron prefixes errors that cross from the main process.
    const text = message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
    setNotice({ type: 'error', text });
  };

  const hasCredentials = authStatus.hasCredentials;
  const isAuthenticated = authStatus.isAuthenticated;

  // Wait for the sign-in state, so the signed-out screen never flashes for signed-in users.
  if (!authChecked) {
    return <div className="app-shell" />;
  }

  return (
    <div className={`app-shell ${isAuthenticated ? 'app-shell--minimal' : ''}`}>
      <header className={`app-header ${isAuthenticated ? 'app-header--compact' : ''}`}>
        {!isAuthenticated && <div className="app-header-accent" aria-hidden="true" />}
        <div className="app-header-inner">
          <div className="app-logo">
            <img src="./icon.svg" alt="" />
          </div>
          <div className="app-header-copy">
            {!isAuthenticated && <p className="app-eyebrow">Google Workspace</p>}
            <h1 className="app-title">GOpen</h1>
            {!isAuthenticated && (
              <p className="app-subtitle">
                Open local files in Google Docs, Sheets, and Slides.
              </p>
            )}
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="app-content">
          {isAuthenticated && authStatus.user && (
            <div className="account-strip">
              <UserAvatar name={authStatus.user.name} photoUrl={authStatus.user.photoUrl} />
              <div className="account-strip-copy">
                <p className="account-name">{authStatus.user.name}</p>
                <p className="account-email">{authStatus.user.email}</p>
              </div>
              <span className="account-status">
                <span className="status-dot status-dot-active" />
                Connected
              </span>
            </div>
          )}

          {!isAuthenticated && hasCredentials && (
            <ConnectGoogleDrive isLoading={isLoading} onSignIn={handleAuth} />
          )}

          {!isAuthenticated && !hasCredentials && (
            <SetupCredentials
              credentialsPath={authStatus.credentialsPath}
              onCheckAgain={checkAuth}
              onOpenFolder={handleOpenCredentialsFolder}
            />
          )}

          {isAuthenticated && (
            <section className="recent-section" aria-labelledby="recent-heading">
              <h2 id="recent-heading" className="section-label">Recent</h2>
              {recentFiles.length > 0 ? (
                <ul className="recent-files-list">
                  {recentFiles.map((file) => (
                    <li key={file.filePath} className="recent-file-item">
                      <FileTypeIcon fileName={file.fileName} targetLabel={file.targetLabel} size="sm" />
                      <div className="recent-file-meta">
                        <p className="recent-file-name" title={file.filePath}>{file.fileName}</p>
                        <p className="recent-file-target">{file.targetLabel}</p>
                      </div>
                      <button
                        type="button"
                        className="btn-open"
                        aria-label={`Open ${file.fileName}`}
                        onClick={() => handleOpenRecentFile(file)}
                      >
                        Open
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="empty-hint">Right-click a file, choose Open With, then GOpen.</p>
              )}
            </section>
          )}
        </div>
      </main>

      {notice && (
        <div
          className={`toast toast-${notice.type}`}
          role={notice.type === 'error' ? 'alert' : 'status'}
        >
          {notice.text}
        </div>
      )}

      <footer className="app-toolbar">
        <div className="toolbar-inner">
          <button type="button" className="toolbar-link" onClick={handleQuitApp}>
            Exit
          </button>
          {isAuthenticated && (
            <button type="button" className="toolbar-link toolbar-link-danger" onClick={handleClearAuth}>
              Sign out
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

export default App;
