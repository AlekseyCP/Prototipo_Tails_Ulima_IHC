import { useState } from 'react';
import { BottomTabBar, BottomTabId } from './BottomTabBar';
import { CampusMapCanvas } from './CampusMapCanvas';
import { TopModeHeader } from './TopModeHeader';

export interface AnchorPointSelection {
  name: string;
  shortLabel: string;
  icon: string;
  x: number;
  y: number;
}

interface CreateAnchorScreenProps {
  selectedPoint: AnchorPointSelection;
  pendingRouteCount: number;
  onSelectPoint: (point: AnchorPointSelection) => void;
  onConfirmWrite: () => void;
  onSwitchToRead: () => void;
  onNavigateTab: (tab: BottomTabId) => void;
}

export function CreateAnchorScreen({
  selectedPoint,
  pendingRouteCount,
  onSelectPoint,
  onConfirmWrite,
  onSwitchToRead,
  onNavigateTab,
}: CreateAnchorScreenProps) {
  const [centerTrigger, setCenterTrigger] = useState(0);

  const handleCenter = () => {
    setCenterTrigger((n) => n + 1);
  };

  return (
    <div className="min-h-screen w-full lg:flex lg:h-screen lg:overflow-hidden bg-light-surface-container-low">
      {/* Desktop Left Map Canvas in Create Mode */}
      <div className="hidden lg:block lg:flex-1 lg:relative lg:h-full">
        <CampusMapCanvas
          mode="anchor"
          selectedPoint={selectedPoint}
          onDropPin={onSelectPoint}
          centerTrigger={centerTrigger}
        />

        {/* Desktop Floating Toast & Center Control */}
        <div className="absolute top-5 left-5 right-5 z-20 flex items-center justify-between gap-4 pointer-events-none">
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-auto min-h-[48px] px-gutter-md py-2.5 rounded-full bg-light-surface border border-light-outline-variant shadow-lg flex items-center gap-gutter-sm"
          >
            <span className="w-7 h-7 rounded-full bg-success text-on-success flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                check
              </span>
            </span>
            <span className="font-label text-label-md text-light-on-surface">
              Punto anclado en: {selectedPoint.shortLabel}
            </span>
            <span className="font-label text-label-sm text-light-primary pl-2">Listo</span>
          </div>

          <button
            type="button"
            onClick={handleCenter}
            className="pointer-events-auto min-h-[48px] px-gutter-md py-2.5 rounded-full bg-light-surface text-light-primary border border-light-outline-variant font-label text-label-md inline-flex items-center justify-center gap-gutter-xs shadow-lg hover:bg-light-surface-container-low active:scale-[0.98] transition-transform duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              my_location
            </span>
            <span>Centrar mapa</span>
          </button>
        </div>
      </div>

      {/* Stitch Mobile Column */}
      <div className="min-h-screen lg:min-h-0 lg:h-full w-full max-w-[430px] lg:w-[420px] xl:w-[440px] mx-auto lg:mx-0 relative bg-light-surface flex flex-col overflow-hidden shadow-xl lg:border-l lg:border-light-outline-variant">
        <TopModeHeader
          mode="crear"
          onModeChange={(m) => {
            if (m === 'leer') onSwitchToRead();
          }}
        />

        <main className="relative flex-1 flex flex-col justify-between min-h-[700px] lg:min-h-0">
          {/* Mobile Map Canvas */}
          <div className="absolute inset-0 z-0 lg:hidden">
            <CampusMapCanvas
              mode="anchor"
              selectedPoint={selectedPoint}
              onDropPin={onSelectPoint}
              centerTrigger={centerTrigger}
            />
          </div>

          {/* Top Floating Confirmation Toast */}
          <div className="relative z-20 px-page-margin pt-3 flex flex-col gap-gutter-sm">
            <div
              role="status"
              aria-live="polite"
              className="min-h-[48px] px-gutter-md py-2.5 rounded-full bg-light-surface border border-light-outline-variant shadow-lg flex items-center justify-between gap-gutter-sm"
            >
              <div className="flex items-center gap-gutter-sm min-w-0">
                <span className="w-7 h-7 rounded-full bg-success text-on-success flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    check
                  </span>
                </span>
                <span className="font-label text-label-md text-light-on-surface truncate">
                  Punto anclado en: {selectedPoint.shortLabel}
                </span>
              </div>
              <span className="font-label text-label-sm text-light-primary shrink-0">
                Listo
              </span>
            </div>

            {pendingRouteCount > 0 && (
              <div className="px-gutter-md py-2 rounded-md bg-accent-container text-on-accent-container font-label text-label-sm flex items-center justify-between">
                <span>Elige el Punto {pendingRouteCount + 1} de tu ruta</span>
                <span className="tabular-nums">{pendingRouteCount} guardado(s)</span>
              </div>
            )}
          </div>

          {/* Bottom Area: Floating "Centrar mapa" + Bottom Sheet */}
          <div className="relative z-20 flex flex-col lg:mt-auto">
            <div className="px-page-margin pb-3 flex justify-end lg:hidden">
              <button
                type="button"
                onClick={handleCenter}
                className="min-h-[48px] px-gutter-md py-2.5 rounded-full bg-light-surface text-light-primary border border-light-outline-variant font-label text-label-md inline-flex items-center justify-center gap-gutter-xs shadow-lg hover:bg-light-surface-container-low active:scale-[0.98] transition-transform duration-state-change"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  my_location
                </span>
                <span>Centrar mapa</span>
              </button>
            </div>

            <section
              aria-label="Confirmar punto anclado"
              className="bg-light-surface rounded-t-xl lg:rounded-none shadow-2xl lg:shadow-none border-t border-light-outline-variant px-page-margin pt-3 pb-4 flex flex-col gap-gutter-md"
            >
              <div className="flex justify-center lg:hidden">
                <div className="w-10 h-1.5 rounded-full bg-light-outline-variant" aria-hidden="true" />
              </div>

              <div className="flex items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-accent-container bg-accent-container px-2.5 py-0.5 rounded-full self-start">
                    Ubicación seleccionada
                  </span>
                  <h1 className="font-headline text-headline-md text-light-on-surface">
                    {selectedPoint.name}
                  </h1>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    Toca otro lugar del mapa si quieres ajustar el punto antes de escribir.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onConfirmWrite}
                className="min-h-[48px] w-full px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-sm hover:opacity-95 active:scale-[0.98] transition-transform duration-state-change"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  edit_note
                </span>
                <span>
                  {pendingRouteCount > 0
                    ? `Escribir Punto ${pendingRouteCount + 1} aquí`
                    : 'Escribir historia aquí'}
                </span>
              </button>
            </section>
          </div>
        </main>

        <BottomTabBar activeTab="anchor" onSelectTab={onNavigateTab} />
      </div>
    </div>
  );
}
