import React from 'react';

/**
 * SketchUpCompareArt — 100% Vector Studio Architectural Scenes (Zero legacy campus photos)
 * Shares identical SVG coordinates between mode="clay" (SketchUp 2026 Hidden-Line/Shaded Clay)
 * and mode="render" (ArchViz Daylight/Golden-Hour Render) for true 0.0px 1:1 Split-Slider proof.
 */
export function SketchUpCompareArt({
  preset = 'villa',
  mode = 'render',
  className = '',
}) {
  const isClay = mode === 'clay';
  const uid = `${preset}-${mode}`;

  return (
    <svg
      className={`su-studio-compare-svg ${className}`.trim()}
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          {isClay ? (
            <>
              <stop offset="0%" stopColor="#e6f2ff" />
              <stop offset="68%" stopColor="#f5faff" />
              <stop offset="100%" stopColor="#ffffff" />
            </>
          ) : preset === 'townhouse' ? (
            <>
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="55%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#fef3c7" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="52%" stopColor="#7dd3fc" />
              <stop offset="100%" stopColor="#e0f2fe" />
            </>
          )}
        </linearGradient>

        <linearGradient id={`ground-${uid}`} x1="0" y1="0" x2="0" y2="1">
          {isClay ? (
            <>
              <stop offset="0%" stopColor="#eef5fc" />
              <stop offset="100%" stopColor="#e2edf8" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#d6d3d1" />
              <stop offset="100%" stopColor="#a8a29e" />
            </>
          )}
        </linearGradient>

        <linearGradient id={`pool-${uid}`} x1="0" y1="0" x2="1" y2="1">
          {isClay ? (
            <>
              <stop offset="0%" stopColor="#dbeafe" />
              <stop offset="100%" stopColor="#bfdbfe" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="55%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#0369a1" />
            </>
          )}
        </linearGradient>

        <linearGradient id={`glow-${uid}`} x1="0" y1="0" x2="0" y2="1">
          {isClay ? (
            <>
              <stop offset="0%" stopColor="#f1f5f9" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </>
          )}
        </linearGradient>

        <linearGradient id={`glass-${uid}`} x1="0" y1="0" x2="1" y2="1">
          {isClay ? (
            <>
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.88" />
              <stop offset="50%" stopColor="#0369a1" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.94" />
            </>
          )}
        </linearGradient>

        <radialGradient id={`sunhalo-${uid}`} cx="0.82" cy="0.18" r="0.48">
          <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.78" />
          <stop offset="45%" stopColor="#bae6fd" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
        </radialGradient>

        <pattern id={`caro-${uid}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#0078d4" strokeWidth="0.7" strokeOpacity="0.14" />
        </pattern>
      </defs>

      {/* Sky & Ground Horizon */}
      <rect width="800" height="350" fill={`url(#sky-${uid})`} />
      <rect y="350" width="800" height="150" fill={`url(#ground-${uid})`} />

      {/* Clay Mode: SketchUp Checkered Grid + 3D Origin Axes */}
      {isClay && (
        <g>
          <rect width="800" height="500" fill={`url(#caro-${uid})`} />
          <g stroke="#94a3b8" strokeWidth="0.8" opacity="0.55">
            <path d="M400 350 40 500M400 350 210 500M400 350v150M400 350l190 150M400 350l360 150" />
          </g>
          {/* SketchUp Origin Axes: Blue Z, Red X, Green Y */}
          <line x1="76" y1="432" x2="76" y2="74" stroke="#0078d4" strokeWidth="2.2" />
          <line x1="76" y1="432" x2="744" y2="432" stroke="#ef4444" strokeWidth="2.2" />
          <line x1="76" y1="432" x2="260" y2="350" stroke="#10b981" strokeWidth="2.2" />
        </g>
      )}

      {/* Render Mode: Atmospheric Daylight Halo & Architectural Horizon */}
      {!isClay && (
        <g>
          <rect width="800" height="350" fill={`url(#sunhalo-${uid})`} />
          <path
            d="M0 350 L800 350 L800 364 L0 364 Z"
            fill="#0f172a"
            fillOpacity="0.14"
          />
          <path
            d="M590 350 C620 318, 668 314, 704 350 C728 326, 768 324, 800 350 Z"
            fill="#1e3a2f"
            fillOpacity="0.55"
          />
        </g>
      )}

      {/* Authentic SketchUp 2026 Viewport Status Strip (Bottom-Right Corner) */}
      <g opacity="0.92">
        <rect x="602" y="466" width="178" height="22" rx="11" fill="#ffffff" fillOpacity="0.94" stroke="#93c5fd" strokeWidth="1" />
        <circle cx="616" cy="477" r="3.6" fill="#0063a3" />
        <text x="626" y="480.5" fill="#0063a3" fontSize="9.5" fontWeight="700" fontFamily="monospace">
          SU 2026 · 1:1 LOCK
        </text>
      </g>

      {/* =====================================================================
          PRESET 1: MODERN CANTILEVER POOL VILLA ('villa')
         ===================================================================== */}
      {preset === 'villa' && (
        <g>
          {/* Left Courtyard Garden Mass / Foliage */}
          <ellipse
            cx="132"
            cy="296"
            rx="58"
            ry="66"
            fill={isClay ? '#f8fafc' : '#16a34a'}
            stroke={isClay ? '#334155' : '#14532d'}
            strokeWidth={isClay ? '1.6' : '0.8'}
          />
          <rect
            x="126"
            y="326"
            width="12"
            height="52"
            fill={isClay ? '#cbd5e1' : '#78350f'}
            stroke={isClay ? '#1e293b' : 'none'}
            strokeWidth="1.4"
          />

          {/* Ground Floor Travertine Podium & Recessed Living Room */}
          <rect
            x="168"
            y="244"
            width="456"
            height="126"
            fill={isClay ? '#f1f5f9' : '#f5f5f4'}
            stroke="#1e293b"
            strokeWidth={isClay ? '1.8' : '0.9'}
          />
          {/* Living Room Warm Glazing */}
          <rect
            x="212"
            y="258"
            width="284"
            height="104"
            fill={`url(#glow-${uid})`}
            stroke="#1e293b"
            strokeWidth="1.5"
          />
          {/* Mullions 1:1 */}
          <path
            d="M283 258v104M354 258v104M425 258v104"
            stroke="#1e293b"
            strokeWidth="2"
          />
          {/* Right Travertine Feature Wall */}
          <rect
            x="512"
            y="244"
            width="112"
            height="126"
            fill={isClay ? '#e2e8f0' : '#d6d3d1'}
            stroke="#1e293b"
            strokeWidth="1.6"
          />

          {/* Upper Floor Cantilevered Volume */}
          <polygon
            points="142,132 656,132 656,244 142,244"
            fill={isClay ? '#ffffff' : '#fafaf9'}
            stroke="#0f172a"
            strokeWidth={isClay ? '2' : '1'}
          />
          {/* Warm Cedar Soffit Underside */}
          <polygon
            points="142,234 656,234 640,248 158,248"
            fill={isClay ? '#cbd5e1' : '#b45309'}
            stroke="#1e293b"
            strokeWidth="1.4"
          />
          {/* Upper Master Bedroom Ribbon Window + Vertical Louvers */}
          <rect
            x="178"
            y="154"
            width="256"
            height="68"
            fill={`url(#glass-${uid})`}
            stroke="#1e293b"
            strokeWidth="1.6"
          />
          <path d="M242 154v68M306 154v68M370 154v68" stroke="#1e293b" strokeWidth="1.6" />
          {/* Timber Brise-Soleil Screen on Right Wing */}
          <rect
            x="456"
            y="150"
            width="168"
            height="74"
            fill={isClay ? '#f1f5f9' : '#92400e'}
            stroke="#1e293b"
            strokeWidth="1.5"
          />
          <path
            d="M476 150v74M496 150v74M516 150v74M536 150v74M556 150v74M576 150v74M596 150v74"
            stroke={isClay ? '#334155' : '#fef3c7'}
            strokeWidth="1.4"
          />

          {/* Foreground Infinity Pool & Patio Deck */}
          <polygon
            points="116,370 684,370 742,462 68,462"
            fill={isClay ? '#f8fafc' : '#e7e5e4'}
            stroke="#1e293b"
            strokeWidth="1.6"
          />
          <polygon
            points="164,382 636,382 678,448 122,448"
            fill={`url(#pool-${uid})`}
            stroke="#0f172a"
            strokeWidth="1.6"
          />
          {!isClay && (
            <path
              d="M168 404h462M150 426h496"
              stroke="#e0f2fe"
              strokeWidth="1.4"
              strokeOpacity="0.45"
              strokeDasharray="18 12"
            />
          )}

          {/* Clay CAD Dimension Callout (Positioned cleanly on Left Clay Half) */}
          {isClay && (
            <g fill="#0078d4" stroke="#0078d4" strokeWidth="1.1">
              <line x1="142" y1="108" x2="384" y2="108" strokeDasharray="4 3" />
              <line x1="142" y1="100" x2="142" y2="118" />
              <line x1="384" y1="100" x2="384" y2="118" />
              <rect x="210" y="96" width="106" height="22" rx="6" fill="#ffffff" />
              <text
                x="263"
                y="111"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                stroke="none"
                fontFamily="monospace"
              >
                14.80m LOCK
              </text>
            </g>
          )}
        </g>
      )}

      {/* =====================================================================
          PRESET 2: TROPICAL LOUVER TOWNHOUSE ('townhouse')
         ===================================================================== */}
      {preset === 'townhouse' && (
        <g>
          {/* Neighboring Context Volumes */}
          <rect
            x="148"
            y="148"
            width="116"
            height="226"
            fill={isClay ? '#e2e8f0' : '#cbd5e1'}
            stroke="#334155"
            strokeWidth="1.4"
          />
          <rect
            x="536"
            y="166"
            width="116"
            height="208"
            fill={isClay ? '#e2e8f0' : '#cbd5e1'}
            stroke="#334155"
            strokeWidth="1.4"
          />

          {/* Main 4-Story Tropical Townhouse */}
          <rect
            x="264"
            y="68"
            width="272"
            height="306"
            fill={isClay ? '#ffffff' : '#fafaf9'}
            stroke="#0f172a"
            strokeWidth="2"
          />
          {/* Floor Slabs */}
          <rect x="256" y="68" width="288" height="14" fill={isClay ? '#cbd5e1' : '#78350f'} stroke="#0f172a" strokeWidth="1.4" />
          <rect x="258" y="152" width="284" height="12" fill={isClay ? '#e2e8f0' : '#e7e5e4'} stroke="#0f172a" strokeWidth="1.4" />
          <rect x="258" y="236" width="284" height="12" fill={isClay ? '#e2e8f0' : '#e7e5e4'} stroke="#0f172a" strokeWidth="1.4" />
          <rect x="258" y="312" width="284" height="10" fill={isClay ? '#e2e8f0' : '#a8a29e'} stroke="#0f172a" strokeWidth="1.4" />

          {/* Level 3 & 4 Teak Louver Screens + Warm Glazing */}
          <rect x="284" y="88" width="136" height="60" fill={`url(#glow-${uid})`} stroke="#1e293b" strokeWidth="1.5" />
          <rect x="428" y="86" width="90" height="62" fill={isClay ? '#f1f5f9' : '#9a3412'} stroke="#1e293b" strokeWidth="1.5" />
          <path d="M444 86v62M460 86v62M476 86v62M492 86v62M508 86v62" stroke={isClay ? '#334155' : '#fed7aa'} strokeWidth="1.4" />

          {/* Level 2 Arched Recessed Balcony + Planter Greenery */}
          <rect x="284" y="170" width="232" height="62" fill={`url(#glow-${uid})`} stroke="#1e293b" strokeWidth="1.5" />
          <path d="M360 170v62M440 170v62" stroke="#1e293b" strokeWidth="1.8" />
          <ellipse
            cx="320"
            cy="228"
            rx="38"
            ry="14"
            fill={isClay ? '#f8fafc' : '#16a34a'}
            stroke="#1e293b"
            strokeWidth="1.4"
          />
          <ellipse
            cx="484"
            cy="146"
            rx="34"
            ry="13"
            fill={isClay ? '#f8fafc' : '#15803d'}
            stroke="#1e293b"
            strokeWidth="1.4"
          />

          {/* Ground Entry Courtyard Gate */}
          <rect x="284" y="254" width="144" height="56" fill={`url(#glass-${uid})`} stroke="#1e293b" strokeWidth="1.5" />
          <rect x="284" y="324" width="232" height="50" fill={isClay ? '#f1f5f9' : '#44403c'} stroke="#1e293b" strokeWidth="1.5" />
          <polygon points="180,374 620,374 690,468 110,468" fill={isClay ? '#f8fafc' : '#d6d3d1'} stroke="#1e293b" strokeWidth="1.5" />
        </g>
      )}

      {/* =====================================================================
          PRESET 3: DIAGRID GLASS OFFICE HIGH-RISE ('highrise')
         ===================================================================== */}
      {preset === 'highrise' && (
        <g>
          {/* Podium Wings */}
          <rect x="136" y="268" width="528" height="106" fill={isClay ? '#f1f5f9' : '#e2e8f0'} stroke="#0f172a" strokeWidth="1.8" />
          <rect x="160" y="286" width="480" height="72" fill={`url(#glow-${uid})`} stroke="#1e293b" strokeWidth="1.4" />

          {/* Main Curtainwall Tower */}
          <polygon
            points="272,44 528,44 548,268 252,268"
            fill={`url(#glass-${uid})`}
            stroke="#0f172a"
            strokeWidth="2"
          />
          {/* Horizontal Sun-Shading Louver Bands & Diagrid Bracing */}
          <g stroke={isClay ? '#1e293b' : '#f8fafc'} strokeWidth="1.6">
            <path d="M270 82h260M266 120h268M262 158h276M258 196h284M255 234h290" />
            <path d="M272 44 548 268M528 44 252 268M400 44v224" opacity="0.72" />
          </g>

          {/* Plaza Forecourt & Reflecting Basin */}
          <polygon points="96,374 704,374 764,468 36,468" fill={isClay ? '#f8fafc' : '#cbd5e1'} stroke="#1e293b" strokeWidth="1.5" />
          <polygon points="212,392 588,392 624,452 176,452" fill={`url(#pool-${uid})`} stroke="#0f172a" strokeWidth="1.4" />
        </g>
      )}
    </svg>
  );
}

/**
 * SketchUpGifBlueprintSvg — Bright Cute Light-Mode SketchUp 2026 Animated 3-Step Blueprints
 */
export function SketchUpGifBlueprintSvg({ simType = 'rskp-step-1' }) {
  const isMap = simType.startsWith('mskp');

  return (
    <svg
      className="su-gif-sim-svg"
      viewBox="0 0 360 210"
      fill="none"
      aria-hidden="true"
    >
      {/* Cute Light SketchUp Paper Viewport + Fine Blue Checkered Caro */}
      <rect width="360" height="210" fill="#f4f9ff" />
      <g stroke="#0078d4" strokeWidth="0.7" opacity="0.14">
        <path d="M0 28h360M0 56h360M0 84h360M0 112h360M0 140h360M0 168h360M0 196h360" />
        <path d="M30 0v210M60 0v210M90 0v210M120 0v210M150 0v210M180 0v210M210 0v210M240 0v210M270 0v210M300 0v210M330 0v210" />
      </g>

      {/* SketchUp 2026 Iconic 3D Coordinate Axes (Blue Z, Red X, Green Y) */}
      <line x1="42" y1="172" x2="42" y2="44" stroke="#0078d4" strokeWidth="1.8" />
      <line x1="42" y1="172" x2="334" y2="172" stroke="#ef4444" strokeWidth="1.8" />
      <line x1="42" y1="172" x2="148" y2="118" stroke="#10b981" strokeWidth="1.8" />

      {/* Top Crisp White Floating SketchUp Plugin Toolbar */}
      <rect
        x="12"
        y="10"
        width="336"
        height="28"
        rx="8"
        fill="#ffffff"
        stroke="#cbd5e1"
        strokeWidth="1.2"
      />
      <circle cx="26" cy="24" r="4" fill="#ef4444" />
      <circle cx="38" cy="24" r="4" fill="#10b981" />
      <circle cx="50" cy="24" r="4" fill="#0078d4" />
      <rect
        x="66"
        y="15"
        width="84"
        height="18"
        rx="5"
        fill={isMap ? '#ecfdf5' : '#eff6ff'}
        stroke={isMap ? '#10b981' : '#0078d4'}
        strokeWidth="1.2"
      />
      <text x="74" y="27" fill="#0f172a" fontSize="8.5" fontWeight="700" fontFamily="monospace">
        {isMap ? 'MapSKP 2026' : 'Render SKP'}
      </text>
      <rect x="158" y="16" width="48" height="16" rx="4" fill="#f1f5f9" stroke="#cbd5e1" />
      <rect x="212" y="16" width="48" height="16" rx="4" fill="#f1f5f9" stroke="#cbd5e1" />
      <rect x="282" y="15" width="56" height="18" rx="5" fill={isMap ? '#10b981' : '#0078d4'} />
      <text x="295" y="27" fill="#ffffff" fontSize="8" fontWeight="700" fontFamily="monospace">
        {isMap ? 'IMPORT' : 'RENDER'}
      </text>

      {/* STEP-SPECIFIC ANIMATED SCENE CONTENT */}
      {simType === 'rskp-step-1' && (
        <g>
          {/* Modern Villa Clay Massing */}
          <rect x="108" y="106" width="144" height="54" fill="#e2e8f0" stroke="#1e293b" strokeWidth="1.5" />
          <rect x="96" y="68" width="168" height="40" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
          <rect x="118" y="78" width="84" height="22" fill="#bae6fd" stroke="#1e293b" strokeWidth="1.2" />
          <rect
            x="82"
            y="54"
            width="196"
            height="114"
            rx="8"
            stroke="#ef4444"
            strokeWidth="1.8"
            strokeDasharray="6 4"
            className="su-sim-pulse-stroke"
          />
          <circle cx="106" cy="24" r="9" fill="#ef4444" fillOpacity="0.28" className="su-sim-ripple" />
        </g>
      )}

      {simType === 'rskp-step-2' && (
        <g>
          <rect x="74" y="106" width="82" height="52" fill="#e2e8f0" stroke="#1e293b" strokeWidth="1.4" />
          <rect x="66" y="74" width="98" height="34" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
          {/* Floating Light Preset Palette */}
          <rect x="174" y="48" width="162" height="114" rx="10" fill="#ffffff" stroke="#93c5fd" strokeWidth="1.4" />
          <rect x="184" y="58" width="66" height="42" rx="6" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.6" />
          <rect x="258" y="58" width="66" height="42" rx="6" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.2" />
          <rect x="184" y="108" width="66" height="42" rx="6" fill="#dcfce7" stroke="#10b981" strokeWidth="1.2" />
          <rect x="258" y="108" width="66" height="42" rx="6" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.2" />
          <circle cx="217" cy="79" r="9" fill="#f59e0b" fillOpacity="0.34" className="su-sim-ripple" />
        </g>
      )}

      {simType === 'rskp-step-3' && (
        <g>
          {/* Left Clay Half */}
          <rect x="88" y="66" width="92" height="94" fill="#ffffff" stroke="#1e293b" strokeWidth="1.5" />
          <path d="M88 106h92M124 66v94" stroke="#64748b" strokeWidth="1.2" />
          {/* Right Daylight Render Half */}
          <rect x="180" y="66" width="92" height="94" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.6" />
          <rect x="180" y="106" width="92" height="54" fill="#fde68a" stroke="#d97706" strokeWidth="1.3" />
          <rect x="196" y="142" width="66" height="18" fill="#06b6d4" />
          <line x1="180" y1="48" x2="180" y2="170" stroke="#0078d4" strokeWidth="2.2" className="su-sim-scanline" />
          <circle cx="180" cy="112" r="10" fill="#ffffff" stroke="#0078d4" strokeWidth="2" />
        </g>
      )}

      {simType === 'mskp-step-1' && (
        <g>
          <path d="M58 148C116 122 156 76 220 82s74 44 120 22" stroke="#0284c7" strokeWidth="1.4" strokeDasharray="4 3" />
          <path d="M68 162L316 58M148 48l56 120" stroke="#94a3b8" strokeWidth="2.4" opacity="0.65" />
          <rect
            x="110"
            y="60"
            width="150"
            height="94"
            rx="8"
            fill="#10b981"
            fillOpacity="0.14"
            stroke="#10b981"
            strokeWidth="2"
            strokeDasharray="6 3"
            className="su-sim-pulse-stroke"
          />
          <circle cx="110" cy="60" r="4.5" fill="#10b981" />
          <circle cx="260" cy="154" r="4.5" fill="#10b981" />
          <circle cx="260" cy="154" r="10" fill="#10b981" fillOpacity="0.3" className="su-sim-ripple" />
        </g>
      )}

      {simType === 'mskp-step-2' && (
        <g>
          <polygon points="180,132 276,158 180,184 84,158" fill="#bae6fd" fillOpacity="0.7" stroke="#0284c7" strokeWidth="1.4" />
          <polygon points="180,98 276,124 180,150 84,124" fill="#a7f3d0" fillOpacity="0.75" stroke="#059669" strokeWidth="1.5" />
          <polygon points="180,64 276,90 180,116 84,90" fill="#fde68a" fillOpacity="0.8" stroke="#d97706" strokeWidth="1.5" />
          <circle cx="180" cy="90" r="9" fill="#10b981" fillOpacity="0.34" className="su-sim-ripple" />
        </g>
      )}

      {simType === 'mskp-step-3' && (
        <g>
          <polygon points="180,116 288,154 180,192 72,154" fill="#d1fae5" stroke="#10b981" strokeWidth="1.5" />
          <rect x="124" y="88" width="38" height="54" rx="4" fill="#dbeafe" stroke="#0078d4" strokeWidth="1.5" />
          <rect x="172" y="68" width="46" height="74" rx="4" fill="#a7f3d0" stroke="#059669" strokeWidth="1.6" />
          <rect x="228" y="96" width="34" height="46" rx="4" fill="#dbeafe" stroke="#0078d4" strokeWidth="1.5" />
          <circle cx="310" cy="24" r="9" fill="#10b981" fillOpacity="0.38" className="su-sim-ripple" />
        </g>
      )}

      {/* Animated Cursor Pointer */}
      <g className="su-sim-cursor">
        <path
          d="M196 102l14 6-6 2.5 4 7-2.6 1.3-4-7-3.4 4.8V102Z"
          fill="#0f172a"
          stroke="#ffffff"
          strokeWidth="1.2"
        />
      </g>
    </svg>
  );
}

/**
 * SketchUpGalleryArt — Clean Daylight Product Blueprint Illustrations for Gallery Slots
 * Automatically replaced by real <img> when Sếp populates `item.image` in `siteContent.js`.
 */
export function SketchUpGalleryArt({ preset = 'gal-01' }) {
  if (preset === 'gal-01') {
    return <SketchUpCompareArt preset="villa" mode="render" className="su-gallery-svg" />;
  }
  if (preset === 'gal-02') {
    return <SketchUpCompareArt preset="townhouse" mode="render" className="su-gallery-svg" />;
  }
  if (preset === 'gal-03') {
    return <SketchUpCompareArt preset="highrise" mode="render" className="su-gallery-svg" />;
  }
  if (preset === 'gal-04') {
    return <SketchUpCompareArt preset="villa" mode="clay" className="su-gallery-svg" />;
  }
  if (preset === 'gal-05') {
    return <SketchUpGifBlueprintSvg simType="mskp-step-2" />;
  }
  return <SketchUpGifBlueprintSvg simType="mskp-step-3" />;
}

/**
 * ArchitectPortraitArt — Cobalt #0063A3 Line-Art Architect Studio Frame
 * Automatically swaps to <img src={avatarUrl} /> when Sếp populates `WIRING_SLOTS.media.creatorAvatarUrl`.
 */
export function ArchitectPortraitArt() {
  return (
    <svg
      className="v11-portrait-svg"
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
    >
      <rect width="120" height="120" rx="24" fill="#f2f8fd" />
      <g stroke="#0063a3" strokeOpacity="0.12" strokeWidth="1">
        <path d="M0 24h120M0 48h120M0 72h120M0 96h120M24 0v120M48 0v120M72 0v120M96 0v120" />
      </g>
      {/* Cute Cobalt Line-Art Architect + Isometric Drafting Model */}
      <circle cx="60" cy="40" r="16" fill="#cce8ff" fillOpacity="0.55" stroke="#0063a3" strokeWidth="2" />
      {/* Architect Glasses Detail */}
      <rect x="50" y="37" width="8" height="5.5" rx="1.8" stroke="#0063a3" strokeWidth="1.5" fill="#ffffff" />
      <rect x="62" y="37" width="8" height="5.5" rx="1.8" stroke="#0063a3" strokeWidth="1.5" fill="#ffffff" />
      <line x1="58" y1="39.5" x2="62" y2="39.5" stroke="#0063a3" strokeWidth="1.5" />
      {/* Shoulders + Drafting Desk */}
      <path
        d="M28 92c4-15 15-23 32-23s28 8 32 23"
        fill="#ffffff"
        stroke="#0063a3"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Mini Isometric Cube on Desk */}
      <path d="M60 72 49 78v11l11 6 11-6V78l-11-6Z" fill="#cce8ff" stroke="#0063a3" strokeWidth="1.6" />
      <path d="M49 78 60 84l11-6M60 84v11" stroke="#0063a3" strokeWidth="1.4" />
      {/* Bottom Studio Tag */}
      <rect x="30" y="96" width="60" height="17" rx="8.5" fill="#0063a3" />
      <text x="60" y="107.5" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
        KTS · HD5
      </text>
    </svg>
  );
}

/**
 * Hd5CutePluginEmblem — Original Cobalt #0063A3 Sketchbook Line-Art Vignette
 * Distinctly HiepD5 (3D Architecture + GIS Contours) — 0% robot/notebook copy.
 */
export function Hd5CutePluginEmblem({ variant = 'render' }) {
  const isMap = variant === 'mapskp';
  return (
    <svg className="v12-plugin-emblem-svg" viewBox="0 0 68 56" fill="none" aria-hidden="true">
      {isMap ? (
        <g stroke="#0063a3" strokeLinecap="round" strokeLinejoin="round">
          {/* Folded GIS Map Sheet */}
          <path d="M8 16 25 10l18 6 17-6v30l-17 6-18-6-17 6V16Z" fill="#eef7ff" strokeWidth="1.8" />
          <path d="M25 10v30M43 16v30" strokeWidth="1.3" strokeOpacity="0.55" />
          {/* Contour Curves */}
          <path d="M13 32c8-5 14-2 22-6s12-6 19-3" strokeWidth="1.4" strokeDasharray="3 2.5" />
          {/* Cute Rising 3D Massing Cube */}
          <path d="M34 14 25 19v10l9 5 9-5V19l-9-5Z" fill="#cce8ff" strokeWidth="1.8" />
          <path d="M25 19 34 24l9-5M34 24v10" strokeWidth="1.4" />
        </g>
      ) : (
        <g stroke="#0063a3" strokeLinecap="round" strokeLinejoin="round">
          {/* Isometric Villa Massing */}
          <path d="M12 37 32 46l22-10V21L34 12 12 22v15Z" fill="#ffffff" strokeWidth="1.8" />
          <path d="M32 28 54 19v17L32 46V28Z" fill="#cce8ff" strokeWidth="1.8" />
          <path d="M12 22 32 30l22-9" strokeWidth="1.5" />
          {/* Cute Sunburst Sparkle */}
          <path
            d="m54 7 1.6 4.2L60 12.8l-4.4 1.6L54 18.6l-1.6-4.2L48 12.8l4.4-1.6L54 7Z"
            fill="#99d1ff"
            strokeWidth="1.5"
          />
        </g>
      )}
    </svg>
  );
}

/**
 * SketchUpMiniToolbar — Cute Authentic SketchUp Pro Vector Tool Strip
 * (Select, Pencil, Rectangle, Push/Pull, Orbit, Paint Bucket)
 */
export function SketchUpMiniToolbar() {
  return (
    <div className="v12-su-toolset" aria-hidden="true" title="SketchUp 2026 Toolbar">
      {/* 1. Select Arrow */}
      <span className="v12-su-tool is-active">
        <svg viewBox="0 0 18 18" fill="none">
          <path d="M5 3.2v10.6l2.8-2.7 2 3.7 1.7-.9-2-3.7h3.8L5 3.2Z" fill="#0063a3" stroke="#0063a3" strokeWidth="1" strokeLinejoin="round" />
        </svg>
      </span>
      {/* 2. Line Pencil */}
      <span className="v12-su-tool">
        <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="m12.6 3.2 2.2 2.2-8.3 8.3-2.9.7.7-2.9 8.3-8.3Z" />
        </svg>
      </span>
      {/* 3. Rectangle */}
      <span className="v12-su-tool">
        <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4">
          <rect x="3.2" y="4.5" width="11.6" height="9" rx="1.2" fill="#e6f3ff" />
        </svg>
      </span>
      {/* 4. Push/Pull (Iconic SketchUp 3D Extrude!) */}
      <span className="v12-su-tool">
        <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 11.5 9 14l5-2.5L9 9 4 11.5Z" fill="#cce8ff" />
          <path d="M9 9V3.5m0 0-2.3 2.2M9 3.5l2.3 2.2" stroke="#0063a3" strokeWidth="1.6" />
        </svg>
      </span>
      {/* 5. Orbit */}
      <span className="v12-su-tool">
        <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          <ellipse cx="9" cy="9" rx="6" ry="2.8" transform="rotate(-28 9 9)" />
          <ellipse cx="9" cy="9" rx="6" ry="2.8" transform="rotate(36 9 9)" strokeOpacity="0.55" />
        </svg>
      </span>
      {/* 6. Paint Bucket */}
      <span className="v12-su-tool">
        <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="m4.5 9.2 4.7-4.7 4.6 4.6-4.7 4.7-4.6-4.6Z" fill="#e6f3ff" />
          <path d="M14.2 11.6c.9 1.1 1.3 1.9 1.3 2.5a1.3 1.3 0 0 1-2.6 0c0-.6.4-1.4 1.3-2.5Z" fill="#0063a3" stroke="none" />
        </svg>
      </span>
    </div>
  );
}

/**
 * SketchUpDeskWatermarks — Subtle Architect's Desk Line-Art Watermarks on Left & Right Margins
 * Pure SVG (~2 KB, 0 network requests), rotated softly at low opacity so the graph paper feels alive.
 */
export function SketchUpDeskWatermarks() {
  return (
    <div className="v12-desk-watermarks" aria-hidden="true">
      {/* Left Margin: Architectural Elevation + Set-Square Triangle + Dimension Ticks */}
      <svg className="v12-watermark-left" viewBox="0 0 360 360" fill="none">
        <g stroke="#0063a3" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          {/* Set-Square Architect Ruler */}
          <polygon points="28,312 248,312 28,92" strokeWidth="1.8" />
          <polygon points="58,286 178,286 58,166" />
          <path d="M72 312v-8M96 312v-5M120 312v-8M144 312v-5M168 312v-8M192 312v-5M216 312v-8" />
          {/* Wireframe Cantilever Villa Sketch */}
          <rect x="92" y="64" width="196" height="68" />
          <rect x="116" y="132" width="152" height="72" />
          <path d="M116 80h148M142 64v68M194 64v68M242 64v68" strokeDasharray="4 3" />
          <path d="M74 204h236" strokeWidth="1.8" />
          {/* Dimension Line */}
          <path d="M92 44h196M92 38v12M288 38v12" strokeDasharray="3 3" />
          <text x="190" y="38" textAnchor="middle" fill="#0063a3" fontSize="11" fontFamily="monospace">
            14.80m · 1:100
          </text>
        </g>
      </svg>

      {/* Right Margin: Topographic Contour Parcel + North Compass Rose */}
      <svg className="v12-watermark-right" viewBox="0 0 360 360" fill="none">
        <g stroke="#0063a3" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          {/* North Compass Rose */}
          <circle cx="276" cy="78" r="34" />
          <circle cx="276" cy="78" r="26" strokeDasharray="3 3" />
          <polygon points="276,38 285,78 276,70 267,78" fill="#0063a3" />
          <path d="M236 78h80M276 38v80" />
          <text x="276" y="31" textAnchor="middle" fill="#0063a3" fontSize="12" fontWeight="700" fontFamily="serif">
            N
          </text>
          {/* GIS Topographic Contours & Site Parcel */}
          <path d="M36 278c64-42 118-18 182-56s78-54 118-38" strokeDasharray="6 4" />
          <path d="M24 238c72-46 126-22 190-60s72-48 122-32" strokeDasharray="6 4" />
          <path d="M48 314c58-36 112-14 176-52s76-46 114-30" strokeDasharray="6 4" />
          <rect x="86" y="148" width="164" height="112" rx="6" strokeWidth="1.8" strokeDasharray="8 4" />
          <rect x="118" y="172" width="52" height="38" />
          <rect x="182" y="166" width="48" height="54" />
        </g>
      </svg>
    </div>
  );
}
