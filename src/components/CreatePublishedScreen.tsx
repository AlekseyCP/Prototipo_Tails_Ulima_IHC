import { Story } from '../types';
import { CampusMapCanvas } from './CampusMapCanvas';
import { CampusMapImage } from './CampusMapImage';

interface CreatePublishedScreenProps {
  story: Story;
  onViewStory: () => void;
  onKeepCreating: () => void;
  onGoHome: () => void;
}

export function CreatePublishedScreen({
  story,
  onViewStory,
  onKeepCreating,
  onGoHome,
}: CreatePublishedScreenProps) {
  return (
    <div className="min-h-screen w-full lg:flex lg:h-screen lg:overflow-hidden bg-light-surface-container-low">
      {/* Desktop Left Map Pane */}
      <div className="hidden lg:block lg:flex-1 lg:relative lg:h-full">
        <CampusMapCanvas
          mode="explore"
          stories={[story]}
          selectedPlaceFilter={story.placeName}
          activeStoryId={story.id}
          onSelectLandmark={() => {}}
        />
      </div>

      <div className="min-h-screen lg:min-h-0 lg:h-full w-full max-w-[430px] lg:w-[440px] mx-auto lg:mx-0 bg-light-surface flex flex-col justify-between shadow-xl lg:border-l lg:border-light-outline-variant">
        {/* Orange Top Bar (Create Mode) */}
        <header className="relative z-30 bg-accent text-on-accent px-page-margin py-3 flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-gutter-xs min-h-[44px] -ml-1 px-1 rounded-sm"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              auto_stories
            </span>
            <span className="font-headline text-headline-sm tracking-tight">TailsUlima</span>
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface text-on-accent-container shadow-sm">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              edit_location_alt
            </span>
            <span className="font-label text-label-sm">Modo Crear</span>
          </div>
        </header>

        {/* Main Confirmation Content */}
        <main className="flex-1 px-gutter-lg py-6 flex flex-col justify-center gap-gutter-lg overflow-y-auto">
          <section
            aria-label="Confirmación de publicación"
            className="flex flex-col items-center text-center gap-gutter-md"
          >
            <div className="w-16 h-16 rounded-full bg-success text-on-success flex items-center justify-center shadow-md ring-8 ring-accent-container">
              <span className="material-symbols-outlined text-[34px]" aria-hidden="true">
                check
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="font-headline text-headline-lg text-light-on-surface text-balance">
                ¡Historia publicada!
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Tu relato ya está anclado en el mapa del campus para que otros estudiantes lo descubran.
              </p>
            </div>
          </section>

          {/* Small Map Preview Card */}
          <section aria-label="Vista previa en el mapa">
            <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant overflow-hidden shadow-sm">
              <div className="relative h-36 w-full overflow-hidden bg-light-surface-container">
                <CampusMapImage
                  alt={`Vista previa del punto anclado en ${story.placeName}`}
                />
                <div
                  style={{ left: `${story.x}%`, top: `${story.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5"
                >
                  <span className="w-9 h-9 rounded-full bg-accent text-on-accent border-2 border-light-surface ring-4 ring-accent-container shadow-lg flex items-center justify-center">
                    <span
                      className="material-symbols-outlined material-symbols-filled text-[20px]"
                      aria-hidden="true"
                    >
                      location_on
                    </span>
                  </span>
                </div>
              </div>

              <div className="p-gutter-md flex flex-col gap-2">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm">
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      {story.icon}
                    </span>
                    <span>{story.placeName}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant">
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      {story.visibility === 'Público' ? 'public' : 'group'}
                    </span>
                    <span>{story.visibility}</span>
                  </span>
                </div>
                <h2 className="font-headline text-headline-sm text-light-on-surface">
                  {story.title}
                </h2>
                <div className="flex items-center gap-1.5 text-light-primary">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    person
                  </span>
                  <span className="font-label text-label-md">{story.author}</span>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Bottom Thumb-Reach Action Buttons */}
        <footer className="relative z-30 bg-light-surface border-t border-light-outline-variant px-gutter-lg pt-3 pb-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={onViewStory}
            className="min-h-[48px] w-full px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-sm hover:opacity-95 active:scale-[0.98] transition-transform duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              visibility
            </span>
            <span>Ver mi historia</span>
          </button>

          <button
            type="button"
            onClick={onKeepCreating}
            className="min-h-[48px] w-full px-gutter-lg py-3 rounded-full bg-light-surface text-light-primary border border-light-outline-variant font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm hover:bg-light-surface-container-low active:scale-[0.98] transition-transform duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              add_location_alt
            </span>
            <span>Seguir creando</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
