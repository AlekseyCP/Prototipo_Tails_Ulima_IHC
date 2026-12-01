import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { ActiveReading, api, ApiError, ReadingState, ScanResult } from '../api';
import { CampusPlace, Story } from '../types';
import { BottomTabBar, BottomTabId } from './BottomTabBar';
import { CampusMapCanvas } from './CampusMapCanvas';
import { QrScanner } from './QrScanner';
import { StoryStartCard } from './StoryStartCard';
import { TopModeHeader } from './TopModeHeader';

export type ReadingEvent =
  | { type: 'started'; place?: CampusPlace }
  | { type: 'advanced'; place: CampusPlace }
  | { type: 'finished'; story: Story; place?: CampusPlace };

interface ScanScreenProps {
  stories: Story[];
  reading: ActiveReading | null;
  completedIds: string[];
  /** QR que llegó por la URL (?qr=...) al escanear con la cámara del celular. */
  initialPayload?: string | null;
  onConsumeInitialPayload: () => void;
  /** El backend cambió el estado de lectura → la app lo guarda y va a "Mi lectura". */
  onReadingChange: (state: ReadingState, event: ReadingEvent) => void;
  onReadingStopped: () => void;
  onGoToReading: () => void;
  onNavigateTab: (tab: BottomTabId) => void;
}

type View =
  | { type: 'scanning' }
  | { type: 'loading' }
  | { type: 'result'; result: ScanResult; payload: string }
  | { type: 'error'; message: string };

