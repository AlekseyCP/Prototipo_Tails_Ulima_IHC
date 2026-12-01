import { useState } from 'react';
import { Story } from '../types';
import { BottomTabBar, BottomTabId } from './BottomTabBar';
import { CampusMapCanvas } from './CampusMapCanvas';

interface ProfileScreenProps {
  pseudonym: string;
  stories: Story[];
  savedIds: string[];
  onChangePseudonym: (nextHandle: string) => void;
  onOpenStory: (story: Story) => void;
  onReplayOnboarding: () => void;
  onNavigateTab: (tab: BottomTabId) => void;
  completedCount: number;
  isReading: boolean;
  onOpenQrCodes: () => void;
  onResetDemo: () => Promise<void>;
}

export function ProfileScreen({
  pseudonym,
  stories,
  savedIds,
  onChangePseudonym,
  onOpenStory,
  onReplayOnboarding,
  onNavigateTab,
  completedCount,
  isReading,
  onOpenQrCodes,
  onResetDemo,
}: ProfileScreenProps) {
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(pseudonym);
  const [resetState, setResetState] = useState<'idle' | 'confirm' | 'working' | 'done'>('idle');

  const savedStories = stories.filter((s) => savedIds.includes(s.id));

  const handleReset = async () => {
    setResetState('working');
    try {
      await onResetDemo();
      setResetState('done');
    } catch {
      setResetState('idle');
    }
  };

  const handleSavePseudonym = () => {
    const cleaned = draftName.trim();
    if (!cleaned) return;
    const formatted = cleaned.startsWith('@') ? cleaned : `@${cleaned}`;
    onChangePseudonym(formatted);
    setDraftName(formatted);
    setEditingName(false);
  };

  return (
    <div className="min-h-screen w-full lg:flex lg:h-screen lg:overflow-hidden bg-light-surface-container-low">
      <div className="hidden lg:block lg:flex-1 lg:relative lg:h-full">
        <CampusMapCanvas
          mode="explore"
          stories={savedStories.length > 0 ? savedStories : stories}
          selectedPlaceFilter={null}
          onSelectLandmark={() => {}}
          onSelectStoryPin={onOpenStory}
        />
      </div>

      <div className="min-h-screen lg:min-h-0 lg:h-full w-full max-w-[430px] lg:w-[440px] mx-auto lg:mx-0 bg-light-surface flex flex-col justify-between shadow-xl lg:border-l lg:border-light-outline-variant">
        {/* Navy Top Bar */}
        <header className="relative z-30 bg-light-primary text-light-on-primary px-page-margin py-3.5 flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-xs">
            <span
              className="material-symbols-outlined material-symbols-filled text-[22px]"
              aria-hidden="true"
            >
              person
            </span>
            <h1 className="font-headline text-headline-md tracking-tight">Perfil</h1>
          </div>

          <button
            type="button"
            onClick={onReplayOnboarding}
            className="min-h-[44px] px-3 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm inline-flex items-center gap-1 hover:opacity-95"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              help
            </span>
            <span>Guía</span>
          </button>
        </header>

        <main className="flex-1 px-page-margin py-4 flex flex-col gap-gutter-md overflow-y-auto">
          {/* Pseudonym Identity Card */}
          <section className="p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-headline-sm shrink-0">
                  {pseudonym.replace('@', '').slice(0, 2).toUpperCase()}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="font-headline text-headline-sm text-light-on-surface truncate">
                    {pseudonym}
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Seudónimo activo en el campus
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraftName(pseudonym);
                  setEditingName((v) => !v);
                }}
                className="min-h-[44px] px-3 rounded-full bg-light-surface border border-light-outline-variant text-light-primary font-label text-label-sm inline-flex items-center gap-1 shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  edit
                </span>
                <span>Cambiar</span>
              </button>
            </div>

            {editingName && (
              <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant">
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={24}
                  aria-label="Nuevo seudónimo"
                  className="flex-1 min-h-[44px] px-3 rounded-sm bg-light-surface border border-light-outline-variant font-body text-body-md text-light-on-surface"
                />
                <button
                  type="button"
                  onClick={handleSavePseudonym}
                  className="min-h-[44px] px-4 rounded-full bg-light-primary text-light-on-primary font-label text-label-md shrink-0"
                >
                  Guardar
                </button>
              </div>
            )}
          </section>

          {/* Summary Metrics */}
          <section
            aria-label="Resumen de actividad"
            className="grid grid-cols-3 gap-gutter-sm"
          >
            <div className="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant text-center">
              <p className="font-headline text-headline-md text-light-primary tabular-nums">
                {completedCount}
              </p>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Completadas
              </p>
            </div>
            <div className="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant text-center">
              <p className="font-headline text-headline-md text-accent tabular-nums">
                {isReading ? 1 : 0}
              </p>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                En curso
              </p>
            </div>
            <div className="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant text-center">
              <p className="font-headline text-headline-md text-success tabular-nums">
                {savedStories.length}
              </p>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Guardadas
              </p>
            </div>
          </section>

          {/* Saved Stories List */}
          <section className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Historias guardadas
              </h2>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {savedStories.length}
              </span>
            </div>

            {savedStories.length === 0 ? (
              <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant text-center">
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Aún no has guardado historias. Toca «Guardar» mientras lees una para tenerla aquí.
                </p>
              </div>
            ) : (
              savedStories.map((story) => (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => onOpenStory(story)}
                  className="w-full text-left p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-light-primary">
                      {story.placeName} · {story.category}
                    </span>
                    <span className="font-headline text-headline-sm text-light-on-surface truncate">
                      {story.title}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {story.author}
                    </span>
                  </div>
                  <span className="material-symbols-outlined text-light-primary shrink-0" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              ))
            )}
          </section>

          {/* Herramientas para las pruebas de usabilidad */}
          <section aria-label="Herramientas para las pruebas" className="flex flex-col gap-2.5 pt-2 border-t border-light-outline-variant">
            <h2 className="font-headline text-headline-sm text-light-on-surface">Para las pruebas</h2>
            <button
              type="button"
              onClick={onOpenQrCodes}
              className="w-full text-left p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant hover:bg-light-surface-container flex items-center gap-3"
            >
              <span className="material-symbols-outlined text-[24px] text-light-primary" aria-hidden="true">
                qr_code_2
              </span>
              <span className="flex-1 min-w-0 flex flex-col">
                <span className="font-label text-label-md text-light-on-surface">Códigos QR del campus</span>
                <span className="font-label text-label-sm text-light-on-surface-variant">Ver e imprimir los QR de cada punto</span>
              </span>
              <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                chevron_right
              </span>
            </button>

            {resetState === 'confirm' ? (
              <div className="p-3.5 rounded-md bg-light-surface-container-low border border-error/40 flex flex-col gap-2">
                <p className="font-body text-body-md text-light-on-surface text-pretty">
                  Se borrará el avance de lectura de todos los dispositivos y se restaurarán las historias de
                  ejemplo. Úsalo entre un participante y otro.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setResetState('idle')}
                    className="min-h-[44px] rounded-full bg-light-surface border border-light-outline-variant text-light-primary font-label text-label-md"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="min-h-[44px] rounded-full bg-error text-on-error font-label text-label-md"
                  >
                    Reiniciar
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={resetState === 'working'}
                onClick={() => setResetState('confirm')}
                className="w-full text-left p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant hover:bg-light-surface-container flex items-center gap-3 disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[24px] text-error" aria-hidden="true">
                  restart_alt
                </span>
                <span className="flex-1 min-w-0 flex flex-col">
                  <span className="font-label text-label-md text-light-on-surface">Reiniciar datos de prueba</span>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {resetState === 'done' ? 'Listo: datos restaurados.' : 'Deja la app como nueva para el siguiente participante'}
                  </span>
                </span>
              </button>
            )}
          </section>
        </main>

        <BottomTabBar activeTab="profile" onSelectTab={onNavigateTab} />
      </div>
    </div>
  );
}
