import { useEffect, useState } from 'react';
import { Shirt } from 'lucide-react';
import { getRecoloredGarmentUrl } from '../utils/garmentRecolor';

interface GarmentImageProps {
  src: string;
  alt: string;
  dyeHex?: string;
  className?: string;
  style?: React.CSSProperties;
  draggable?: boolean;
}

export function GarmentImage({
  src,
  alt,
  dyeHex = '#FFFFFF',
  className = '',
  style,
  draggable = false,
}: GarmentImageProps) {
  const [resolvedSrc, setResolvedSrc] = useState<string>(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let active = true;
    setHasError(false);

    if (dyeHex.toUpperCase() === '#FFFFFF') {
      setResolvedSrc(src);
      return;
    }

    getRecoloredGarmentUrl(src, dyeHex).then((url) => {
      if (active) {
        setResolvedSrc(url);
      }
    });

    return () => {
      active = false;
    };
  }, [src, dyeHex]);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#E8E6E0] text-stone-600 p-4 text-center select-none ${className}`}
        style={style}
        aria-label={alt}
      >
        <Shirt className="w-8 h-8 mb-2 opacity-60" strokeWidth={1.5} />
        <span className="text-xs font-medium leading-snug max-w-[14ch]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      draggable={draggable}
      onError={() => setHasError(true)}
      className={`select-none ${className}`}
      style={style}
    />
  );
}
