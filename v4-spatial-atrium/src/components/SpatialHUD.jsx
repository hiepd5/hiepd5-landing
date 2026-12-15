import React, { useEffect } from 'react';
import { ARCHITECT_DATA, recordBetaSignal } from '../config/architectData';
import { playHoverTick, playPressPulse } from '../utils/microAudio';
import Icon from './Icons';

export function KineticBtn({
  href,
  onClick,
  variant = 'glass',
  active = false,
  className = '',
  icon,
  trailingIcon,
  title,
  ariaLabel,
  children,
}) {
  const classes = ['kbtn', `kbtn-${variant}`, active ? 'is-active' : '', className]
    .filter(Boolean)
    .join(' ');

  const renderGlyph = (g) =>
    typeof g === 'string' && /^[a-zA-Z]+$/.test(g) ? <Icon name={g} size={16} /> : g;

  const inner = (
    <>
      {icon && <span className="kbtn-icon">{renderGlyph(icon)}</span>}
      {children && <span className="kbtn-label">{children}</span>}
      {trailingIcon && <span className="kbtn-trail">{renderGlyph(trailingIcon)}</span>}
    </>
  );

  const handlePointerDown = (e) => {
    e.stopPropagation();
    playPressPulse();
  };

  if (href) {
    const isMail = href.startsWith('mailto:');
    return (
      <a
        href={href}
        target={isMail ? undefined : '_blank'}
        rel={isMail ? undefined : 'noopener noreferrer'}
        className={classes}
        title={title}
        aria-label={ariaLabel || title}
        onPointerEnter={playHoverTick}
        onPointerDown={handlePointerDown}
        onClick={onClick}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      title={title}
      aria-label={ariaLabel || title}
      aria-pressed={variant === 'seg' ? active : undefined}
      onPointerEnter={playHoverTick}
      onPointerDown={handlePointerDown}
      onClick={onClick}
    >
      {inner}
    </button>
  );
}

export default function SpatialHUD({
  data = ARCHITECT_DATA,
  lang = 'vi',
  activeIntent = 'render-skp',
  onSelectIntent,
  onToggleLang,
  onScrollTop,
  hubOpen = false,
  setHubOpen,
  faqOpen = false,
  setFaqOpen,
  setOverviewOpen,
}) {
  const { owner, ui, v6, showcase } = data;
  const faqLabel = showcase?.intentHub?.faqBtnLabel || (lang === 'en' ? 'FAQ' : 'Hỏi đáp');

  useEffect(() => {
    const handleKey = (e) => {
      if (e.target?.matches?.('input, textarea')) return;
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === 'k') {
        e.preventDefault();
        setHubOpen?.((v) => !v);
      } else if (!e.ctrlKey && !e.metaKey && !e.altKey && key === 'o') {
        setOverviewOpen?.((v) => !v);
      } else if (!e.ctrlKey && !e.metaKey && !e.altKey && key === 'l') {
        onToggleLang?.();
      } else if (e.key === 'Escape') {
        setHubOpen?.(false);
        setFaqOpen?.(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [setHubOpen, setFaqOpen, setOverviewOpen, onToggleLang]);

  return (
    <>
      <header className="v12-flat-header">
        <div className="v12-header-inner">
          <div className="v12-header-left">
            <button
              type="button"
              className="v12-brand-btn"
              onClick={onScrollTop}
              aria-label={v6.nav.top}
            >
              <span className="v12-brand-emblem">
                <Icon name="cube" size={18} />
              </span>
              <span className="v12-brand-serif">{owner.brand}</span>
            </button>

            {/* SINGLE UNIFIED 3-INTENT NAV (EDITORIAL SERIF/SANS HARMONY) */}
            <nav className="v11-unified-tabs is-v12-airy" role="tablist" aria-label="Primary Intent Navigation">
              <button
                type="button"
                role="tab"
                aria-selected={activeIntent === 'render-skp'}
                className={`v11-dock-tab is-v12-tab ${activeIntent === 'render-skp' ? 'is-active' : ''}`}
                onPointerEnter={playHoverTick}
                onClick={() => {
                  playPressPulse();
                  onSelectIntent?.('render-skp');
                }}
              >
                <span>{v6.nav.renderSkp || 'Render SKP'}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeIntent === 'mapskp'}
                className={`v11-dock-tab is-v12-tab ${activeIntent === 'mapskp' ? 'is-active' : ''}`}
                onPointerEnter={playHoverTick}
                onClick={() => {
                  playPressPulse();
                  onSelectIntent?.('mapskp');
                }}
              >
                <span>{v6.nav.mapSkp || 'MapSKP'}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeIntent === 'about'}
                className={`v11-dock-tab is-v12-tab ${activeIntent === 'about' ? 'is-active' : ''}`}
                onPointerEnter={playHoverTick}
                onClick={() => {
                  playPressPulse();
                  onSelectIntent?.('about');
                }}
              >
                <span>{lang === 'en' ? 'Arch. HiepD5' : 'KTS. HiệpD5'}</span>
              </button>

              <button
                type="button"
                className={`v11-dock-tab is-v12-tab is-faq-link ${faqOpen ? 'is-active' : ''}`}
                onPointerEnter={playHoverTick}
                onClick={() => {
                  playPressPulse();
                  recordBetaSignal('faq_modal_open');
                  setFaqOpen?.((v) => !v);
                }}
              >
                <span>{faqLabel}</span>
              </button>

              <a
                href="#workflow-reels"
                className="v11-dock-tab is-v12-tab is-faq-link"
                onPointerEnter={playHoverTick}
                onClick={() => {
                  playPressPulse();
                  recordBetaSignal('nav_workflow_scroll');
                }}
              >
                <span>Workflow</span>
              </a>

              <a
                href="/blog/"
                className="v11-dock-tab is-v12-tab is-faq-link"
                onPointerEnter={playHoverTick}
                onClick={() => {
                  playPressPulse();
                  recordBetaSignal('nav_blog_open');
                }}
              >
                <span>{lang === 'en' ? 'Guides' : 'Hướng dẫn'}</span>
              </a>
            </nav>
          </div>

          <div className="v12-header-right">
            <a
              href={owner.directChatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="v12-cobalt-nav-btn"
              onClick={() => recordBetaSignal('contact_click')}
            >
              <Icon name="user" size={14} />
              <span>{v6.nav.contact}</span>
            </a>

            <button
              type="button"
              className="v12-lang-pill"
              onClick={() => {
                playPressPulse();
                onToggleLang?.();
              }}
              title={ui.langSwitchTitle}
              aria-label={ui.langSwitchTitle}
            >
              <Icon name="globe" size={13} />
              <span>{lang === 'vi' ? 'VN' : 'EN'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* CUTE FLOATING COBALT QUICK-CHAT PILLS (BOTTOM-RIGHT) */}
      <div className="v12-floating-socials">
        <a
          href={owner.fbGroup}
          target="_blank"
          rel="noopener noreferrer"
          className="v12-float-circle"
          title={
            lang === 'en'
              ? 'HD5studio — ArchViz & Planning Plugin Group'
              : 'Group HD5studio — Plugin Render Kiến Trúc & Quy Hoạch'
          }
          onClick={() => recordBetaSignal('floating_fb_click')}
        >
          <Icon name="layers" size={17} />
        </a>
        <a
          href={owner.directChatUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="v12-float-circle is-primary"
          title={lang === 'en' ? `Chat: ${owner.displayPhone}` : `Zalo Chính Chủ: ${owner.phone}`}
          onClick={() => recordBetaSignal('floating_zalo_click')}
        >
          <Icon name="phone" size={17} />
        </a>
      </div>

      {hubOpen && (
        <div className="hub-modal-backdrop" onClick={() => setHubOpen?.(false)}>
          <div
            className="hub-modal-panel"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="hub-modal-top">
              <h2 className="hub-modal-title">{ui.hub.title}</h2>
              <button
                type="button"
                className="icon-circle"
                onClick={() => setHubOpen?.(false)}
                aria-label={ui.closeBtn}
              >
                <Icon name="close" size={14} />
              </button>
            </div>
            <div className="hub-grid">
              {ui.hub.cards.map((c, idx) => (
                <KineticBtn
                  key={idx}
                  variant="hubcard"
                  trailingIcon="arrowUpRight"
                  href={c.url}
                  onClick={
                    c.action === 'openOverview'
                      ? () => {
                          setHubOpen?.(false);
                          setOverviewOpen?.(true);
                        }
                      : c.action === 'scrollPlugins'
                        ? () => {
                            setHubOpen?.(false);
                            onSelectIntent?.('render-skp');
                          }
                        : () => recordBetaSignal('hub_click')
                  }
                >
                  <strong>{c.title}</strong>
                  <small>{c.desc}</small>
                </KineticBtn>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
