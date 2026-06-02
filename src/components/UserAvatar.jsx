import { useState } from 'react';

export default function UserAvatar({ name, photoUrl, className = 'avatar-sm' }) {
  const [imageFailed, setImageFailed] = useState(false);
  const initial = (name?.charAt(0) || '?').toUpperCase();
  const showImage = photoUrl && !imageFailed;

  if (!showImage) {
    return (
      <div className={`${className} avatar-fallback`} aria-hidden="true">
        {initial}
      </div>
    );
  }

  return (
    <img
      src={photoUrl}
      alt=""
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setImageFailed(true)}
    />
  );
}
