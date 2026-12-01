import { ENABLE_CREATION } from '../config';

export type BottomTabId = 'explore' | 'scan' | 'reading' | 'anchor' | 'my-stories' | 'profile';

interface BottomTabBarProps {
  activeTab: BottomTabId;
  onSelectTab: (tab: BottomTabId) => void;
}

const TABS: Array<{ id: BottomTabId; label: string; icon: string; creationOnly?: boolean }> = [
  { id: 'explore', label: 'Explorar', icon: 'explore' },
  { id: 'scan', label: 'Escanear', icon: 'qr_code_scanner' },
  { id: 'reading', label: 'Mi lectura', icon: 'menu_book' },
  { id: 'anchor', label: 'Crear', icon: 'add_circle', creationOnly: true },
  { id: 'my-stories', label: 'Mis historias', icon: 'bookmarks', creationOnly: true },
  { id: 'profile', label: 'Perfil', icon: 'person' },
];

export function BottomTabBar({ activeTab, onSelectTab }: BottomTabBarProps) {
  const tabs = TABS.filter((t) => ENABLE_CREATION || !t.creationOnly);

  return (
    <footer className="no-print sticky bottom-0 z-30 bg-light-surface border-t border-light-outline-variant">
      <nav
        aria-label="Navegación principal"
        className="grid px-1 py-1"
        style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const isScan = tab.id === 'scan';

          return (
            <button
              key={tab.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectTab(tab.id)}
              className={`min-h-[56px] flex flex-col items-center justify-center gap-1 font-label text-label-sm transition-colors duration-state-change whitespace-nowrap ${
                isActive ? 'text-light-primary' : 'text-light-on-surface-variant hover:text-light-primary'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[24px] ${isActive ? 'material-symbols-filled' : ''} ${
                  isScan ? `rounded-full px-3 ${isActive ? 'bg-accent text-on-accent' : 'bg-accent-container text-on-accent-container'}` : ''
                }`}
                aria-hidden="true"
                style={isScan ? { width: 'auto' } : undefined}
              >
                {tab.icon}
              </span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </footer>
  );
}
