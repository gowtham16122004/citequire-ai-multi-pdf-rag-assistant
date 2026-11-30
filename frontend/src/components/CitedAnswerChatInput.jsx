import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { 
  ArrowUp, 
  Sparkles, 
  Upload, 
  FileText, 
  GraduationCap, 
  GitCompare, 
  Paperclip, 
  ArrowRight,
  Layers,
  HelpCircle,
  ArrowDown
} from 'lucide-react';
import { CiteQuireIcon } from './CiteQuireIcon';
import { MessageBubble } from './MessageBubble';
import { WorkspaceBackground } from './WorkspaceBackground';
import { EncryptedText } from './EncryptedText';

// ─── Clean Document Title Helper ───────────────────────────────────────────
function cleanDocTitle(filename) {
  if (!filename) return 'the document';
  return filename
    .replace(/\.pdf$/i, '')
    .replace(/[-_]+/g, ' ')
    .trim();
}

// ─── Suggested Question Icon Mapping ───────────────────────────────────────
const QUESTION_ICONS = {
  'What are the key concepts in my documents?': Sparkles,
  'Summarize the main findings.': FileText,
  'Explain the most important topics.': HelpCircle,
  'Generate study notes.': GraduationCap,
  'What conclusions can be drawn?': Layers,
  'Compare the uploaded documents.': GitCompare,
};

// ─── Memoized Document Scan Animation Component ─────────────────────────────
const RENDER_CONFIG = { freezeOnOffscreen: false };

