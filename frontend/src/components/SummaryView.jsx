import React, { useState } from 'react';
import { FileText, Sparkles, CheckCircle2, Bookmark, Loader2, ArrowRight, Copy, Check } from 'lucide-react';
import { marked } from 'marked';
import { apiService } from '../services/api';
import { SourceCard } from './SourceCard';
import { MarkdownText } from './MarkdownText';

export const SummaryView = ({ documents, hasDocuments, onOpenUpload }) => {
  const [selectedDoc, setSelectedDoc] = useState('');
  const [formatType, setFormatType] = useState('executive');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiService.summarize(selectedDoc || null, formatType);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to synthesize summary');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopySummary = () => {
    if (!result?.summary) return;
    navigator.clipboard.writeText(result.summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!hasDocuments) {
    return (
      <div className="feature-empty-state">
        <FileText size={40} className="feature-empty-icon" />
        <h3 className="feature-empty-title">
          No Documents Available for Summarization
        </h3>
        <p className="feature-empty-desc">
          Upload one or more PDF files in the sidebar to generate structured executive summaries.
        </p>
        <button type="button" className="btn-primary" onClick={onOpenUpload}>
          Upload Documents
        </button>
      </div>
    );
  }

  return (
    <div className="feature-workspace">
      {/* Workspace Header */}
      <div className="feature-header">
        <div>
          <h2 className="feature-title">Executive Document Summarizer</h2>
          <p className="feature-subtitle">
            Synthesize key takeaways, core findings, and structured analyses backed by your PDFs.
          </p>
        </div>
      </div>

      {/* Control Box */}
      <div className="feature-card">
        <div className="feature-controls-grid">
          <div className="feature-control-group">
            <label className="feature-label">Target Document</label>
            <select
              value={selectedDoc}
              onChange={(e) => setSelectedDoc(e.target.value)}
              className="feature-select"
            >
              <option value="">All Uploaded Documents (Comprehensive)</option>
              {documents.map((d) => (
                <option key={d.filename} value={d.filename}>
                  {d.filename} ({d.pages} pages)
                </option>
              ))}
            </select>
          </div>

          <div className="feature-control-group">
            <label className="feature-label">Summary Format</label>
            <select
              value={formatType}
              onChange={(e) => setFormatType(e.target.value)}
              className="feature-select"
            >
              <option value="executive">Executive Overview (Structured)</option>
              <option value="bullet">Bullet Points (Actionable)</option>
              <option value="detailed">In-Depth Comprehensive (Full Findings)</option>
            </select>
          </div>

          <div className="feature-action-col">
            <button
              type="button"
              className="btn-primary feature-submit-btn"
              onClick={handleGenerate}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 size={14} className="spinner" />
                  <span>Synthesizing…</span>
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  <span>Generate Summary</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="feature-alert-error">
          {error}
        </div>
      )}

      {/* Result Container */}
      {result && (
        <div className="feature-result-container">
          <div className="feature-card">
            <div className="result-card-header">
              <div className="result-badge-row">
                <span className="badge-pill">
                  {formatType.toUpperCase()}
                </span>
                <span className="result-doc-name">
                  {result.document_filter ? result.document_filter : 'All Documents'}
                </span>
              </div>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={handleCopySummary}
                title="Copy summary text"
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="markdown-prose feature-prose">
              <MarkdownText content={result.summary} />
            </div>

            {/* Cited Sources */}
            {result.sources && result.sources.length > 0 && (
              <div className="feature-sources-section">
                <span className="feature-sources-title">
                  Supporting Document Sources ({result.sources.length})
                </span>
                <div className="feature-sources-grid">
                  {result.sources.map((s, idx) => (
                    <SourceCard key={idx} source={s} index={idx} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SummaryView;
