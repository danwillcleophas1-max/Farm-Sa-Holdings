import { useState } from 'react';
import { ExternalLink } from 'lucide-react';

export function WhatsAppIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M16.01 3.2C8.95 3.2 3.2 8.95 3.2 16.01c0 2.26.6 4.47 1.72 6.41L3.1 29.06l6.8-1.78a12.76 12.76 0 0 0 6.11 1.56h.01c7.06 0 12.8-5.75 12.8-12.81 0-3.42-1.33-6.64-3.75-9.06A12.73 12.73 0 0 0 16.01 3.2Zm7.46 18.18c-.31.88-1.82 1.69-2.53 1.79-.65.1-1.47.14-2.38-.15-.55-.18-1.26-.41-2.16-.8-3.8-1.64-6.28-5.48-6.47-5.74-.19-.25-1.54-2.05-1.54-3.91 0-1.86.97-2.77 1.32-3.15.35-.38.76-.48 1.01-.48.25 0 .5 0 .72.01.23.01.54-.09.85.65.31.76 1.07 2.62 1.17 2.81.09.19.16.41.03.66-.13.25-.19.41-.38.63-.19.22-.4.49-.57.66-.19.19-.38.39-.16.77.22.38.98 1.61 2.1 2.61 1.44 1.29 2.66 1.69 3.04 1.88.38.19.6.16.82-.1.22-.25.95-1.1 1.2-1.48.25-.38.5-.31.85-.19.35.13 2.21 1.04 2.59 1.23.38.19.63.28.72.44.1.16.1.91-.21 1.79Z"
      />
    </svg>
  );
}

export function TelegramIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M27.64 5.56 3.74 14.78c-1.63.65-1.62 1.56-.3 1.97l6.13 1.91 14.19-8.95c.67-.41 1.29-.19.78.26L13.04 20.35l-.44 6.46c.64 0 .92-.29 1.28-.64l3.08-2.99 6.41 4.74c1.18.65 2.03.32 2.32-1.09l4.2-19.8c.43-1.72-.66-2.5-2.25-1.47Z"
      />
    </svg>
  );
}

interface SupportIconLinksProps {
  whatsappUrl?: string;
  telegramUrl?: string;
  onUnavailable?: (platform: 'WhatsApp' | 'Telegram') => void;
}

export function SupportHeaderIcons({
  whatsappUrl,
  telegramUrl,
  onUnavailable,
}: SupportIconLinksProps) {
  const cleanWa = whatsappUrl?.trim() || '';
  const cleanTg = telegramUrl?.trim() || '';

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      {cleanWa ? (
        <a
          href={cleanWa}
          target="_blank"
          rel="noopener noreferrer"
          title="Join WhatsApp Support Group"
          aria-label="Join WhatsApp Support Group"
          className="w-9 h-9 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white flex items-center justify-center shadow-xs transition-transform active:scale-95"
        >
          <WhatsAppIcon className="w-5 h-5" />
        </a>
      ) : (
        <button
          type="button"
          onClick={() => onUnavailable?.('WhatsApp')}
          title="WhatsApp Support Group"
          aria-label="WhatsApp Support Group"
          className="w-9 h-9 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white flex items-center justify-center shadow-xs transition-transform active:scale-95"
        >
          <WhatsAppIcon className="w-5 h-5" />
        </button>
      )}

      {cleanTg ? (
        <a
          href={cleanTg}
          target="_blank"
          rel="noopener noreferrer"
          title="Join Telegram Support Group"
          aria-label="Join Telegram Support Group"
          className="w-9 h-9 rounded-xl bg-[#229ED9] hover:bg-[#1c8cc2] text-white flex items-center justify-center shadow-xs transition-transform active:scale-95"
        >
          <TelegramIcon className="w-5 h-5" />
        </a>
      ) : (
        <button
          type="button"
          onClick={() => onUnavailable?.('Telegram')}
          title="Telegram Support Group"
          aria-label="Telegram Support Group"
          className="w-9 h-9 rounded-xl bg-[#229ED9] hover:bg-[#1c8cc2] text-white flex items-center justify-center shadow-xs transition-transform active:scale-95"
        >
          <TelegramIcon className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

interface SupportGroupsCardProps {
  whatsappUrl?: string;
  telegramUrl?: string;
  onUnavailable?: (platform: 'WhatsApp' | 'Telegram') => void;
}

export function SupportGroupsCard({
  whatsappUrl,
  telegramUrl,
  onUnavailable,
}: SupportGroupsCardProps) {
  const [notice, setNotice] = useState('');
  const cleanWa = whatsappUrl?.trim() || '';
  const cleanTg = telegramUrl?.trim() || '';

  function handleMissing(platform: 'WhatsApp' | 'Telegram') {
    const msg = `${platform} support group link has not been published by Admin yet.`;
    setNotice(msg);
    onUnavailable?.(platform);
    setTimeout(() => {
      setNotice((prev) => (prev === msg ? '' : prev));
    }, 3200);
  }

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Official Support Groups</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Join our WhatsApp & Telegram communities for live assistance
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {cleanWa ? (
          <a
            href={cleanWa}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] px-3.5 rounded-2xl bg-[#25D366]/10 hover:bg-[#25D366]/18 border border-[#25D366]/30 text-slate-900 flex items-center justify-between gap-2 transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0">
                <WhatsAppIcon className="w-4.5 h-4.5" />
              </span>
              <span className="text-xs sm:text-sm font-bold truncate">WhatsApp</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </a>
        ) : (
          <button
            type="button"
            onClick={() => handleMissing('WhatsApp')}
            className="min-h-[48px] px-3.5 rounded-2xl bg-[#25D366]/10 hover:bg-[#25D366]/18 border border-[#25D366]/30 text-slate-900 flex items-center justify-between gap-2 transition-colors text-left"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0">
                <WhatsAppIcon className="w-4.5 h-4.5" />
              </span>
              <span className="text-xs sm:text-sm font-bold truncate">WhatsApp</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>
        )}

        {cleanTg ? (
          <a
            href={cleanTg}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] px-3.5 rounded-2xl bg-[#229ED9]/10 hover:bg-[#229ED9]/18 border border-[#229ED9]/30 text-slate-900 flex items-center justify-between gap-2 transition-colors"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-[#229ED9] text-white flex items-center justify-center shrink-0">
                <TelegramIcon className="w-4.5 h-4.5" />
              </span>
              <span className="text-xs sm:text-sm font-bold truncate">Telegram</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </a>
        ) : (
          <button
            type="button"
            onClick={() => handleMissing('Telegram')}
            className="min-h-[48px] px-3.5 rounded-2xl bg-[#229ED9]/10 hover:bg-[#229ED9]/18 border border-[#229ED9]/30 text-slate-900 flex items-center justify-between gap-2 transition-colors text-left"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-[#229ED9] text-white flex items-center justify-center shrink-0">
                <TelegramIcon className="w-4.5 h-4.5" />
              </span>
              <span className="text-xs sm:text-sm font-bold truncate">Telegram</span>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          </button>
        )}
      </div>

      {notice && (
        <p className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
          {notice}
        </p>
      )}
    </section>
  );
}
