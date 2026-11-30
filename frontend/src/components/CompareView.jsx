import React, { useState } from 'react';
import { GitCompare, Sparkles, CheckCircle2, Bookmark, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { marked } from 'marked';
import { apiService } from '../services/api';
import { SourceCard } from './SourceCard';
import { MarkdownText } from './MarkdownText';

export const CompareView = ({ documents, onOpenUpload }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const canCompare = documents && documents.length >= 2;

  const handleCompare = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiService.compare();
      setResult(data);
    } catch (err) {
      setError(err.message || 'Comparison failed');
    } finally {
      setIsLoading(false);
    }
  };

  if (!canCompare) {
    return (
      <div className="feature-empty-state">
        <GitCompare size={40} className="feature-empty-icon" />
        <h3 className="feature-empty-title">
          At Least 2 Documents Required for Comparison
        </h3>
        <p className="feature-empty-desc">
          Comparative Analysis analyzes cross-document themes, conflicting statements, and methodology differences across multiple uploaded PDFs.
        </p>
        <button type="button" className="btn-primary" onClick={onOpenUpload}>
          Upload Additional Documents
        </button>
      </div>
    );
  }

  return (
    <div className="feature-workspace">
      {/* Workspace Header */}
      <div className="feature-header">
        <div>
          <h2 className="feature-title">Multi-Document Comparative Analysis</h2>
          <p className="feature-subtitle">
            Compare and contrast findings, methodologies, and points of consensus across {documents.length} documents.
          </p>
        </div>
      </div>

      {/* Control Box */}
      <div className="feature-card">
        <div className="compare-header-row">
          <div className="compare-scope-col">
            <span className="feature-label">Documents in Scope</span>
            <div className="compare-docs-pill-row">
              {documents.map((d) => (
                <span key={d.filename} className="compare-doc-chip" title={`${d.filename} (${d.pages} pages)`}>
                  {d.filename}
                </span>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="btn-primary compare-execute-btn"
            onClick={handleCompare}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 size={14} className="spinner" />
                <span>Comparing Documents…</span>
              </>
            ) : (
              <>
                <Sparkles size={14} />
                <span>Execute Comparison</span>
              </>
            )}
          </button>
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
              <span className="badge-pill">CROSS-DOCUMENT ANALYSIS</span>
            </div>

            <div className="markdown-prose feature-prose">
              <MarkdownText content={result.comparison} />
            </div>

            {/* Cited Sources */}
            {result.sources && result.sources.length > 0 && (
              <div className="feature-sources-section">
                <span className="feature-sources-title">
                  Referenced Sources Across Documents ({result.sources.length})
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

export default CompareView;
