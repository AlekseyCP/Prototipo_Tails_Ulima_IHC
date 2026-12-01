import { useState } from 'react';
import { CAMPUS_PLACES } from '../data/initialData';
import { Story } from '../types';
import { CampusMapCanvas } from './CampusMapCanvas';
import { CampusMapImage } from './CampusMapImage';
import { categoryIconOf, RoutePlaces } from './StoryStartCard';
import { TopBackHeader } from './TopBackHeader';

interface StoryDetailScreenProps {
  story: Story;
  /**
   * Cuántos fragmentos puede leer el usuario: todos si ya la terminó,
   * los desbloqueados si la está leyendo, 0 si aún no la empieza.
   */
  unlockedCount: number;
  isReadingThis: boolean;
  isSaved: boolean;
  onToggleSave: (storyId: string) => void;
  onBack: () => void;
  onOpenRoute: (story: Story) => void;
  onScan: () => void;
  onContinueReading: () => void;
}

export function StoryDetailScreen({
  story,
  unlockedCount,
  isReadingThis,
  isSaved,
  onToggleSave,
  onBack,
  onOpenRoute,
  onScan,
  onContinueReading,
}: StoryDetailScreenProps) {
  const [fragmentIndex, setFragmentIndex] = useState(0);

  const fragments = story.fragments;
  const totalFragments = fragments.length;
  const canRead = unlockedCount > 0;
  const currentFragment = fragments[Math.min(fragmentIndex, Math.max(0, unlockedCount - 1))] ?? fragments[0];
  const startFragment = fragments[0];
  const startPlace = CAMPUS_PLACES.find((p) => p.name === startFragment?.placeName);
  const hasNextUnlocked = fragmentIndex < unlockedCount - 1;

  return (
    <div className="min-h-screen w-full lg:flex lg:h-screen lg:overflow-hidden bg-light-surface-container-low">
      <div className="hidden lg:block lg:flex-1 lg:relative lg:h-full">
        <CampusMapCanvas
          mode="route"
          steps={fragments}
          currentStepIndex={canRead ? fragmentIndex : 0}
          onSelectStep={(idx) => idx < unlockedCount && setFragmentIndex(idx)}
        />
      </div>

      <div className="min-h-screen lg:min-h-0 lg:h-full w-full max-w-[430px] lg:w-[440px] mx-auto lg:mx-0 bg-light-surface flex flex-col justify-between shadow-xl lg:border-l lg:border-light-outline-variant">
        <TopBackHeader variant="leer" badgeIcon="menu_book" badgeLabel="Modo Leer" onBack={onBack} />

        <main className="flex-1 px-page-margin py-4 flex flex-col gap-gutter-md overflow-y-auto">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {story.isCollaborative ? 'group' : categoryIconOf(story.category)}
              </span>
              <span>{story.isCollaborative ? 'Colaborativa' : story.category}</span>
            </span>
            <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
              {canRead
                ? `Parte ${fragmentIndex + 1} de ${totalFragments}`
                : `${totalFragments} ${totalFragments === 1 ? 'parte' : 'partes'}`}
            </span>
          </div>

          <section aria-label="Información de la historia" className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
              {fragmentIndex === 0 || !canRead ? story.title : currentFragment?.title ?? story.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-light-on-surface-variant pt-1">
              <div className="inline-flex items-center gap-1.5 text-light-primary">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  person
                </span>
                <span className="font-label text-label-md">{story.author}</span>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  calendar_today
                </span>
                <span className="font-label text-label-md">{story.dateLabel}</span>
              </div>
            </div>
            <div className="pt-1">
              <RoutePlaces story={story} unlockedCount={unlockedCount} />
            </div>
          </section>

          {canRead ? (
            <article className="flex flex-col gap-3 max-w-prose">
              {currentFragment?.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={`font-body text-body-md leading-relaxed text-pretty ${
                    idx === 0 ? 'text-light-on-surface' : 'text-light-on-surface-variant'
                  }`}
                >
                  {paragraph}
                </p>
              ))}
            </article>
          ) : (
            <article className="flex flex-col gap-2 max-w-prose">
              <p className="font-body text-body-md leading-relaxed text-light-on-surface-variant line-clamp-2 text-pretty">
                {startFragment?.paragraphs[0]}
              </p>
              <p className="inline-flex items-center gap-1 font-label text-label-sm text-light-outline">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  lock
                </span>
                El resto se desbloquea escaneando el QR de cada lugar.
              </p>
            </article>
          )}

          {/* Dónde empieza la historia */}
          <section aria-label="Dónde empieza esta historia" className="mt-auto pt-2">
            <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant overflow-hidden">
              <div className="relative h-24 w-full overflow-hidden bg-light-surface-container">
                <CampusMapImage alt={`Ubicación en el mapa: ${currentFragment?.placeName ?? story.placeName}`} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5">
                  <span className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary border-2 border-light-surface shadow-md flex items-center justify-center">
                    <span className="material-symbols-outlined material-symbols-filled text-[16px]" aria-hidden="true">
                      {canRead ? currentFragment?.icon : startFragment?.icon ?? story.icon}
                    </span>
                  </span>
                </div>
              </div>
              <div className="p-3 flex items-center justify-between gap-gutter-sm">
                <div className="flex flex-col min-w-0">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {canRead ? `Parte ${fragmentIndex + 1}` : 'Empieza en'}
                  </span>
                  <span className="font-headline text-headline-sm text-light-on-surface truncate">
                    {canRead ? currentFragment?.placeName : startFragment?.placeName}
                  </span>
                  {!canRead && startPlace && (
                    <span className="font-body text-[14px] leading-snug text-light-on-surface-variant">
                      QR en: {startPlace.hint}
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm shrink-0">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    qr_code_2
                  </span>
                  <span>Con QR</span>
                </span>
              </div>
            </div>
          </section>
        </main>

        <footer className="relative z-30 bg-light-surface border-t border-light-outline-variant px-page-margin pt-3 pb-4 flex flex-col gap-2.5">
          {isReadingThis ? (
            <PrimaryButton icon="menu_book" label="Continuar mi lectura" onClick={onContinueReading} />
          ) : canRead && hasNextUnlocked ? (
            <PrimaryButton icon="arrow_forward" label="Siguiente parte" onClick={() => setFragmentIndex((i) => i + 1)} />
          ) : canRead && unlockedCount === totalFragments && totalFragments > 1 ? (
            <PrimaryButton icon="replay" label="Volver a la parte 1" onClick={() => setFragmentIndex(0)} />
          ) : (
            <PrimaryButton
              icon="qr_code_scanner"
              label={`Escanear QR en ${startFragment?.shortPlace ?? 'el punto de inicio'}`}
              onClick={onScan}
            />
          )}

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => onOpenRoute(story)}
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-full bg-light-surface text-light-primary border border-light-outline-variant font-label text-label-md inline-flex items-center justify-center gap-1.5 whitespace-nowrap hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                route
              </span>
              <span>Ver recorrido</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(story.id)}
              aria-pressed={isSaved}
              className={`shrink-0 min-h-[48px] px-4 py-2.5 rounded-full border font-label text-label-md inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors duration-state-change ${
                isSaved
                  ? 'bg-accent-container text-on-accent-container border-accent/40'
                  : 'bg-light-surface text-light-primary border-light-outline-variant hover:bg-light-surface-container-low'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {isSaved ? 'bookmark' : 'bookmark_border'}
              </span>
              <span>{isSaved ? 'Guardado' : 'Guardar'}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

function PrimaryButton({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-[48px] w-full px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-sm hover:opacity-95 active:scale-[0.98] transition-transform duration-state-change"
    >
      <span>{label}</span>
      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
        {icon}
      </span>
    </button>
  );
}
