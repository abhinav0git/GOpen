import { useEffect, useState } from 'react';

function App() {
  const [authStatus, setAuthStatus] = useState({
    hasCredentials: false,
    isAuthenticated: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    checkAuth();

    if (window.electronAPI) {
      window.electronAPI.onFileError((message) => {
        showError(message);
      });

      window.electronAPI.onAuthSuccess(() => {
        setSuccess('Successfully connected to Google Drive!');
        checkAuth();
      });
    }
  }, []);

  useEffect(() => {
    updateStatusDisplay();
  }, [authStatus]);

  const checkAuth = async () => {
    try {
      const status = await window.electronAPI?.checkAuth();
      if (status) {
        setAuthStatus(status);
      }
    } catch (err) {
      console.error('Error checking auth:', err);
    }
  };

  const updateStatusDisplay = () => {
    const authDot = document.getElementById('auth-dot');
    const authStatusEl = document.getElementById('auth-status');

    if (authDot) {
      authDot.className = `status-dot ${authStatus.isAuthenticated ? 'active' : ''}`;
    }
    if (authStatusEl) {
      authStatusEl.className = `status-text ${authStatus.isAuthenticated ? 'connected' : ''}`;
      authStatusEl.textContent = authStatus.isAuthenticated ? 'Connected' : 'Not connected';
    }
  };

  const handleAuth = async () => {
    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await window.electronAPI?.getAuthUrl();
      if (result?.error) {
        showError(result.error);
        return;
      }

      setSuccess('Authorization opened in browser. Approve access and return to the app.');
    } catch (err) {
      showError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearAuth = async () => {
    try {
      await window.electronAPI?.clearAuth();
      setAuthStatus({ hasCredentials: false, isAuthenticated: false });
      setSuccess('Logged out. Please login again.');
    } catch (err) {
      showError(err.message);
    }
  };

  const showError = (msg) => {
    setError(msg);
    setTimeout(() => setError(''), 5000);
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="logo-icon">📊</div>
        <h1 className="app-title">CSV to Sheets</h1>
        <p className="app-subtitle">Double-click CSV files to open in Google Sheets</p>
      </header>

      {/* Messages */}
      <div id="error-message" className={`message error ${error ? '' : 'hidden'}`}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
        </svg>
        {error}
      </div>
      <div id="success-message" className={`message success ${success ? '' : 'hidden'}`}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
        {success}
      </div>

      {/* Status Card */}
      <div className="status-card">
        <div className="status-row">
          <span className="status-label">Google Drive</span>
          <div className="status-value">
            <div id="auth-dot" className="status-dot"></div>
            <span id="auth-status" className="status-text">Not connected</span>
          </div>
        </div>
      </div>

      {/* Auth Button */}
      {!authStatus.isAuthenticated ? (
        <button 
          id="auth-btn" 
          className="btn btn-primary" 
          onClick={handleAuth}
          disabled={isLoading}
        >
          {isLoading ? (
            <span className="spinner"></span>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path d="M6.905 9.499c0-.596.103-1.169.293-1.702H3.707A5.492 5.492 0 003 9.5c0 1.044.293 2.02.803 2.855l3.1-2.402a3.63 3.63 0 01-.998-2.454zm.293-1.702A3.647 3.647 0 0110 6.5c1.003 0 1.918.403 2.59 1.055l2.41-2.41A6.97 6.97 0 0010 3a6.97 6.97 0 00-6.293 3.797l3.491 1.001zM10 13.5a3.637 3.637 0 01-2.802-1.346l-3.1 2.402A6.966 6.966 0 0010 17c1.788 0 3.408-.67 4.645-1.77l-2.535-1.964A3.634 3.634 0 0110 13.5zm5.097-3.804l-2.402-3.1a3.637 3.637 0 011.305 2.904c0 .596-.103 1.169-.293 1.702h3.493c.51-.835.803-1.811.803-2.855 0-.34-.03-.674-.086-1h-3.49c.427.535.677 1.215.677 1.949 0 .137-.007.27-.02.4z"/>
            </svg>
          )}
          Sign in with Google
        </button>
      ) : (
        <button 
          id="clear-auth-btn" 
          className="btn btn-secondary" 
          onClick={handleClearAuth}
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
          </svg>
          Logout
        </button>
      )}

      {/* Info Box */}
      <div className="info-box">
        <div className="info-box-title">Features</div>
        <ul className="info-list">
          <li className="info-list-item">
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span>Unlimited CSV files — completely free</span>
          </li>
          <li className="info-list-item">
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span>Files saved to your Google Drive</span>
          </li>
          <li className="info-list-item">
            <svg viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span>Double-click any CSV to open instantly</span>
          </li>
        </ul>
      </div>

      {/* Instructions */}
      <div className="instructions">
        <h3 className="instructions-title">How to Use</h3>
        <ol className="steps">
          <li>Sign in with Google above</li>
          <li><strong>Double-click any CSV file</strong> on your Mac</li>
          <li>It opens automatically in Google Sheets!</li>
        </ol>
      </div>
    </div>
  );
}

export default App;
