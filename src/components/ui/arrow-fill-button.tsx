import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { IconArrowDown } from '@tabler/icons-react';

const COMPACT_LAYOUT_BREAKPOINT = 1080;
const ANIMATION_DURATION_MS = 450;

export interface ArrowFillButtonOwnProps {
  btnText?: string;
  active?: boolean;
  bgColor?: string;
  textColor?: string;
  fillBgColor?: string;
  fillTextColor?: string;
  hoverFillBgColor?: string;
  hoverFillTextColor?: string;
  arrowColor?: string;
  hoverArrowColor?: string;
  icon?: ReactNode;
  iconDirection?: 'right' | 'down';
}

export type ArrowFillButtonProps = ArrowFillButtonOwnProps &
  Omit<ComponentPropsWithRef<'button'>, keyof ArrowFillButtonOwnProps>;

export function ArrowFillButton({
  btnText = 'Download',
  active = false,
  className = '',
  bgColor = '#ffffff',
  textColor = '#151514',
  fillBgColor = '#151514',
  fillTextColor = '#ffffff',
  hoverFillBgColor = '#151514',
  hoverFillTextColor = '#ffffff',
  arrowColor,
  hoverArrowColor,
  icon,
  iconDirection = 'down',
  style,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  ref,
  ...props
}: ArrowFillButtonProps) {
  const [isReady, setIsReady] = useState(false);
  const [isCompactLayout, setIsCompactLayout] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const releaseTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setIsReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia(
      `(max-width: ${COMPACT_LAYOUT_BREAKPOINT - 1}px)`
    );

    const syncCompactLayout = (event: MediaQueryList | MediaQueryListEvent) => {
      setIsCompactLayout(event.matches);
      if (!event.matches) {
        setIsPressed(false);
      }
    };

    syncCompactLayout(mediaQuery);
    mediaQuery.addEventListener('change', syncCompactLayout);
    return () => mediaQuery.removeEventListener('change', syncCompactLayout);
  }, []);

  useEffect(() => {
    return () => {
      if (releaseTimeoutRef.current) {
        window.clearTimeout(releaseTimeoutRef.current);
      }
    };
  }, []);

  const clearPressedState = () => {
    if (releaseTimeoutRef.current) {
      window.clearTimeout(releaseTimeoutRef.current);
    }
    releaseTimeoutRef.current = window.setTimeout(() => {
      setIsPressed(false);
      releaseTimeoutRef.current = null;
    }, ANIMATION_DURATION_MS);
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(event);
    if (!isCompactLayout || event.pointerType === 'mouse') return;
    if (releaseTimeoutRef.current) {
      window.clearTimeout(releaseTimeoutRef.current);
      releaseTimeoutRef.current = null;
    }
    setIsPressed(true);
  };

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerUp?.(event);
    if (!isCompactLayout || event.pointerType === 'mouse') return;
    clearPressedState();
  };

  const handlePointerCancel = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerCancel?.(event);
    if (!isCompactLayout || event.pointerType === 'mouse') return;
    clearPressedState();
  };

  const glyph = icon ?? <IconArrowDown size={18} stroke={2.1} aria-hidden="true" />;
  const isFilled = isPressed || active;

  return (
    <button
      ref={ref}
      type="button"
      {...props}
      data-ready={isReady ? 'true' : 'false'}
      data-filled={isFilled ? 'true' : 'false'}
      data-icon-dir={iconDirection}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      className={`arrow-fill-btn ${className}`.trim()}
      style={
        {
          '--btn-bg': bgColor,
          '--btn-text': textColor,
          '--btn-fill-bg': fillBgColor,
          '--btn-fill-text': fillTextColor,
          '--btn-fill-bg-hover': hoverFillBgColor,
          '--btn-fill-text-hover': hoverFillTextColor,
          '--btn-arrow': arrowColor || fillTextColor,
          '--btn-arrow-hover': hoverArrowColor || hoverFillTextColor,
          ...style,
        } as CSSProperties & Record<string, string | number>
      }
    >
      <span className="arrow-fill-label">{btnText}</span>

      <span aria-hidden="true" className="arrow-fill-bg" />

      <span aria-hidden="true" className="arrow-fill-label-overlay">
        <span>{btnText}</span>
      </span>

      <span aria-hidden="true" className="arrow-fill-circle">
        <span className="arrow-fill-icon arrow-fill-icon-in">{glyph}</span>
        <span className="arrow-fill-icon arrow-fill-icon-out">{glyph}</span>
      </span>
    </button>
  );
}

export default ArrowFillButton;
