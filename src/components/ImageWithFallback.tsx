import React, { useState } from 'react';
import { User } from 'lucide-react';

interface ImageWithFallbackProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackText?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  className = 'w-10 h-10 rounded-full object-cover',
  fallbackText,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-banner border border-banner-border text-banner-text font-bold text-xs shrink-0 ${className}`}
        aria-label={alt}
      >
        {fallbackText ? fallbackText.slice(0, 2).toUpperCase() : <User className="w-4 h-4" />}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
