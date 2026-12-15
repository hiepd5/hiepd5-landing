import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { EDITORIAL_V13_CONTENT } from '../config/siteContent';
import { recordBetaSignal } from '../config/architectData';
import { playHoverTick, playPressPulse } from '../utils/microAudio';
import Icon from './Icons';

function WorkflowHoverCard({ reel, playHint, onOpenTheater }) {
  const cardRef = useRef(null);
  const videoRef = useRef(null);
  const [loadedSrc, setLoadedSrc] = useState(false);
  const [playing, setPlaying] = useState(false);

  const ensureVideoLoaded = () => {
    if (loadedSrc) return;
    const vid = videoRef.current;
    if (!vid) return;
    const sources = vid.querySelectorAll('source[data-src]');
    sources.forEach((s) => {
      const ds = s.getAttribute('data-src');
      if (ds) {
        s.setAttribute('src', ds);
        s.removeAttribute('data-src');
      }
    });
    vid.load();
    setLoadedSrc(true);
  };

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof window === 'undefined' || typeof window.IntersectionObserver !== 'function') {
      return undefined;
    }
    const io = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add('is-visible');
            io.unobserve(el);
          }
        });
      },
      { rootMargin: '80px 0px', threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleMouseEnter = () => {
    playHoverTick();
    const rm =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (rm) return;
    ensureVideoLoaded();
    const vid = videoRef.current;
    if (vid) {
      vid.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
      try {
        vid.currentTime = 0;
      } catch {
        // ignore seek error before metadata
      }
    }
    setPlaying(false);
  };

  return (
    <article
      ref={cardRef}
      className="v13-reel-card v13-reveal"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => {
        playPressPulse();
        recordBetaSignal(`workflow_open_${reel.id}`);
        onOpenTheater(reel);
      }}
    >
      <div className="v13-reel-media">
        <video
          ref={videoRef}
          className="v13-reel-video"
          muted
          loop
          playsInline
          preload="none"
          poster={reel.poster}
        >
          <source data-src={reel.webm} type="video/webm" />
          <source data-src={reel.mp4} type="video/mp4" />
        </video>
        <span className="v13-reel-badge">{reel.badge}</span>
        <span className="v13-reel-play" aria-hidden="true">
          <Icon name={playing ? 'laser' : 'sparkles'} size={14} />
        </span>
      </div>

      <div className="v13-reel-body">
        <div className="v13-reel-meta">
          <span className="v13-code-pill">#{reel.projectCode}</span>
          {(reel.metrics || []).map((m, idx) => (
            <span key={idx} className="v13-code-pill">
              {m}
            </span>
          ))}
        </div>
        <h3 className="v13-reel-title">{reel.title}</h3>
        <p className="v13-reel-summary">{reel.summary}</p>
        <div className="v13-reel-foot">
          <span className="v13-play-hint">{playHint}</span>
          <Icon name="arrowUpRight" size={14} />
        </div>
      </div>
    </article>
  );
}

