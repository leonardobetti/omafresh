import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IconCheck, IconCopy, IconExternalLink, IconX } from '@tabler/icons-react';
import { assetPath, type Scheme, type Work } from '../data/collection';
import { ModeFilter, type ModeFilterValue } from './ModeFilter';
import { Swatches } from './Swatches';

interface GridModalProps {
  open: boolean;
  schemes: Scheme[];
  activeWorkId: string;
  modeFilter: ModeFilterValue;
  onModeFilterChange: (mode: ModeFilterValue) => void;
  onClose: () => void;
  onSelectWork: (scheme: Scheme, work: Work) => void;
}

export function GridModal({
  open,
  schemes,
  activeWorkId,
  modeFilter,
  onModeFilterChange,
  onClose,
  onSelectWork,
}: GridModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [copiedSchemeId, setCopiedSchemeId] = useState<string | null>(null);

  const visibleSchemes = schemes.filter(
    (s) => modeFilter === 'all' || modeFilter === (s.light ? 'light' : 'dark')
  );

  useEffect(() => {
    if (open) {
      if (containerRef.current) containerRef.current.scrollTop = 0;
      closeBtnRef.current?.focus();
    }
  }, [open]);

  const handleCopy = async (scheme: Scheme) => {
    try {
      await navigator.clipboard.writeText(scheme.installCmd);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = scheme.installCmd;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedSchemeId(scheme.id);
    window.setTimeout(() => {
      setCopiedSchemeId((prev) => (prev === scheme.id ? null : prev));
    }, 2000);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={containerRef}
          id="library"
          role="dialog"
          aria-modal="true"
          aria-label="All wallpapers"
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.985 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="library-bar">
            <h2>Wallpapers</h2>
            <ModeFilter mode={modeFilter} onChange={onModeFilterChange} />
            <button
              ref={closeBtnRef}
              type="button"
              className="control circle"
              aria-label="Close grid"
              onClick={onClose}
            >
              <IconX size={22} aria-hidden="true" />
            </button>
          </div>

          {visibleSchemes.length === 0 ? (
            <div className="py-16 text-center text-[#c5c3be]">
              No {modeFilter} color schemes available yet.
            </div>
          ) : (
            visibleSchemes.map((scheme) => (
              <section key={scheme.id}>
                <div className="scheme-row">
                  <h3>
                    {scheme.name}
                    <Swatches colors={scheme.colors} />
                  </h3>

                  <div className="scheme-row-actions">
                    <button
                      type="button"
                      className="copy-cmd-btn"
                      onClick={() => handleCopy(scheme)}
                      aria-label={`Copy install command for ${scheme.name}`}
                    >
                      {copiedSchemeId === scheme.id ? (
                        <>
                          <IconCheck size={16} className="text-emerald-400" aria-hidden="true" />
                          <span>Copied install</span>
                        </>
                      ) : (
                        <>
                          <IconCopy size={16} aria-hidden="true" />
                          <span>Copy install</span>
                        </>
                      )}
                    </button>

                    <a
                      href={scheme.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${scheme.name} Omarchy theme on GitHub`}
                    >
                      Omarchy theme <IconExternalLink size={16} aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="tiles">
                  {scheme.works.map((work) => {
                    const isCurrent = work.id === activeWorkId;
                    return (
                      <button
                        key={work.id}
                        type="button"
                        data-id={work.id}
                        aria-current={isCurrent}
                        onClick={() => {
                          onSelectWork(scheme, work);
                          onClose();
                        }}
                      >
                        <img
                          src={assetPath(`previews/${work.id}-small.webp`)}
                          loading="lazy"
                          width={544}
                          height={306}
                          alt=""
                        />
                        {work.name}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