export function ScanScreen({
  stories,
  reading,
  completedIds,
  initialPayload,
  onConsumeInitialPayload,
  onReadingChange,
  onReadingStopped,
  onGoToReading,
  onNavigateTab,
}: ScanScreenProps) {
  const [view, setView] = useState<View>({ type: 'scanning' });
  const [manualCode, setManualCode] = useState('');
  const [showManual, setShowManual] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const handledInitial = useRef(false);

  const processPayload = useCallback(
    async (payload: string) => {
      setView({ type: 'loading' });
      setActionError(null);
      try {
        const result = await api.scan(payload);
        if (result.kind === 'advanced') {
          onReadingChange({ reading: result.reading, completed: result.completed }, { type: 'advanced', place: result.place });
          return;
        }
        if (result.kind === 'finished') {
          onReadingChange(
            { reading: null, completed: [...completedIds, result.story.id] },
            { type: 'finished', story: result.story, place: result.place }
          );
          return;
        }
        setView({ type: 'result', result, payload });
      } catch (err) {
        const message =
          err instanceof ApiError && err.status === 404
            ? 'Este código QR no pertenece a TailsUlima. Busca los carteles de TailsUlima en los puntos del campus.'
            : err instanceof ApiError
            ? err.message
            : 'No pudimos leer el código. Inténtalo otra vez.';
        setView({ type: 'error', message });
      }
    },
    [completedIds, onReadingChange]
  );

  useEffect(() => {
    if (initialPayload && !handledInitial.current) {
      handledInitial.current = true;
      onConsumeInitialPayload();
      processPayload(initialPayload);
    }
  }, [initialPayload, onConsumeInitialPayload, processPayload]);

  const handleStart = async (story: Story, payload: string) => {
    setBusy(true);
    setActionError(null);
    try {
      const res = await api.startReading(story.id, payload);
      if (res.kind === 'finished') {
        onReadingChange({ reading: null, completed: [...completedIds, story.id] }, { type: 'finished', story: res.story });
      } else {
        onReadingChange({ reading: res.reading, completed: res.completed }, { type: 'started' });
      }
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'No se pudo empezar la historia.');
    } finally {
      setBusy(false);
    }
  };

  /** "Dejar de leer" la historia actual y ver las que empiezan aquí. */
  const handleStopAndShowHere = async (place: CampusPlace, here: Story[], payload: string) => {
    setBusy(true);
    try {
      await api.stopReading();
      onReadingStopped();
      setView({ type: 'result', result: { kind: 'start-options', place, stories: here }, payload });
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'No se pudo dejar la historia.');
    } finally {
      setBusy(false);
    }
  };

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) processPayload(manualCode.trim());
  };

  const placesWithStories = Array.from(
    new Set(stories.filter((s) => s.status === 'publicada').map((s) => s.fragments[0]?.shortPlace).filter(Boolean))
  );

  const scanAgain = () => {
    setActionError(null);
    setView({ type: 'scanning' });
  };

  return (
    <div className="min-h-screen w-full lg:flex lg:h-screen lg:overflow-hidden bg-light-surface-container-low">
      <div className="hidden lg:block lg:flex-1 lg:relative lg:h-full">
        <CampusMapCanvas
          mode="explore"
          stories={stories.filter((s) => s.status === 'publicada')}
          selectedPlaceFilter={view.type === 'result' ? view.result.place.name : null}
          onSelectLandmark={() => {}}
        />
      </div>

      <div className="min-h-screen lg:min-h-0 lg:h-full w-full max-w-[430px] lg:w-[420px] xl:w-[440px] mx-auto lg:mx-0 relative bg-light-surface flex flex-col overflow-hidden shadow-xl lg:border-l lg:border-light-outline-variant">
        <TopModeHeader mode="leer" onModeChange={() => {}} />

        <main className="flex-1 px-page-margin py-4 flex flex-col gap-gutter-md overflow-y-auto">
          {/* Aviso de lectura en curso */}
          {reading && view.type === 'scanning' && (
            <button
              type="button"
              onClick={onGoToReading}
              className="w-full text-left p-3 rounded-md bg-accent-container border border-accent/40 flex items-center gap-3"
            >
              <span className="material-symbols-outlined text-[24px] text-on-accent-container" aria-hidden="true">
                directions_walk
              </span>
              <span className="flex-1 min-w-0 flex flex-col">
                <span className="font-label text-label-sm text-on-accent-container">
                  Leyendo · parte {reading.unlockedIndex + 1} de {reading.totalFragments}
                </span>
                <span className="font-label text-label-md text-light-on-surface truncate">
                  Siguiente punto: {reading.nextPlace?.name ?? '—'}
                </span>
              </span>
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                chevron_right
              </span>
            </button>
          )}

          {(view.type === 'scanning' || view.type === 'loading') && (
            <section aria-label="Escanear código QR" className="flex flex-col gap-gutter-sm">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-md text-light-on-surface">
                  {reading ? 'Escanea el QR del siguiente punto' : 'Escanea el QR del lugar'}
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {reading
                    ? `Al llegar a ${reading.nextPlace?.name ?? 'el siguiente punto'}, escanea su código para desbloquear la siguiente parte.`
                    : 'Cada punto del campus tiene un código QR. Escanéalo para ver las historias que empiezan ahí.'}
                </p>
              </div>

              <QrScanner onDetected={processPayload} paused={view.type === 'loading'} />

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setShowManual((v) => !v)}
                  aria-expanded={showManual}
                  className="self-center min-h-[44px] px-3 font-label text-label-md text-light-primary inline-flex items-center gap-1 hover:underline"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    keyboard
                  </span>
                  ¿No puedes escanear? Escribe el código
                </button>
                {showManual && (
                  <form onSubmit={handleManualSubmit} className="flex items-center gap-2">
                    <input
                      value={manualCode}
                      onChange={(e) => setManualCode(e.target.value)}
                      placeholder="Ej.: ULIMA-CAFETERIA"
                      aria-label="Código impreso debajo del QR"
                      autoCapitalize="characters"
                      className="flex-1 min-h-[48px] px-3 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface uppercase placeholder:normal-case"
                    />
                    <button
                      type="submit"
                      disabled={!manualCode.trim() || view.type === 'loading'}
                      className="min-h-[48px] px-4 rounded-full bg-light-primary text-light-on-primary font-label text-label-md disabled:opacity-50"
                    >
                      Abrir
                    </button>
                  </form>
                )}
              </div>
            </section>
          )}

          {view.type === 'error' && (
            <section role="alert" className="flex flex-col items-center text-center gap-3 py-6">
              <span className="w-14 h-14 rounded-full bg-light-surface-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[30px] text-error" aria-hidden="true">
                  qr_code_2
                </span>
              </span>
              <h1 className="font-headline text-headline-sm text-light-on-surface">Código no reconocido</h1>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty max-w-prose">{view.message}</p>
              <ScanAgainButton onClick={scanAgain} />
            </section>
          )}

          {view.type === 'result' && (
            <ResultView
              result={view.result}
              payload={view.payload}
              completedIds={completedIds}
              busy={busy}
              placesWithStories={placesWithStories}
              onStart={handleStart}
              onStopAndShowHere={handleStopAndShowHere}
              onGoToReading={onGoToReading}
              onScanAgain={scanAgain}
            />
          )}

          {actionError && (
            <p role="alert" className="font-body text-body-md text-error text-center">
              {actionError}
            </p>
          )}
        </main>

        <BottomTabBar activeTab="scan" onSelectTab={onNavigateTab} />
      </div>
    </div>
  );
}

function ScanAgainButton({ onClick, label = 'Escanear otro QR' }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-[48px] w-full px-4 py-2.5 rounded-full bg-light-surface text-light-primary border border-light-outline-variant font-label text-label-md inline-flex items-center justify-center gap-1.5 hover:bg-light-surface-container-low transition-colors duration-state-change"
    >
      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
        qr_code_scanner
      </span>
      <span>{label}</span>
    </button>
  );
}

