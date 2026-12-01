import { useEffect, useRef, useState } from 'react';
import { ActiveReading } from '../api';
import { CAMPUS_PLACES } from '../data/initialData';
import { Story, StoryFragment } from '../types';
import { BottomTabBar, BottomTabId } from './BottomTabBar';
import { CampusMapCanvas } from './CampusMapCanvas';
import { categoryIconOf } from './StoryStartCard';
import { TopModeHeader } from './TopModeHeader';

interface ReadingScreenProps {
  reading: ActiveReading | null;
  /** Historia recién terminada (se muestra completa con un mensaje de cierre). */
  finishedStory: Story | null;
  completedStories: Story[];
  /** Mensaje breve tras escanear (p. ej. "Desbloqueaste la parte 2"). */
  toast: string | null;
  onDismissToast: () => void;
  onScan: () => void;
  onStopReading: () => Promise<void>;
  onOpenStory: (story: Story) => void;
  onNavigateTab: (tab: BottomTabId) => void;
}

export function ReadingScreen({
  reading,
  finishedStory,
  completedStories,
  toast,
  onDismissToast,
  onScan,
  onStopReading,
  onOpenStory,
  onNavigateTab,
}: ReadingScreenProps) {
  const [confirmStop, setConfirmStop] = useState(false);
  const [stopping, setStopping] = useState(false);
  const latestRef = useRef<HTMLElement>(null);

  const story = reading?.story ?? finishedStory;
  const unlockedCount = reading ? reading.unlockedIndex + 1 : finishedStory ? finishedStory.fragments.length : 0;
  const unlocked = story ? story.fragments.slice(0, unlockedCount) : [];
  const nextFragment = reading ? reading.story.fragments[reading.unlockedIndex + 1] : undefined;
  const nextPlace = reading?.nextPlace ?? null;

  // Al desbloquear una parte nueva (de la 2 en adelante), llevarla a la vista.
  useEffect(() => {
    if (unlockedCount > 1) latestRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [unlockedCount, story?.id]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onDismissToast, 4000);
    return () => clearTimeout(t);
  }, [toast, onDismissToast]);

  const handleStop = async () => {
    setStopping(true);
    try {
      await onStopReading();
      setConfirmStop(false);
    } finally {
      setStopping(false);
    }
  };

  const mapSteps: StoryFragment[] = story?.fragments ?? [];

  return (
    <div className="min-h-screen w-full lg:flex lg:h-screen lg:overflow-hidden bg-light-surface-container-low">
      <div className="hidden lg:block lg:flex-1 lg:relative lg:h-full">
        {story ? (
          <CampusMapCanvas
            mode="route"
            steps={mapSteps}
            currentStepIndex={reading ? reading.unlockedIndex + 1 : mapSteps.length - 1}
            onSelectStep={() => {}}
          />
        ) : (
          <CampusMapCanvas mode="explore" stories={[]} selectedPlaceFilter={null} onSelectLandmark={() => {}} />
        )}
      </div>

      <div className="min-h-screen lg:min-h-0 lg:h-full w-full max-w-[430px] lg:w-[420px] xl:w-[440px] mx-auto lg:mx-0 relative bg-light-surface flex flex-col overflow-hidden shadow-xl lg:border-l lg:border-light-outline-variant">
        <TopModeHeader mode="leer" onModeChange={() => {}} />

        {toast && (
          <div role="status" aria-live="polite" className="absolute top-16 inset-x-page-margin z-40 flex justify-center">
            <button
              type="button"
              onClick={onDismissToast}
              className="px-4 py-2.5 rounded-full bg-success text-on-success shadow-lg font-label text-label-md inline-flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                lock_open
              </span>
              {toast}
            </button>
          </div>
        )}

        <main className="flex-1 px-page-margin py-4 flex flex-col gap-gutter-md overflow-y-auto">
          {!story ? (
            <EmptyReading completedStories={completedStories} onScan={onScan} onOpenStory={onOpenStory} />
          ) : (
            <>
              {/* Encabezado de la historia */}
              <section aria-label="Historia en lectura" className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      {categoryIconOf(story.category)}
                    </span>
                    {story.category}
                  </span>
                  <span className="font-label text-label-md text-light-primary tabular-nums">
                    {finishedStory ? 'Completada' : `Parte ${unlockedCount} de ${story.fragments.length}`}
                  </span>
                </div>
                <h1 className="font-headline text-headline-md text-light-on-surface text-balance">{story.title}</h1>
                <span className="inline-flex items-center gap-1 text-light-primary font-label text-label-md">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    person
                  </span>
                  {story.author}
                </span>
                <div
                  className="grid gap-1.5 pt-1"
                  style={{ gridTemplateColumns: `repeat(${story.fragments.length}, minmax(0, 1fr))` }}
                  aria-hidden="true"
                >
                  {story.fragments.map((f, idx) => (
                    <span
                      key={f.id}
                      className={`h-1.5 rounded-full ${idx < unlockedCount ? 'bg-light-primary' : 'bg-light-outline-variant'}`}
                    />
                  ))}
                </div>
              </section>

              {/* Fragmentos desbloqueados */}
              {unlocked.map((frag, idx) => {
                const isLatest = idx === unlocked.length - 1;
                return (
                  <article
                    key={frag.id}
                    ref={isLatest ? latestRef : undefined}
                    className={`scroll-mt-4 p-3.5 rounded-md border flex flex-col gap-2 ${
                      isLatest && !finishedStory
                        ? 'bg-light-surface border-light-primary shadow-sm'
                        : 'bg-light-surface-container-low border-light-outline-variant'
                    }`}
                  >
                    <header className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary">
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          {frag.icon}
                        </span>
                        Parte {idx + 1} · {frag.placeName}
                      </span>
                      {isLatest && !finishedStory && (
                        <span className="px-2 py-0.5 rounded-full bg-success text-on-success font-label text-label-sm">Nueva</span>
                      )}
                    </header>
                    {idx > 0 && frag.title && (
                      <h2 className="font-headline text-headline-sm text-light-on-surface text-balance">{frag.title}</h2>
                    )}
                    {frag.paragraphs.map((p, pIdx) => (
                      <p key={pIdx} className="font-body text-body-md text-light-on-surface leading-relaxed text-pretty">
                        {p}
                      </p>
                    ))}
                  </article>
                );
              })}

              {/* Siguiente punto (bloqueado hasta escanear su QR) */}
              {reading && nextFragment && (
                <section
                  aria-label="Siguiente punto de la historia"
                  className="p-3.5 rounded-md bg-accent-container border border-accent/50 flex flex-col gap-2.5"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-11 h-11 rounded-full bg-accent text-on-accent flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                        lock
                      </span>
                    </span>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-label text-label-sm text-on-accent-container">
                        Para continuar con la parte {reading.unlockedIndex + 2}
                      </span>
                      <span className="font-headline text-headline-sm text-light-on-surface">
                        Ve a {nextPlace?.name ?? nextFragment.placeName}
                      </span>
                      {nextPlace?.hint && (
                        <span className="font-body text-[14px] leading-snug text-on-accent-container">
                          Busca el QR en: {nextPlace.hint}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onScan}
                    className="min-h-[48px] w-full px-4 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 active:scale-[0.98] transition-transform duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      qr_code_scanner
                    </span>
                    Llegué: escanear QR
                  </button>
                  {reading.story.fragments.length > reading.unlockedIndex + 2 && (
                    <p className="font-label text-label-sm text-on-accent-container">
                      Después:{' '}
                      {reading.story.fragments
                        .slice(reading.unlockedIndex + 2)
                        .map((f) => CAMPUS_PLACES.find((p) => p.name === f.placeName)?.shortLabel ?? f.shortPlace)
                        .join(' → ')}
                    </p>
                  )}
                </section>
              )}

              {finishedStory && (
                <section className="p-4 rounded-md bg-light-primary text-light-on-primary flex flex-col items-center text-center gap-2">
                  <span className="material-symbols-outlined material-symbols-filled text-[36px] text-accent" aria-hidden="true">
                    celebration
                  </span>
                  <h2 className="font-headline text-headline-sm">¡Terminaste la historia!</h2>
                  <p className="font-body text-body-md text-light-primary-container text-pretty">
                    Recorriste los {finishedStory.fragments.length} puntos. Escanea el QR de cualquier lugar para
                    empezar otra historia.
                  </p>
                  <button
                    type="button"
                    onClick={onScan}
                    className="mt-1 min-h-[48px] px-5 rounded-full bg-light-surface text-light-primary font-label text-label-lg inline-flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      qr_code_scanner
                    </span>
                    Empezar otra historia
                  </button>
                </section>
              )}
            </>
          )}
        </main>

        {reading && (
          <footer className="relative z-30 bg-light-surface border-t border-light-outline-variant px-page-margin pt-2.5 pb-3">
            <button
              type="button"
              onClick={() => setConfirmStop(true)}
              className="min-h-[44px] w-full px-4 rounded-full bg-light-surface text-error border border-light-outline-variant font-label text-label-md inline-flex items-center justify-center gap-1.5 hover:bg-light-surface-container-low"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
              Dejar de leer
            </button>
          </footer>
        )}

        <BottomTabBar activeTab="reading" onSelectTab={onNavigateTab} />
      </div>

      {confirmStop && reading && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="stop-title"
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full max-w-[430px] bg-light-surface rounded-t-xl sm:rounded-xl shadow-2xl p-5 flex flex-col gap-3">
            <h2 id="stop-title" className="font-headline text-headline-sm text-light-on-surface">
              ¿Dejar de leer esta historia?
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Perderás tu avance en «{reading.story.title}» y empezarás de cero. Luego puedes escanear el QR de
              cualquier lugar para elegir otra historia.
            </p>
            <div className="grid grid-cols-2 gap-gutter-sm pt-1">
              <button
                type="button"
                onClick={() => setConfirmStop(false)}
                className="min-h-[48px] rounded-full bg-light-surface text-light-primary border border-light-outline-variant font-label text-label-md"
              >
                Seguir leyendo
              </button>
              <button
                type="button"
                disabled={stopping}
                onClick={handleStop}
                className="min-h-[48px] rounded-full bg-error text-on-error font-label text-label-md disabled:opacity-60"
              >
                Dejar de leer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyReading({
  completedStories,
  onScan,
  onOpenStory,
}: {
  completedStories: Story[];
  onScan: () => void;
  onOpenStory: (story: Story) => void;
}) {
  return (
    <>
      <section className="flex flex-col items-center text-center gap-3 py-6">
        <span className="w-16 h-16 rounded-full bg-light-primary-container text-light-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-[34px]" aria-hidden="true">
            qr_code_scanner
          </span>
        </span>
        <h1 className="font-headline text-headline-md text-light-on-surface">No estás leyendo ninguna historia</h1>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose">
          Escanea el código QR de cualquier punto del campus para ver las historias que empiezan ahí.
        </p>
        <button
          type="button"
          onClick={onScan}
          className="min-h-[48px] px-6 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center gap-1.5 shadow-sm"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            qr_code_scanner
          </span>
          Escanear QR
        </button>
      </section>

      <section className="flex flex-col gap-2.5">
        <h2 className="font-headline text-headline-sm text-light-on-surface">Historias que terminaste</h2>
        {completedStories.length === 0 ? (
          <p className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface-variant text-center">
            Aquí aparecerán las historias que recorras completas.
          </p>
        ) : (
          completedStories.map((story) => (
            <button
              key={story.id}
              type="button"
              onClick={() => onOpenStory(story)}
              className="w-full text-left p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant hover:bg-light-surface-container flex items-center justify-between gap-3"
            >
              <span className="min-w-0 flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-success inline-flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    check_circle
                  </span>
                  Completada · {story.fragments.length} partes
                </span>
                <span className="font-headline text-headline-sm text-light-on-surface truncate">{story.title}</span>
              </span>
              <span className="material-symbols-outlined text-light-primary shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </button>
          ))
        )}
      </section>
    </>
  );
}