const DocumentScanAnimation = React.memo(function DocumentScanAnimation({ prefersReducedMotion }) {
  const dotLottieRef = useRef(null);

  const handleDotLottieRef = useCallback(
    (instance) => {
      dotLottieRef.current = instance;
      if (typeof window !== 'undefined') {
        window.__dotLottieInstance = instance;
      }
      if (!instance) return;

      const configureAndPlay = () => {
        try {
          if (instance.isFrozen) {
            if (import.meta.env?.DEV) console.debug('[DotLottie] Unfreezing player on configure');
            instance.unfreeze();
          }
          instance.setSpeed(1);
          instance.setLoop(true);
          if (!prefersReducedMotion) {
            if (import.meta.env?.DEV) console.debug('[DotLottie] Triggering programmatic play()');
            instance.play();
          } else {
            instance.pause();
          }
        } catch (err) {
          if (import.meta.env?.DEV) console.error('[DotLottie] Error during configureAndPlay:', err);
        }
      };

      // Listen to player lifecycle events
      instance.addEventListener('load', () => {
        if (import.meta.env?.DEV) console.debug('[DotLottie] Event: load');
        configureAndPlay();
      });

      instance.addEventListener('ready', () => {
        if (import.meta.env?.DEV) console.debug('[DotLottie] Event: ready');
        configureAndPlay();
      });

      instance.addEventListener('play', () => {
        if (import.meta.env?.DEV) console.debug('[DotLottie] Event: play (frame:', instance.currentFrame, ')');
      });

      instance.addEventListener('pause', () => {
        if (import.meta.env?.DEV) console.debug('[DotLottie] Event: pause');
      });

      instance.addEventListener('freeze', () => {
        if (import.meta.env?.DEV) console.debug('[DotLottie] Event: freeze (preventing sleep)');
        if (!prefersReducedMotion) {
          try {
            instance.unfreeze();
            instance.play();
          } catch (_) {}
        }
      });

      instance.addEventListener('loadError', (e) => {
        if (import.meta.env?.DEV) console.error('[DotLottie] Event: loadError', e);
      });

      instance.addEventListener('renderError', (e) => {
        if (import.meta.env?.DEV) console.error('[DotLottie] Event: renderError', e);
      });

      // If already loaded when ref attaches
      if (instance.isLoaded) {
        configureAndPlay();
      }
    },
    [prefersReducedMotion]
  );

  // React to prefersReducedMotion changes
  useEffect(() => {
    const instance = dotLottieRef.current;
    if (!instance) return;
    try {
      if (prefersReducedMotion) {
        instance.pause();
      } else {
        if (instance.isFrozen) {
          instance.unfreeze();
        }
        instance.setSpeed(1);
        instance.setLoop(true);
        instance.play();
      }
    } catch (_) {}
  }, [prefersReducedMotion]);

  // Ensure playback resumes when document becomes visible again
  useEffect(() => {
    const handleVisibilityChange = () => {
      const instance = dotLottieRef.current;
      if (!instance || prefersReducedMotion) return;
      if (document.visibilityState === 'visible') {
        try {
          if (instance.isFrozen) instance.unfreeze();
          if (!instance.isPlaying) instance.play();
        } catch (_) {}
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [prefersReducedMotion]);

  return (
    <div className="homepage-hero-animation" aria-hidden="true">
      <div className="homepage-hero-animation__inner">
        <DotLottieReact
          src="/animations/document-scan.lottie"
          loop={!prefersReducedMotion}
          autoplay={!prefersReducedMotion}
          speed={1}
          renderConfig={RENDER_CONFIG}
          dotLottieRefCallback={handleDotLottieRef}
        />
      </div>
    </div>
  );
});

// ─── Reading Sources Indicator (Clean Minimalist State) ─────────────────────
function ReadingSourcesIndicator() {
  return (
    <div className="reading-indicator" role="status" aria-live="polite" aria-label="CiteQuire is searching knowledge base">
      <div className="reading-indicator__avatar">
        <CiteQuireIcon size={14} />
      </div>
      <div className="reading-indicator__body">
        <div className="reading-indicator__label">
          <span className="reading-indicator__dot" aria-hidden="true" />
          <span className="reading-indicator__dot" aria-hidden="true" />
          <span className="reading-indicator__dot" aria-hidden="true" />
          <span className="reading-indicator__text">Searching sources & generating answer</span>
        </div>
        <div className="reading-indicator__bars" aria-hidden="true">
          <div className="reading-bar reading-bar--a" />
          <div className="reading-bar reading-bar--b" />
          <div className="reading-bar reading-bar--c" />
        </div>
      </div>
    </div>
  );
}

// ─── Claude/Linear-Inspired Chat Composer ──────────────────────────────────
function ComposerForm({
  input,
  setInput,
  onSubmit,
  isLoading,
  disabled,
  hasDocuments,
  docCount,
  onOpenUpload,
  placeholder,
  isWelcomeScreen = false,
}) {
  const textareaRef = useRef(null);
  const canSend = input.trim().length > 0 && !isLoading && !disabled;

  const handleKeyDown = (e) => {
    if (e.isComposing || e.nativeEvent?.isComposing) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (canSend) {
        onSubmit();
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
        }
      }
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, isWelcomeScreen ? 160 : 130)}px`;
    }
  }, [input, isWelcomeScreen]);

  return (
    <form
      className={`premium-composer ${isWelcomeScreen ? 'premium-composer--hero' : 'premium-composer--bottom'}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (canSend) {
          onSubmit();
          if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
          }
        }
      }}
      noValidate
    >
      {/* Top Area: Auto-Resizing Multiline Text Input */}
      <div className="composer-input-area">
        <textarea
          ref={textareaRef}
          rows={isWelcomeScreen ? 2 : 1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            placeholder ||
            (disabled
              ? 'Upload PDF documents in the sidebar to begin…'
              : 'Ask anything about your documents…')
          }
          disabled={disabled || isLoading}
          className="composer-textarea"
          aria-label="Ask anything about your documents"
        />
      </div>

      {/* Bottom Toolbar: Source selection, attachment, send button */}
      <div className="composer-bottom-toolbar">
        <div className="composer-toolbar-left">
          {onOpenUpload && (
            <button
              type="button"
              className="composer-toolbar-btn"
              onClick={onOpenUpload}
              title="Add documents or view index"
              aria-label="Add documents"
            >
              <Paperclip size={14} />
              <span className="composer-toolbar-btn-text">Attach</span>
            </button>
          )}

          {hasDocuments ? (
            <div className="composer-doc-status" title={`${docCount} document(s) active in knowledge base`}>
              <span className="doc-status-dot ready"></span>
              <span className="doc-status-text">{docCount} {docCount === 1 ? 'document' : 'documents'}</span>
            </div>
          ) : (
            <button
              type="button"
              className="composer-doc-status action-needed"
              onClick={onOpenUpload}
              title="Upload PDFs in sidebar"
              aria-label="Upload PDFs in sidebar"
            >
              <Upload size={12} />
              <span className="doc-status-text">No PDFs uploaded</span>
            </button>
          )}
        </div>

        <div className="composer-toolbar-right">
          <span className="composer-hint-key desktop-only">
            {canSend ? 'Return ↵' : ''}
          </span>
          <button
            type="submit"
            className={`composer-send-btn ${canSend ? 'is-active' : ''}`}
            disabled={!canSend}
            title={canSend ? 'Send query (Enter)' : 'Type a question first'}
            aria-label="Send query"
          >
            <ArrowUp size={15} strokeWidth={2.4} />
          </button>
        </div>
      </div>
    </form>
  );
}

