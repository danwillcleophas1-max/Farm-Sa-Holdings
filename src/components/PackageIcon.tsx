import { useState } from 'react';

interface PackageIconProps {
  icon?: string;
  alt?: string;
  className?: string;
  emojiClassName?: string;
  fallbackEmoji?: string;
}

export function isImageIcon(icon?: string): boolean {
  if (!icon) return false;
  return icon.startsWith('/assets/') || icon.startsWith('data:image/');
}

export function PackageIcon({
  icon,
  alt = 'Farm package icon',
  className = 'w-14 h-14 rounded-2xl',
  emojiClassName = 'text-3xl',
  fallbackEmoji = '🌾',
}: PackageIconProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (isImageIcon(icon) && !imgFailed) {
    return (
      <div
        className={`${className} bg-emerald-50 border border-emerald-200/70 overflow-hidden flex items-center justify-center shrink-0 shadow-xs`}
      >
        <img
          src={icon}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${className} bg-emerald-50 flex items-center justify-center ${emojiClassName} shrink-0`}
    >
      {icon && !isImageIcon(icon) ? icon : fallbackEmoji}
    </div>
  );
}
