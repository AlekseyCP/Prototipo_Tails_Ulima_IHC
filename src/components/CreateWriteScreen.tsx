import { useState } from 'react';
import { Category, DraftStop, Visibility } from '../types';
import { CampusMapCanvas } from './CampusMapCanvas';
import { TopBackHeader } from './TopBackHeader';

interface CreateWriteScreenProps {
  stops: DraftStop[];
  activeStopIndex: number;
  storyTitle: string;
  category: Category;
  visibility: Visibility;
  authorHandle: string;
  isEditingExisting: boolean;
  onChangeStopIndex: (index: number) => void;
  onUpdateStop: (index: number, patch: Partial<DraftStop>) => void;
  onChangeStoryTitle: (title: string) => void;
  onChangeCategory: (category: Category) => void;
  onChangeVisibility: (visibility: Visibility) => void;
  onAddAnotherPoint: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  onBack: () => void;
}

const CATEGORIES: Array<{ id: Category; icon: string; iconColor?: string }> = [
  { id: 'Anécdotas', icon: 'auto_stories' },
  { id: 'Historia', icon: 'history_edu', iconColor: 'text-light-primary' },
  { id: 'Leyendas', icon: 'nights_stay', iconColor: 'text-accent' },
  { id: 'Recuerdos', icon: 'favorite', iconColor: 'text-light-primary' },
];