// ─── Main CitedAnswerChatInput Component ───────────────────────────────────
export const CitedAnswerChatInput = ({
  messages = [],
  isLoading = false,
  onSendMessage,
  onFeedback,
  hasDocuments = false,
  systemStatus = null,
  documents = [],
  onOpenUpload,
  placeholder,
}) => {
  const [input, setInput] = useState('');
  const scrollEndRef = useRef(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const docCount = systemStatus?.total_documents ?? documents.length ?? (hasDocuments ? 1 : 0);
  const totalChunks = systemStatus?.total_chunks ?? 0;
  const indexedFiles = systemStatus?.indexed_files ?? [];
  const primaryDocName = indexedFiles[0] || (documents[0]?.filename ?? null);
  const primaryDocTitle = cleanDocTitle(primaryDocName);

  // Suggested questions in clean, minimal grid (Section 9)
  const suggestedQuestions = useMemo(() => {
    const list = [
      'What are the key concepts in my documents?',
      'Summarize the main findings.',
      'Explain the most important topics.',
      'Generate study notes.',
      'What conclusions can be drawn?',
    ];
    if (docCount >= 2) {
      list.push('Compare the uploaded documents.');
    }
    return list;
  }, [docCount]);

  const handleSubmit = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed || isLoading || !hasDocuments) return;
    onSendMessage(trimmed);
    setInput('');
  }, [input, isLoading, hasDocuments, onSendMessage]);

  const handleSuggestionClick = useCallback((suggestion) => {
    if (!hasDocuments || isLoading) {
      if (onOpenUpload) onOpenUpload();
      return;
    }
    onSendMessage(suggestion);
  }, [hasDocuments, isLoading, onSendMessage, onOpenUpload]);

  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const messagesContainerRef = useRef(null);
  // Track whether we were previously in the active-chat state to detect New Chat transitions
  const wasInChatRef = useRef(false);
  // Welcome screen entry key — incremented each time we return to homepage so
  // EncryptedText gets a fresh key and replays the animation.
  const [welcomeKey, setWelcomeKey] = useState(0);

  const hasMessages = messages.length > 0;

  const handleScroll = useCallback(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const distanceToBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceToBottom > 80);
  }, []);

  const scrollToBottom = useCallback(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
  }, [prefersReducedMotion]);

  // Active-chat scroll-to-bottom: only fires when there ARE messages.
  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el || !hasMessages) return;
    const timer = setTimeout(() => {
      const distanceToBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
      if (distanceToBottom < 350 || isLoading) {
        el.scrollTo({
          top: el.scrollHeight,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [messages, isLoading, prefersReducedMotion, hasMessages]);

  // Welcome screen scroll reset:
  // Fires when transitioning INTO the homepage (hasMessages goes false).
  // Also fires on initial mount when messages is already empty.
  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el) return;

    if (!hasMessages) {
      // If we're returning from active chat → homepage, bump the welcome key
      // so the EncryptedText component gets a fresh mount and replays.
      if (wasInChatRef.current) {
        setWelcomeKey((k) => k + 1);
      }
      wasInChatRef.current = false;

      // Instant reset — no animation so the page starts at the top immediately.
      el.scrollTop = 0;
      setShowScrollBottom(false);
    } else {
      wasInChatRef.current = true;
    }
  }, [hasMessages]);

  return (
    <div className={`cited-chat-interface ${hasMessages ? 'cited-chat-interface--active' : ''}`}>
      {/* Decorative Aceternity-inspired Grid & Spotlight Background (Homepage Only) */}
      {!hasMessages && <WorkspaceBackground />}

      {/* Scrollable conversation area */}
      <div
        ref={messagesContainerRef}
        onScroll={hasMessages ? handleScroll : undefined}
        className={`messages-container ${hasMessages ? 'messages-container--active' : ''}`}
      >
        {!hasMessages ? (
          <div className="workspace-homepage">
            {/* Minimal Welcome Header (Section 7 & 8) */}
            <div className="homepage-hero">
              <DocumentScanAnimation prefersReducedMotion={prefersReducedMotion} />
              <h1 className="homepage-title">
                Beyond the{' '}
                <EncryptedText
                  key={welcomeKey}
                  text="pages."
                  className="homepage-title-accent"
                  revealDelayMs={210}
                  flipDelayMs={60}
                  initialDelayMs={250}
                  prefersReducedMotion={prefersReducedMotion}
                />
              </h1>
              <p className="homepage-subtitle">
                Source-backed answers. Clear citations. Deeper understanding.
              </p>
            </div>

            {/* Central Chat Composer */}
            <div className="homepage-composer-wrapper">
              <ComposerForm
                input={input}
                setInput={setInput}
                onSubmit={handleSubmit}
                isLoading={isLoading}
                disabled={!hasDocuments}
                hasDocuments={hasDocuments}
                docCount={docCount}
                onOpenUpload={onOpenUpload}
                placeholder={
                  !hasDocuments
                    ? 'Upload PDF documents in the sidebar to begin…'
                    : 'Ask anything about your documents…'
                }
                isWelcomeScreen={true}
              />
            </div>

            {/* Contextual Suggested Questions in 2-Column Grid (Section 14) */}
            <div className="homepage-suggestions">
              <div className="suggestions-header">
                <span className="suggestions-section-label">EXPLORE YOUR KNOWLEDGE</span>
              </div>
              <div className="suggestions-grid">
                {suggestedQuestions.map((q, idx) => {
                  const Icon = QUESTION_ICONS[q] || Sparkles;
                  return (
                    <button
                      key={idx}
                      type="button"
                      className="suggestion-button"
                      onClick={() => handleSuggestionClick(q)}
                      title={q}
                      aria-label={`Ask: ${q}`}
                    >
                      <span className="suggestion-icon-badge" aria-hidden="true">
                        <Icon size={14} />
                      </span>
                      <span className="suggestion-text">{q}</span>
                      <ArrowRight size={13} className="suggestion-arrow" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Empty state nudge if no documents loaded */}
            {!hasDocuments && (
              <div className="homepage-empty-nudge">
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={onOpenUpload}
                >
                  <Upload size={13} />
                  <span>Upload PDFs in sidebar to begin</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="messages-stream">
            {messages.map((msg, index) => (
              <MessageBubble
                key={index}
                index={index}
                message={msg}
                onFeedback={onFeedback}
              />
            ))}
          </div>
        )}

        {/* Indeterminate reading indicator during AI retrieval */}
        {isLoading && <ReadingSourcesIndicator />}

        <div ref={scrollEndRef} />
      </div>

      {/* Floating Scroll to Bottom Button */}
      {hasMessages && showScrollBottom && (
        <button
          type="button"
          className="chat-scroll-bottom-btn"
          onClick={scrollToBottom}
          aria-label="Scroll to latest messages"
          title="Scroll to latest messages"
        >
          <ArrowDown size={18} strokeWidth={2.4} />
        </button>
      )}

      {/* Bottom Composer (Visible during active conversation) */}
      {hasMessages && (
        <div className="chat-composer-container chat-composer-container--bottom">
          <ComposerForm
            input={input}
            setInput={setInput}
            onSubmit={handleSubmit}
            isLoading={isLoading}
            disabled={!hasDocuments}
            hasDocuments={hasDocuments}
            docCount={docCount}
            onOpenUpload={onOpenUpload}
            placeholder="Ask a follow-up question…"
            isWelcomeScreen={false}
          />
        </div>
      )}
    </div>
  );
};

export default CitedAnswerChatInput;
