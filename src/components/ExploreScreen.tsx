import { useState } from 'react';
import { CampusPlace, Category, Story } from '../types';
import { BottomTabBar, BottomTabId } from './BottomTabBar';
import { CampusMapCanvas } from './CampusMapCanvas';
import { TopModeHeader } from './TopModeHeader';

interface ExploreScreenProps {
  stories: Story[];
  collaborativeStory: Story;
  searchQuery: string;
  selectedCategory: Category | 'Todas';
  selectedPlaceFilter: string | null;
  onSearchChange: (q: string) => void;
  onSelectCategory: (cat: Category | 'Todas') => void;
  onSelectPlaceFilter: (place: string | null) => void;
  onOpenStory: (story: Story) => void;
  onOpenCollaborative: () => void;
  onSwitchToCreate: () => void;
  onScan: () => void;
  onNavigateTab: (tab: BottomTabId) => void;
}

const CATEGORIES: Array<{ id: Category; icon: string; iconColor?: string }> = [
  { id: 'Anécdotas', icon: 'auto_stories' },
  { id: 'Historia', icon: 'history_edu', iconColor: 'text-light-primary' },
  { id: 'Leyendas', icon: 'nights_stay', iconColor: 'text-accent' },
  { id: 'Recuerdos', icon: 'favorite', iconColor: 'text-light-primary' },
];

