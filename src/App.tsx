import { useCallback, useEffect, useState } from 'react';
import { api, ReadingState } from './api';
import { BottomTabId } from './components/BottomTabBar';
import { CollaborativeStoryScreen } from './components/CollaborativeStoryScreen';
import { AnchorPointSelection, CreateAnchorScreen } from './components/CreateAnchorScreen';
import { CreatePublishedScreen } from './components/CreatePublishedScreen';
import { CreateWriteScreen } from './components/CreateWriteScreen';
import { ExploreScreen } from './components/ExploreScreen';
import { MyStoriesScreen } from './components/MyStoriesScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { QrCodesScreen } from './components/QrCodesScreen';
import { ReadingScreen } from './components/ReadingScreen';
import { RouteViewScreen } from './components/RouteViewScreen';
import { ReadingEvent, ScanScreen } from './components/ScanScreen';
import { StoryDetailScreen } from './components/StoryDetailScreen';
import { ENABLE_CREATION } from './config';
import {
  CAMPUS_LANDMARKS,
  INITIAL_COLLABORATIVE_STORY,
  INITIAL_STORIES,
} from './data/initialData';
import {
  AppScreen,
  Category,
  DraftStop,
  Story,
  StoryFragment,
  Visibility,
} from './types';

// Solo preferencias del dispositivo; las historias y el avance de lectura viven en el backend.
const STORAGE_KEYS = {
  SAVED: 'tailsulima_saved_v1',
  PSEUDONYM: 'tailsulima_pseudonym_v1',
  ONBOARDED: 'tailsulima_onboarded_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

/** QR que llega por la URL (?qr=ULIMA-JARDIN) cuando se escanea con la cámara nativa del celular. */
function takeQrFromUrl(): string | null {
  const params = new URLSearchParams(window.location.search);
  const qr = params.get('qr');
  if (qr) {
    params.delete('qr');
    const rest = params.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${rest ? `?${rest}` : ''}`);
  }
  return qr;
}

const DEFAULT_ANCHOR: AnchorPointSelection = {
  name: CAMPUS_LANDMARKS[0].name,
  shortLabel: CAMPUS_LANDMARKS[0].shortLabel,
  icon: CAMPUS_LANDMARKS[0].icon,
  x: CAMPUS_LANDMARKS[0].x,
  y: CAMPUS_LANDMARKS[0].y,
};

export default function App() {
  const [pendingQr, setPendingQr] = useState<string | null>(() => takeQrFromUrl());
  const [screen, setScreen] = useState<AppScreen>(() => {
    if (pendingQr) return 'scan';
    const onboarded = loadFromStorage<boolean>(STORAGE_KEYS.ONBOARDED, false);
    return onboarded ? 'explore' : 'onboarding';
  });
  const [returnScreen, setReturnScreen] = useState<AppScreen>('explore');

  // Datos del backend (con los datos semilla como respaldo mientras cargan).
  const [stories, setStories] = useState<Story[]>(INITIAL_STORIES);
  const [collaborativeStory, setCollaborativeStory] = useState<Story>(INITIAL_COLLABORATIVE_STORY);
  const [readingState, setReadingState] = useState<ReadingState>({ reading: null, completed: [] });
  const [serverError, setServerError] = useState<string | null>(null);

  // Lectura por QR
  const [finishedStory, setFinishedStory] = useState<Story | null>(null);
  const [readingToast, setReadingToast] = useState<string | null>(null);

  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadFromStorage<string[]>(STORAGE_KEYS.SAVED, [])
  );
  const [pseudonym, setPseudonym] = useState<string>(() =>
    loadFromStorage<string>(STORAGE_KEYS.PSEUDONYM, '@BúhoDeLaBiblio')
  );

  // Explore state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'Todas'>('Todas');
  const [selectedPlaceFilter, setSelectedPlaceFilter] = useState<string | null>(null);

  // Reading state
  const [activeStoryId, setActiveStoryId] = useState<string>(INITIAL_STORIES[0].id);

  // Create / Edit workflow state (solo si ENABLE_CREATION)
  const [selectedAnchor, setSelectedAnchor] = useState<AnchorPointSelection>(DEFAULT_ANCHOR);
  const [editingStoryId, setEditingStoryId] = useState<string | null>(null);
  const [draftStops, setDraftStops] = useState<DraftStop[]>([]);
  const [activeStopIndex, setActiveStopIndex] = useState(0);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftCategory, setDraftCategory] = useState<Category>('Anécdotas');
  const [draftVisibility, setDraftVisibility] = useState<Visibility>('Público');
  const [isAddingRouteStop, setIsAddingRouteStop] = useState(false);
  const [lastPublishedStoryId, setLastPublishedStoryId] = useState<string>(INITIAL_STORIES[0].id);

  const loadAll = useCallback(async () => {
    try {
      const [remoteStories, remoteCollab, remoteReading] = await Promise.all([
        api.listStories(),
        api.getCollaborative(),
        api.getReading(),
      ]);
      setStories(remoteStories);
      setCollaborativeStory(remoteCollab);
      setReadingState(remoteReading);
      setServerError(null);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'No se pudo conectar con el servidor.'
      );
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.SAVED, savedIds);
  }, [savedIds]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PSEUDONYM, pseudonym);
  }, [pseudonym]);

  const allStories = [...stories, collaborativeStory];
  const activeStory = allStories.find((s) => s.id === activeStoryId) ?? stories[0];
  const lastPublishedStory =
    stories.find((s) => s.id === lastPublishedStoryId) ?? stories[0];

  const { reading, completed } = readingState;
  const completedStories = completed
    .map((id) => allStories.find((s) => s.id === id))
    .filter((s): s is Story => Boolean(s));

  /** Cuántos fragmentos de una historia puede leer este dispositivo. */
  const unlockedCountFor = (story: Story) =>
    completed.includes(story.id)
      ? story.fragments.length
      : reading?.story.id === story.id
      ? reading.unlockedIndex + 1
      : 0;

  const handleCompleteOnboarding = () => {
    saveToStorage(STORAGE_KEYS.ONBOARDED, true);
    setScreen('explore');
  };

  const handleOpenStory = (story: Story, from: AppScreen) => {
    setActiveStoryId(story.id);
    setReturnScreen(from);
    setScreen('detail');
  };

  const handleToggleSave = (storyId: string) => {
    setSavedIds((prev) =>
      prev.includes(storyId)
        ? prev.filter((id) => id !== storyId)
        : [...prev, storyId]
    );
  };

  // ---------- Lectura por QR ----------

  const goToScan = () => {
    setFinishedStory(null);
    setScreen('scan');
  };

  const handleReadingChange = useCallback((state: ReadingState, event: ReadingEvent) => {
    setReadingState(state);
    if (event.type === 'finished') {
      setFinishedStory(event.story);
      setReadingToast(
        event.story.fragments.length > 1 ? '¡Desbloqueaste la última parte!' : 'Historia de una sola parte'
      );
    } else if (event.type === 'advanced' && state.reading) {
      setFinishedStory(null);
      setReadingToast(`¡Desbloqueaste la parte ${state.reading.unlockedIndex + 1}!`);
    } else {
      setFinishedStory(null);
      setReadingToast(null);
    }
    setScreen('reading');
  }, []);

  const handleStopReading = async () => {
    await api.stopReading();
    setReadingState((prev) => ({ ...prev, reading: null }));
    setFinishedStory(null);
  };

  const handleResetDemo = async () => {
    await api.resetDemoData();
    setFinishedStory(null);
    setSavedIds([]);
    await loadAll();
  };

  // ---------- Creación (desactivada por defecto, ver src/config.ts) ----------

  const resetCreateFlow = () => {
    setEditingStoryId(null);
    setDraftStops([]);
    setActiveStopIndex(0);
    setDraftTitle('');
    setDraftCategory('Anécdotas');
    setDraftVisibility('Público');
    setIsAddingRouteStop(false);
    setSelectedAnchor(DEFAULT_ANCHOR);
  };

  const handleStartNewAnchor = () => {
    if (!ENABLE_CREATION) return;
    resetCreateFlow();
    setScreen('anchor');
  };

  const handleConfirmAnchorToWrite = () => {
    if (isAddingRouteStop && draftStops.length > 0) {
      const nextStop: DraftStop = {
        id: `stop-${Date.now()}`,
        placeName: selectedAnchor.name,
        shortPlace: selectedAnchor.shortLabel,
        icon: selectedAnchor.icon,
        x: selectedAnchor.x,
        y: selectedAnchor.y,
        title: `Parada en ${selectedAnchor.shortLabel}`,
        body: '',
      };
      const updated = [...draftStops, nextStop];
      setDraftStops(updated);
      setActiveStopIndex(updated.length - 1);
      setIsAddingRouteStop(false);
      setScreen('write');
      return;
    }

    if (draftStops.length === 0) {
      setDraftStops([
        {
          id: `stop-${Date.now()}`,
          placeName: selectedAnchor.name,
          shortPlace: selectedAnchor.shortLabel,
          icon: selectedAnchor.icon,
          x: selectedAnchor.x,
          y: selectedAnchor.y,
          title: draftTitle,
          body: '',
        },
      ]);
      setActiveStopIndex(0);
    } else {
      setDraftStops((prev) =>
        prev.map((s, idx) =>
          idx === 0
            ? {
                ...s,
                placeName: selectedAnchor.name,
                shortPlace: selectedAnchor.shortLabel,
                icon: selectedAnchor.icon,
                x: selectedAnchor.x,
                y: selectedAnchor.y,
              }
            : s
        )
      );
    }
    setScreen('write');
  };

  const handleEditExistingStory = (story: Story) => {
    setEditingStoryId(story.id);
    setDraftTitle(story.title);
    setDraftCategory(story.category);
    setDraftVisibility(story.visibility);
    setSelectedAnchor({
      name: story.placeName,
      shortLabel: story.shortPlace,
      icon: story.icon,
      x: story.x,
      y: story.y,
    });
    setDraftStops(
      story.fragments.map((f) => ({
        id: f.id,
        placeName: f.placeName,
        shortPlace: f.shortPlace,
        icon: f.icon,
        x: f.x,
        y: f.y,
        title: f.title,
        body: f.paragraphs.join('\n\n'),
      }))
    );
    setActiveStopIndex(0);
    setIsAddingRouteStop(false);
    setScreen('write');
  };

  const buildStoryFromDraft = (status: 'publicada' | 'borrador'): Story => {
    const firstStop = draftStops[0] ?? {
      id: `stop-${Date.now()}`,
      placeName: selectedAnchor.name,
      shortPlace: selectedAnchor.shortLabel,
      icon: selectedAnchor.icon,
      x: selectedAnchor.x,
      y: selectedAnchor.y,
      title: draftTitle,
      body: '',
    };

    const resolvedTitle =
      draftTitle.trim() || firstStop.title.trim() || `Historia en ${firstStop.shortPlace}`;

    const fragments: StoryFragment[] = draftStops.map((stop, idx) => ({
      id: stop.id,
      placeName: stop.placeName,
      shortPlace: stop.shortPlace,
      icon: stop.icon,
      x: stop.x,
      y: stop.y,
      title: idx === 0 ? resolvedTitle : stop.title.trim() || `Parada ${idx + 1}`,
      paragraphs: stop.body
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
    }));

    const id = editingStoryId ?? `historia-user-${Date.now()}`;

    return {
      id,
      title: resolvedTitle,
      category: draftCategory,
      author: pseudonym,
      dateLabel: 'Hoy',
      status,
      visibility: draftVisibility,
      placeName: firstStop.placeName,
      shortPlace: firstStop.shortPlace,
      detailSubtext: firstStop.shortPlace,
      distanceMeters: 0,
      x: firstStop.x,
      y: firstStop.y,
      icon: firstStop.icon,
      fragments:
        fragments.length > 0 && fragments[0].paragraphs.length > 0
          ? fragments
          : [
              {
                ...firstStop,
                title: resolvedTitle,
                paragraphs: [firstStop.body.trim() || 'Borrador guardado en el campus.'],
              },
            ],
      routeSteps: fragments.length > 1 ? fragments : undefined,
      isMine: true,
    };
  };

  const upsertStory = (storyToSave: Story) => {
    setStories((prev) => {
      const exists = prev.some((s) => s.id === storyToSave.id);
      if (exists) {
        return prev.map((s) => (s.id === storyToSave.id ? storyToSave : s));
      }
      return [storyToSave, ...prev];
    });
    api.saveStory(storyToSave).catch((err) => setServerError(err.message));
  };

  const handleSaveDraft = () => {
    const draftStory = buildStoryFromDraft('borrador');
    upsertStory(draftStory);
    setEditingStoryId(draftStory.id);
  };

  const handlePublishStory = () => {
    const publishedStory = buildStoryFromDraft('publicada');
    upsertStory(publishedStory);
    setLastPublishedStoryId(publishedStory.id);
    setActiveStoryId(publishedStory.id);
    setScreen('published');
  };

  const handleAddCollaborativeFragment = (fragment: StoryFragment) => {
    api
      .addCollaborativeFragment(fragment)
      .then(setCollaborativeStory)
      .catch((err) => setServerError(err.message));
  };

  // ---------- Navegación ----------

  const handleNavigateTab = (tab: BottomTabId) => {
    if (tab === 'explore') {
      setScreen('explore');
    } else if (tab === 'scan') {
      goToScan();
    } else if (tab === 'reading') {
      setScreen('reading');
    } else if (tab === 'anchor') {
      handleStartNewAnchor();
    } else if (tab === 'my-stories') {
      setScreen('my-stories');
    } else if (tab === 'profile') {
      setScreen('profile');
    }
  };

  const openCollaborative = (from: AppScreen) => {
    if (ENABLE_CREATION) {
      setReturnScreen(from);
      setScreen('collaborative');
    } else {
      handleOpenStory(collaborativeStory, from);
    }
  };

  const banner = serverError ? (
    <div
      role="alert"
      className="no-print fixed top-2 left-1/2 -translate-x-1/2 z-[60] max-w-[420px] w-[calc(100%-16px)] px-4 py-2.5 rounded-md bg-error text-on-error shadow-lg font-label text-label-md flex items-center gap-2"
    >
      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
        cloud_off
      </span>
      <span className="flex-1">{serverError} Revisa que el backend esté corriendo (npm run dev).</span>
      <button type="button" onClick={loadAll} className="underline shrink-0">
        Reintentar
      </button>
    </div>
  ) : null;

  return (
    <>
      {banner}
      {renderScreen()}
    </>
  );

  function renderScreen() {
    if (screen === 'onboarding') {
      return <OnboardingScreen onComplete={handleCompleteOnboarding} />;
    }

    if (screen === 'explore') {
      return (
        <ExploreScreen
          stories={stories}
          collaborativeStory={collaborativeStory}
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          selectedPlaceFilter={selectedPlaceFilter}
          onSearchChange={setSearchQuery}
          onSelectCategory={setSelectedCategory}
          onSelectPlaceFilter={setSelectedPlaceFilter}
          onOpenStory={(story) => handleOpenStory(story, 'explore')}
          onOpenCollaborative={() => openCollaborative('explore')}
          onSwitchToCreate={handleStartNewAnchor}
          onScan={goToScan}
          onNavigateTab={handleNavigateTab}
        />
      );
    }

    if (screen === 'scan') {
      return (
        <ScanScreen
          stories={stories}
          reading={reading}
          completedIds={completed}
          initialPayload={pendingQr}
          onConsumeInitialPayload={() => setPendingQr(null)}
          onReadingChange={handleReadingChange}
          onReadingStopped={() => setReadingState((prev) => ({ ...prev, reading: null }))}
          onGoToReading={() => setScreen('reading')}
          onNavigateTab={handleNavigateTab}
        />
      );
    }

    if (screen === 'reading') {
      return (
        <ReadingScreen
          reading={reading}
          finishedStory={finishedStory}
          completedStories={completedStories}
          toast={readingToast}
          onDismissToast={() => setReadingToast(null)}
          onScan={goToScan}
          onStopReading={handleStopReading}
          onOpenStory={(story) => handleOpenStory(story, 'reading')}
          onNavigateTab={handleNavigateTab}
        />
      );
    }

    if (screen === 'qr-codes') {
      return <QrCodesScreen onBack={() => setScreen('profile')} />;
    }

    if (screen === 'detail') {
      return (
        <StoryDetailScreen
          key={activeStory.id}
          story={activeStory}
          unlockedCount={unlockedCountFor(activeStory)}
          isReadingThis={reading?.story.id === activeStory.id}
          isSaved={savedIds.includes(activeStory.id)}
          onToggleSave={handleToggleSave}
          onBack={() => setScreen(returnScreen)}
          onOpenRoute={(story) => {
            setActiveStoryId(story.id);
            setScreen('route');
          }}
          onScan={goToScan}
          onContinueReading={() => setScreen('reading')}
        />
      );
    }

    if (screen === 'route') {
      return (
        <RouteViewScreen
          story={activeStory}
          unlockedCount={unlockedCountFor(activeStory)}
          onBack={() => setScreen('detail')}
        />
      );
    }

    if (ENABLE_CREATION && screen === 'anchor') {
      return (
        <CreateAnchorScreen
          selectedPoint={selectedAnchor}
          pendingRouteCount={isAddingRouteStop ? draftStops.length : 0}
          onSelectPoint={setSelectedAnchor}
          onConfirmWrite={handleConfirmAnchorToWrite}
          onSwitchToRead={() => setScreen('explore')}
          onNavigateTab={handleNavigateTab}
        />
      );
    }

    if (ENABLE_CREATION && screen === 'write') {
      return (
        <CreateWriteScreen
          stops={
            draftStops.length > 0
              ? draftStops
              : [
                  {
                    id: 'stop-fallback',
                    placeName: selectedAnchor.name,
                    shortPlace: selectedAnchor.shortLabel,
                    icon: selectedAnchor.icon,
                    x: selectedAnchor.x,
                    y: selectedAnchor.y,
                    title: draftTitle,
                    body: '',
                  },
                ]
          }
          activeStopIndex={activeStopIndex}
          storyTitle={draftTitle}
          category={draftCategory}
          visibility={draftVisibility}
          authorHandle={pseudonym}
          isEditingExisting={Boolean(editingStoryId)}
          onChangeStopIndex={setActiveStopIndex}
          onUpdateStop={(index, patch) => {
            setDraftStops((prev) =>
              prev.map((s, idx) => (idx === index ? { ...s, ...patch } : s))
            );
          }}
          onChangeStoryTitle={setDraftTitle}
          onChangeCategory={setDraftCategory}
          onChangeVisibility={setDraftVisibility}
          onAddAnotherPoint={() => {
            setIsAddingRouteStop(true);
            setScreen('anchor');
          }}
          onSaveDraft={handleSaveDraft}
          onPublish={handlePublishStory}
          onBack={() => {
            setIsAddingRouteStop(false);
            setScreen(editingStoryId ? 'my-stories' : 'anchor');
          }}
        />
      );
    }

    if (ENABLE_CREATION && screen === 'published') {
      return (
        <CreatePublishedScreen
          story={lastPublishedStory}
          onViewStory={() => {
            setActiveStoryId(lastPublishedStory.id);
            setReturnScreen('explore');
            setScreen('detail');
          }}
          onKeepCreating={handleStartNewAnchor}
          onGoHome={() => setScreen('explore')}
        />
      );
    }

    if (ENABLE_CREATION && screen === 'my-stories') {
      return (
        <MyStoriesScreen
          stories={stories}
          collaborativeStory={collaborativeStory}
          onCreateNew={handleStartNewAnchor}
          onViewStory={(story) => handleOpenStory(story, 'my-stories')}
          onEditStory={handleEditExistingStory}
          onOpenCollaborative={() => openCollaborative('my-stories')}
          onNavigateTab={handleNavigateTab}
        />
      );
    }

    if (ENABLE_CREATION && screen === 'collaborative') {
      return (
        <CollaborativeStoryScreen
          story={collaborativeStory}
          userHandle={pseudonym}
          onAddFragment={handleAddCollaborativeFragment}
          onBack={() => setScreen(returnScreen)}
        />
      );
    }

    return (
      <ProfileScreen
        pseudonym={pseudonym}
        stories={allStories}
        savedIds={savedIds}
        onChangePseudonym={setPseudonym}
        onOpenStory={(story) => handleOpenStory(story, 'profile')}
        onReplayOnboarding={() => setScreen('onboarding')}
        onNavigateTab={handleNavigateTab}
        completedCount={completed.length}
        isReading={Boolean(reading)}
        onOpenQrCodes={() => setScreen('qr-codes')}
        onResetDemo={handleResetDemo}
      />
    );
  }
}
