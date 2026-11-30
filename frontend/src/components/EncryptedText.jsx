import React, { useEffect, useRef, useState } from 'react';

/**
 * EncryptedText.jsx
 *
 * Encrypted text reveal animation inspired by Aceternity UI
 * (https://ui.aceternity.com/components/encrypted-text - MIT License).
 * Adapted for CiteQuire AI's React, JSX & CSS architecture.
 *
 * - Random characters resolve into the original word from left to right.
 * - Zero layout shifts: exact dimensions reserved via ghost container.
 * - Plays once per mount (use the `key` prop on the parent to replay).
 * - WCAG / Screen reader compliant via aria-label and aria-hidden visual layer.
 * - Respects prefers-reduced-motion.
 */

const DEFAULT_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-={}[];:,.<>/?';

function generateRandomChar(charset) {
  const idx = Math.floor(Math.random() * charset.length);
  return charset.charAt(idx);
}

function generateGibberish(text, charset) {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    result += text[i] === ' ' ? ' ' : generateRandomChar(charset);
  }
  return result;
}

export const EncryptedText = ({
  text = 'pages.',
  className = '',
  revealDelayMs = 210,
  flipDelayMs = 60,
  initialDelayMs = 250,
  charset = DEFAULT_CHARSET,
  prefersReducedMotion = false,
}) => {
  // Capture the timing props in stable refs so they don't restart the animation
  // if a parent re-renders with the same effective values.
  const revealDelayRef = useRef(revealDelayMs);
  const flipDelayRef = useRef(flipDelayMs);
  const initialDelayRef = useRef(initialDelayMs);
  revealDelayRef.current = revealDelayMs;
  flipDelayRef.current = flipDelayMs;
  initialDelayRef.current = initialDelayMs;

  const [revealCount, setRevealCount] = useState(() => (prefersReducedMotion ? text.length : 0));
  const hasCompletedRef = useRef(false);
  const animationFrameRef = useRef(null);
  const startTimeRef = useRef(0);
  const lastFlipTimeRef = useRef(0);
  const scrambleCharsRef = useRef(
    text ? generateGibberish(text, charset).split('') : []
  );

  useEffect(() => {
    // Reduced motion: show final text immediately, skip animation entirely.
    if (prefersReducedMotion) {
      setRevealCount(text.length);
      hasCompletedRef.current = true;
      return;
    }

    // Animation already completed this mount — stay revealed.
    if (hasCompletedRef.current) {
      setRevealCount(text.length);
      return;
    }

    // Start fresh scramble.
    scrambleCharsRef.current = generateGibberish(text, charset).split('');
    startTimeRef.current = performance.now();
    lastFlipTimeRef.current = startTimeRef.current;
    let isCancelled = false;

    const update = (now) => {
      if (isCancelled) return;

      const revealDelay = revealDelayRef.current;
      const flipDelay = flipDelayRef.current;
      const initialDelay = initialDelayRef.current;

      const totalElapsed = now - startTimeRef.current;
      // Characters begin resolving left-to-right after the initial scramble phase.
      const activeElapsed = Math.max(0, totalElapsed - initialDelay);
      const totalLength = text.length;
      const currentRevealCount = Math.min(
        totalLength,
        Math.floor(activeElapsed / Math.max(1, revealDelay))
      );

      setRevealCount(currentRevealCount);

      if (currentRevealCount >= totalLength) {
        hasCompletedRef.current = true;
        return; // Animation complete — do not schedule another frame.
      }

      // Re-scramble unrevealed characters at the flip interval.
      if (now - lastFlipTimeRef.current >= Math.max(1, flipDelay)) {
        for (let i = currentRevealCount; i < totalLength; i++) {
          scrambleCharsRef.current[i] = text[i] === ' ' ? ' ' : generateRandomChar(charset);
        }
        lastFlipTimeRef.current = now;
      }

      animationFrameRef.current = requestAnimationFrame(update);
    };

    animationFrameRef.current = requestAnimationFrame(update);

    return () => {
      isCancelled = true;
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
    // Only re-run if the text itself or reduced-motion preference changes.
    // Timing props are accessed via refs, so they don't trigger a restart.
  }, [text, charset, prefersReducedMotion]);

  if (!text) return null;

  return (
    <span
      className={`encrypted-text-root ${className}`}
      aria-label={text}
      role="text"
    >
      {/* Ghost text reserving exact final dimensions to prevent layout shifts */}
      <span className="encrypted-text-ghost" aria-hidden="true">
        {text}
      </span>

      {/* Visual character overlay */}
      <span className="encrypted-text-overlay" aria-hidden="true">
        {text.split('').map((char, index) => {
          const isRevealed = prefersReducedMotion || hasCompletedRef.current || index < revealCount;
          const displayChar = isRevealed
            ? char
            : char === ' '
            ? ' '
            : scrambleCharsRef.current[index] || generateRandomChar(charset);

          return (
            <span
              key={index}
              className={`encrypted-char ${
                isRevealed ? 'encrypted-char--revealed' : 'encrypted-char--scrambled'
              }`}
            >
              {displayChar}
            </span>
          );
        })}
      </span>
    </span>
  );
};

export default EncryptedText;

