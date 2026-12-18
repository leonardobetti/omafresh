import { useEffect, useRef } from 'react';
import { Link } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'motion/react';
import {
  IconCheck,
  IconChevronDown,
  IconLayoutGrid,
  IconMaximize,
  IconPlayerPlay,
  IconPlayerStop,
} from '@tabler/icons-react';
import type { Scheme } from '../data/collection';
import { Swatches } from './Swatches';
import { ModeFilter, type ModeFilterValue } from './ModeFilter';

interface HeaderProps {
  schemes: Scheme[];
  activeScheme: Scheme;
  modeFilter: ModeFilterValue;
  onModeFilterChange: (mode: ModeFilterValue) => void;
  schemesOpen: boolean;
  onToggleSchemes: () => void;
  onCloseMenus: () => void;
  onSelectScheme: (scheme: Scheme) => void;
  hasIntro: boolean;
  introPlaying: boolean;
  onToggleIntro: () => void;
  onOpenGrid: () => void;
  onEnterClean: () => void;
  clean: boolean;
  schemeTriggerRef: React.RefObject<HTMLButtonElement | null>;
  expandTriggerRef: React.RefObject<HTMLButtonElement | null>;
}

export function Header({
  schemes,
  activeScheme,
  modeFilter,
  onModeFilterChange,
  schemesOpen,
  onToggleSchemes,
  onCloseMenus,
  onSelectScheme,
  hasIntro,
  introPlaying,
  onToggleIntro,
  onOpenGrid,
  onEnterClean,
  clean,
  schemeTriggerRef,
  expandTriggerRef,
}: HeaderProps) {
  const pickerRef = useRef<HTMLDivElement>(null);
  const menuListRef = useRef<HTMLDivElement>(null);

  const visibleSchemes = schemes.filter(
    (s) => modeFilter === 'all' || modeFilter === (s.light ? 'light' : 'dark')
  );

  useEffect(() => {
    if (schemesOpen && menuListRef.current) {
      const activeEl = menuListRef.current.querySelector<HTMLElement>('[aria-pressed="true"]');
      activeEl?.scrollIntoView({ block: 'nearest' });
    }
  }, [schemesOpen]);

  return (
    <header inert={clean}>
      <Link to="/" className="brand" aria-label="Omafresh home">
        Omafresh
      </Link>

      <div
        ref={pickerRef}
        className="picker"
        onBlur={(event) => {
          if (!pickerRef.current?.contains(event.relatedTarget as Node)) {
            if (schemesOpen) onCloseMenus();
          }
        }}
      >
        <button
          ref={schemeTriggerRef}
          id="scheme"
          type="button"
          className="control"
          aria-expanded={schemesOpen}
          aria-controls="schemes"
          aria-label={`Color scheme: ${activeScheme.name}`}
          onClick={onToggleSchemes}
        >
          <Swatches colors={activeScheme.colors} />
          <span className="scheme-name">{activeScheme.name}</span>
          <IconChevronDown size={16} className="down" aria-hidden="true" />
        </button>

        <AnimatePresence>
          {schemesOpen && (
            <motion.div
              ref={menuListRef}
              id="schemes"
              className="menu"
              initial={{ opacity: 0, scale: 0.98, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <ModeFilter mode={modeFilter} onChange={onModeFilterChange} />
              {visibleSchemes.length === 0 ? (
                <div className="px-3.5 py-3 text-sm text-[#c5c3be]">
                  No {modeFilter} schemes yet.
                </div>
              ) : (
                visibleSchemes.map((scheme) => {
                  const isActive = scheme.id === activeScheme.id;
                  return (
                    <button
                      key={scheme.id}
                      type="button"
                      data-scheme={scheme.id}
                      aria-pressed={isActive}
                      onClick={() => {
                        onSelectScheme(scheme);
                        onCloseMenus();
                        schemeTriggerRef.current?.focus();
                      }}
                    >
                      <Swatches colors={scheme.colors} />
                      <span>{scheme.name}</span>
                      <IconCheck size={17} className="check" aria-hidden="true" />
                    </button>
                  );
                })
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <nav aria-label="View options">
        {hasIntro && (
          <button
            id="intro-btn"
            type="button"
            className="control"
            data-playing={introPlaying}
            aria-pressed={introPlaying}
            aria-label={introPlaying ? 'Stop theme intro' : 'Play theme intro'}
            title={introPlaying ? 'Stop intro (I)' : 'Play intro (I)'}
            onClick={onToggleIntro}
          >
            {introPlaying ? (
              <IconPlayerStop size={17} aria-hidden="true" />
            ) : (
              <IconPlayerPlay size={17} aria-hidden="true" />
            )}
            <span>{introPlaying ? 'Stop' : 'Intro'}</span>
          </button>
        )}

        <button
          id="grid"
          type="button"
          className="control"
          aria-label="Grid view"
          aria-haspopup="dialog"
          title="Grid view (G)"
          onClick={onOpenGrid}
        >
          <IconLayoutGrid size={17} aria-hidden="true" />
          <span>Grid</span>
        </button>

        <button
          ref={expandTriggerRef}
          id="expand"
          type="button"
          className="control circle"
          aria-label="View full screen"
          title="View full screen (F)"
          onClick={onEnterClean}
        >
          <IconMaximize size={18} aria-hidden="true" />
        </button>
      </nav>
    </header>
  );
}