export function ExploreScreen({
  stories,
  collaborativeStory,
  searchQuery,
  selectedCategory,
  selectedPlaceFilter,
  onSearchChange,
  onSelectCategory,
  onSelectPlaceFilter,
  onOpenStory,
  onOpenCollaborative,
  onSwitchToCreate,
  onScan,
  onNavigateTab,
}: ExploreScreenProps) {
  const [sheetExpanded, setSheetExpanded] = useState(false);

  const publishedStories = stories.filter((s) => s.status === 'publicada');

  const filteredStories = publishedStories.filter((story) => {
    const matchesCategory =
      selectedCategory === 'Todas' || story.category === selectedCategory;
    // Con QR, cada lugar muestra las historias que EMPIEZAN ahí.
    const matchesPlace =
      !selectedPlaceFilter || story.fragments[0]?.placeName === selectedPlaceFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      story.title.toLowerCase().includes(q) ||
      story.fragments.some((f) => f.placeName.toLowerCase().includes(q)) ||
      story.author.toLowerCase().includes(q) ||
      story.fragments.some((f) => f.paragraphs.some((p) => p.toLowerCase().includes(q)));
    return matchesCategory && matchesPlace && matchesQuery;
  });

  const handleLandmarkClick = (landmark: CampusPlace) => {
    onSearchChange('');
    if (selectedPlaceFilter === landmark.name) {
      onSelectPlaceFilter(null);
    } else {
      onSelectPlaceFilter(landmark.name);
      setSheetExpanded(true);
    }
  };

  const handleChipClick = (cat: Category) => {
    if (selectedCategory === cat) {
      onSelectCategory('Todas');
    } else {
      onSelectCategory(cat);
    }
  };


  return (
    <div className="min-h-screen w-full lg:flex lg:h-screen lg:overflow-hidden bg-light-surface-container-low">
      {/* Desktop Left Map Pane */}
      <div className="hidden lg:block lg:flex-1 lg:relative lg:h-full">
        <CampusMapCanvas
          mode="explore"
          stories={publishedStories}
          selectedPlaceFilter={selectedPlaceFilter}
          onSelectLandmark={handleLandmarkClick}
          onSelectStoryPin={onOpenStory}
        />

        {/* Desktop Floating Map Controls */}
        <div className="absolute top-5 left-5 right-5 z-20 flex items-center justify-between gap-4 pointer-events-none">
          <div className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-light-surface/95 backdrop-blur-sm border border-light-outline-variant shadow-md">
            <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
              location_on
            </span>
            <span className="font-label text-label-md text-light-on-surface">
              {selectedPlaceFilter ? `Filtrado: ${selectedPlaceFilter}` : 'Campus Ulima · Vista general'}
            </span>
            {selectedPlaceFilter && (
              <button
                type="button"
                onClick={() => {
                  onSelectPlaceFilter(null);
                  onSearchChange('');
                }}
                className="ml-1 text-light-primary hover:underline font-label text-label-sm"
              >
                Limpiar
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onScan}
            className="pointer-events-auto min-h-[48px] px-gutter-md py-2.5 rounded-full bg-accent text-on-accent font-label text-label-md inline-flex items-center justify-center gap-gutter-xs shadow-lg hover:opacity-95 active:scale-[0.98] transition-transform duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              qr_code_scanner
            </span>
            <span>Escanear QR</span>
          </button>
        </div>
      </div>

      {/* Main Stitch Column (Full screen on mobile, 420px side column on desktop) */}
      <div className="min-h-screen lg:min-h-0 lg:h-full w-full max-w-[430px] lg:w-[420px] xl:w-[440px] mx-auto lg:mx-0 relative bg-light-surface flex flex-col overflow-hidden shadow-xl lg:border-l lg:border-light-outline-variant">
        <TopModeHeader
          mode="leer"
          onModeChange={(m) => {
            if (m === 'crear') onSwitchToCreate();
          }}
        />

        {/* Mobile Interactive Map + Floating Search + Sheet; Desktop Scrollable Panel */}
        <main className="relative flex-1 flex flex-col justify-between min-h-[700px] lg:min-h-0 lg:overflow-hidden">
          {/* Mobile Map Background (hidden on lg where left pane shows full map) */}
          <div className="absolute inset-0 z-0 lg:hidden">
            <CampusMapCanvas
              mode="explore"
              stories={publishedStories}
              selectedPlaceFilter={selectedPlaceFilter}
              onSelectLandmark={handleLandmarkClick}
              onSelectStoryPin={onOpenStory}
            />
          </div>

          {/* Top Floating Search & Category Chips */}
          <section
            aria-label="Búsqueda y filtros"
            className="relative z-20 px-page-margin pt-3 pb-2 flex flex-col gap-gutter-sm lg:bg-light-surface lg:border-b lg:border-light-outline-variant"
          >
            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="min-h-[48px] w-full flex items-center gap-gutter-sm px-gutter-md rounded-full bg-light-surface border border-light-outline-variant shadow-md focus-within:border-light-primary transition-colors duration-state-change"
            >
              <span
                className="material-symbols-outlined text-[22px] text-light-primary shrink-0"
                aria-hidden="true"
              >
                search
              </span>
              <input
                id="search-input-01"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (!e.target.value) onSelectPlaceFilter(null);
                }}
                aria-label="Buscar pabellón, cafetería o historia"
                placeholder="Buscar lugar o historia..."
                className="w-full border-0 bg-transparent p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-0"
              />
              <button
                type="submit"
                className="min-h-[44px] px-2 font-label text-label-md text-light-primary inline-flex items-center justify-center shrink-0"
              >
                <span>Buscar</span>
              </button>
            </form>

            {/* Horizontally Scrollable Category Chips */}
            <div
              className="flex items-center gap-gutter-sm overflow-x-auto no-scrollbar pb-1"
              role="group"
              aria-label="Categorías de historias"
            >
              {CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleChipClick(cat.id)}
                    className={`min-h-[48px] px-gutter-md py-2 rounded-full font-label text-label-md inline-flex items-center gap-1.5 shadow-sm shrink-0 transition-colors duration-state-change whitespace-nowrap ${
                      isSelected
                        ? 'bg-light-primary text-light-on-primary'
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
          </section>

          {/* Bottom Area: botón "Escanear QR" (móvil) + hoja "Historias del campus" */}
          <div className="relative z-20 flex flex-col lg:flex-1 lg:overflow-hidden">
            <div className="px-page-margin pb-3 flex justify-end lg:hidden">
              <button
                type="button"
                onClick={onScan}
                className="min-h-[48px] px-gutter-md py-2.5 rounded-full bg-accent text-on-accent font-label text-label-md inline-flex items-center justify-center gap-gutter-xs shadow-lg hover:opacity-95 active:scale-[0.98] transition-transform duration-state-change"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  qr_code_scanner
                </span>
                <span>Escanear QR</span>
              </button>
            </div>

            <section
              aria-label="Historias del campus"
              className="bg-light-surface rounded-t-xl lg:rounded-none shadow-2xl lg:shadow-none border-t lg:border-t-0 border-light-outline-variant px-page-margin pt-2.5 pb-4 flex flex-col lg:flex-1 lg:overflow-y-auto"
            >
              {/* Drag Handle (interactive expand/collapse on mobile) */}
              <button
                type="button"
                onClick={() => setSheetExpanded((v) => !v)}
                aria-label={sheetExpanded ? 'Contraer lista de historias' : 'Expandir lista de historias'}
                className="flex justify-center py-1 mb-1.5 lg:hidden"
              >
                <span className="w-10 h-1.5 rounded-full bg-light-outline-variant block" />
              </button>

              {/* Sheet Header */}
              <div className="flex items-center justify-between gap-gutter-sm mb-3">
                <h1 className="font-headline text-headline-md text-light-on-surface">
                  {selectedPlaceFilter ? `Empiezan en ${selectedPlaceFilter}` : 'Historias del campus'}
                </h1>
                <span className="px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm tabular-nums shrink-0">
                  {filteredStories.length} {filteredStories.length === 1 ? 'historia' : 'historias'}
                </span>
              </div>

              {/* Story Cards Stack */}
              <div
                className={`flex flex-col gap-2.5 overflow-y-auto no-scrollbar transition-all ${
                  sheetExpanded ? 'max-h-[360px]' : 'max-h-[260px]'
                } lg:max-h-none`}
              >
                {filteredStories.length === 0 ? (
                  <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col items-center text-center gap-2">
                    <span className="material-symbols-outlined text-[28px] text-light-outline" aria-hidden="true">
                      search_off
                    </span>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      No encontramos historias con ese filtro.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onSearchChange('');
                        onSelectCategory('Todas');
                        onSelectPlaceFilter(null);
                      }}
                      className="min-h-[44px] px-4 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md"
                    >
                      Ver todas las historias
                    </button>
                  </div>
                ) : (
                  filteredStories.map((story, index) => {
                    const isAccentBadge =
                      story.placeName === 'Jardín Central' || index % 2 === 1;
                    return (
                      <button
                        key={story.id}
                        type="button"
                        onClick={() => onOpenStory(story)}
                        className="w-full text-left block p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change"
                      >
                        <div className="flex items-center justify-between gap-gutter-sm mb-1">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                              isAccentBadge
                                ? 'bg-accent-container text-on-accent-container'
                                : 'bg-light-primary-container text-light-on-primary-container'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              {story.icon === 'park' ? 'park' : 'location_on'}
                            </span>
                            <span>Empieza en {story.fragments[0]?.shortPlace ?? story.shortPlace}</span>
                          </span>
                          <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                            {story.fragments.length} {story.fragments.length === 1 ? 'parte' : 'partes'}
                          </span>
                        </div>
                        <h2 className="font-headline text-headline-sm text-light-on-surface mb-1">
                          {story.title}
                        </h2>
                        <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2 mb-1.5 text-pretty">
                          {story.fragments[0]?.paragraphs[0]}
                        </p>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-light-primary">
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              person
                            </span>
                            <span className="font-label text-label-md">{story.author}</span>
                          </div>
                          {story.fragments.length > 1 && (
                            <span className="min-w-0 font-label text-label-sm text-light-on-surface-variant inline-flex items-center gap-1">
                              <span className="material-symbols-outlined text-[14px] shrink-0" aria-hidden="true">
                                route
                              </span>
                              <span className="truncate">{story.fragments.map((f) => f.shortPlace).join(' → ')}</span>
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}

                {/* Featured Collaborative Chronicle Card */}
                <button
                  type="button"
                  onClick={onOpenCollaborative}
                  className="w-full text-left block p-3.5 rounded-md bg-accent-container/50 border border-accent/40 hover:bg-accent-container transition-colors duration-state-change"
                >
                  <div className="flex items-center justify-between gap-gutter-sm mb-1">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-surface text-on-accent-container font-label text-label-sm">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        group
                      </span>
                      <span>Historia colaborativa</span>
                    </span>
                    <span className="font-label text-label-sm text-on-accent-container tabular-nums">
                      {collaborativeStory.authorsCount ?? collaborativeStory.fragments.length} autores
                    </span>
                  </div>
                  <h2 className="font-headline text-headline-sm text-light-on-surface mb-1">
                    {collaborativeStory.title}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2 text-pretty">
                    {collaborativeStory.fragments[0]?.paragraphs[0]}
                  </p>
                </button>
              </div>
            </section>
          </div>
        </main>

        <BottomTabBar activeTab="explore" onSelectTab={onNavigateTab} />
      </div>
    </div>
  );
}
