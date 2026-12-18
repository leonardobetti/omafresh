import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'motion/react';
import { IconX } from '@tabler/icons-react';
import {
  assetPath,
  collection,
  getScheme,
  getWork,
  type Scheme,
  type Work,
} from '../data/collection';
import { Header } from './Header';
import { Footer } from './Footer';
import { GridModal } from './GridModal';
import type { ModeFilterValue } from './ModeFilter';

interface WallpaperViewerProps {
  themeId?: string;
  workId?: string;
}

export function WallpaperViewer({ themeId, workId }: WallpaperViewerProps) {
  const navigate = useNavigate();
  const activeScheme = getScheme(themeId);
  const activeWork = getWork(activeScheme, workId);

  const [modeFilter, setModeFilter] = useState<ModeFilterValue>('all');
  const [openMenu, setOpenMenu] = useState<'schemes' | 'downloads' | null>(null);
  const [gridOpen, setGridOpen] = useState(false);
  const [clean, setClean] = useState(false);
  const [introPlaying, setIntroPlaying] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const mainRef = useRef<HTMLElement>(null);
  const schemeTriggerRef = useRef<HTMLButtonElement>(null);
  const downloadTriggerRef = useRef<HTMLButtonElement>(null);
  const expandTriggerRef = useRef<HTMLButtonElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const navigateTo = useCallback(
    (scheme: Scheme, work: Work) => {
      setIntroPlaying(false);
      setImageError(false);
      void navigate({
        to: '/$themeId/$workId',
        params: { themeId: scheme.id, workId: work.id },
      });
    },
    [navigate]
  );

  const stepWork = useCallback(
    (delta: number) => {
      const works = activeScheme.works;
      const currentIndex = works.findIndex((w) => w.id === activeWork.id);
      const nextIndex = (currentIndex + delta + works.length) % works.length;
      navigateTo(activeScheme, works[nextIndex]);
    },
    [activeScheme, activeWork.id, navigateTo]
  );

  const toggleClean = useCallback((nextActive: boolean) => {
    setOpenMenu(null);
    setClean(nextActive);
    if (nextActive) {
      void mainRef.current?.requestFullscreen?.().catch(() => {});
    } else {
      if (document.fullscreenElement) {
        void document.exitFullscreen?.().catch(() => {});
      }
      window.setTimeout(() => expandTriggerRef.current?.focus(), 0);
    }
  }, []);

  // Reset intro & error state when work changes
  useEffect(() => {
    setIntroPlaying(false);
    setImageError(false);
  }, [activeWork.id]);

  // Keep document title in sync
  useEffect(() => {
    document.title = `${activeWork.name} · ${activeScheme.name} | Omafresh`;
  }, [activeWork.name, activeScheme.name]);

  // Sync clean mode with browser fullscreen exit
  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && clean) {
        setClean(false);
        expandTriggerRef.current?.focus();
      }
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, [clean]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (gridOpen) {
        if (event.key === 'Escape' || (event.key.toLowerCase() === 'g' && !event.repeat)) {
          event.preventDefault();
          setGridOpen(false);
        }
        return;
      }

      if (openMenu) {
        if (event.key === 'Escape') {
          event.preventDefault();
          const trigger =
            openMenu === 'schemes' ? schemeTriggerRef.current : downloadTriggerRef.current;
          setOpenMenu(null);
          trigger?.focus();
        } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          const menuId = openMenu === 'schemes' ? 'schemes' : 'downloads';
          const menuEl = document.getElementById(menuId);
          if (!menuEl) return;
          const items = Array.from(
            menuEl.querySelectorAll<HTMLElement>(
              openMenu === 'schemes' ? '[data-scheme]' : 'a, button'
            )
          );
          if (items.length === 0) return;
          const current = items.findIndex((item) => item === document.activeElement);
          const delta = event.key === 'ArrowDown' ? 1 : -1;
          const next =
            current === -1
              ? delta === 1
                ? 0
                : items.length - 1
              : (current + delta + items.length) % items.length;
          items[next].focus();
        }
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepWork(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepWork(1);
      } else if (event.key === 'Escape' && clean) {
        event.preventDefault();
        toggleClean(false);
      } else if (event.key.toLowerCase() === 'f' && !event.repeat) {
        event.preventDefault();
        toggleClean(!clean);
      } else if (event.key.toLowerCase() === 'i' && !event.repeat && activeWork.hasIntro) {
        event.preventDefault();
        setIntroPlaying((prev) => !prev);
      } else if (event.key.toLowerCase() === 'g' && !event.repeat) {
        event.preventDefault();
        setOpenMenu(null);
        setGridOpen(true);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [gridOpen, openMenu, clean, activeWork.hasIntro, stepWork, toggleClean]);

  return (
    <>
      <main
        ref={mainRef}
        id="viewer"
        className={[activeScheme.light ? 'light-art' : '', clean ? 'clean' : '']
          .filter(Boolean)
          .join(' ')}
        style={{ backgroundColor: activeScheme.background }}
        aria-label="Wallpaper viewer"
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('button, a, .menu')) return;
          setOpenMenu(null);
          if (clean) toggleClean(false);
        }}
        onTouchStart={(event) => {
          if (
            event.touches.length === 1 &&
            !(event.target as HTMLElement).closest('button, a, .menu')
          ) {
            touchStartRef.current = {
              x: event.touches[0].clientX,
              y: event.touches[0].clientY,
            };
          } else {
            touchStartRef.current = null;
          }
        }}
        onTouchEnd={(event) => {
          const start = touchStartRef.current;
          touchStartRef.current = null;
          if (!start) return;
          const touch = event.changedTouches[0];
          const dx = touch.clientX - start.x;
          const dy = touch.clientY - start.y;
          if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.4)) {
            stepWork(dx < 0 ? 1 : -1);
          }
        }}
      >
        <AnimatePresence mode="sync">
          <motion.picture
            key={`${activeWork.id}-${retryCount}`}
            className="scene"
            style={{ '--focus': `${activeWork.focus}%` } as React.CSSProperties}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
          >
            <source
              media="(max-aspect-ratio: 3/5)"
              srcSet={assetPath(`previews/${activeWork.id}-mobile.webp`)}
            />
            <img
              src={assetPath(`previews/${activeWork.id}.webp`)}
              alt={activeWork.alt}
              fetchPriority="high"
              draggable={false}
              onLoad={() => setImageError(false)}
              onError={() => setImageError(true)}
            />
          </motion.picture>
        </AnimatePresence>

        <AnimatePresence>
          {introPlaying && activeWork.hasIntro && (
            <motion.video
              key={`intro-${activeWork.id}`}
              className="intro-video"
              src={assetPath(`intros/${activeWork.id}.mp4`)}
              muted
              playsInline
              autoPlay
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onEnded={() => setIntroPlaying(false)}
              onError={() => setIntroPlaying(false)}
            />
          )}
        </AnimatePresence>

        <div className="shade" />

        <Header
          schemes={collection}
          activeScheme={activeScheme}
          modeFilter={modeFilter}
          onModeFilterChange={setModeFilter}
          schemesOpen={openMenu === 'schemes'}
          onToggleSchemes={() =>
            setOpenMenu((prev) => (prev === 'schemes' ? null : 'schemes'))
          }
          onCloseMenus={() => setOpenMenu(null)}
          onSelectScheme={(scheme) => navigateTo(scheme, scheme.works[0])}
          hasIntro={activeWork.hasIntro}
          introPlaying={introPlaying}
          onToggleIntro={() => setIntroPlaying((prev) => !prev)}
          onOpenGrid={() => {
            setOpenMenu(null);
            setGridOpen(true);
          }}
          onEnterClean={() => toggleClean(true)}
          clean={clean}
          schemeTriggerRef={schemeTriggerRef}
          expandTriggerRef={expandTriggerRef}
        />

        <Footer
          activeScheme={activeScheme}
          activeWork={activeWork}
          downloadsOpen={openMenu === 'downloads'}
          onToggleDownloads={() =>
            setOpenMenu((prev) => (prev === 'downloads' ? null : 'downloads'))
          }
          onCloseMenus={() => setOpenMenu(null)}
          onSelectWork={(work) => navigateTo(activeScheme, work)}
          onStep={stepWork}
          clean={clean}
          downloadTriggerRef={downloadTriggerRef}
        />

        {clean && (
          <button
            id="restore"
            type="button"
            className="control"
            onClick={() => toggleClean(false)}
          >
            Exit preview <IconX size={18} aria-hidden="true" />
          </button>
        )}

        {imageError && (
          <p id="error" role="alert">
            Could not load the preview.
            <button
              type="button"
              onClick={() => {
                setImageError(false);
                setRetryCount((c) => c + 1);
              }}
            >
              Retry
            </button>
          </p>
        )}
      </main>

      <GridModal
        open={gridOpen}
        schemes={collection}
        activeWorkId={activeWork.id}
        modeFilter={modeFilter}
        onModeFilterChange={setModeFilter}
        onClose={() => setGridOpen(false)}
        onSelectWork={(scheme, work) => navigateTo(scheme, work)}
      />
    </>
  );
}
