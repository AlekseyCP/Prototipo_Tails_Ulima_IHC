import { ENABLE_CREATION } from '../config';

interface TopModeHeaderProps {
  mode: 'leer' | 'crear';
  onModeChange: (mode: 'leer' | 'crear') => void;
  onLogoClick?: () => void;
}

export function TopModeHeader({ mode, onModeChange, onLogoClick }: TopModeHeaderProps) {
  const isCrear = mode === 'crear';

  return (
    <header
      id="mode-header"
      className={`relative z-30 px-page-margin pt-3 pb-3 transition-colors duration-state-change ${
        isCrear ? 'bg-accent text-on-accent' : 'bg-light-primary text-light-on-primary'
      }`}
    >
      <div className="flex items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-gutter-xs min-h-[44px] -ml-1 px-1 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-surface whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            {isCrear ? 'edit_location_alt' : 'auto_stories'}
          </span>
          <span className="font-headline text-headline-sm tracking-tight">TailsUlima</span>
        </button>

        {!ENABLE_CREATION ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm whitespace-nowrap">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              qr_code_2
            </span>
            Historias con QR
          </span>
        ) : (
        <div className="shrink-0">
          <div
            role="tablist"
            aria-label="Modo de la aplicación"
            className="grid grid-cols-2 p-1 rounded-full bg-light-surface shadow-sm"
          >
            <button
              role="tab"
              aria-selected={!isCrear}
              type="button"
              onClick={() => onModeChange('leer')}
              className={`min-h-[44px] px-4 rounded-full font-label text-label-md inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                !isCrear
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                menu_book
              </span>
              <span>Leer</span>
            </button>

            <button
              role="tab"
              aria-selected={isCrear}
              type="button"
              onClick={() => onModeChange('crear')}
              className={`min-h-[44px] px-4 rounded-full font-label text-label-md inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                isCrear
                  ? 'bg-accent text-on-accent'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                edit_location_alt
              </span>
              <span>Crear</span>
            </button>
          </div>
        </div>
        )}
      </div>
    </header>
  );
}
