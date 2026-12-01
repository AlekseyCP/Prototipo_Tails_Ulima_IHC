import { Story } from '../types';

export const categoryIconOf = (category: Story['category']) =>
  category === 'Historia'
    ? 'history_edu'
    : category === 'Leyendas'
    ? 'nights_stay'
    : category === 'Recuerdos'
    ? 'favorite'
    : 'auto_stories';

/** Recorrido de lugares de una historia, p. ej. "Cafetería → Biblioteca → Canchas". */
export function RoutePlaces({ story, unlockedCount = 0 }: { story: Story; unlockedCount?: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-1 font-label text-label-sm text-light-on-surface-variant" aria-label="Recorrido de la historia">
      {story.fragments.map((f, idx) => (
        <li key={f.id} className="inline-flex items-center gap-1">
          {idx > 0 && (
            <span className="material-symbols-outlined text-[14px] text-light-outline" aria-hidden="true">
              arrow_forward
            </span>
          )}
          <span
            className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full ${
              idx < unlockedCount
                ? 'bg-light-primary-container text-light-on-primary-container'
                : 'bg-light-surface border border-light-outline-variant'
            }`}
          >
            <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
              {idx < unlockedCount ? 'lock_open' : 'lock'}
            </span>
            {f.shortPlace}
          </span>
        </li>
      ))}
    </ol>
  );
}

interface StoryStartCardProps {
  story: Story;
  completed?: boolean;
  busy?: boolean;
  onStart: () => void;
}

/** Tarjeta de una historia que empieza en el lugar escaneado. */
export function StoryStartCard({ story, completed, busy, onStart }: StoryStartCardProps) {
  return (
    <article className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            {story.isCollaborative ? 'group' : categoryIconOf(story.category)}
          </span>
          <span>{story.isCollaborative ? 'Colaborativa' : story.category}</span>
        </span>
        <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
          {story.fragments.length} {story.fragments.length === 1 ? 'parte' : 'partes'}
        </span>
      </div>
      <h3 className="font-headline text-headline-sm text-light-on-surface text-balance">{story.title}</h3>
      <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2 text-pretty">
        {story.fragments[0]?.paragraphs[0]}
      </p>
      <RoutePlaces story={story} />
      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="inline-flex items-center gap-1 text-light-primary font-label text-label-md min-w-0">
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            person
          </span>
          <span className="truncate">{story.author}</span>
          {completed && (
            <span className="ml-1 inline-flex items-center gap-0.5 text-success font-label text-label-sm">
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                check_circle
              </span>
              Leída
            </span>
          )}
        </span>
        <button
          type="button"
          disabled={busy}
          onClick={onStart}
          className="min-h-[44px] px-4 rounded-full bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center gap-1 shrink-0 hover:opacity-95 active:scale-[0.98] disabled:opacity-50 transition-transform duration-state-change"
        >
          <span>{completed ? 'Leer de nuevo' : 'Empezar a leer'}</span>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </div>
    </article>
  );
}
