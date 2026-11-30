import React, { useRef, useState, useEffect, useCallback, forwardRef } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpRight, BookOpen } from 'lucide-react';

/**
 * Clean Document Name Helper
 * Strips .pdf extension and normalizes separators for clean UI display.
 */
function cleanDocName(filename) {
  if (!filename) return 'Document';
  return filename.replace(/\.pdf$/i, '').replace(/[-_]+/g, ' ').trim();
}

/**
 * ModernSourceCard
 * 
 * Aceternity-inspired source citation card:
 * - White surface (#FFFFFF), crisp hairline border (#E5E5EB), 12px radius.
 * - Indigo citation badge (#EFEDFF bg, #6254D9 text).
 * - Geist Sans typography for document name, page, and snippet excerpt.
 * - Clear interaction indicator (ArrowUpRight & PDF context cue).
 * - Interactive hover, focus-visible, and active linked states.
 * - Uniform height and consistent dimensions.
 * - Prepared visual structure for future interactive PDF viewer.
 */
export const ModernSourceCard = forwardRef(function ModernSourceCard(
  {
    citation,
    index,
    isActive,
    onHover,
    onLeave,
    onClick,
    onKeyDown,
    className = '',
  },
  ref
) {
  const filename = citation.source || 'Unknown document';
  const displayName = cleanDocName(filename);
  const pageNumber = citation.page || 1;
  const scorePercent =
    citation.score !== undefined && citation.score !== null
      ? Math.round(Number(citation.score) * 100)
      : null;

  return (
    <button
      ref={ref}
      type="button"
      className={`modern-source-card ${isActive ? 'modern-source-card--active' : ''} ${className}`}
      onClick={() => onClick && onClick(index)}
      onMouseEnter={() => onHover && onHover(index)}
      onMouseLeave={() => onLeave && onLeave()}
      onFocus={() => onHover && onHover(index)}
      onBlur={() => onLeave && onLeave()}
      onKeyDown={onKeyDown}
      title={`Click to view verified excerpt from ${filename} (Page ${pageNumber})`}
      aria-label={`Source citation ${index}: ${displayName}, page ${pageNumber}. Click to preview verified excerpt.`}
      data-source={filename}
      data-page={pageNumber}
      tabIndex={0}
    >
      {/* Card Header: Citation Badge, Title/Page, and Interaction Affordance */}
      <div className="modern-source-card__header">
        <div className="modern-source-card__meta">
          <span className="modern-source-card__badge" aria-hidden="true">
            {index}
          </span>
          <div className="modern-source-card__titles">
            <span className="modern-source-card__name" title={filename}>
              {displayName}
            </span>
            <span className="modern-source-card__page">
              Page {pageNumber}
            </span>
          </div>
        </div>
        <div className="modern-source-card__action" aria-hidden="true">
          <ArrowUpRight size={13} className="modern-source-card__action-icon" />
        </div>
      </div>

      {/* Card Body: Verified Snippet Excerpt with Quotation Marks */}
      {citation.snippet ? (
        <div className="modern-source-card__snippet-wrapper">
          <p className="modern-source-card__snippet">
            &ldquo;{citation.snippet.trim()}&rdquo;
          </p>
        </div>
      ) : (
        <div className="modern-source-card__snippet-wrapper modern-source-card__snippet-wrapper--empty">
          <p className="modern-source-card__snippet modern-source-card__snippet--placeholder">
            Click to view citation context from page {pageNumber}.
          </p>
        </div>
      )}

      {/* Card Footer: Prepared Visual Structure for Future Interactive PDF Viewer */}
      <div className="modern-source-card__footer">
        <span className="modern-source-card__pdf-hint">
          <BookOpen size={11} className="modern-source-card__pdf-icon" aria-hidden="true" />
          <span>PDF context</span>
        </span>
        {scorePercent !== null && (
          <span
            className="modern-source-card__score"
            title={`Relevance match score: ${scorePercent}%`}
          >
            {scorePercent}% match
          </span>
        )}
      </div>
    </button>
  );
});

