import React, { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import './Shuffle.css';

interface ShuffleProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  duration?: number;
  threshold?: number;
  tag?: keyof React.JSX.IntrinsicElements;
  textAlign?: React.CSSProperties['textAlign'];
  onShuffleComplete?: () => void;
  loop?: boolean;
  loopDelay?: number;
  scrambleCharset?: string;
  colorFrom?: string;
  colorTo?: string;
  triggerOnce?: boolean;
  respectReducedMotion?: boolean;
  triggerOnHover?: boolean;
  /* Accepted for API compatibility with the React Bits usage — not all are used by this robust implementation */
  shuffleDirection?: 'left' | 'right' | 'up' | 'down';
  maxDelay?: number;
  ease?: string;
  rootMargin?: string;
  shuffleTimes?: number;
  animationMode?: 'evenodd' | 'random';
  stagger?: number;
}

const DEFAULT_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/**
 * Robust scramble-decode text effect.
 * - Text is ALWAYS visible by default (rendered as real content).
 * - Animation is a pure enhancement triggered via IntersectionObserver.
 * - No paid GSAP SplitText, no width measurement, no fragile pinning dependency.
 */
const Shuffle: React.FC<ShuffleProps> = ({
  text,
  className = '',
  style = {},
  duration = 0.4,
  threshold = 0.2,
  tag = 'p',
  textAlign = 'center',
  onShuffleComplete,
  loop = false,
  loopDelay = 0,
  scrambleCharset = '',
  colorFrom,
  colorTo,
  triggerOnce = true,
  respectReducedMotion = true,
  triggerOnHover = true,
}) => {
  const ref = useRef<HTMLElement>(null);
  // Text is visible immediately — never hidden.
  const [display, setDisplay] = useState<string>(text);

  const rafRef = useRef<number | null>(null);
  const loopTimerRef = useRef<number | null>(null);
  const runningRef = useRef(false);
  const playedRef = useRef(false);

  const charset = scrambleCharset || DEFAULT_CHARS;

  // Keep display in sync if text prop changes.
  useEffect(() => {
    setDisplay(text);
  }, [text]);

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (loopTimerRef.current !== null) {
      clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
  }, []);

  const scramble = useCallback(() => {
    if (runningRef.current) return;

    const chars = Array.from(text);
    if (!chars.length) return;
    runningRef.current = true;

    // Stagger each character's decode window for a left-to-right reveal feel.
    const queue = chars.map((c, i) => {
      const start = Math.floor(Math.random() * 6) + i;
      const end = start + Math.floor(Math.random() * 12) + Math.round(duration * 30);
      return { c, start, end };
    });

    let frame = 0;
    const tick = () => {
      let out = '';
      let done = 0;
      for (let i = 0; i < queue.length; i++) {
        const q = queue[i];
        // Keep structural glyphs stable so the keyword shape reads well.
        if (q.c === ' ' || q.c === '×' || q.c === '·') {
          out += q.c;
          done += 1;
          continue;
        }
        if (frame >= q.end) {
          out += q.c;
          done += 1;
        } else if (frame >= q.start) {
          out += charset.charAt(Math.floor(Math.random() * charset.length));
        } else {
          out += q.c;
        }
      }

      setDisplay(out);
      frame += 1;

      if (done >= queue.length) {
        setDisplay(text);
        runningRef.current = false;
        onShuffleComplete?.();
        if (loop) {
          loopTimerRef.current = window.setTimeout(() => {
            scramble();
          }, Math.max(0, loopDelay) * 1000);
        }
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [text, duration, charset, loop, loopDelay, onShuffleComplete]);

  // Trigger on scroll into view via IntersectionObserver.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (respectReducedMotion && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(text);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (triggerOnce && playedRef.current) return;
          playedRef.current = true;
          scramble();
          if (triggerOnce) io.disconnect();
        });
      },
      { threshold: Math.min(Math.max(threshold, 0), 1) }
    );

    io.observe(el);
    return () => {
      io.disconnect();
    };
  }, [scramble, threshold, triggerOnce, respectReducedMotion, text]);

  // Replay on hover.
  useEffect(() => {
    const el = ref.current;
    if (!el || !triggerOnHover) return;
    const handler = () => {
      if (!runningRef.current) scramble();
    };
    el.addEventListener('mouseenter', handler);
    return () => {
      el.removeEventListener('mouseenter', handler);
    };
  }, [triggerOnHover, scramble]);

  // Cleanup on unmount.
  useEffect(() => () => clearTimers(), [clearTimers]);

  const commonStyle = useMemo<React.CSSProperties>(() => {
    const s: React.CSSProperties = { textAlign, ...style };
    if (colorTo) s.color = colorTo;
    else if (colorFrom) s.color = colorFrom;
    return s;
  }, [textAlign, style, colorTo, colorFrom]);

  const classes = useMemo(
    () => `shuffle-parent${className ? ` ${className}` : ''}`,
    [className]
  );

  const Tag = (tag || 'p') as keyof React.JSX.IntrinsicElements;

  return React.createElement(Tag, { ref, className: classes, style: commonStyle }, display);
};

export default Shuffle;