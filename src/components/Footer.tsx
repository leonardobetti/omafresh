import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  IconCheck,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconCopy,
  IconDeviceDesktop,
  IconDeviceMobile,
  IconDownload,
  IconExternalLink,
} from '@tabler/icons-react';
import { assetPath, type Scheme, type Work } from '../data/collection';

interface FooterProps {
  activeScheme: Scheme;
  activeWork: Work;
  downloadsOpen: boolean;
  onToggleDownloads: () => void;
  onCloseMenus: () => void;
  onSelectWork: (work: Work) => void;
  onStep: (delta: number) => void;
  clean: boolean;
  downloadTriggerRef: React.RefObject<HTMLButtonElement | null>;
}

export function Footer({
  activeScheme,
  activeWork,
  downloadsOpen,
  onToggleDownloads,
  onCloseMenus,
  onSelectWork,
  onStep,
  clean,
  downloadTriggerRef,
}: FooterProps) {
  const saveRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText(activeScheme.installCmd);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard environments
      const textarea = document.createElement('textarea');
      textarea.value = activeScheme.installCmd;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <footer inert={clean}>
      <div className="caption" aria-live="polite" aria-atomic="true">
        <h1>{activeWork.name}</h1>
        <p className="landscape">
          <IconDeviceDesktop size={17} aria-hidden="true" />
          6144 × 3456
          <span className="resolution">6K</span>
        </p>
        <p className="portrait">
          <IconDeviceMobile size={17} aria-hidden="true" />
          1620 × 3456
        </p>
      </div>

      <div className="filmstrip" role="group" aria-label="Wallpapers in this color scheme">
        <button
          id="previous"
          type="button"
          className="control circle"
          aria-label="Previous wallpaper"
          onClick={() => onStep(-1)}
        >
          <IconChevronLeft size={22} aria-hidden="true" />
        </button>

        <div className="frames">
          {activeScheme.works.map((work) => {
            const isCurrent = work.id === activeWork.id;
            return (
              <button
                key={work.id}
                type="button"
                className="frame"
                aria-label={work.name}
                aria-current={isCurrent}
                onClick={() => onSelectWork(work)}
              >
                <img
                  src={assetPath(`previews/${work.id}-small.webp`)}
                  alt=""
                  width={544}
                  height={306}
                  draggable={false}
                />
              </button>
            );
          })}
        </div>

        <button
          id="next"
          type="button"
          className="control circle"
          aria-label="Next wallpaper"
          onClick={() => onStep(1)}
        >
          <IconChevronRight size={22} aria-hidden="true" />
        </button>
      </div>

      <div
        ref={saveRef}
        className="save"
        onBlur={(event) => {
          if (!saveRef.current?.contains(event.relatedTarget as Node)) {
            if (downloadsOpen) onCloseMenus();
          }
        }}
      >
        <button
          ref={downloadTriggerRef}
          id="download"
          type="button"
          className="control"
          aria-expanded={downloadsOpen}
          aria-controls="downloads"
          onClick={onToggleDownloads}
        >
          <IconDownload size={19} aria-hidden="true" />
          <span>Download</span>
          <IconChevronDown size={16} className="down" aria-hidden="true" />
        </button>

        <AnimatePresence>
          {downloadsOpen && (
            <motion.div
              id="downloads"
              className="menu"
              initial={{ opacity: 0, scale: 0.98, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <a
                href={assetPath(`wallpapers/${activeWork.id}-6k.jpg`)}
                download={`${activeWork.id}-6k.jpg`}
                onClick={() => {
                  onCloseMenus();
                  downloadTriggerRef.current?.focus();
                }}
              >
                <IconDeviceDesktop size={22} aria-hidden="true" />
                <span>
                  Desktop <small>6144 × 3456 · JPG</small>
                </span>
                <IconDownload size={17} aria-hidden="true" />
              </a>

              <a
                href={assetPath(`wallpapers/${activeWork.id}-mobile.jpg`)}
                download={`${activeWork.id}-mobile.jpg`}
                onClick={() => {
                  onCloseMenus();
                  downloadTriggerRef.current?.focus();
                }}
              >
                <IconDeviceMobile size={22} aria-hidden="true" />
                <span>
                  Mobile <small>1620 × 3456 · JPG</small>
                </span>
                <IconDownload size={17} aria-hidden="true" />
              </a>

              <button type="button" onClick={handleCopyInstall}>
                <IconCopy size={22} aria-hidden="true" />
                <span>
                  {copied ? 'Copied command' : 'Copy install command'}
                  <small className="truncate max-w-[165px]">
                    {activeScheme.installCmd}
                  </small>
                </span>
                {copied ? (
                  <IconCheck size={17} className="text-emerald-400" aria-hidden="true" />
                ) : (
                  <IconCopy size={17} className="opacity-0" aria-hidden="true" />
                )}
              </button>

              <a
                id="theme-link"
                href={activeScheme.repo}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  onCloseMenus();
                  downloadTriggerRef.current?.focus();
                }}
              >
                <svg
                  width={22}
                  height={22}
                  viewBox="0 0 98 96"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M48.854 0C21.839 0 0 22 0 49.217c0 21.756 13.993 40.172 33.405 46.69 2.427.49 3.316-1.059 3.316-2.362 0-1.141-.08-5.052-.08-9.127-13.59 2.934-16.42-5.867-16.42-5.867-2.184-5.704-5.42-7.17-5.42-7.17-4.448-3.015.324-3.015.324-3.015 4.934.326 7.523 5.052 7.523 5.052 4.367 7.496 11.404 5.378 14.235 4.074.404-3.178 1.699-5.378 3.074-6.6-10.839-1.141-22.243-5.378-22.243-24.283 0-5.378 1.94-9.778 5.014-13.2-.485-1.222-2.184-6.275.486-13.038 0 0 4.125-1.304 13.426 5.052a46.97 46.97 0 0 1 12.214-1.63c4.125 0 8.33.571 12.213 1.63 9.302-6.356 13.427-5.052 13.427-5.052 2.67 6.763.97 11.816.485 13.038 3.155 3.422 5.015 7.822 5.015 13.2 0 18.905-11.404 23.06-22.324 24.283 1.78 1.548 3.316 4.481 3.316 9.126 0 6.6-.08 11.897-.08 13.526 0 1.304.89 2.853 3.316 2.364 19.412-6.52 33.405-24.935 33.405-46.691C97.707 22 75.788 0 48.854 0z"
                  />
                </svg>
                <span>
                  Omarchy theme <small>View on GitHub</small>
                </span>
                <IconExternalLink size={17} aria-hidden="true" />
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </footer>
  );
}
