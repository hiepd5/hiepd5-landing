import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ARCHITECT_DATA, recordBetaSignal } from '../config/architectData';
import { EDITORIAL_V13_CONTENT } from '../config/siteContent';
import { playHoverTick, playPressPulse } from '../utils/microAudio';
import Icon from './Icons';
import {
  ArchitectPortraitArt,
  Hd5CutePluginEmblem,
  SketchUpCompareArt,
  SketchUpDeskWatermarks,
  SketchUpGalleryArt,
  SketchUpGifBlueprintSvg,
  SketchUpMiniToolbar,
} from './SketchUpStudioArt';

function normalizeVi(str = '') {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

function GifBlueprintStrip({
  pluginId,
  axisTheme = 'red',
  guideTitle,
  guideSub,
  steps = [],
  lang = 'vi',
  onInspectStep,
  onClose,
  closeLabel = 'Thu gọn',
}) {
  if (!steps || steps.length === 0) return null;

  return (
    <div className={`su-gif-strip-block is-${axisTheme}`}>
      <div className="su-gif-strip-head">
        <div className="su-gif-strip-titles">
          <span className="su-gif-strip-badge">
            <span>
              {lang === 'en'
                ? '3-STEP VISUAL QUICKSTART · NO LONG VIDEOS'
                : '3 BƯỚC TRỰC QUAN CHO NGƯỜI MỚI · KHÔNG CẦN XEM VIDEO DÀI'}
            </span>
          </span>
          <h4 className="su-gif-strip-title">{guideTitle}</h4>
          <p className="su-gif-strip-sub">{guideSub}</p>
        </div>

        {onClose && (
          <button type="button" className="v10-drawer-close-btn" onClick={onClose}>
            <Icon name="close" size={13} />
            <span>{closeLabel}</span>
          </button>
        )}
      </div>

      <div className="su-gif-grid">
        {steps.map((st, idx) => {
          const hasRealGif = Boolean(st.gifUrl && st.gifUrl.trim());
          return (
            <div
              key={st.code || idx}
              className={`su-gif-card is-${axisTheme} ${hasRealGif ? 'has-real-gif' : 'is-blueprint'}`}
              onClick={() => {
                playPressPulse();
                recordBetaSignal(`gif_step_inspect_${pluginId}_${idx + 1}`);
                onInspectStep?.({ ...st, pluginId, axisTheme, index: idx });
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onInspectStep?.({ ...st, pluginId, axisTheme, index: idx });
                }
              }}
            >
              <div className="su-gif-card-topbar">
                <span className="su-gif-step-pill">{st.step}</span>
                <span className="su-gif-tool-tag">{st.toolBadge}</span>
                <span
                  className="su-gif-zoom-chip"
                  title={lang === 'en' ? 'Click to enlarge' : 'Bấm để phóng to'}
                >
                  <Icon name="zoom" size={13} />
                  <span>{hasRealGif ? 'GIF' : lang === 'en' ? 'ZOOM' : 'PHÓNG TO'}</span>
                </span>
              </div>

              <div className="su-gif-viewport">
                {hasRealGif ? (
                  <img
                    src={st.gifUrl}
                    alt={`${st.step} — ${st.title}`}
                    className="su-gif-real-img"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <SketchUpGifBlueprintSvg simType={st.simType} />
                )}

                <div className="su-gif-slot-bar">
                  <span className="su-gif-live-dot" />
                  <span className="su-gif-slot-path">
                    {lang === 'en'
                      ? 'Interactive step preview · Click to zoom'
                      : 'Mô phỏng thao tác nhanh · Bấm để phóng to'}
                  </span>
                </div>
              </div>

              <div className="su-gif-card-body">
                <strong className="su-gif-card-title">{st.title}</strong>
                <p className="su-gif-card-desc">{st.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MiniCompareFrame({
  suFileTitle,
  beforeSrc,
  afterSrc,
  beforeLabel,
  afterLabel,
  scenes = [],
  alt,
}) {
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [pct, setPct] = useState(50);
  const [dragging, setDragging] = useState(false);
  const boxRef = useRef(null);

  const curScene = scenes[activeSceneIdx] || null;
  const effBefore = curScene?.before || beforeSrc || '';
  const effAfter = curScene?.after || afterSrc || '';
  const effPreset = curScene?.preset || 'villa';

  const updatePct = useCallback((clientX) => {
    const el = boxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setPct(Math.min(95, Math.max(5, Number(raw.toFixed(1)))));
  }, []);

  const onDown = useCallback(
    (e) => {
      if (e.target.closest('button')) return;
      setDragging(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
      updatePct(e.clientX);
    },
    [updatePct]
  );

  const onMove = useCallback(
    (e) => {
      if (!dragging) return;
      updatePct(e.clientX);
    },
    [dragging, updatePct]
  );

  const onUp = useCallback(() => {
    setDragging(false);
  }, []);

  return (
    <div className="v12-su-mockup-frame">
      {/* Authentic SketchUp Pro Window Title + Classic Menu Strip */}
      <div className="v12-su-titlebar">
        <div className="v12-su-file-row">
          <span className="v12-su-mini-cube">
            <Icon name="cube" size={12} />
          </span>
          <span className="v12-su-filename">{suFileTitle || 'SketchUp 2026'}</span>
        </div>
        <div className="v12-su-menubar" aria-hidden="true">
          <span>File</span>
          <span>Edit</span>
          <span>View</span>
          <span>Camera</span>
          <span className="is-ext">Extensions ▾</span>
        </div>
      </div>

      {/* Cute SketchUp Vector Toolbar + Scene Switcher */}
      <div className="v12-su-toolbar-row">
        <SketchUpMiniToolbar />
        {scenes.length > 1 && (
          <div className="bento-scene-pills" role="tablist" aria-label="Render SKP Scenes">
            {scenes.map((sc, idx) => {
              const isAct = idx === activeSceneIdx;
              return (
                <button
                  key={sc.id}
                  type="button"
                  role="tab"
                  aria-selected={isAct}
                  className={`bento-scene-pill ${isAct ? 'is-active' : ''}`}
                  onPointerEnter={playHoverTick}
                  onClick={() => {
                    playPressPulse();
                    setActiveSceneIdx(idx);
                    recordBetaSignal(`render_scene_${idx + 1}`);
                  }}
                >
                  {sc.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div
        ref={boxRef}
        className={`bento-compare-stage is-v12-canvas ${dragging ? 'is-dragging' : ''}`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        {effAfter ? (
          <img
            src={effAfter}
            alt={alt}
            className="bento-compare-img"
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        ) : (
          <div className="bento-compare-img">
            <SketchUpCompareArt preset={effPreset} mode="render" />
          </div>
        )}

        {effBefore ? (
          <img
            src={effBefore}
            alt={`${alt} — clay`}
            className="bento-compare-img is-before"
            style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        ) : (
          <div
            className="bento-compare-img is-before"
            style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
          >
            <SketchUpCompareArt preset={effPreset} mode="clay" />
          </div>
        )}

        <div className="bento-compare-line" style={{ left: `${pct}%` }} aria-hidden="true">
          <span className="bento-compare-knob" />
        </div>
      </div>

      <div className="v14-compare-captionbar">
        <span className="v14-cap-left">01 / {beforeLabel}</span>
        <span className="v14-cap-right">02 / {afterLabel}</span>
      </div>
    </div>
  );
}

function InteractiveMapSkpFrame({
  suFileTitle,
  title,
  sub,
  attribution,
  contextImage = '',
  gisLayers = [],
}) {
  const [activeLayers, setActiveLayers] = useState({
    terrain: true,
    roads: true,
    buildings: true,
    bounds: true,
  });

  const toggleLayer = (id) => {
    playPressPulse();
    setActiveLayers((prev) => ({ ...prev, [id]: !prev[id] }));
    recordBetaSignal(`mapskp_layer_${id}`);
  };

  return (
    <div className="v12-su-mockup-frame">
      <div className="v12-su-titlebar">
        <div className="v12-su-file-row">
          <span className="v12-su-mini-cube">
            <Icon name="cube" size={12} />
          </span>
          <span className="v12-su-filename">{suFileTitle || 'SketchUp 2026'}</span>
        </div>
        <div className="v12-su-menubar" aria-hidden="true">
          <span>File</span>
          <span>Edit</span>
          <span>View</span>
          <span>Tools</span>
          <span className="is-ext">Extensions ▾</span>
        </div>
      </div>

      <div className="v12-su-toolbar-row">
        <SketchUpMiniToolbar />
        {gisLayers.length > 0 && (
          <div className="bento-scene-pills" role="group" aria-label="MapSKP GIS Layers">
            {gisLayers.map((ly) => {
              const isOn = Boolean(activeLayers[ly.id]);
              return (
                <button
                  key={ly.id}
                  type="button"
                  aria-pressed={isOn}
                  className={`bento-scene-pill is-layer ${isOn ? 'is-active' : ''}`}
                  onPointerEnter={playHoverTick}
                  onClick={() => toggleLayer(ly.id)}
                >
                  <span className="layer-dot" />
                  <span>{ly.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="bento-slot-frame is-map is-live-gis is-v12-canvas">
        {contextImage && (
          <img
            src={contextImage}
            alt={title}
            className="bento-gis-bg"
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        )}

        {!contextImage && (
          <svg className="bento-map-grid is-overlay" viewBox="0 0 480 300" fill="none" aria-hidden="true">
            <rect width="480" height="300" fill="#f4f9fe" />
            <path
              d="M0 44 C110 68, 178 18, 290 42 C376 60, 424 34, 480 48 L480 0 L0 0 Z"
              fill="#cce8ff"
              fillOpacity="0.65"
            />

            <g stroke="#0063a3" strokeOpacity="0.11" strokeWidth="0.8">
              <path d="M0 30h480M0 60h480M0 90h480M0 120h480M0 150h480M0 180h480M0 210h480M0 240h480M0 270h480" />
              <path d="M30 0v300M60 0v300M90 0v300M120 0v300M150 0v300M180 0v300M210 0v300M240 0v300M270 0v300M300 0v300M330 0v300M360 0v300M390 0v300M420 0v300M450 0v300" />
            </g>

            {/* SketchUp Origin Axes inside GIS Viewport */}
            <line x1="34" y1="266" x2="34" y2="90" stroke="#0063a3" strokeWidth="1.4" strokeOpacity="0.6" />
            <line x1="34" y1="266" x2="210" y2="266" stroke="#ef4444" strokeWidth="1.3" strokeOpacity="0.5" />

            {activeLayers.terrain && (
              <g stroke="#0063a3" strokeOpacity="0.58" strokeWidth="1.4" strokeDasharray="5 4">
                <path d="M18 248C98 214 148 136 242 142s132 68 220 34" />
                <path d="M24 212C108 178 162 104 252 110s124 62 204 28" />
                <path d="M42 174C118 144 174 78 260 84s114 52 186 22" />
              </g>
            )}

            {activeLayers.roads && (
              <g strokeLinecap="round">
                <path d="M16 262L464 56" stroke="#cbd5e1" strokeWidth="11" />
                <path d="M16 262L464 56" stroke="#ffffff" strokeWidth="7" />
                <path d="M16 262L464 56" stroke="#0063a3" strokeWidth="1.2" strokeDasharray="6 6" strokeOpacity="0.45" />
                <path d="M118 18L226 284M342 16L278 284" stroke="#ffffff" strokeWidth="5" />
                <path d="M118 18L226 284M342 16L278 284" stroke="#94a3b8" strokeWidth="1.1" strokeDasharray="5 5" />
              </g>
            )}

            {activeLayers.buildings && (
              <g>
                <rect
                  x="156"
                  y="94"
                  width="62"
                  height="44"
                  rx="6"
                  fill="#ffffff"
                  stroke="#0063a3"
                  strokeWidth="1.6"
                />
                <rect
                  x="232"
                  y="86"
                  width="74"
                  height="62"
                  rx="6"
                  fill="#cce8ff"
                  stroke="#0063a3"
                  strokeWidth="1.8"
                />
                <rect
                  x="164"
                  y="150"
                  width="54"
                  height="44"
                  rx="6"
                  fill="#ffffff"
                  stroke="#64748b"
                  strokeWidth="1.4"
                />
                <rect
                  x="232"
                  y="160"
                  width="68"
                  height="36"
                  rx="6"
                  fill="#e6f3ff"
                  stroke="#0063a3"
                  strokeWidth="1.4"
                />
              </g>
            )}

            {activeLayers.bounds && (
              <g>
                <rect
                  x="136"
                  y="72"
                  width="196"
                  height="142"
                  rx="10"
                  stroke="#0063a3"
                  strokeWidth="2"
                  strokeDasharray="7 4"
                  fill="#0063a3"
                  fillOpacity="0.06"
                />
                <circle cx="136" cy="72" r="4" fill="#0063a3" />
                <circle cx="332" cy="72" r="4" fill="#0063a3" />
                <circle cx="136" cy="214" r="4" fill="#0063a3" />
                <circle cx="332" cy="214" r="4" fill="#0063a3" />
              </g>
            )}
          </svg>
        )}

        {/* SketchUp Tags / Outliner Tray Preview */}
        {gisLayers.length > 0 && (
          <div className="v11-su-tags-hud" aria-hidden="true">
            <span className="v11-su-tags-title">SU Tags</span>
            {gisLayers.map((ly) => {
              const isOn = Boolean(activeLayers[ly.id]);
              return (
                <span key={ly.id} className={`v11-su-tag-row ${isOn ? 'is-on' : 'is-off'}`}>
                  <i>{isOn ? '✓' : '·'}</i>
                  <span>{ly.suTag || ly.label}</span>
                </span>
              );
            })}
          </div>
        )}

        <div className="bento-slot-caption is-compact">
          <span className="bento-slot-icon">
            <Icon name="map" size={17} />
          </span>
          <strong className="bento-slot-title">{title}</strong>
          <span className="bento-slot-sub">{sub}</span>
        </div>

        {attribution && <span className="bento-osm-badge">{attribution}</span>}
      </div>
    </div>
  );
}

export default function PluginShowcase({
  data = ARCHITECT_DATA,
  activeIntent = 'render-skp',
  onSelectIntent,
  onOpenOverview,
  faqOpen = false,
  setFaqOpen,
}) {
  const { owner, showcase, commercial, wiring, langCode = 'vi' } = data;
  const [activeDrawer, setActiveDrawer] = useState(null);
  const [betaOptIn, setBetaOptIn] = useState(false);
  const [consentPulse, setConsentPulse] = useState(false);
  const [contactInput, setContactInput] = useState('');
  const [deliveryToast, setDeliveryToast] = useState('');
  const [submittingLead, setSubmittingLead] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState('all');
  const [inspectedGifStep, setInspectedGifStep] = useState(null);
  const [faqQuery, setFaqQuery] = useState('');

  useEffect(() => {
    setConsentPulse(false);
    setDeliveryToast('');
  }, [activeIntent]);

  if (!showcase) return null;
  const [renderPlugin, mapPlugin] = showcase.plugins;
  const { intentHub, rbzInstallGuide, gallery, deliveryDrawer, faq } = showcase;
  const isEn = langCode === 'en';

  const currentPlugin = activeIntent === 'mapskp' ? mapPlugin : renderPlugin;
  const deliveryCfg = wiring?.delivery?.[currentPlugin?.wiringKey || 'renderSkp'] || {};
  const isLiveCommercial = commercial?.commercialStage === 'live_commercial';

  const filteredGalleryItems = useMemo(() => {
    const items = gallery?.items || [];
    if (galleryFilter === 'all') return items;
    return items.filter((it) => it.category === galleryFilter);
  }, [gallery, galleryFilter]);

  const filteredFaqItems = useMemo(() => {
    const items = faq?.items || [];
    const q = normalizeVi(faqQuery);
    if (!q) return items;
    return items.filter((it) => normalizeVi(`${it.q} ${it.a} ${it.tags || ''}`).includes(q));
  }, [faq, faqQuery]);

  const handleTabSwitch = useCallback(
    (tabId) => {
      playPressPulse();
      setActiveDrawer(null);
      setDeliveryToast('');
      onSelectIntent?.(tabId);
    },
    [onSelectIntent]
  );

  const toggleDrawer = useCallback((drawerKey) => {
    playPressPulse();
    recordBetaSignal(`drawer_toggle_${drawerKey}`);
    setDeliveryToast('');
    setActiveDrawer((prev) => (prev === drawerKey ? null : drawerKey));
  }, []);

  const triggerConsentPulse = useCallback(() => {
    setConsentPulse(true);
    setTimeout(() => setConsentPulse(false), 1100);
  }, []);

  const handleOpenDelivery = useCallback((productCode) => {
    playPressPulse();
    recordBetaSignal(`upgrade_click_${productCode}`);
    setDeliveryToast('');
    setActiveDrawer('delivery');
  }, []);

  const buildPrefilledMessage = useCallback(() => {
    const cleanContact = contactInput.trim();
    if (isEn) {
      return `Hello Arch. Vuong Dac Hiep, I would like to request the ${currentPlugin.name} installer (${currentPlugin.rbzFile} · SketchUp 2026).${cleanContact ? ` My contact: ${cleanContact}` : ''}`;
    }
    return `Xin chào KTS. HiệpD5, mình đăng ký nhận bản cài ${currentPlugin.name} (${currentPlugin.rbzFile} · SketchUp 2026).${cleanContact ? ` Thông tin nhận file: ${cleanContact}` : ''}`;
  }, [contactInput, currentPlugin, isEn]);

  const handleDirectDownload = useCallback(() => {
    if (!betaOptIn) {
      triggerConsentPulse();
      return;
    }
    recordBetaSignal(`direct_rbz_download_${currentPlugin.productCode}`);
    if (deliveryCfg.directRbzUrl) {
      window.open(deliveryCfg.directRbzUrl, '_blank', 'noopener,noreferrer');
    }
  }, [betaOptIn, currentPlugin, deliveryCfg.directRbzUrl, triggerConsentPulse]);

  const handleLeadSubmitOrZalo = useCallback(async () => {
    playPressPulse();
    if (!betaOptIn) {
      triggerConsentPulse();
      return;
    }

    const hookUrl = deliveryCfg.leadWebhookUrl?.trim?.();
    const msg = buildPrefilledMessage();

    if (hookUrl && typeof window.fetch === 'function') {
      setSubmittingLead(true);
      try {
        await window.fetch(hookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productCode: currentPlugin.productCode,
            pluginName: currentPlugin.name,
            rbzFile: currentPlugin.rbzFile,
            contact: contactInput.trim(),
            lang: langCode,
            ts: new Date().toISOString(),
          }),
        });
        recordBetaSignal(`lead_webhook_sent_${currentPlugin.productCode}`);
        setDeliveryToast(deliveryDrawer?.webhookSuccessToast || 'OK');
        setSubmittingLead(false);
        return;
      } catch {
        setSubmittingLead(false);
      }
    }

    try {
      await window.navigator?.clipboard?.writeText?.(msg);
      setDeliveryToast(deliveryDrawer?.copiedToast || 'Copied!');
    } catch {
      // clipboard restricted
    }
    recordBetaSignal(`beta_optin_open_${currentPlugin.productCode}`);
    window.open(owner.directChatUrl, '_blank', 'noopener,noreferrer');
  }, [
    betaOptIn,
    buildPrefilledMessage,
    contactInput,
    currentPlugin,
    deliveryCfg.leadWebhookUrl,
    deliveryDrawer,
    langCode,
    owner.directChatUrl,
    triggerConsentPulse,
  ]);

  const handlePrefilledEmail = useCallback(() => {
    playPressPulse();
    if (!betaOptIn) {
      triggerConsentPulse();
      return;
    }
    recordBetaSignal(`beta_email_request_${currentPlugin.productCode}`);
    const subject = window.encodeURIComponent(
      `[HiepD5.com] ${currentPlugin.name} (${currentPlugin.rbzFile})`
    );
    const body = window.encodeURIComponent(buildPrefilledMessage());
    window.location.href = `mailto:${owner.email}?subject=${subject}&body=${body}`;
  }, [betaOptIn, buildPrefilledMessage, currentPlugin, owner.email, triggerConsentPulse]);

  const about = intentHub?.aboutCard;
  const dl = intentHub?.drawerLabels || {};
  const monoPack = (EDITORIAL_V13_CONTENT[langCode] || EDITORIAL_V13_CONTENT.vi).monographHero;

  return (
    <section
      id="plugins"
      className="showcase-surface is-su-blueprint is-v10-hub is-v11-clean is-v12-sketchbook"
      aria-label={intentHub?.eyebrow || 'SketchUp Studio'}
    >
      {/* Subtle Architect's Desk Line-Art Watermarks on Left & Right Margins */}
      <SketchUpDeskWatermarks />

      <div className="v10-hub-shell is-v12-shell">
        {/* ===================================================================
            V14.0 ARCHITECTURAL MONOGRAPH PERSONAL HERO (ABOVE THE FOLD)
           =================================================================== */}
        {monoPack && (
          <header className="v14-monograph-hero" aria-label={monoPack.eyebrow}>
            <div className="v14-hero-main">
              <span className="v14-hero-eyebrow">{monoPack.eyebrow}</span>
              <h1 className="v14-hero-title">{monoPack.title}</h1>
              <p className="v14-hero-lead">{monoPack.lead}</p>
              <div className="v14-hero-ctas">
                <a
                  href="#workflow-reels"
                  className="v14-hero-btn-primary"
                  onClick={() => {
                    playPressPulse();
                    recordBetaSignal('v14_hero_workflow');
                  }}
                >
                  <Icon name="sparkles" size={15} />
                  <span>{monoPack.ctaWorkflow}</span>
                </a>
                <a
                  href="#plugin-trio"
                  className="v14-hero-btn-ghost"
                  onClick={() => {
                    playPressPulse();
                    recordBetaSignal('v14_hero_plugins');
                  }}
                >
                  <Icon name="cube" size={15} />
                  <span>{monoPack.ctaPlugins}</span>
                </a>
              </div>
              <div className="v14-hero-coords">
                {(monoPack.coords || []).map((c, idx) => (
                  <div key={idx} className="v14-coord-item">
                    <span>{c.k}</span>
                    <strong>{c.v}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="v14-hero-aside">
              <figure className="v14-portrait-card">
                <img
                  src={about?.avatarUrl || '/media-r2/profile/kts-hiepd5.webp'}
                  alt={monoPack.portraitCaption}
                  loading="eager"
                  decoding="async"
                />
                <figcaption className="v14-portrait-caption">{monoPack.portraitCaption}</figcaption>
              </figure>
            </div>
          </header>
        )}

        {/* ===================================================================
            ACTIVE PLUGIN SHOWCASE WORKBENCH (MONOLITHIC EDITORIAL FRAME)
           =================================================================== */}
        {activeIntent !== 'about' && currentPlugin && (
          <div
            id={currentPlugin.anchorId}
            className="v12-studio-card v10-stage-window"
          >
            <article className="v10-plugin-grid is-v12-grid">
              {/* LEFT: CUTE COBALT EMBLEM + EDITORIAL SERIF QUOTE + CLEAR SPECS */}
              <div className="v10-plugin-copy">
                <div className="v12-top-meta-row">
                  <div className="v12-emblem-wrap">
                    <Hd5CutePluginEmblem variant={currentPlugin.id} />
                    <div className="v12-emblem-labels">
                      <span className="v12-soft-tag">{currentPlugin.badge}</span>
                      <span className="v10-official-sub">{currentPlugin.officialSub}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="su-rbz-pill is-clickable is-v12-rbz"
                    onClick={() => handleOpenDelivery(currentPlugin.productCode)}
                    title={currentPlugin.primaryCta}
                  >
                    <Icon name="download" size={13} />
                    <span>{currentPlugin.rbzFile}</span>
                  </button>
                </div>

                <div className="v10-title-group">
                  <h2 className="v12-serif-heading">{currentPlugin.name}</h2>
                  {currentPlugin.serifQuote && (
                    <p className="v12-serif-quote">{currentPlugin.serifQuote}</p>
                  )}
                </div>

                <p className="v10-plugin-tagline">{currentPlugin.tagline}</p>

                {/* [NGĂN 01] Buyer Clarity Strip (Price · OS · Lightweight Spec) */}
                {currentPlugin.buyerBadges && (
                  <div className="v11-buyer-badges">
                    {currentPlugin.buyerBadges.map((bd, i) => (
                      <span
                        key={i}
                        className={`v11-buyer-chip ${i === 0 ? 'is-highlight' : ''}`}
                      >
                        {bd}
                      </span>
                    ))}
                  </div>
                )}

                {currentPlugin.specsStrip && (
                  <div className="v10-spec-list">
                    {currentPlugin.specsStrip.map((sp, i) => (
                      <span key={i} className="su-spec-chip is-v12-spec">
                        <Icon name="check" size={13} />
                        <span>{sp}</span>
                      </span>
                    ))}
                  </div>
                )}

                <div className="v10-primary-actions">
                  <button
                    type="button"
                    className="v12-btn-cobalt"
                    onClick={() => handleOpenDelivery(currentPlugin.productCode)}
                  >
                    <Icon name="download" size={16} />
                    <span>{currentPlugin.primaryCta}</span>
                  </button>

                  <button
                    type="button"
                    className="v12-btn-outline"
                    onClick={() =>
                      activeIntent === 'render-skp' ? onOpenOverview?.() : toggleDrawer('gif')
                    }
                  >
                    <Icon name={activeIntent === 'render-skp' ? 'laser' : 'sparkles'} size={16} />
                    <span>
                      {activeIntent === 'render-skp'
                        ? dl.compareBtn || 'Soi Khung Dây 1:1'
                        : dl.gifBtn || '3 Bước GIF'}
                    </span>
                  </button>
                </div>

                {/* PROGRESSIVE DISCLOSURE PILLS (ON-DEMAND ONLY) */}
                <div className="v10-disclosure-bar">
                  <button
                    type="button"
                    className={`v10-disclosure-pill ${activeDrawer === 'gif' ? 'is-open' : ''}`}
                    onClick={() => toggleDrawer('gif')}
                  >
                    <Icon name="sparkles" size={13} />
                    <span>{dl.gifBtn}</span>
                  </button>

                  <button
                    type="button"
                    className={`v10-disclosure-pill ${activeDrawer === 'rbz' ? 'is-open' : ''}`}
                    onClick={() => toggleDrawer('rbz')}
                  >
                    <Icon name="cube" size={13} />
                    <span>{dl.rbzBtn}</span>
                  </button>

                  <button
                    type="button"
                    className={`v10-disclosure-pill ${activeDrawer === 'gallery' ? 'is-open' : ''}`}
                    onClick={() => toggleDrawer('gallery')}
                  >
                    <Icon name="image" size={13} />
                    <span>{dl.galleryBtn}</span>
                  </button>

                  <button
                    type="button"
                    className="v10-disclosure-pill"
                    onClick={() => {
                      playPressPulse();
                      recordBetaSignal('card_faq_click');
                      setFaqOpen?.(true);
                    }}
                  >
                    <Icon name="help" size={13} />
                    <span>{dl.faqBtn || 'Hỏi Đáp'}</span>
                  </button>
                </div>

                <p className="v10-micro-legal">{currentPlugin.legalFoot}</p>
              </div>

              {/* RIGHT: AUTHENTIC CUTE SKETCHUP 2026 WINDOW + INTERACTIVE VIEWPORT */}
              <div className="v10-plugin-media">
                {activeIntent === 'render-skp' ? (
                  <MiniCompareFrame
                    suFileTitle={renderPlugin.suFileTitle}
                    beforeSrc={renderPlugin.beforeImage}
                    afterSrc={renderPlugin.afterImage}
                    beforeLabel={renderPlugin.beforeLabel}
                    afterLabel={renderPlugin.afterLabel}
                    scenes={renderPlugin.scenes || []}
                    alt={renderPlugin.officialSub || renderPlugin.name}
                  />
                ) : (
                  <InteractiveMapSkpFrame
                    suFileTitle={mapPlugin.suFileTitle}
                    title={mapPlugin.placeholderTitle}
                    sub={mapPlugin.placeholderSub}
                    attribution={mapPlugin.attribution}
                    contextImage={mapPlugin.contextImage}
                    gisLayers={mapPlugin.gisLayers || []}
                  />
                )}
              </div>
            </article>
          </div>
        )}

        {/* ===================================================================
            TAB 03 ("KTS. HIỆPD5"): WARM ARCHITECT GREETING + PORTRAIT + CHANNELS
           =================================================================== */}
        {activeIntent === 'about' && about && (
          <div id="toi-la-ai" className="v12-studio-card v10-stage-window">
            <article className="v10-about-grid is-v12-about">
              <div className="v10-about-identity">
                <div className="v10-avatar-row">
                  <div className="v11-portrait-frame is-v12-portrait">
                    {about.avatarUrl ? (
                      <img
                        src={about.avatarUrl}
                        alt={about.name}
                        className="v11-portrait-img"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <ArchitectPortraitArt />
                    )}
                  </div>
                  <div className="v10-avatar-titles">
                    <span className="v12-soft-tag">{about.badge}</span>
                    <h1 className="v12-serif-heading is-about">{about.name}</h1>
                    <span className="v10-about-handle">{about.handle}</span>
                  </div>
                </div>

                {about.serifQuote && <p className="v12-serif-quote">{about.serifQuote}</p>}

                <p className="v10-about-bio">{about.bio}</p>

                {about.stats && about.stats.length > 0 && (
                  <div className="v11-about-stats">
                    {about.stats.map((st, idx) => (
                      <div key={idx} className="v11-stat-box">
                        <strong>{st.value}</strong>
                        <span>{st.label}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="v10-cred-list">
                  {(about.credentials || []).map((cr, idx) => (
                    <div key={idx} className="v10-cred-item">
                      <span className="v10-cred-check">
                        <Icon name="check" size={13} />
                      </span>
                      <span>{cr}</span>
                    </div>
                  ))}
                </div>

                <div className="v10-about-quick-switch">
                  <button
                    type="button"
                    className="v12-btn-outline is-sm"
                    onClick={() => handleTabSwitch('render-skp')}
                  >
                    <Icon name="sparkles" size={14} />
                    <span>{isEn ? 'Explore Render SKP' : 'Xem Render SKP'}</span>
                  </button>
                  <button
                    type="button"
                    className="v12-btn-outline is-sm"
                    onClick={() => handleTabSwitch('mapskp')}
                  >
                    <Icon name="map" size={14} />
                    <span>{isEn ? 'Explore MapSKP' : 'Xem MapSKP'}</span>
                  </button>
                </div>
              </div>

              <div className="v10-about-channels is-v12-channels">
                <span className="v10-channels-heading">{about.channelsTitle}</span>

                <div className="v10-channel-grid">
                  {(about.channels || []).map((ch) => {
                    const href = owner[ch.urlKey] || owner.directChatUrl;
                    return (
                      <a
                        key={ch.id}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`v10-channel-card ${ch.primary ? 'is-primary' : ''}`}
                        onPointerEnter={playHoverTick}
                        onClick={() => {
                          playPressPulse();
                          recordBetaSignal(ch.signal || 'about_channel_click');
                        }}
                      >
                        <span className="v10-channel-icon">
                          <Icon name={ch.icon} size={17} />
                        </span>
                        <span className="v10-channel-text">
                          <strong>{ch.title}</strong>
                          <small>{ch.sub}</small>
                        </span>
                        <Icon name="arrowUpRight" size={15} className="v10-channel-arrow" />
                      </a>
                    );
                  })}
                </div>

                <div className="v10-direct-mail-bar">
                  <a
                    href={owner.emailHref}
                    className="v10-mail-link"
                    onClick={() => recordBetaSignal('direct_email_click')}
                  >
                    <Icon name="mail" size={14} />
                    <span>{owner.email}</span>
                  </a>

                  <button type="button" className="v10-mail-link" onClick={onOpenOverview}>
                    <Icon name="laser" size={14} />
                    <span>{dl.compareBtn || 'Soi 1:1'}</span>
                  </button>
                </div>
              </div>
            </article>
          </div>
        )}

        {/* ===================================================================
            PLUG-AND-PLAY DELIVERY DRAWER ([NGĂN 01] DIRECT .RBZ / WEBHOOK / ZALO)
           =================================================================== */}
        {activeDrawer === 'delivery' && currentPlugin && deliveryDrawer && (
          <div
            id="beta-access"
            className={`v11-delivery-drawer v10-on-demand-drawer ${consentPulse ? 'is-pulsing' : ''}`}
          >
            <div className="v11-delivery-head">
              <div>
                <span className="showcase-eyebrow">{deliveryDrawer.eyebrow}</span>
                <h3 className="v11-delivery-title">
                  {deliveryDrawer.titlePrefix} {currentPlugin.name} ({currentPlugin.rbzFile})
                </h3>
              </div>
              <button
                type="button"
                className="v10-drawer-close-btn"
                onClick={() => setActiveDrawer(null)}
              >
                <Icon name="close" size={13} />
                <span>{dl.closeDrawer}</span>
              </button>
            </div>

            <label className={`v11-consent-row ${consentPulse ? 'is-alert' : ''}`}>
              <input
                type="checkbox"
                className="beta-consent-checkbox"
                checked={betaOptIn}
                onChange={(e) => {
                  setBetaOptIn(e.target.checked);
                  setConsentPulse(false);
                }}
              />
              <span>{deliveryDrawer.consentLabel}</span>
            </label>

            {!betaOptIn && consentPulse && (
              <p className="v11-consent-warn">{deliveryDrawer.consentRequiredHint}</p>
            )}

            <div className="v11-delivery-channels">
              {deliveryCfg.directRbzUrl && (
                <button
                  type="button"
                  className="v11-direct-rbz-btn"
                  onClick={handleDirectDownload}
                >
                  <Icon name="download" size={16} />
                  <span>
                    {deliveryDrawer.directBtnPrefix}: {currentPlugin.rbzFile}
                  </span>
                </button>
              )}

              <div className="v11-lead-form-row">
                <input
                  type="text"
                  value={contactInput}
                  onChange={(e) => setContactInput(e.target.value)}
                  placeholder={deliveryDrawer.leadInputPlaceholder}
                  className="v11-lead-input"
                  aria-label={deliveryDrawer.leadInputPlaceholder}
                />

                <button
                  type="button"
                  className="v11-lead-submit-btn"
                  disabled={submittingLead}
                  onClick={handleLeadSubmitOrZalo}
                >
                  <Icon name={deliveryCfg.leadWebhookUrl ? 'check' : 'copy'} size={15} />
                  <span>
                    {deliveryCfg.leadWebhookUrl
                      ? deliveryDrawer.leadSubmitWebhook
                      : deliveryDrawer.leadCopyAndZalo}
                  </span>
                </button>

                <button
                  type="button"
                  className="v11-lead-mail-btn"
                  onClick={handlePrefilledEmail}
                >
                  <Icon name="mail" size={15} />
                  <span>{deliveryDrawer.leadMailFallback}</span>
                </button>
              </div>

              {deliveryToast && (
                <div className="v11-delivery-toast" role="status">
                  <Icon name="check" size={14} />
                  <span>{deliveryToast}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {activeDrawer === 'gif' && currentPlugin && (
          <div className="v10-on-demand-drawer">
            <GifBlueprintStrip
              pluginId={currentPlugin.id}
              axisTheme={currentPlugin.axisTheme}
              guideTitle={currentPlugin.gifGuideTitle}
              guideSub={currentPlugin.gifGuideSub}
              steps={currentPlugin.gifSteps || []}
              lang={langCode}
              onInspectStep={setInspectedGifStep}
              onClose={() => setActiveDrawer(null)}
              closeLabel={dl.closeDrawer}
            />
          </div>
        )}

        {activeDrawer === 'rbz' && rbzInstallGuide && (
          <div id="rbz-install" className="su-rbz-guide-block v10-on-demand-drawer">
            <div className="v10-drawer-toprow">
              <div className="su-rbz-guide-head">
                <span className="showcase-eyebrow">{rbzInstallGuide.eyebrow}</span>
                <h3 className="su-rbz-guide-title">{rbzInstallGuide.title}</h3>
                <p className="su-rbz-guide-sub">{rbzInstallGuide.sub}</p>
              </div>
              <button
                type="button"
                className="v10-drawer-close-btn"
                onClick={() => setActiveDrawer(null)}
              >
                <Icon name="close" size={13} />
                <span>{dl.closeDrawer}</span>
              </button>
            </div>

            <div className="su-rbz-steps-grid">
              {rbzInstallGuide.steps.map((st) => (
                <div key={st.num} className="su-rbz-step-card">
                  <span className="su-rbz-step-num">{st.num}</span>
                  <div className="su-rbz-step-copy">
                    <strong>{st.title}</strong>
                    <p>{st.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeDrawer === 'gallery' && gallery && (
          <div id="gallery" className="gallery-block v10-on-demand-drawer">
            <div className="gallery-header-row">
              <div className="gallery-header">
                <span className="showcase-eyebrow">{gallery.eyebrow}</span>
                <h3 className="gallery-heading">{gallery.title}</h3>
              </div>

              <div className="v10-gallery-controls">
                {gallery.filters && gallery.filters.length > 0 && (
                  <div className="gallery-filter-bar" role="tablist" aria-label="Gallery Filter">
                    {gallery.filters.map((f) => {
                      const isAct = galleryFilter === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          role="tab"
                          aria-selected={isAct}
                          className={`gallery-filter-pill ${isAct ? 'is-active' : ''}`}
                          onPointerEnter={playHoverTick}
                          onClick={() => {
                            playPressPulse();
                            setGalleryFilter(f.id);
                          }}
                        >
                          {f.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  className="v10-drawer-close-btn"
                  onClick={() => setActiveDrawer(null)}
                >
                  <Icon name="close" size={13} />
                  <span>{dl.closeDrawer}</span>
                </button>
              </div>
            </div>

            <div className="gallery-grid">
              {filteredGalleryItems.map((item) => (
                <figure
                  key={item.id}
                  className="gallery-card is-interactive"
                  onClick={() => {
                    playPressPulse();
                    recordBetaSignal(`gallery_inspect_${item.id}`);
                    onOpenOverview?.();
                  }}
                >
                  <div className="gallery-media">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="gallery-img"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <SketchUpGalleryArt preset={item.preset || item.id} />
                    )}
                    {gallery.compareCta && (
                      <span className="gallery-inspect-pill">
                        <Icon name="laser" size={13} />
                        <span>{gallery.compareCta}</span>
                      </span>
                    )}
                  </div>
                  <figcaption className="gallery-caption">
                    <span className="gallery-tag">{item.tag}</span>
                    <strong className="gallery-item-title">{item.title}</strong>
                    {item.hint && <span className="gallery-item-sub">{item.hint}</span>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* INSTANT BUYER FAQ MODAL */}
      {faqOpen && faq && (
        <div
          className="v11-faq-backdrop"
          onClick={() => setFaqOpen?.(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="v11-faq-panel" onClick={(e) => e.stopPropagation()}>
            <div className="v11-faq-top">
              <div>
                <span className="showcase-eyebrow">{faq.eyebrow}</span>
                <h2 className="v11-faq-title">{faq.title}</h2>
              </div>
              <button
                type="button"
                className="icon-circle"
                onClick={() => setFaqOpen?.(false)}
                aria-label="Close"
              >
                <Icon name="close" size={14} />
              </button>
            </div>

            <div className="v11-faq-search">
              <Icon name="search" size={15} className="v10-search-icon" />
              <input
                type="search"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder={faq.filterPlaceholder}
                className="v10-search-input"
              />
              {faqQuery && (
                <button
                  type="button"
                  className="v10-search-clear"
                  onClick={() => setFaqQuery('')}
                >
                  ×
                </button>
              )}
            </div>

            <div className="v11-faq-list">
              {filteredFaqItems.length > 0 ? (
                filteredFaqItems.map((it, idx) => (
                  <div key={idx} className="v11-faq-item">
                    <strong>{it.q}</strong>
                    <p>{it.a}</p>
                  </div>
                ))
              ) : (
                <p className="v11-faq-empty">{faq.emptyHint}</p>
              )}
            </div>

            <div className="v11-faq-foot">
              <a
                href={owner.directChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="v11-lead-submit-btn"
                onClick={() => recordBetaSignal('faq_direct_chat_click')}
              >
                <Icon name="phone" size={15} />
                <span>
                  {isEn ? `Message ${owner.displayPhone}` : `Nhắn Zalo KTS. HiệpD5 (${owner.phone})`}
                </span>
              </a>
              <a href={owner.emailHref} className="v11-lead-mail-btn">
                <Icon name="mail" size={15} />
                <span>{owner.email}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* CLICK-TO-ZOOM GIF STEP LIGHTBOX MODAL */}
      {inspectedGifStep && (
        <div
          className="su-gif-lightbox-backdrop"
          onClick={() => setInspectedGifStep(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="su-gif-lightbox-panel" onClick={(e) => e.stopPropagation()}>
            <div className="su-gif-lightbox-top">
              <div className="su-gif-lightbox-meta">
                <span className="su-gif-step-pill">{inspectedGifStep.step}</span>
                <span className="su-gif-tool-tag">{inspectedGifStep.toolBadge}</span>
              </div>
              <button
                type="button"
                className="icon-circle"
                onClick={() => setInspectedGifStep(null)}
                aria-label="Close"
              >
                <Icon name="close" size={14} />
              </button>
            </div>

            <div className="su-gif-lightbox-stage">
              {inspectedGifStep.gifUrl ? (
                <img
                  src={inspectedGifStep.gifUrl}
                  alt={inspectedGifStep.title}
                  className="su-gif-real-img"
                />
              ) : (
                <SketchUpGifBlueprintSvg simType={inspectedGifStep.simType} />
              )}
            </div>

            <div className="su-gif-lightbox-copy">
              <h4>{inspectedGifStep.title}</h4>
              <p>{inspectedGifStep.desc}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