/**
 * SourcesCarousel
 * 
 * Adaptive layout for AI-generated response citations:
 * - 1 citation: 1 compact card.
 * - 2 citations: 2 cards in a balanced grid.
 * - 3 citations: 3 cards in a balanced grid.
 * - 4+ citations: horizontally scrollable carousel with CSS scroll snapping,
 *   previous/next navigation arrows, mobile swipe gestures, and keyboard navigation.
 */
export const SourcesCarousel = ({
  sources = [],
  activeCitation = null,
  onHoverCitation,
  onLeaveCitation,
  onSelectCitation,
  prefersReducedMotion: prefersReducedMotionProp,
}) => {
  const trackRef = useRef(null);
  const cardRefs = useRef([]);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [activeVisibleIndex, setActiveVisibleIndex] = useState(0);

  const [systemReducedMotion, setSystemReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e) => setSystemReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const prefersReducedMotion =
    prefersReducedMotionProp !== undefined
      ? prefersReducedMotionProp
      : systemReducedMotion;

  const count = sources.length;
  const isCarousel = count >= 4;

  // Track overflow and update arrow states
  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) {
      setCanScrollPrev(false);
      setCanScrollNext(false);
      return;
    }
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const hasLeft = scrollLeft > 6;
    const hasRight = scrollLeft + clientWidth < scrollWidth - 6;
    setCanScrollPrev(hasLeft);
    setCanScrollNext(hasRight);

    // Approximate currently centered/leading card
    const cardStep = 282; // 270px width + 12px gap
    const idx = Math.min(count - 1, Math.max(0, Math.round(scrollLeft / cardStep)));
    setActiveVisibleIndex(idx);
  }, [count]);

  useEffect(() => {
    if (!isCarousel) return;
    updateScrollState();

    const el = trackRef.current;
    if (!el) return;

    const handleResize = () => updateScrollState();
    window.addEventListener('resize', handleResize);

    // ResizeObserver catches dynamic container changes
    let observer = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => updateScrollState());
      observer.observe(el);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (observer) observer.disconnect();
    };
  }, [isCarousel, updateScrollState, sources]);

  // Synchronize carousel scroll position if an external inline citation is hovered
  useEffect(() => {
    if (!isCarousel || activeCitation === null) return;
    const targetIdx = activeCitation - 1;
    const targetCard = cardRefs.current[targetIdx];
    if (targetCard && trackRef.current) {
      const track = trackRef.current;
      const cardRect = targetCard.getBoundingClientRect();
      const trackRect = track.getBoundingClientRect();

      // Only scroll if card is out of visible track viewport
      if (cardRect.left < trackRect.left || cardRect.right > trackRect.right) {
        targetCard.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          inline: 'nearest',
          block: 'nearest',
        });
      }
    }
  }, [activeCitation, isCarousel, prefersReducedMotion]);

  // Horizontal scroll controls
  const handleScrollPrev = () => {
    const el = trackRef.current;
    if (!el) return;
    const scrollAmount = Math.max(282, Math.floor(el.clientWidth * 0.75));
    el.scrollBy({
      left: -scrollAmount,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const handleScrollNext = () => {
    const el = trackRef.current;
    if (!el) return;
    const scrollAmount = Math.max(282, Math.floor(el.clientWidth * 0.75));
    el.scrollBy({
      left: scrollAmount,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  // Keyboard navigation within the citations
  const handleCardKeyDown = (e, index) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const nextIdx = Math.min(count - 1, index + 1);
      const nextCard = cardRefs.current[nextIdx];
      if (nextCard) {
        nextCard.focus();
        nextCard.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          inline: 'nearest',
          block: 'nearest',
        });
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevIdx = Math.max(0, index - 1);
      const prevCard = cardRefs.current[prevIdx];
      if (prevCard) {
        prevCard.focus();
        prevCard.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          inline: 'nearest',
          block: 'nearest',
        });
      }
    } else if (e.key === 'Home') {
      e.preventDefault();
      const firstCard = cardRefs.current[0];
      if (firstCard) {
        firstCard.focus();
        firstCard.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          inline: 'nearest',
          block: 'nearest',
        });
      }
    } else if (e.key === 'End') {
      e.preventDefault();
      const lastCard = cardRefs.current[count - 1];
      if (lastCard) {
        lastCard.focus();
        lastCard.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          inline: 'nearest',
          block: 'nearest',
        });
      }
    }
  };

  if (!sources || sources.length === 0) return null;

  return (
    <div
      className={`modern-sources-section ${
        count === 1
          ? 'modern-sources-section--single'
          : count === 2
          ? 'modern-sources-section--double'
          : count === 3
          ? 'modern-sources-section--triple'
          : 'modern-sources-section--carousel'
      }`}
    >
      {/* Sources Section Header */}
      <div className="modern-sources-header">
        <div className="modern-sources-header__left">
          <span className="modern-sources-label">
            {count === 1 ? 'SOURCE · 1' : `SOURCES · ${count}`}
          </span>
          {isCarousel && (
            <span className="modern-sources-counter" aria-hidden="true">
              {activeVisibleIndex + 1} of {count}
            </span>
          )}
        </div>

        {/* Carousel Prev/Next Buttons (Visible only for 4+ items) */}
        {isCarousel && (
          <div
            className="modern-sources-controls"
            role="group"
            aria-label="Source citation controls"
          >
            <button
              type="button"
              className="modern-sources-nav-btn modern-sources-nav-btn--prev"
              onClick={handleScrollPrev}
              disabled={!canScrollPrev}
              title="Previous citation (or swipe left)"
              aria-label="Previous citation"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              className="modern-sources-nav-btn modern-sources-nav-btn--next"
              onClick={handleScrollNext}
              disabled={!canScrollNext}
              title="Next citation (or swipe right)"
              aria-label="Next citation"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Render 1, 2, or 3 cards in balanced grid; 4+ in scrollable carousel */}
      {count === 1 ? (
        <div className="modern-sources-grid modern-sources-grid--single">
          <ModernSourceCard
            citation={sources[0]}
            index={1}
            isActive={activeCitation === 1}
            onHover={onHoverCitation}
            onLeave={onLeaveCitation}
            onClick={onSelectCitation}
            onKeyDown={(e) => handleCardKeyDown(e, 0)}
            ref={(el) => (cardRefs.current[0] = el)}
          />
        </div>
      ) : count === 2 ? (
        <div className="modern-sources-grid modern-sources-grid--double">
          {sources.map((cit, i) => (
            <ModernSourceCard
              key={`${cit.source}-${cit.page}-${i}`}
              citation={cit}
              index={i + 1}
              isActive={activeCitation === i + 1}
              onHover={onHoverCitation}
              onLeave={onLeaveCitation}
              onClick={onSelectCitation}
              onKeyDown={(e) => handleCardKeyDown(e, i)}
              ref={(el) => (cardRefs.current[i] = el)}
            />
          ))}
        </div>
      ) : count === 3 ? (
        <div className="modern-sources-grid modern-sources-grid--triple">
          {sources.map((cit, i) => (
            <ModernSourceCard
              key={`${cit.source}-${cit.page}-${i}`}
              citation={cit}
              index={i + 1}
              isActive={activeCitation === i + 1}
              onHover={onHoverCitation}
              onLeave={onLeaveCitation}
              onClick={onSelectCitation}
              onKeyDown={(e) => handleCardKeyDown(e, i)}
              ref={(el) => (cardRefs.current[i] = el)}
            />
          ))}
        </div>
      ) : (
        /* 4+ Citations: Aceternity-inspired User-Controlled Carousel */
        <div
          className={`modern-sources-carousel-wrapper ${
            canScrollPrev ? 'can-scroll-left' : ''
          } ${canScrollNext ? 'can-scroll-right' : ''}`}
        >
          <div
            ref={trackRef}
            className="modern-sources-carousel-track"
            onScroll={updateScrollState}
            role="region"
            aria-label="Scrollable source citations carousel"
            tabIndex={-1}
          >
            {sources.map((cit, i) => (
              <ModernSourceCard
                key={`${cit.source}-${cit.page}-${i}`}
                citation={cit}
                index={i + 1}
                isActive={activeCitation === i + 1}
                onHover={onHoverCitation}
                onLeave={onLeaveCitation}
                onClick={onSelectCitation}
                onKeyDown={(e) => handleCardKeyDown(e, i)}
                ref={(el) => (cardRefs.current[i] = el)}
                className="modern-source-card--carousel"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SourcesCarousel;
