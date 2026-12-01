import { useState } from 'react';
import { Story, StoryFragment } from '../types';
import { CampusMapCanvas } from './CampusMapCanvas';
import { TopBackHeader } from './TopBackHeader';

interface RouteViewScreenProps {
  story: Story;
  /** Fragmentos desbloqueados con QR; el texto de los demás se oculta. */
  unlockedCount: number;
  onBack: () => void;
}

export function RouteViewScreen({ story, unlockedCount, onBack }: RouteViewScreenProps) {
  // El recorrido son los mismos fragmentos que se desbloquean con cada QR.
  const steps: StoryFragment[] =
    story.fragments.length > 0
      ? story.fragments
      : [
          {
            id: `${story.id}-step-1`,
            placeName: story.placeName,
            shortPlace: story.shortPlace,
            icon: story.icon,
            x: story.x,
            y: story.y,
            title: story.title,
            paragraphs: ['Historia anclada en este punto del campus.'],
          },
        ];

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const isLocked = currentStepIndex >= unlockedCount;

  const activeStep = steps[currentStepIndex] ?? steps[0];
  const totalSteps = steps.length;

  return (
    <div className="min-h-screen w-full lg:flex lg:h-screen lg:overflow-hidden bg-light-surface-container-low">
      {/* Desktop Left Route Map */}
      <div className="hidden lg:block lg:flex-1 lg:relative lg:h-full">
        <CampusMapCanvas
          mode="route"
          steps={steps}
          currentStepIndex={currentStepIndex}
          onSelectStep={setCurrentStepIndex}
        />
      </div>

      <div className="min-h-screen lg:min-h-0 lg:h-full w-full max-w-[430px] lg:w-[440px] mx-auto lg:mx-0 bg-light-surface flex flex-col justify-between overflow-hidden shadow-xl lg:border-l lg:border-light-outline-variant">
        <TopBackHeader
          variant="leer"
          badgeIcon="route"
          badgeLabel="Ruta · Modo Leer"
          onBack={onBack}
        />

        <main className="relative flex-1 flex flex-col justify-between min-h-[700px] lg:min-h-0">
          {/* Top Half Mobile Map with Numbered Route */}
          <div className="relative h-[360px] w-full shrink-0 lg:hidden">
            <CampusMapCanvas
              mode="route"
              steps={steps}
              currentStepIndex={currentStepIndex}
              onSelectStep={setCurrentStepIndex}
            />
          </div>

          {/* Bottom Sheet / Desktop Route Panel */}
          <section
            aria-label="Fragmento actual de la ruta"
            className="relative z-30 -mt-6 lg:mt-0 flex-1 bg-light-surface rounded-t-xl lg:rounded-none shadow-2xl lg:shadow-none border-t lg:border-t-0 border-light-outline-variant px-page-margin pt-3 pb-5 flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex flex-col gap-3">
              {/* Drag Handle */}
              <div className="flex justify-center lg:hidden">
                <div className="w-10 h-1.5 rounded-full bg-light-outline-variant" aria-hidden="true" />
              </div>

              {/* Progress Indicator: "Paso X de Y" + Segmented Progress Bar */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-container text-on-accent-container font-label text-label-md">
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      {activeStep.icon}
                    </span>
                    <span>{activeStep.placeName}</span>
                  </span>
                  <span className="font-label text-label-md text-light-primary tabular-nums">
                    Paso {currentStepIndex + 1} de {totalSteps}
                  </span>
                </div>

                {/* Segmented Progress Bar */}
                <div
                  className="grid gap-1.5"
                  style={{ gridTemplateColumns: `repeat(${totalSteps}, minmax(0, 1fr))` }}
                  aria-hidden="true"
                >
                  {steps.map((s, idx) => (
                    <span
                      key={s.id}
                      className={`h-1.5 rounded-full transition-colors duration-state-change ${
                        idx === currentStepIndex
                          ? 'bg-accent'
                          : idx < currentStepIndex
                          ? 'bg-light-primary'
                          : 'bg-light-outline-variant'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Desktop clickable step pills for quick jump */}
              <div className="hidden lg:flex flex-wrap gap-1.5 pt-1">
                {steps.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setCurrentStepIndex(idx)}
                    className={`min-h-[40px] px-3 py-1 rounded-full font-label text-label-sm border transition-colors ${
                      idx === currentStepIndex
                        ? 'bg-accent text-on-accent border-accent'
                        : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant hover:text-light-primary'
                    }`}
                  >
                    {idx + 1}. {s.shortPlace}
                  </button>
                ))}
              </div>

              {/* Fragment Title & Text */}
              <div className="flex flex-col gap-2 pt-1">
                {isLocked ? (
                  <div className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-[22px] text-light-outline shrink-0" aria-hidden="true">
                      lock
                    </span>
                    <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                      Parte bloqueada. Escanea el QR en <strong className="text-light-on-surface">{activeStep.placeName}</strong>{" "}
                      {currentStepIndex === 0 ? "para empezar esta historia." : "durante tu lectura para desbloquearla."}
                    </p>
                  </div>
                ) : (
                  <>
                    <h1 className="font-headline text-headline-md text-light-on-surface text-balance">
                      {activeStep.title}
                    </h1>
                    {activeStep.paragraphs.map((p, idx) => (
                      <p
                        key={idx}
                        className="font-body text-body-md text-light-on-surface-variant leading-relaxed text-pretty"
                      >
                        {p}
                      </p>
                    ))}
                  </>
                )}
              </div>
            </div>

            {/* Large Anterior / Siguiente Buttons */}
            <div className="grid grid-cols-2 gap-gutter-sm pt-2">
              <button
                type="button"
                disabled={currentStepIndex === 0}
                onClick={() => setCurrentStepIndex((i) => Math.max(0, i - 1))}
                className="min-h-[48px] px-4 py-3 rounded-full bg-light-surface text-light-primary border border-light-outline-variant font-label text-label-lg inline-flex items-center justify-center gap-1.5 hover:bg-light-surface-container-low active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none transition-transform duration-state-change"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  arrow_back
                </span>
                <span>Anterior</span>
              </button>

              {currentStepIndex < totalSteps - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStepIndex((i) => Math.min(totalSteps - 1, i + 1))}
                  className="min-h-[48px] px-4 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 active:scale-[0.98] transition-transform duration-state-change"
                >
                  <span>Siguiente</span>
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onBack}
                  className="min-h-[48px] px-4 py-3 rounded-full bg-success text-on-success font-label text-label-lg inline-flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 active:scale-[0.98] transition-transform duration-state-change"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    check
                  </span>
                  <span>Finalizar</span>
                </button>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
