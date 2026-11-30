import React, { useState, useRef, useCallback } from 'react';
import { User, Copy, Check, ThumbsUp, ThumbsDown, FileText, BookOpen, X, Quote, ArrowUpRight, Sparkle } from 'lucide-react';
import { marked } from 'marked';
import { CiteQuireIcon } from './CiteQuireIcon';
import { SourcesCarousel } from './SourcesCarousel';

marked.setOptions({
  gfm: true,
  breaks: true,
});

// ─── Clean Document Name Helper ─────────────────────────────────────────────
function cleanDocName(filename) {
  if (!filename) return 'Document';
  return filename.replace(/\.pdf$/i, '').replace(/[-_]+/g, ' ').trim();
}

// ─── Inline Citation Chip ──────────────────────────────────────────────────
function CitationChip({ index, citation, activeCitation, onHover, onLeave, onClick }) {
  const isActive = activeCitation === index;
  return (
    <button
      type="button"
      className={`inline-citation-chip ${isActive ? 'inline-citation-chip--active' : ''}`}
      onMouseEnter={() => onHover(index)}
      onMouseLeave={onLeave}
      onFocus={() => onHover(index)}
      onBlur={onLeave}
      onClick={() => onClick(index)}
      title={`View source: ${citation.source} · Page ${citation.page}`}
      aria-label={`Citation ${index}: ${citation.source}, page ${citation.page}`}
    >
      [{index}]
    </button>
  );
}


// ─── Collapsible Source Excerpt Panel / Modal ──────────────────────────────
function ExcerptModal({ citation, index, onClose }) {
  const overlayRef = useRef(null);
  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) onClose();
  };
  return (
    <div
      ref={overlayRef}
      className="snippet-modal-overlay"
      onClick={handleOverlayClick}
      role="dialog"
      aria-modal="true"
      aria-label={`Source citation [${index}]: ${citation.source}`}
    >
      <div className="snippet-modal">
        <div className="snippet-modal-header">
          <div className="snippet-title-group">
            <BookOpen size={15} className="snippet-header-icon" />
            <span className="snippet-title" title={citation.source}>
              {citation.source}
            </span>
            <span className="snippet-page-tag">Page {citation.page}</span>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            title="Close"
            aria-label="Close excerpt"
          >
            <X size={14} />
          </button>
        </div>

        <div className="snippet-label-row">
          <Quote size={12} />
          <span>Verified Source Context & Excerpt</span>
        </div>

        <div className="snippet-body">
          {citation.snippet || 'No excerpt text provided for this chunk.'}
        </div>

        <div className="snippet-modal-footer">
          <button type="button" className="btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main MessageBubble Component ──────────────────────────────────────────
export const MessageBubble = ({ message, index, onFeedback }) => {
  const [copied, setCopied] = useState(false);
  const [activeCitation, setActiveCitation] = useState(null);
  const [openExcerptIndex, setOpenExcerptIndex] = useState(null);
  const isUser = message.role === 'user';
  const sources = message.sources || [];
  const hasSources = sources.length > 0;

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleChipHover = useCallback((idx) => setActiveCitation(idx), []);
  const handleHoverLeave = useCallback(() => setActiveCitation(null), []);
  const handleOpenExcerpt = useCallback((idx) => setOpenExcerptIndex(idx), []);
  const handleCloseExcerpt = useCallback(() => setOpenExcerptIndex(null), []);

  const renderedHtml = !isUser ? marked.parse(message.content || '') : '';

  return (
    <>
      <div
        className={`message-row ${isUser ? 'message-row--user' : 'message-row--assistant'}`}
        style={{ '--msg-index': index }}
      >
        {isUser ? (
          <div className="user-message-bubble">
            {message.content}
          </div>
        ) : (
          <div className="assistant-message-body">
            {/* Assistant Brand Header with Approved Monogram & Sparkle */}
            <div className="assistant-header">
              <div className="assistant-avatar" aria-hidden="true">
                <Sparkle size={15} fill="currentColor" />
              </div>
              <div className="assistant-identity">
                <span className="assistant-name">CiteQuire</span>
                <span className="assistant-subtitle">Document-based response</span>
              </div>
            </div>

            {/* Markdown answer prose */}
            <div
              className="markdown-prose"
              dangerouslySetInnerHTML={{ __html: renderedHtml }}
            />

            {/* Modern Interactive Sources Section (User-Controlled Carousel / Adaptive Grid) */}
            {hasSources && (
              <SourcesCarousel
                sources={sources}
                activeCitation={activeCitation}
                onHoverCitation={handleChipHover}
                onLeaveCitation={handleHoverLeave}
                onSelectCitation={handleOpenExcerpt}
              />
            )}

            {/* Message action bar: feedback + copy */}
            <div className="msg-actions-bar">
              <div className="feedback-cluster">
                <button
                  type="button"
                  className={`feedback-pill ${message.feedback === 'helpful' ? 'active-helpful' : ''}`}
                  onClick={() => onFeedback && onFeedback(index, 'helpful')}
                  title="Mark as helpful"
                  aria-label="Mark answer as helpful"
                >
                  <ThumbsUp size={12} />
                </button>
                <button
                  type="button"
                  className={`feedback-pill ${message.feedback === 'unhelpful' ? 'active-unhelpful' : ''}`}
                  onClick={() => onFeedback && onFeedback(index, 'unhelpful')}
                  title="Report issue"
                  aria-label="Report issue with answer"
                >
                  <ThumbsDown size={12} />
                </button>
              </div>

              <button
                type="button"
                className="btn-copy"
                onClick={handleCopy}
                title="Copy answer"
                aria-label="Copy answer to clipboard"
              >
                {copied ? (
                  <>
                    <Check size={12} className="check-icon" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Excerpt modal popover */}
      {openExcerptIndex !== null && sources[openExcerptIndex - 1] && (
        <ExcerptModal
          citation={sources[openExcerptIndex - 1]}
          index={openExcerptIndex}
          onClose={handleCloseExcerpt}
        />
      )}
    </>
  );
};

export default MessageBubble;
