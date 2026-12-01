import { useState } from 'react';
import { Story } from '../types';
import { BottomTabBar, BottomTabId } from './BottomTabBar';
import { CampusMapCanvas } from './CampusMapCanvas';
import { CampusMapImage } from './CampusMapImage';

interface MyStoriesScreenProps {
  stories: Story[];
  collaborativeStory: Story;
  onCreateNew: () => void;
  onViewStory: (story: Story) => void;
  onEditStory: (story: Story) => void;
  onOpenCollaborative: () => void;
  onNavigateTab: (tab: BottomTabId) => void;
}

type StoryFilter = 'todas' | 'borrador' | 'publicada';

export function MyStoriesScreen({
  stories,
  collaborativeStory,
  onCreateNew,
  onViewStory,
  onEditStory,
  onOpenCollaborative,
  onNavigateTab,
}: MyStoriesScreenProps) {
  const [filter, setFilter] = useState<StoryFilter>('todas');

  const myStories = stories.filter((s) => s.isMine);
  const filteredStories = myStories.filter(
    (s) => filter === 'todas' || s.status === filter
  );

  return (
    <div className="min-h-screen w-full lg:flex lg:h-screen lg:overflow-hidden bg-light-surface-container-low">
      {/* Desktop Left Map Pane showing user's anchored stories */}
      <div className="hidden lg:block lg:flex-1 lg:relative lg:h-full">
        <CampusMapCanvas
          mode="explore"
          stories={myStories}
          selectedPlaceFilter={null}
          onSelectLandmark={() => {}}
          onSelectStoryPin={onViewStory}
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
              bookmarks
            </span>
            <h1 className="font-headline text-headline-md tracking-tight">Mis historias</h1>
          </div>

          <button
            type="button"
            onClick={onCreateNew}
            className="min-h-[48px] px-3.5 rounded-full bg-accent text-on-accent font-label text-label-md inline-flex items-center gap-1 shadow-sm hover:opacity-95 transition-opacity duration-state-change whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Nueva</span>
          </button>
        </header>

        {/* Main Content: Filter Tabs + Story Cards */}
        <main className="flex-1 px-page-margin py-4 flex flex-col gap-gutter-md overflow-y-auto">
          {/* Filter Tabs: Todas / Borradores / Publicadas */}
          <div
            role="tablist"
            aria-label="Filtrar mis historias"
            className="grid grid-cols-3 p-1 rounded-full bg-light-surface-container border border-light-outline-variant"
          >
            {(
              [
                { id: 'todas', label: 'Todas' },
                { id: 'borrador', label: 'Borradores' },
                { id: 'publicada', label: 'Publicadas' },
              ] as Array<{ id: StoryFilter; label: string }>
            ).map((tab) => {
              const isSelected = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[48px] px-2 rounded-full font-label text-label-md inline-flex items-center justify-center transition-colors duration-state-change whitespace-nowrap ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* User's Story Cards List */}
          <div className="flex flex-col gap-3">
            {filteredStories.map((story) => {
              const isDraft = story.status === 'borrador';
              return (
                <article
                  key={story.id}
                  className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3"
                >
                  <div className="flex items-start gap-3">
                    {/* Small Map Thumbnail */}
                    <div className="relative w-20 h-20 rounded-sm overflow-hidden shrink-0 border border-light-outline-variant bg-light-surface-container">
                      <CampusMapImage alt={`Mapa de ${story.placeName}`} />
                      <span
                        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border border-light-surface shadow-sm flex items-center justify-center ${
                          isDraft
                            ? 'bg-accent text-on-accent'
                            : 'bg-light-primary text-light-on-primary'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
                          location_on
                        </span>
                      </span>
                    </div>

                    {/* Story Info */}
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                            isDraft
                              ? 'bg-accent-container text-on-accent-container'
                              : 'bg-success text-on-success'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                            {isDraft ? 'edit_note' : 'check_circle'}
                          </span>
                          <span>{isDraft ? 'Borrador' : 'Publicada'}</span>
                        </span>
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          {story.dateLabel}
                        </span>
                      </div>
                      <h2 className="font-headline text-headline-sm text-light-on-surface text-balance">
                        {story.title}
                      </h2>
                      <span className="font-body text-body-md text-light-on-surface-variant">
                        {story.placeName}
                      </span>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <footer className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                    {isDraft ? (
                      <>
                        <span className="font-label text-label-sm text-light-on-surface-variant px-2">
                          Solo tú puedes verlo
                        </span>
                        <button
                          type="button"
                          onClick={() => onEditStory(story)}
                          className="min-h-[48px] px-4 rounded-full bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center gap-1.5 hover:opacity-95 transition-opacity duration-state-change"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            edit
                          </span>
                          <span>Editar</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onViewStory(story)}
                          className="min-h-[48px] px-3 rounded-full text-light-primary font-label text-label-md inline-flex items-center gap-1.5 hover:bg-light-primary-container transition-colors duration-state-change"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            visibility
                          </span>
                          <span>Ver historia</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onEditStory(story)}
                          className="min-h-[48px] px-4 rounded-full bg-light-surface text-light-primary border border-light-outline-variant font-label text-label-md inline-flex items-center gap-1.5 hover:bg-light-surface-container transition-colors duration-state-change"
                        >
                          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                            edit
                          </span>
                          <span>Editar</span>
                        </button>
                      </>
                    )}
                  </footer>
                </article>
              );
            })}

            {/* Collaborative Story Card shown in Todas & Publicadas */}
            {filter !== 'borrador' && (
              <article className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <div className="relative w-20 h-20 rounded-sm overflow-hidden shrink-0 border border-light-outline-variant bg-light-surface-container">
                    <CampusMapImage alt="Mapa de historia colaborativa" />
                    <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-light-secondary text-light-on-secondary border border-light-surface shadow-sm flex items-center justify-center">
                      <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
                        group
                      </span>
                    </span>
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                          group
                        </span>
                        <span>Colaborativa</span>
                      </span>
                      <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                        {collaborativeStory.authorsCount ?? collaborativeStory.fragments.length} autores
                      </span>
                    </div>
                    <h2 className="font-headline text-headline-sm text-light-on-surface text-balance">
                      {collaborativeStory.title}
                    </h2>
                    <span className="font-body text-body-md text-light-on-surface-variant">
                      {collaborativeStory.placeName}
                    </span>
                  </div>
                </div>

                <footer className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                  <span className="font-label text-label-sm text-light-on-surface-variant px-2 tabular-nums">
                    {collaborativeStory.fragments.length} fragmentos
                  </span>

                  <button
                    type="button"
                    onClick={onOpenCollaborative}
                    className="min-h-[48px] px-4 rounded-full bg-light-surface text-light-primary border border-light-outline-variant font-label text-label-md inline-flex items-center gap-1.5 hover:bg-light-surface-container transition-colors duration-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      group
                    </span>
                    <span>Abrir grupo</span>
                  </button>
                </footer>
              </article>
            )}
          </div>
        </main>

        <BottomTabBar activeTab="my-stories" onSelectTab={onNavigateTab} />
      </div>
    </div>
  );
}
