import { useState } from 'react';
import { LOCAL_CAMPUS_MAP_FALLBACK, STITCH_CAMPUS_MAP_URL } from '../data/initialData';

interface CampusMapImageProps {
  alt: string;
  className?: string;
}

export function CampusMapImage({ alt, className = 'w-full h-full object-cover object-center' }: CampusMapImageProps) {
  const [src, setSrc] = useState<string>(STITCH_CAMPUS_MAP_URL);
  const [failedAll, setFailedAll] = useState(false);

  const handleError = () => {
    if (src === STITCH_CAMPUS_MAP_URL) {
      setSrc(LOCAL_CAMPUS_MAP_FALLBACK);
    } else {
      setFailedAll(true);
    }
  };

  if (failedAll) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-light-primary-container via-light-surface-container-low to-accent-container flex items-center justify-center`}
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-[40px] text-light-primary/40" aria-hidden="true">
          map
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={handleError}
      draggable={false}
      className={className}
    />
  );
}