function PlaceHeader({ place, subtitle }: { place: CampusPlace; subtitle: string }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-md bg-light-primary text-light-on-primary">
      <span className="w-11 h-11 rounded-full bg-light-surface text-light-primary flex items-center justify-center shrink-0">
        <span className="material-symbols-outlined material-symbols-filled text-[22px]" aria-hidden="true">
          {place.icon}
        </span>
      </span>
      <div className="flex flex-col min-w-0">
        <span className="font-label text-label-sm text-light-primary-container">Estás en</span>
        <span className="font-headline text-headline-sm truncate">{place.name}</span>
        <span className="font-label text-label-sm text-light-primary-container">{subtitle}</span>
      </div>
    </div>
  );
}

interface ResultViewProps {
  result: ScanResult;
  payload: string;
  completedIds: string[];
  busy: boolean;
  placesWithStories: string[];
  onStart: (story: Story, payload: string) => void;
  onStopAndShowHere: (place: CampusPlace, here: Story[], payload: string) => void;
  onGoToReading: () => void;
  onScanAgain: () => void;
}

function ResultView({
  result,
  payload,
  completedIds,
  busy,
  placesWithStories,
  onStart,
  onStopAndShowHere,
  onGoToReading,
  onScanAgain,
}: ResultViewProps) {
  if (result.kind === 'start-options') {
    const count = result.stories.length;
    return (
      <section aria-label={`Historias que empiezan en ${result.place.name}`} className="flex flex-col gap-gutter-sm">
        <PlaceHeader
          place={result.place}
          subtitle={count === 0 ? 'Ninguna historia empieza aquí' : `${count} ${count === 1 ? 'historia empieza' : 'historias empiezan'} aquí`}
        />
        {count === 0 ? (
          <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant text-center flex flex-col gap-2">
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Todavía no hay historias que empiecen en {result.place.name}. Puede que este lugar sea parte de una
              ruta: empieza una historia en otro punto y llegarás aquí.
            </p>
            {placesWithStories.length > 0 && (
              <p className="font-label text-label-md text-light-primary">
                Hay historias que empiezan en: {placesWithStories.join(', ')}
              </p>
            )}
          </div>
        ) : (
          <>
            <h2 className="font-headline text-headline-sm text-light-on-surface pt-1">Elige una historia</h2>
            {result.stories.map((story) => (
              <StoryStartCard
                key={story.id}
                story={story}
                busy={busy}
                completed={completedIds.includes(story.id)}
                onStart={() => onStart(story, payload)}
              />
            ))}
          </>
        )}
        <ScanAgainButton onClick={onScanAgain} />
      </section>
    );
  }

  if (result.kind === 'same-place' && result.reading) {
    return (
      <section className="flex flex-col gap-gutter-sm">
        <PlaceHeader place={result.place} subtitle="Ya desbloqueaste este punto" />
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          Este es el punto donde estás leyendo «{result.reading.story.title}». Para continuar, ve a{' '}
          <strong className="text-light-on-surface">{result.reading.nextPlace?.name}</strong> y escanea su QR.
        </p>
        <button
          type="button"
          onClick={onGoToReading}
          className="min-h-[48px] w-full px-4 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            menu_book
          </span>
          Volver a mi lectura
        </button>
        <ScanAgainButton onClick={onScanAgain} />
      </section>
    );
  }

  if (result.kind === 'wrong-place' && result.reading) {
    const reading = result.reading;
    return (
      <section className="flex flex-col gap-gutter-sm">
        <PlaceHeader place={result.place} subtitle="No es el siguiente punto de tu historia" />
        <div className="p-3.5 rounded-md bg-accent-container border border-accent/40 flex gap-2.5">
          <span className="material-symbols-outlined text-[22px] text-on-accent-container shrink-0" aria-hidden="true">
            info
          </span>
          <p className="font-body text-body-md text-on-accent-container text-pretty">
            Estás leyendo «{reading.story.title}». La parte {reading.unlockedIndex + 2} está en{' '}
            <strong>{reading.nextPlace?.name}</strong>, no en {result.place.name}.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToReading}
          className="min-h-[48px] w-full px-4 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            directions_walk
          </span>
          Seguir con mi historia
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onStopAndShowHere(result.place, result.stories, payload)}
          className="min-h-[48px] w-full px-4 py-2.5 rounded-full bg-light-surface text-error border border-light-outline-variant font-label text-label-md inline-flex items-center justify-center gap-1.5 hover:bg-light-surface-container-low disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            close
          </span>
          Dejar de leer y ver historias de aquí ({result.stories.length})
        </button>
        <ScanAgainButton onClick={onScanAgain} />
      </section>
    );
  }

  return <ScanAgainButton onClick={onScanAgain} />;
}
