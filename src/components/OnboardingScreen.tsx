import { useState } from 'react';
import { CampusMapImage } from './CampusMapImage';

interface OnboardingScreenProps {
  onComplete: () => void;
}

const STEPS = [
  {
    number: 1,
    title: '1. Escanea el QR de un lugar',
    description: 'Cada punto del campus tiene un código QR con historias que empiezan ahí.',
    tip: 'Toca «Escanear» abajo y apunta la cámara al QR. En el mapa ves dónde están los puntos.',
    icon: 'qr_code_scanner',
    tone: 'primary' as const,
  },
  {
    number: 2,
    title: '2. Elige una historia',
    description: 'Lee la primera parte y descubre a qué lugar ir para continuarla.',
    tip: 'Las historias tienen varias partes repartidas por el campus: anécdotas, leyendas y recuerdos.',
    icon: 'auto_stories',
    tone: 'accent' as const,
  },
  {
    number: 3,
    title: '3. Sigue el recorrido',
    description: 'Camina al siguiente punto y escanea su QR para desbloquear la siguiente parte.',
    tip: 'Si ya no te interesa, toca «Dejar de leer» y empieza otra historia desde cualquier QR.',
    icon: 'directions_walk',
    tone: 'primary' as const,
  },
];

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [tutorialStep, setTutorialStep] = useState<number | null>(null);

  const isTutorialOpen = tutorialStep !== null;
  const activeStep = tutorialStep !== null ? STEPS[tutorialStep] : null;

  return (
    <div className="min-h-screen w-full bg-light-surface-container-low flex items-center justify-center lg:p-6">
      <div className="min-h-screen lg:min-h-[780px] w-full max-w-[430px] lg:max-w-[960px] mx-auto bg-light-surface lg:rounded-xl flex flex-col lg:grid lg:grid-cols-[1fr_420px] overflow-hidden shadow-xl">
        {/* Desktop Left Preview Panel */}
        <div className="hidden lg:flex relative flex-col justify-between bg-light-primary text-light-on-primary p-8 overflow-hidden">
          <div className="absolute inset-0 opacity-25">
            <CampusMapImage alt="Vista aérea ilustrada del campus de la Universidad de Lima" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-light-primary via-light-primary/80 to-light-primary/60" />

          <div className="relative z-10 inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full bg-light-secondary text-light-on-secondary">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              location_on
            </span>
            <span className="font-label text-label-sm">Campus Monterrico · Universidad de Lima</span>
          </div>

          <div className="relative z-10 flex flex-col gap-4 my-auto">
            <p className="font-headline text-headline-lg text-light-on-primary text-balance">
              Cada pabellón, jardín y cafetería guarda una historia que merece contarse.
            </p>
            <p className="font-body text-body-md text-light-primary-container max-w-md text-pretty">
              Escanea los códigos QR del campus y sigue historias creadas por estudiantes, punto por punto.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-3 gap-3 pt-4 border-t border-white/15">
            <div>
              <p className="font-headline text-headline-sm text-light-on-primary tabular-nums">8</p>
              <p className="font-label text-label-sm text-light-primary-container">Puntos con QR</p>
            </div>
            <div>
              <p className="font-headline text-headline-sm text-accent tabular-nums">3+</p>
              <p className="font-label text-label-sm text-light-primary-container">Partes por historia</p>
            </div>
            <div>
              <p className="font-headline text-headline-sm text-light-on-primary tabular-nums">100%</p>
              <p className="font-label text-label-sm text-light-primary-container">Con seudónimo</p>
            </div>
          </div>
        </div>

        {/* Faithful Stitch Onboarding Column */}
        <div className="min-h-screen lg:min-h-0 flex-1 bg-light-surface flex flex-col justify-between px-gutter-lg pt-10 pb-8">
          {/* Top Brand Logo */}
          <header className="flex flex-col items-start gap-gutter-sm">
            <div className="inline-flex items-center gap-gutter-sm">
              <div className="w-12 h-12 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shadow-sm">
                <span
                  className="material-symbols-outlined material-symbols-filled text-[26px]"
                  aria-hidden="true"
                >
                  auto_stories
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-headline-md text-light-primary leading-tight">
                  TailsUlima
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Mapa de historias Ulima
                </span>
              </div>
            </div>
          </header>

          {/* Main Content */}
          {!isTutorialOpen ? (
            <main className="flex flex-col gap-gutter-lg my-auto py-6">
              <div className="flex flex-col gap-gutter-sm">
                <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
                  Escanea, lee y recorre
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Descubre qué pasó en cada rincón del campus escaneando sus códigos QR.
                </p>
              </div>

              <ol className="flex flex-col gap-gutter-md" aria-label="Cómo funciona TailsUlima">
                {STEPS.map((step) => (
                  <li
                    key={step.number}
                    className="flex items-start gap-gutter-md p-gutter-md rounded-md bg-light-surface-container-low"
                  >
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                        step.tone === 'accent'
                          ? 'bg-accent-container text-on-accent-container'
                          : 'bg-light-primary-container text-light-on-primary-container'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined material-symbols-filled text-[24px]"
                        aria-hidden="true"
                      >
                        {step.icon}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="font-headline text-headline-sm text-light-on-surface">
                        {step.title}
                      </span>
                      <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </main>
          ) : (
            <main className="flex flex-col gap-gutter-lg my-auto py-6">
              <div className="p-gutter-lg rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-light-primary tabular-nums">
                    Paso {tutorialStep + 1} de 3
                  </span>
                  <button
                    type="button"
                    onClick={() => setTutorialStep(null)}
                    className="min-h-[40px] px-2 font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"
                  >
                    Volver al resumen
                  </button>
                </div>

                <div
                  className={`w-16 h-16 rounded-full flex items-center justify-center ${
                    activeStep?.tone === 'accent'
                      ? 'bg-accent-container text-on-accent-container'
                      : 'bg-light-primary-container text-light-on-primary-container'
                  }`}
                >
                  <span
                    className="material-symbols-outlined material-symbols-filled text-[32px]"
                    aria-hidden="true"
                  >
                    {activeStep?.icon}
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  <h2 className="font-headline text-headline-md text-light-on-surface text-balance">
                    {activeStep?.title}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface leading-relaxed text-pretty">
                    {activeStep?.description}
                  </p>
                  <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed text-pretty">
                    {activeStep?.tip}
                  </p>
                </div>
              </div>
            </main>
          )}

          {/* Bottom Thumb-Reach Zone: Page Indicator Dots + Action Buttons */}
          <footer className="flex flex-col gap-gutter-md">
            <div
              className="flex items-center justify-center gap-gutter-sm py-1"
              role="status"
              aria-label={`Paso ${(tutorialStep ?? 0) + 1} de 3`}
            >
              {[0, 1, 2].map((idx) => {
                const isActive = (tutorialStep ?? 0) === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Ir al paso ${idx + 1}`}
                    onClick={() => setTutorialStep(idx)}
                    className={`h-2 rounded-full transition-all duration-state-change ${
                      isActive
                        ? 'w-6 bg-light-primary'
                        : 'w-2 bg-light-outline-variant hover:bg-light-outline'
                    }`}
                  />
                );
              })}
            </div>

            {!isTutorialOpen ? (
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => setTutorialStep(0)}
                  className="min-h-[48px] w-full px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-sm hover:opacity-95 active:scale-[0.98] transition-transform duration-state-change"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    play_circle
                  </span>
                  <span>Tutorial rápido</span>
                </button>

                <button
                  type="button"
                  onClick={onComplete}
                  className="min-h-[48px] w-full px-gutter-lg py-3 rounded-full bg-light-surface text-light-primary border border-light-outline-variant font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm hover:bg-light-surface-container-low active:scale-[0.98] transition-transform duration-state-change"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    explore
                  </span>
                  <span>Explorar libremente</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {tutorialStep < 2 ? (
                  <button
                    type="button"
                    onClick={() => setTutorialStep(tutorialStep + 1)}
                    className="min-h-[48px] w-full px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-sm hover:opacity-95 active:scale-[0.98] transition-transform duration-state-change"
                  >
                    <span>Siguiente paso</span>
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onComplete}
                    className="min-h-[48px] w-full px-gutter-lg py-3 rounded-full bg-accent text-on-accent font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-sm hover:opacity-95 active:scale-[0.98] transition-transform duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      explore
                    </span>
                    <span>Empezar a explorar</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onComplete}
                  className="min-h-[48px] w-full px-gutter-lg py-3 rounded-full bg-light-surface text-light-primary border border-light-outline-variant font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm hover:bg-light-surface-container-low active:scale-[0.98] transition-transform duration-state-change"
                >
                  <span>Ir directo al mapa</span>
                </button>
              </div>
            )}
          </footer>
        </div>
      </div>
    </div>
  );
}
