import React, { useState } from 'react';

const Avatar = ({ src, alt, fallback, size = 'default' }) => {
  const [imageError, setImageError] = useState(false);
  
  const sizes = {
    sm: 'h-8 w-8 text-xs',
    default: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
  };

  if (src && !imageError) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setImageError(true)}
        className={`${sizes[size]} rounded-full object-cover ring-2 ring-white shadow-sm`}
      />
    );
  }

  return (
    <div className={`${sizes[size]} rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-medium shadow-sm ring-2 ring-white`}>
      {(fallback?.charAt(0) || '?').toUpperCase()}
    </div>
  );
};

export default Avatar;
