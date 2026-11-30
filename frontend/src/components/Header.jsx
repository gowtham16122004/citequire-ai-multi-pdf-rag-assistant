import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  FileText,
  GraduationCap,
  GitCompare,
  RotateCcw,
  Download,
  PanelLeft,
  PanelLeftClose,
  Cpu,
  AlertCircle,
  Plus
} from 'lucide-react';
import { CiteQuireIcon } from './CiteQuireIcon';

/* ─── Tab definitions ──────────────────────────────────────────────────────── */
const TABS = [
  { id: 'chat', label: 'Chat', Icon: MessageSquare },
  { id: 'summary', label: 'Summary', Icon: FileText },
  { id: 'study', label: 'Study Mode', Icon: GraduationCap },
  { id: 'compare', label: 'Compare', Icon: GitCompare },
];

/* ─── Header ───────────────────────────────────────────────────────────────── */
export const Header = ({
  activeMode,
  onModeChange,
  systemStatus,
  onNewConversation,
  onExportChat,
  onToggleSidebar,
  isSidebarCollapsed,
  hasMessages,
}) => {
  const isReady = systemStatus?.status === 'ready';
  const hasKeys = systemStatus?.has_google_key && systemStatus?.has_groq_key;
  const model = systemStatus?.groq_model ?? null;
  // Clean model display name
  const modelDisplay = model
    ? (model.includes('/') ? model.split('/').pop() : model)
    : null;

  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 900 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 900);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  /* Status badge */
  let statusNode = null;
  if (systemStatus === null) {
    statusNode = (
      <div className="hdr-status hdr-status--connecting" role="status" aria-label="Connecting to backend" title="Connecting to backend…">
        <span className="hdr-status-dot" aria-hidden="true" />
        <span className="hdr-status-text">Connecting</span>
      </div>
    );
  } else if (!hasKeys) {
    statusNode = (
      <div className="hdr-status hdr-status--warning" role="status" aria-label="API keys needed" title="API keys needed in backend/.env">
        <AlertCircle size={12} aria-hidden="true" />
        <span className="hdr-status-text">Keys Needed</span>
      </div>
    );
  } else if (isReady) {
    statusNode = (
      <div className="hdr-status hdr-status--online" role="status" aria-label="Connected and ready" title="Vector knowledge base indexed and ready">
        <span className="hdr-status-dot hdr-status-dot--green" aria-hidden="true" />
        <span className="hdr-status-text">Connected</span>
      </div>
    );
  } else {
    statusNode = (
      <div className="hdr-status hdr-status--idle" role="status" aria-label="Awaiting PDF documents" title="Awaiting document upload">
        <span className="hdr-status-dot" aria-hidden="true" />
        <span className="hdr-status-text">Awaiting PDFs</span>
      </div>
    );
  }

  return (
    <header className="app-header">
      {/* ── LEFT: sidebar toggle + workspace breadcrumb ── */}
      <div className="app-header__left">
        {/* Sidebar toggle: on desktop, visible only when sidebar is collapsed (sidebar has its own collapse button when open); on mobile/tablet, controls the drawer */}
        {(isSidebarCollapsed || isMobile) && (
          <button
            type="button"
            className="hdr-icon-btn hdr-sidebar-toggle"
            onClick={onToggleSidebar}
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Open sidebar'}
            title={isSidebarCollapsed ? 'Expand sidebar' : 'Open sidebar'}
          >
            <PanelLeft size={16} />
          </button>
        )}

        {/* Brand mark when sidebar is collapsed */}
        {isSidebarCollapsed && (
          <div className="hdr-brand">
            <CiteQuireIcon size={18} />
            <span className="hdr-brand-name">CiteQuire</span>
            <span className="hdr-breadcrumb-separator">/</span>
          </div>
        )}

        <div className="hdr-workspace-info">
          <span className="hdr-workspace-title">Research Workspace</span>
        </div>
      </div>

      {/* ── CENTER: clean mode navigation tabs ── */}
      <nav className="app-header__nav" aria-label="Main navigation">
        <div className="hdr-nav-pill-group">
          {TABS.map(({ id, label, Icon }) => {
            const isActive = activeMode === id;
            return (
              <button
                key={id}
                type="button"
                className={`hdr-tab${isActive ? ' hdr-tab--active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                aria-label={label}
                onClick={() => onModeChange(id)}
                title={label}
              >
                <Icon
                  size={15}
                  strokeWidth={isActive ? 2 : 1.75}
                  aria-hidden="true"
                />
                {!isMobile && <span className="hdr-tab-label">{label}</span>}
              </button>
            );
          })}
        </div>
      </nav>

      {/* ── RIGHT: connection indicator & actions ── */}
      <div className="app-header__right">
        {/* Model badge */}
        {modelDisplay && !isMobile && (
          <div className="hdr-model" title={`Active LLM Model: ${model}`}>
            <Cpu size={12} aria-hidden="true" />
            <span className="hdr-model-name">{modelDisplay}</span>
          </div>
        )}

        {/* Connection status indicator */}
        {statusNode}

        {/* Export conversation as markdown */}
        {hasMessages && (
          <button
            type="button"
            className="hdr-btn"
            onClick={onExportChat}
            title="Export conversation as Markdown"
            aria-label="Export conversation"
          >
            <Download size={13} aria-hidden="true" />
            {!isMobile && <span className="hdr-btn-text">Export</span>}
          </button>
        )}

        {/* New Chat Button */}
        <button
          type="button"
          className="hdr-btn hdr-btn--primary"
          onClick={onNewConversation}
          title="Start a new research chat"
          aria-label="New chat"
        >
          <Plus size={14} aria-hidden="true" />
          <span className="hdr-btn-text">New Chat</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