export function CreateWriteScreen({
  stops,
  activeStopIndex,
  storyTitle,
  category,
  visibility,
  authorHandle,
  isEditingExisting,
  onChangeStopIndex,
  onUpdateStop,
  onChangeStoryTitle,
  onChangeCategory,
  onChangeVisibility,
  onAddAnotherPoint,
  onSaveDraft,
  onPublish,
  onBack,
}: CreateWriteScreenProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [draftSavedNotice, setDraftSavedNotice] = useState(false);

  const activeStop = stops[activeStopIndex] ?? stops[0];

  const handlePublishClick = () => {
    if (!storyTitle.trim() && !activeStop?.title.trim()) {
      setValidationError('Agrega un título breve para tu historia antes de publicar.');
      return;
    }
    if (!activeStop?.body.trim()) {
      setValidationError('Cuéntanos qué pasó en este punto del campus antes de publicar.');
      return;
    }
    setValidationError(null);
    onPublish();
  };

  const handleSaveDraftClick = () => {
    setValidationError(null);
    onSaveDraft();
    setDraftSavedNotice(true);
    setTimeout(() => setDraftSavedNotice(false), 2500);
  };

  return (
    <div className="min-h-screen w-full lg:flex lg:h-screen lg:overflow-hidden bg-light-surface-container-low">
      {/* Desktop Left Map Preview */}
      <div className="hidden lg:block lg:flex-1 lg:relative lg:h-full">
        <CampusMapCanvas
          mode="anchor"
          selectedPoint={{
            name: activeStop.placeName,
            shortLabel: activeStop.shortPlace,
            icon: activeStop.icon,
            x: activeStop.x,
            y: activeStop.y,
          }}
          onDropPin={() => {}}
        />
      </div>

      {/* Main Column */}
      <div className="min-h-screen lg:min-h-0 lg:h-full w-full max-w-[430px] lg:w-[440px] mx-auto lg:mx-0 bg-light-surface flex flex-col justify-between shadow-xl lg:border-l lg:border-light-outline-variant">
        <TopBackHeader
          variant="crear"
          badgeIcon="edit_location_alt"
          badgeLabel="Modo Crear"
          onBack={onBack}
        />

        <main className="flex-1 px-page-margin py-4 flex flex-col gap-gutter-md overflow-y-auto">
          {/* Anchored Location Context Pill & Status */}
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-md truncate">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                location_on
              </span>
              <span className="truncate">
                {activeStop.placeName} · Punto {activeStopIndex + 1}
              </span>
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
              {isEditingExisting ? 'Editando' : 'Borrador'}
            </span>
          </div>

          {/* Multi-point switcher if user added multiple stops */}
          {stops.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {stops.map((stop, idx) => (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => onChangeStopIndex(idx)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-full font-label text-label-sm border whitespace-nowrap shrink-0 transition-colors ${
                    idx === activeStopIndex
                      ? 'bg-accent text-on-accent border-accent'
                      : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant'
                  }`}
                >
                  Punto {idx + 1}: {stop.shortPlace}
                </button>
              ))}
            </div>
          )}

          {/* Validation or Draft Notice */}
          {validationError && (
            <div
              role="alert"
              className="p-3 rounded-md bg-error/10 border border-error/30 text-error font-label text-label-md flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                error
              </span>
              <span>{validationError}</span>
            </div>
          )}

          {draftSavedNotice && (
            <div
              role="status"
              className="p-3 rounded-md bg-success/10 border border-success/30 text-success font-label text-label-md flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                check_circle
              </span>
              <span>Borrador guardado en Mis historias</span>
            </div>
          )}

          {/* Title Input Field */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="story-title"
              className="font-label text-label-lg text-light-on-surface"
            >
              {activeStopIndex === 0 ? 'Título de tu historia' : `Título del Punto ${activeStopIndex + 1}`}
            </label>
            <input
              id="story-title"
              type="text"
              value={activeStopIndex === 0 ? storyTitle : activeStop.title}
              onChange={(e) => {
                setValidationError(null);
                if (activeStopIndex === 0) {
                  onChangeStoryTitle(e.target.value);
                  onUpdateStop(0, { title: e.target.value });
                } else {
                  onUpdateStop(activeStopIndex, { title: e.target.value });
                }
              }}
              placeholder="Ej. El café de las 7 a.m. antes del parcial"
              className="min-h-[48px] w-full px-gutter-md py-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>

          {/* Text Editor Field */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-gutter-sm">
              <label
                htmlFor="story-body"
                className="font-label text-label-lg text-light-on-surface"
              >
                Cuenta lo que pasó aquí
              </label>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {activeStop.body.length} / 500
              </span>
            </div>
            <textarea
              id="story-body"
              rows={4}
              maxLength={500}
              value={activeStop.body}
              onChange={(e) => {
                setValidationError(null);
                onUpdateStop(activeStopIndex, { body: e.target.value });
              }}
              placeholder="Escribe tu anécdota, recuerdo o leyenda en este punto del campus..."
              className="w-full p-gutter-md rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface leading-relaxed placeholder:text-light-outline focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary resize-none"
            />
          </div>

          {/* Category Selector Chips */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-lg text-light-on-surface">Categoría</span>
            <div
              className="flex items-center gap-gutter-sm overflow-x-auto no-scrollbar pb-1"
              role="group"
              aria-label="Seleccionar categoría"
            >
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onChangeCategory(cat.id)}
                    className={`min-h-[48px] px-gutter-md py-2 rounded-full font-label text-label-md inline-flex items-center gap-1.5 shrink-0 transition-colors duration-state-change whitespace-nowrap ${
                      isSelected
                        ? 'bg-light-primary text-light-on-primary shadow-sm'
                        : 'bg-light-surface text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[18px] ${
                        isSelected ? '' : cat.iconColor ?? ''
                      }`}
                      aria-hidden="true"
                    >
                      {cat.icon}
                    </span>
                    <span>{cat.id}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Visibility Selector */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-lg text-light-on-surface">
              ¿Quién puede verla?
            </span>
            <div
              className="grid grid-cols-2 gap-gutter-sm"
              role="radiogroup"
              aria-label="Visibilidad de la historia"
            >
              {(['Público', 'Solo mi grupo'] as Visibility[]).map((opt) => {
                const checked = visibility === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    onClick={() => onChangeVisibility(opt)}
                    className={`min-h-[48px] px-3 py-2.5 rounded-md border font-label text-label-md inline-flex items-center justify-center gap-1.5 transition-colors duration-state-change ${
                      checked
                        ? 'bg-light-primary-container text-light-on-primary-container border-light-primary'
                        : 'bg-light-surface text-light-on-surface-variant border-light-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      {opt === 'Público' ? 'public' : 'group'}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </main>

        {/* Bottom Action Bar */}
        <footer className="relative z-30 bg-light-surface border-t border-light-outline-variant px-page-margin pt-3 pb-4 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onAddAnotherPoint}
            className="min-h-[48px] w-full px-gutter-md py-2.5 rounded-full bg-light-surface text-light-primary border border-light-outline-variant font-label text-label-md inline-flex items-center justify-center gap-1.5 hover:bg-light-surface-container-low active:scale-[0.98] transition-transform duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              add_location_alt
            </span>
            <span>Agregar otro punto a la ruta</span>
          </button>

          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setShowPreview(true)}
              className="min-h-[48px] px-4 py-3 rounded-full bg-light-surface text-light-primary border border-light-outline-variant font-label text-label-md inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                visibility
              </span>
              <span>Vista previa</span>
            </button>

            <button
              type="button"
              onClick={handlePublishClick}
              className="flex-1 min-h-[48px] px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 active:scale-[0.98] transition-transform duration-state-change"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                send
              </span>
              <span>Publicar</span>
            </button>
          </div>
        </footer>
      </div>

      {/* Preview & Save Draft Modal */}
      {showPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Vista previa de la historia"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full max-w-[430px] bg-light-surface rounded-t-xl sm:rounded-xl shadow-2xl border border-light-outline-variant p-5 flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  visibility
                </span>
                <span>Vista previa · {category}</span>
              </span>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="min-h-[44px] min-w-[44px] rounded-full inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container"
                aria-label="Cerrar vista previa"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-md text-light-on-surface text-balance">
                {storyTitle.trim() || 'Historia sin título'}
              </h2>
              <div className="flex items-center gap-3 font-label text-label-sm text-light-on-surface-variant">
                <span>{authorHandle}</span>
                <span aria-hidden="true">·</span>
                <span>{activeStop.placeName}</span>
                <span aria-hidden="true">·</span>
                <span>{visibility}</span>
              </div>
            </div>

            <div className="flex flex-col gap-3 p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant">
              {stops.map((s, idx) => (
                <div key={s.id} className="flex flex-col gap-1">
                  {stops.length > 1 && (
                    <span className="font-label text-label-sm text-light-primary">
                      Punto {idx + 1}: {s.placeName}
                    </span>
                  )}
                  <p className="font-body text-body-md text-light-on-surface leading-relaxed whitespace-pre-line">
                    {s.body.trim() || 'Aún no has escrito el relato de este punto.'}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowPreview(false);
                  handleSaveDraftClick();
                }}
                className="flex-1 min-h-[48px] px-4 py-2.5 rounded-full bg-light-surface text-light-primary border border-light-outline-variant font-label text-label-md inline-flex items-center justify-center gap-1.5 hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  save
                </span>
                <span>Guardar borrador</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPreview(false);
                  handlePublishClick();
                }}
                className="flex-1 min-h-[48px] px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  send
                </span>
                <span>Publicar ahora</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
