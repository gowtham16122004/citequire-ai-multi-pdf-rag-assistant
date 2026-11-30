import React, { useState } from 'react';
import { 
  FileText, 
  Trash2, 
  Search, 
  X, 
  PanelLeftClose,
  FolderOpen,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Info
} from 'lucide-react';
import { CiteQuireIcon } from './CiteQuireIcon';
import { FileUpload } from './FileUpload';

export const Sidebar = ({ 
  isOpen, 
  isCollapsed,
  onClose, 
  onToggleCollapse,
  systemStatus, 
  onUploadSuccess, 
  onDeleteDocument, 
  onWipeAll 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocs, setSelectedDocs] = useState({});

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const documents = systemStatus?.documents || [];
  const filteredDocs = documents.filter((doc) =>
    doc.filename.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  const hasDocuments = documents.length > 0;
  const hasKeys = systemStatus?.has_google_key && systemStatus?.has_groq_key;

  const toggleSelect = (filename) => {
    setSelectedDocs((prev) => ({
      ...prev,
      [filename]: !prev[filename],
    }));
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && <div className="mobile-overlay" onClick={onClose} />}

      <aside className={`sidebar ${isOpen ? 'open' : ''} ${isCollapsed ? 'collapsed' : ''}`}>
        {/* Sidebar Header: Wordmark + Collapse Button */}
        <div className="sidebar-header">
          <div className="brand-wrapper">
            <CiteQuireIcon size={20} />
            <div className="brand-info">
              <span className="brand-name">CiteQuire</span>
              <span className="brand-badge">AI RAG</span>
            </div>
          </div>

          {/* Desktop collapse button */}
          <button 
            type="button" 
            className="btn-icon desktop-only" 
            onClick={onToggleCollapse}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <PanelLeftClose size={15} />
          </button>

          {/* Mobile close button */}
          <button 
            type="button" 
            className="btn-icon mobile-only" 
            onClick={onClose} 
            title="Close sidebar"
            aria-label="Close sidebar"
          >
            <X size={16} />
          </button>
        </div>

        <div className="sidebar-body">
          {/* Upload Component */}
          <FileUpload 
            onUploadSuccess={onUploadSuccess} 
            systemStatus={systemStatus} 
          />

          {/* Documents Section */}
          <div className="sidebar-section">
            <div className="section-header">
              <div className="section-header-left">
                <span className="section-title">Knowledge Base</span>
                <span className="section-count">{documents.length}</span>
              </div>
            </div>

            {hasDocuments && (
              <div className="doc-search-bar">
                <Search size={13} className="search-icon" />
                <input
                  type="text"
                  placeholder="Filter documents…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Filter documents"
                />
                {searchQuery && (
                  <button 
                    type="button" 
                    className="search-clear-btn"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear filter"
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            )}

            {/* Active Documents List */}
            <div className="document-list">
              {filteredDocs.length > 0 ? (
                filteredDocs.map((doc) => {
                  const isChecked = !!selectedDocs[doc.filename];
                  return (
                    <div key={doc.filename} className="doc-item">
                      <div className="doc-item-main">
                        <label className="doc-checkbox-label" title="Select for research focus">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelect(doc.filename)}
                            className="doc-checkbox"
                          />
                        </label>
                        <FileText size={14} className="doc-icon" />
                        <div className="doc-item-details">
                          <span 
                            className="doc-item-name" 
                            title={`${doc.filename} — ${doc.chunks} chunks indexed in FAISS vector store`}
                          >
                            {doc.filename}
                          </span>
                          <div className="doc-item-meta">
                            <span>{doc.pages} pg</span>
                            <span>•</span>
                            <span>{formatFileSize(doc.size_bytes)}</span>
                            <span 
                              className="doc-chunks-tooltip" 
                              title={`${doc.chunks} vector chunks indexed`}
                            >
                              • {doc.chunks} chk
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="doc-delete-btn"
                        onClick={() => onDeleteDocument(doc.filename)}
                        title={`Remove '${doc.filename}'`}
                        aria-label={`Remove '${doc.filename}'`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  );
                })
              ) : hasDocuments && searchQuery ? (
                <div className="empty-subtext">No documents match filter</div>
              ) : (
                <div className="sidebar-empty-state">
                  <FolderOpen size={20} className="empty-icon" />
                  <span>No PDFs uploaded yet</span>
                  <span className="empty-hint">Drop files above to index</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Footer: Subtle Knowledge Control */}
        <div className="sidebar-footer">
          {!hasKeys ? (
            <div className="sidebar-warning-banner">
              <AlertTriangle size={13} />
              <span>API keys needed in backend/.env</span>
            </div>
          ) : (
            <div className="sidebar-status-line">
              <span className="status-dot online"></span>
              <span className="status-text">
                {documents.length} document{documents.length === 1 ? '' : 's'} indexed
              </span>
            </div>
          )}

          {hasDocuments && (
            <button
              type="button"
              className="btn-wipe"
              onClick={onWipeAll}
              title="Reset all documents and vector index"
            >
              <RotateCcw size={11} />
              <span>Reset Knowledge Base</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
