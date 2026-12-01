import React, { useRef, useState } from 'react';
import { CAMPUS_LANDMARKS, CAMPUS_PLACES, EXTRA_CAMPUS_ZONES } from '../data/initialData';
import { CampusPlace, Story, StoryFragment } from '../types';
import { CampusMapImage } from './CampusMapImage';

interface ExploreMapProps {
  mode: 'explore';
  stories: Story[];
  selectedPlaceFilter: string | null;
  activeStoryId?: string | null;
  onSelectLandmark: (place: CampusPlace) => void;
  onSelectStoryPin?: (story: Story) => void;
  centerTrigger?: number;
}

interface AnchorMapProps {
  mode: 'anchor';
  selectedPoint: { name: string; shortLabel: string; icon: string; x: number; y: number };
  onDropPin: (point: { name: string; shortLabel: string; icon: string; x: number; y: number }) => void;
  centerTrigger?: number;
}

interface RouteMapProps {
  mode: 'route';
  steps: StoryFragment[];
  currentStepIndex: number;
  onSelectStep: (index: number) => void;
}

type CampusMapCanvasProps = (ExploreMapProps | AnchorMapProps | RouteMapProps) & {
  className?: string;
};

export function CampusMapCanvas(props: CampusMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pulseCenter, setPulseCenter] = useState(false);

  // Trigger subtle ring feedback when parent increments centerTrigger
  const triggerCenter = 'centerTrigger' in props ? props.centerTrigger : 0;
  const lastTriggerRef = useRef(triggerCenter);
  if (triggerCenter !== lastTriggerRef.current) {
    lastTriggerRef.current = triggerCenter;
    if (!pulseCenter) {
      setTimeout(() => setPulseCenter(true), 0);
      setTimeout(() => setPulseCenter(false), 700);
    }
  }

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (props.mode !== 'anchor' || !containerRef.current) return;
    // Ignore clicks on buttons
    if ((e.target as HTMLElement).closest('button')) return;

    const rect = containerRef.current.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    const x = Math.min(90, Math.max(10, Math.round(rawX)));
    const y = Math.min(72, Math.max(16, Math.round(rawY)));

    // Find closest named campus zone
    let closest = EXTRA_CAMPUS_ZONES[0];
    let minDist = Infinity;
    for (const zone of EXTRA_CAMPUS_ZONES) {
      const dist = Math.hypot(zone.x - x, zone.y - y);
      if (dist < minDist) {
        minDist = dist;
        closest = zone;
      }
    }

    const isNearZone = minDist < 18;
    props.onDropPin({
      name: isNearZone ? closest.name : `Cerca de ${closest.name}`,
      shortLabel: isNearZone ? closest.shortLabel : 'Nuevo punto',
      icon: isNearZone ? closest.icon : 'location_on',
      x,
      y,
    });
  };

  // Historias en lugares que no tienen QR (solo si se reactiva la creación)
  const baseLandmarkNames = new Set(CAMPUS_PLACES.map((l) => l.name));
  // Lugares donde empieza al menos una historia publicada
  const startPlaceNames =
    props.mode === 'explore'
      ? new Set(props.stories.filter((s) => s.status === 'publicada').map((s) => s.fragments[0]?.placeName))
      : new Set<string>();
  const extraStoryPins =
    props.mode === 'explore'
      ? props.stories.filter(
          (s) => s.status === 'publicada' && !baseLandmarkNames.has(s.placeName)
        )
      : [];

  return (
    <div
      ref={containerRef}
      onClick={handleMapClick}
      className={`relative w-full h-full overflow-hidden bg-light-surface-container-low select-none ${
        props.mode === 'anchor' ? 'cursor-crosshair' : ''
      } ${props.className ?? ''}`}
    >
      <CampusMapImage
        alt={
          props.mode === 'anchor'
            ? 'Mapa del campus de la Universidad de Lima en modo Crear'
            : props.mode === 'route'
            ? 'Ruta de la historia sobre el mapa del campus'
            : 'Mapa ilustrado del campus de la Universidad de Lima'
        }
        className="w-full h-full object-cover object-center transition-transform duration-300"
      />

      {/* Soft readability scrim at top/bottom edges */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/5 via-transparent to-black/10" />

      {/* EXPLORE MODE PINS */}
      {props.mode === 'explore' && (
        <>
          {CAMPUS_PLACES.map((lm) => {
            const isFocused = props.selectedPlaceFilter === lm.name;
            const startsHere = startPlaceNames.has(lm.name);
            const pinCircleStyle = startsHere
              ? 'bg-light-primary text-light-on-primary border-light-surface'
              : 'bg-light-surface text-light-primary border-light-primary';

            return (
              <button
                key={lm.id}
                type="button"
                onClick={() => props.onSelectLandmark(lm)}
                aria-label={`${lm.name}${startsHere ? ' · aquí empiezan historias' : ''}`}
                style={{ left: `${lm.x}%`, top: `${lm.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 min-w-[48px] min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-transform duration-state-change hover:scale-110 active:scale-95 ${
                  isFocused ? 'scale-110 z-20' : ''
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-full border-2 shadow-md flex items-center justify-center ${pinCircleStyle} ${
                    isFocused ? 'ring-4 ring-light-primary-container' : ''
                  }`}
                >
                  <span
                    className="material-symbols-outlined material-symbols-filled text-[15px]"
                    aria-hidden="true"
                  >
                    {lm.icon}
                  </span>
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded-sm shadow-sm font-label text-label-sm leading-none whitespace-nowrap ${
                    isFocused
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface text-light-on-surface'
                  }`}
                >
                  {lm.shortLabel}
                </span>
              </button>
            );
          })}

          {extraStoryPins.map((story) => {
            const isFocused = props.activeStoryId === story.id;
            return (
              <button
                key={story.id}
                type="button"
                onClick={() => props.onSelectStoryPin?.(story)}
                style={{ left: `${story.x}%`, top: `${story.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10 min-w-[48px] min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-transform duration-state-change hover:scale-110 active:scale-95"
              >
                <span
                  className={`w-7 h-7 rounded-full bg-accent text-on-accent border-2 border-light-surface shadow-md flex items-center justify-center ${
                    isFocused ? 'ring-4 ring-accent-container' : ''
                  }`}
                >
                  <span
                    className="material-symbols-outlined material-symbols-filled text-[15px]"
                    aria-hidden="true"
                  >
                    {story.icon || 'auto_stories'}
                  </span>
                </span>
                <span className="px-1.5 py-0.5 rounded-sm bg-light-surface shadow-sm font-label text-label-sm text-light-on-surface leading-none whitespace-nowrap max-w-[110px] truncate">
                  {story.shortPlace}
                </span>
              </button>
            );
          })}

        </>
      )}

      {/* ANCHOR MODE PINS */}
      {props.mode === 'anchor' && (
        <>
          {/* Secondary Reference Landmark Pins */}
          {CAMPUS_LANDMARKS.map((lm) => {
            const isSelected =
              Math.abs(lm.x - props.selectedPoint.x) < 3 &&
              Math.abs(lm.y - props.selectedPoint.y) < 3;
            if (isSelected) return null;

            return (
              <button
                key={lm.id}
                type="button"
                onClick={() =>
                  props.onDropPin({
                    name: lm.name,
                    shortLabel: lm.shortLabel,
                    icon: lm.icon,
                    x: lm.x,
                    y: lm.y,
                  })
                }
                style={{ left: `${lm.x}%`, top: `${lm.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10 min-w-[48px] min-h-[48px] flex flex-col items-center justify-center gap-0.5 hover:scale-105 transition-transform duration-state-change"
              >
                <span
                  className={`w-6 h-6 rounded-full bg-light-surface border border-light-outline-variant shadow-sm flex items-center justify-center ${
                    lm.tone === 'success' ? 'text-success' : 'text-light-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    {lm.icon}
                  </span>
                </span>
                <span className="px-1.5 py-0.5 rounded-sm bg-light-surface shadow-sm font-label text-label-sm text-light-on-surface-variant leading-none whitespace-nowrap">
                  {lm.shortLabel}
                </span>
              </button>
            );
          })}

          {/* Newly Dropped Orange Pin */}
          <div
            style={{ left: `${props.selectedPoint.x}%`, top: `${props.selectedPoint.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-20 min-w-[48px] min-h-[48px] flex flex-col items-center justify-center gap-1 pointer-events-none transition-all duration-200"
          >
            <span
              className={`w-9 h-9 rounded-full bg-accent text-on-accent border-2 border-light-surface ring-4 ring-accent-container shadow-lg flex items-center justify-center ${
                pulseCenter ? 'scale-110' : ''
              }`}
            >
              <span
                className="material-symbols-outlined material-symbols-filled text-[20px]"
                aria-hidden="true"
              >
                location_on
              </span>
            </span>
            <span className="px-2 py-0.5 rounded-full bg-light-surface shadow-md border border-accent font-label text-label-sm text-light-on-surface leading-none whitespace-nowrap">
              {props.selectedPoint.shortLabel}
            </span>
          </div>
        </>
      )}

      {/* ROUTE MODE SVG CONNECTOR + NUMBERED PINS */}
      {props.mode === 'route' && (
        <>
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {props.steps.length > 1 && (
              <polyline
                points={props.steps.map((s) => `${s.x},${s.y}`).join(' ')}
                fill="none"
                stroke="#1F3A5F"
                strokeWidth="1.1"
                strokeDasharray="2.2 1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>

          {props.steps.map((step, idx) => {
            const isActive = idx === props.currentStepIndex;
            const isVisited = idx < props.currentStepIndex;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => props.onSelectStep(idx)}
                style={{ left: `${step.x}%`, top: `${step.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 min-w-[48px] min-h-[48px] flex flex-col items-center justify-center gap-0.5 hover:scale-110 transition-transform duration-state-change"
              >
                <span
                  className={`rounded-full border-2 shadow-md flex items-center justify-center font-label tabular-nums transition-all duration-state-change ${
                    isActive
                      ? 'w-8 h-8 bg-accent text-on-accent border-light-surface ring-4 ring-accent-container text-label-md'
                      : isVisited
                      ? 'w-7 h-7 bg-light-primary text-light-on-primary border-light-surface text-label-sm'
                      : 'w-7 h-7 bg-light-surface text-light-primary border-light-primary text-label-sm'
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="px-1.5 py-0.5 rounded-sm bg-light-surface shadow-sm font-label text-label-sm text-light-on-surface leading-none whitespace-nowrap">
                  {step.shortPlace}
                </span>
              </button>
            );
          })}
        </>
      )}
    </div>
  );
}