export default function EditorialShowcaseSections({ data, lang = 'vi' }) {
  const pack = EDITORIAL_V13_CONTENT[lang] || EDITORIAL_V13_CONTENT.vi;
  const wfSec = pack.workflowSection;
  const plSec = pack.pluginSection;
  const gdSec = pack.guidesSection;
  const owner = data?.owner || {};
  const directChatUrl = owner.directChatUrl || 'https://zalo.me/0979591156';

  const [activeReel, setActiveReel] = useState(null);
  const pluginSecRef = useRef(null);
  const guideSecRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.IntersectionObserver !== 'function') {
      return undefined;
    }
    const targets = [pluginSecRef.current, guideSecRef.current].filter(Boolean);
    const io = new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '80px 0px', threshold: 0.08 }
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!activeReel) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setActiveReel(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeReel]);

  const pluginIcons = {
    'renskp-free': 'sparkles',
    mapskp: 'map',
    higgskp: 'cube',
  };

  return (
    <div className="v13-editorial-flow">
      {/* 1. SHOW WORKFLOW VIDEO DỰ ÁN GẦN ĐÂY (V14 OBSIDIAN CINEMA BAND + R2) */}
      <section id="workflow-reels" className="v13-section v14-cinema-band" aria-label={wfSec.title}>
        <div className="v13-section-head">
          <div>
            <span className="v13-eyebrow">{wfSec.eyebrow}</span>
            <h2 className="v13-section-title">{wfSec.title}</h2>
            <p className="v13-section-sub">{wfSec.sub}</p>
          </div>
          <a
            href="/workflow/"
            className="v13-section-link"
            onClick={() => recordBetaSignal('v13_workflow_hub_link')}
          >
            <span>{wfSec.watchAllLabel}</span>
            <Icon name="arrowUpRight" size={14} />
          </a>
        </div>

        <div className="v13-workflow-grid">
          {wfSec.workflowReels.map((reel) => (
            <WorkflowHoverCard
              key={reel.id}
              reel={reel}
              playHint={wfSec.playHint}
              onOpenTheater={setActiveReel}
            />
          ))}
        </div>
      </section>

      {/* 2. TRỤC 3 PLUGIN SKETCHUP DỄ GẦN (HƯỚNG DẪN CÀI & ZALO — 0 THU PHÍ) */}
      <section
        id="plugin-trio"
        ref={pluginSecRef}
        className="v13-section v13-reveal"
        aria-label={plSec.title}
      >
        <div className="v13-section-head">
          <div>
            <span className="v13-eyebrow">{plSec.eyebrow}</span>
            <h2 className="v13-section-title">{plSec.title}</h2>
            <p className="v13-section-sub">{plSec.sub}</p>
          </div>
          <a
            href={plSec.pluginsHref}
            className="v13-section-link"
            onClick={() => recordBetaSignal('v13_plugins_hub_link')}
          >
            <span>/plugins/</span>
            <Icon name="arrowUpRight" size={14} />
          </a>
        </div>

        <div className="v13-trio-grid">
          {plSec.pluginTrio.map((pl, plIdx) => (
            <article key={pl.id} className="v13-plugin-card">
              <div>
                <div className="v13-reel-meta">
                  <span className="v14-cat-index">0{plIdx + 1} /</span>
                  <span className="v13-plugin-badge">
                    <Icon name={pluginIcons[pl.id] || 'cube'} size={13} />
                    <span>{pl.badge}</span>
                  </span>
                </div>
                <h3 className="v13-plugin-title">{pl.title}</h3>
                <p className="v13-plugin-sub">{pl.subtitle}</p>
                <p className="v13-plugin-desc">{pl.desc}</p>
                <p className="v13-plugin-spec">{pl.spec}</p>
              </div>
              <div className="v13-plugin-actions">
                <a
                  href={pl.guideHref}
                  className="v13-btn-primary"
                  onClick={() => recordBetaSignal(`v13_plugin_guide_${pl.id}`)}
                >
                  <Icon name="cube" size={14} />
                  <span>{plSec.installCta}</span>
                </a>
                <a
                  href={directChatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="v13-btn-ghost"
                  onClick={() => recordBetaSignal(`v13_plugin_zalo_${pl.id}`)}
                >
                  <Icon name="phone" size={14} />
                  <span>{plSec.zaloCta}</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. THƯ VIỆN HƯỚNG DẪN SEO HUB-AND-SPOKE & TUÂN THỦ PDPL */}
      <section
        id="guides-hub"
        ref={guideSecRef}
        className="v13-section v13-reveal"
        aria-label={gdSec.title}
      >
        <div className="v13-section-head">
          <div>
            <span className="v13-eyebrow">{gdSec.eyebrow}</span>
            <h2 className="v13-section-title">{gdSec.title}</h2>
            <p className="v13-section-sub">{gdSec.sub}</p>
          </div>
          <div className="v13-hub-links">
            <a href="/workflow/" className="v13-section-link">
              <span>{gdSec.workflowLinkLabel}</span>
            </a>
            <a href="/plugins/" className="v13-section-link">
              <span>{gdSec.pluginsLinkLabel}</span>
            </a>
            <a href="/blog/" className="v13-section-link">
              <span>{gdSec.blogLinkLabel}</span>
              <Icon name="arrowUpRight" size={14} />
            </a>
          </div>
        </div>

        <div className="v13-guides-grid">
          {gdSec.blogHighlights.map((item, gdIdx) => (
            <a
              key={item.slug}
              href={item.href}
              className="v13-guide-card"
              onClick={() => recordBetaSignal(`v13_blog_card_${item.slug}`)}
            >
              <div className="v13-reel-meta">
                <span className="v14-cat-index">0{gdIdx + 1}</span>
                <span className="v13-guide-tag">{item.tag}</span>
              </div>
              <h3 className="v13-guide-title">{item.title}</h3>
              <span className="v13-play-hint">
                <span>/blog/{item.slug}/</span>
                <Icon name="arrowUpRight" size={13} />
              </span>
            </a>
          ))}
        </div>

        <div className="v13-notice-bar">
          <Icon name="check" size={15} />
          <span>{gdSec.nonCommercialNotice}</span>
        </div>
      </section>

      {/* DARK CINEMA THEATER MODAL (LAI GHÉP PHƯƠNG ÁN 2 KHI XEM VIDEO) */}
      {activeReel &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="v13-theater-backdrop"
            onClick={() => setActiveReel(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeReel.title}
          >
            <div className="v13-theater-modal" onClick={(e) => e.stopPropagation()}>
              <div className="v13-theater-top">
                <div>
                  <span className="v13-code-pill">
                    #{activeReel.projectCode} · {activeReel.badge}
                  </span>
                  <h3>{activeReel.title}</h3>
                </div>
                <button
                  type="button"
                  className="v13-theater-close"
                  onClick={() => setActiveReel(null)}
                  aria-label={wfSec.closeLabel}
                >
                  <Icon name="close" size={15} />
                  <span>{wfSec.closeLabel}</span>
                </button>
              </div>

              <div className="v13-theater-grid">
                <div className="v13-theater-player">
                  <video
                    key={activeReel.id}
                    className="v13-theater-video"
                    controls
                    autoPlay
                    loop
                    muted
                    playsInline
                    poster={activeReel.poster}
                  >
                    <source src={activeReel.webm} type="video/webm" />
                    <source src={activeReel.mp4} type="video/mp4" />
                  </video>
                  <div className="v13-theater-compare">
                    <figure className="v13-theater-pair">
                      <img src={activeReel.beforeImg} alt="SketchUp Clay" loading="lazy" />
                      <figcaption>Before · SketchUp</figcaption>
                    </figure>
                    <figure className="v13-theater-pair">
                      <img src={activeReel.afterImg} alt="4K Output" loading="lazy" />
                      <figcaption>After · 4K Output</figcaption>
                    </figure>
                  </div>
                </div>

                <div className="v13-theater-info">
                  <p>{activeReel.summary}</p>
                  <ol className="v13-theater-steps">
                    {(activeReel.steps || []).map((st, i) => (
                      <li key={i}>{st}</li>
                    ))}
                  </ol>
                  <div className="v13-theater-actions">
                    <a href={activeReel.blogHref} className="v13-btn-primary">
                      <Icon name="globe" size={14} />
                      <span>{wfSec.guideLabel}</span>
                    </a>
                    <a
                      href={activeReel.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="v13-btn-ghost"
                    >
                      <Icon name="sparkles" size={14} />
                      <span>{wfSec.fullVideoLabel}</span>
                    </a>
                    <a
                      href={directChatUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="v13-btn-ghost"
                    >
                      <Icon name="phone" size={14} />
                      <span>{wfSec.zaloLabel}</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
