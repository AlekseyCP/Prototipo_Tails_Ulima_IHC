interface TopBackHeaderProps {
  variant: 'leer' | 'crear';
  badgeIcon: string;
  badgeLabel: string;
  onBack: () => void;
}

export function TopBackHeader({ variant, badgeIcon, badgeLabel, onBack }: TopBackHeaderProps) {
  const isCrear = variant === 'crear';

  return (
    <header
      className={`relative z-30 px-page-margin py-3 flex items-center justify-between gap-gutter-sm ${
        isCrear ? 'bg-accent text-on-accent' : 'bg-light-primary text-light-on-primary'
      }`}
    >
      <button
        type="button"
        onClick={onBack}
        className={`min-h-[48px] px-2 -ml-2 rounded-full inline-flex items-center gap-1.5 transition-colors duration-state-change whitespace-nowrap shrink-0 ${
          isCrear
            ? 'text-on-accent hover:bg-light-surface/30'
            : 'text-light-on-primary hover:bg-light-secondary'
        }`}
      >
        <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
          arrow_back
        </span>
        <span className="font-label text-label-lg">Volver</span>
      </button>

      <div
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full whitespace-nowrap shrink-0 ${
          isCrear
            ? 'bg-light-surface text-on-accent-container shadow-sm'
            : 'bg-light-secondary text-light-on-secondary'
        }`}
      >
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          {badgeIcon}
        </span>
        <span className="font-label text-label-sm">{badgeLabel}</span>
      </div>
    </header>
  );
}
