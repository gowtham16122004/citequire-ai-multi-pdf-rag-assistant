import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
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
  HelpCircle
} from 'lucide-react';
import { CiteQuireIcon } from './CiteQuireIcon';
import { MessageBubble } from './MessageBubble';

// ─── Clean Document Title Helper ───────────────────────────────────────────
function cleanDocTitle(filename) {
  if (!filename) return 'the document';
  return filename
    .replace(/\.pdf$/i, '')
    .replace(/[-_]+/g, ' ')
    .trim();
}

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

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const hasMessages = messages.length > 0;

  return (
    <div className="cited-chat-interface">
      {/* Scrollable conversation area */}
      <div className="messages-container">
        {!hasMessages ? (
          <div className="workspace-homepage">
            {/* Minimal Welcome Header (Section 7) */}
            <div className="homepage-hero">
              <h1 className="homepage-title">What would you like to explore?</h1>
              <p className="homepage-subtitle">
                Ask questions, discover insights, and explore your documents with source-backed answers.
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

            {/* Contextual Suggested Questions in 2-Column Grid (Section 9) */}
            <div className="homepage-suggestions">
              <div className="suggestions-grid">
                {suggestedQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="suggestion-button"
                    onClick={() => handleSuggestionClick(q)}
                    title={q}
                    aria-label={`Ask: ${q}`}
                  >
                    <span className="suggestion-text">{q}</span>
                    <ArrowRight size={13} className="suggestion-icon" aria-hidden="true" />
                  </button>
                ))}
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

      {/* Floating Bottom Composer (Visible during active conversation) */}
      {hasMessages && (
        <div className="chat-composer-container">
          <ComposerForm
            input={input}
            setInput={setInput}
            onSubmit={handleSubmit}
            isLoading={isLoading}
            disabled={!hasDocuments}
            hasDocuments={hasDocuments}
            docCount={docCount}
            onOpenUpload={onOpenUpload}
            placeholder={placeholder}
            isWelcomeScreen={false}
          />
        </div>
      )}
    </div>
  );
};

export default CitedAnswerChatInput;
