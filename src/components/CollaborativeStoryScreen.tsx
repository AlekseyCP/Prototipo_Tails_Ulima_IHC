import { useState } from 'react';
import { EXTRA_CAMPUS_ZONES } from '../data/initialData';
import { Story, StoryFragment } from '../types';
import { CampusMapCanvas } from './CampusMapCanvas';
import { TopBackHeader } from './TopBackHeader';

interface CollaborativeStoryScreenProps {
  story: Story;
  userHandle: string;
  onAddFragment: (fragment: StoryFragment) => void;
  onBack: () => void;
}

export function CollaborativeStoryScreen({
  story,
  userHandle,
  onAddFragment,
  onBack,
}: CollaborativeStoryScreenProps) {
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [newPlace, setNewPlace] = useState(EXTRA_CAMPUS_ZONES[0].name);
  const [newText, setNewText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const inviteUrl = 'https://tailsulima.app/grupo/cronicas-finales';

  const handleCopyInvite = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(inviteUrl);
      }
    } catch {
      // Clipboard may be restricted in sandboxed iframes; show visual confirmation anyway
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleAddMyFragment = () => {
    if (!newText.trim()) {
      setFormError('Escribe el fragmento que quieres sumar a esta crónica.');
      return;
    }
    const zone =
      EXTRA_CAMPUS_ZONES.find((z) => z.name === newPlace) ?? EXTRA_CAMPUS_ZONES[0];
    const cleanInitials = userHandle
      .replace('@', '')
      .slice(0, 2)
      .toUpperCase();

    const fragment: StoryFragment = {
      id: `colab-f-${Date.now()}`,
      placeName: zone.name,
      shortPlace: zone.shortLabel,
      icon: zone.icon,
      x: zone.x,
      y: zone.y,
      title: `Paso ${story.fragments.length + 1} · ${zone.shortLabel}`,
      author: userHandle,
      authorInitials: cleanInitials || 'UL',
      avatarTone: 'accent',
      paragraphs: [newText.trim()],
    };

    onAddFragment(fragment);
    setNewText('');
    setFormError(null);
    setShowInviteModal(false);
  };

  const routeSteps = story.fragments.map((f) => ({ ...f }));

  return (
    <div className="min-h-screen w-full lg:flex lg:h-screen lg:overflow-hidden bg-light-surface-container-low">
      {/* Desktop Left Route Map of Collaborative Fragments */}
      <div className="hidden lg:block lg:flex-1 lg:relative lg:h-full">
        <CampusMapCanvas
          mode="route"
          steps={routeSteps}
          currentStepIndex={0}
          onSelectStep={() => {}}
        />
      </div>

      <div className="min-h-screen lg:min-h-0 lg:h-full w-full max-w-[430px] lg:w-[440px] mx-auto lg:mx-0 bg-light-surface flex flex-col justify-between shadow-xl lg:border-l lg:border-light-outline-variant">
        <TopBackHeader
          variant="leer"
          badgeIcon="group"
          badgeLabel="Colaborativa"
          onBack={onBack}
        />

        {/* Main Content */}
        <main className="flex-1 px-page-margin py-4 flex flex-col gap-gutter-md overflow-y-auto">
          <section aria-label="Resumen de la historia colaborativa" className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  favorite
                </span>
                <span>{story.category}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent-container text-on-accent-container font-label text-label-sm tabular-nums">
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  group
                </span>
                <span>{story.authorsCount ?? story.fragments.length} autores</span>
              </span>
            </div>

            <h1 className="font-headline text-headline-md text-light-on-surface text-balance">
              {story.title}
            </h1>
          </section>

          {/* Fragment Cards List */}
          <section aria-label="Fragmentos por autor" className="flex flex-col gap-3">
            {story.fragments.map((frag, index) => {
              const avatarTone =
                frag.avatarTone === 'accent'
                  ? 'bg-accent text-on-accent'
                  : frag.avatarTone === 'secondary'
                  ? 'bg-light-secondary text-light-on-secondary'
                  : 'bg-light-primary text-light-on-primary';

              return (
                <article
                  key={frag.id}
                  className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2.5"
                >
                  <header className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-label text-label-sm shrink-0 ${avatarTone}`}
                        aria-hidden="true"
                      >
                        {frag.authorInitials ?? 'UL'}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-label text-label-md text-light-on-surface truncate">
                          {frag.author ?? '@EstudianteUL'}
                        </span>
                        <span className="font-label text-label-sm text-light-on-surface-variant truncate">
                          {frag.placeName}
                        </span>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-sm text-light-primary shrink-0 tabular-nums">
                      Paso {index + 1}
                    </span>
                  </header>

                  {frag.paragraphs.map((p, pIdx) => (
                    <p
                      key={pIdx}
                      className="font-body text-body-md text-light-on-surface leading-relaxed text-pretty"
                    >
                      {p}
                    </p>
                  ))}
                </article>
              );
            })}
          </section>
        </main>

        {/* Bottom Action Bar: Invitar colaborador */}
        <footer className="relative z-30 bg-light-surface border-t border-light-outline-variant px-page-margin pt-3 pb-4">
          <button
            type="button"
            onClick={() => setShowInviteModal(true)}
            className="min-h-[48px] w-full px-gutter-lg py-3 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm shadow-sm hover:opacity-95 active:scale-[0.98] transition-transform duration-state-change"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              person_add
            </span>
            <span>Invitar colaborador</span>
          </button>
        </footer>
      </div>

      {/* Invite & Add Fragment Modal */}
      {showInviteModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Invitar colaborador o sumar fragmento"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full max-w-[430px] bg-light-surface rounded-t-xl sm:rounded-xl shadow-2xl border border-light-outline-variant p-5 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Colaborar en esta historia
              </h2>
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="min-h-[44px] min-w-[44px] rounded-full inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container"
                aria-label="Cerrar"
              >
                <span className="material-symbols-outlined" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Invite Link Section */}
            <div className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
              <span className="font-label text-label-md text-light-on-surface">
                Comparte el enlace con tu grupo
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={inviteUrl}
                  aria-label="Enlace de invitación"
                  className="flex-1 min-h-[44px] px-3 rounded-sm bg-light-surface border border-light-outline-variant font-body text-label-sm text-light-on-surface-variant"
                />
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="min-h-[44px] px-4 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm inline-flex items-center gap-1 shrink-0"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {copiedLink ? 'check' : 'content_copy'}
                  </span>
                  <span>{copiedLink ? 'Copiado' : 'Copiar'}</span>
                </button>
              </div>
            </div>

            {/* Add Fragment Form */}
            <div className="flex flex-col gap-3 pt-1 border-t border-light-outline-variant">
              <span className="font-label text-label-lg text-light-on-surface">
                O suma un nuevo fragmento ahora ({userHandle})
              </span>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="collab-place"
                  className="font-label text-label-sm text-light-on-surface-variant"
                >
                  Lugar del campus
                </label>
                <select
                  id="collab-place"
                  value={newPlace}
                  onChange={(e) => setNewPlace(e.target.value)}
                  className="min-h-[48px] px-3 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface"
                >
                  {EXTRA_CAMPUS_ZONES.map((z) => (
                    <option key={z.name} value={z.name}>
                      {z.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="collab-body"
                  className="font-label text-label-sm text-light-on-surface-variant"
                >
                  Tu fragmento
                </label>
                <textarea
                  id="collab-body"
                  rows={3}
                  maxLength={320}
                  value={newText}
                  onChange={(e) => {
                    setFormError(null);
                    setNewText(e.target.value);
                  }}
                  placeholder="Continúa la crónica desde otro rincón del campus..."
                  className="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-md text-light-on-surface resize-none"
                />
              </div>

              {formError && (
                <p className="font-label text-label-sm text-error">{formError}</p>
              )}

              <button
                type="button"
                onClick={handleAddMyFragment}
                className="min-h-[48px] w-full px-4 py-3 rounded-full bg-accent text-on-accent font-label text-label-lg inline-flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  add_comment
                </span>
                <span>Agregar fragmento</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
