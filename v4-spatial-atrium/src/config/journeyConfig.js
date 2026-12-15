// ============================================================================
// HIEPD5 V7 — CINEMATIC SPATIAL JOURNEY CONFIGURATION
// Synchronizes:
//   1. 5 High-Res Architectural Stations (2.5D Depth-Parallax)
//   2. 4 Flow/Seedance Frame-Scrub Transitions (64 WebP frames each)
//   3. 3D Rigged Character Waypoints + Facing Yaw + Lighting & Shadow Tint
//   4. 3D Interactive Spatial Props anchored inside each space
// ============================================================================

export const JOURNEY_TECHNICAL = {
  stations: [
    {
      id: 'sc-01',
      index: '01',
      image: '/journey/stations/sc-01.webp',
      depth: '/journey/stations/sc-01-depth.webp',
      camPos: [0.0, 1.56, 4.65],
      camLook: [0.0, 1.06, 0.0],
      fov: 40,
      avatarPos: [0.1, 0.0, -0.16],
      avatarYaw: Math.PI - 0.24, // Facing forward-right toward the terracotta grand stairs
      sunPos: [-6.0, 8.2, 4.2],
      sunColor: '#fff5e4',
      sunIntensity: 2.35,
      ambientColor: '#dbe8ff',
      ambientIntensity: 0.62,
      rimColor: '#ff7a59',
      shadowColor: '#16263d',
      shadowOpacity: 0.38,
      prop: {
        type: 'maquette',
        pos: [1.32, 0.0, -0.18],
        action: 'maquetteModal',
      },
    },
    {
      id: 'sc-02',
      index: '02',
      image: '/journey/stations/sc-02.webp',
      depth: '/journey/stations/sc-02-depth.webp',
      camPos: [-0.08, 1.54, 4.55],
      camLook: [0.06, 1.1, 0.0],
      fov: 41,
      avatarPos: [-0.08, 0.0, -0.18],
      avatarYaw: Math.PI - 0.36, // Stepping diagonally toward the grand terracotta canopy
      sunPos: [-5.4, 7.2, 3.4],
      sunColor: '#ffeed6',
      sunIntensity: 2.45,
      ambientColor: '#f3dccb',
      ambientIntensity: 0.64,
      rimColor: '#ff8a5c',
      shadowColor: '#1d2635',
      shadowOpacity: 0.4,
      prop: {
        type: 'prism',
        pos: [1.22, 0.0, -0.22],
        action: 'overview',
      },
    },
    {
      id: 'sc-03',
      index: '03',
      image: '/journey/stations/sc-03.webp',
      depth: '/journey/stations/sc-03-depth.webp',
      camPos: [-0.06, 1.58, 4.6],
      camLook: [0.02, 1.08, 0.0],
      fov: 40,
      avatarPos: [-0.56, 0.0, -0.22],
      avatarYaw: Math.PI - 0.22, // Walking along the sunlit left promenade pavement into the colonnade
      sunPos: [-8.0, 4.4, 2.6],
      sunColor: '#ffd29d',
      sunIntensity: 2.55,
      ambientColor: '#e8b89a',
      ambientIntensity: 0.58,
      rimColor: '#ff7a59',
      shadowColor: '#261f1a',
      shadowOpacity: 0.44,
      prop: {
        type: 'mapskp',
        pos: [1.14, 0.08, -0.22],
        action: 'plugins',
      },
    },
    {
      id: 'sc-04',
      index: '04',
      image: '/journey/stations/sc-04.webp',
      depth: '/journey/stations/sc-04-depth.webp',
      camPos: [0.1, 1.58, 4.6],
      camLook: [-0.04, 1.06, 0.0],
      fov: 41,
      avatarPos: [1.48, 0.0, -0.12],
      avatarYaw: Math.PI + 0.16, // Walking solidly along the right-hand concrete skybridge walkway
      sunPos: [-7.2, 6.4, 3.2],
      sunColor: '#ffe2b8',
      sunIntensity: 2.5,
      ambientColor: '#dfd7cc',
      ambientIntensity: 0.56,
      rimColor: '#ffb07a',
      shadowColor: '#212226',
      shadowOpacity: 0.42,
      prop: {
        type: 'renderai',
        pos: [0.46, 0.18, -0.28],
        action: 'plugins',
      },
    },
    {
      id: 'sc-05',
      index: '05',
      image: '/journey/stations/sc-05.webp',
      depth: '/journey/stations/sc-05-depth.webp',
      camPos: [0.06, 1.56, 4.62],
      camLook: [0.0, 1.08, 0.0],
      fov: 40,
      avatarPos: [0.18, 0.0, -0.16],
      avatarYaw: Math.PI + 0.08, // Ascending the sky terrace walkway
      sunPos: [-5.2, 8.4, 4.0],
      sunColor: '#f8faff',
      sunIntensity: 2.25,
      ambientColor: '#dce6f5',
      ambientIntensity: 0.68,
      rimColor: '#ff7a59',
      shadowColor: '#22262c',
      shadowOpacity: 0.34,
      prop: {
        type: 'portal',
        pos: [1.26, 0.06, -0.18],
        action: 'plugins',
      },
    },
  ],

  transitions: [
    { id: 't-01-02', dir: '/journey/transitions/t-01-02', count: 64, from: 'sc-01', to: 'sc-02', camRoll: -0.025 },
    { id: 't-02-03', dir: '/journey/transitions/t-02-03', count: 64, from: 'sc-02', to: 'sc-03', camRoll: 0.03 },
    { id: 't-03-04', dir: '/journey/transitions/t-03-04', count: 64, from: 'sc-03', to: 'sc-04', camRoll: -0.028 },
    { id: 't-04-05', dir: '/journey/transitions/t-04-05', count: 64, from: 'sc-04', to: 'sc-05', camRoll: 0.022 },
  ],
};

// Decomposes normalized scroll [0..1] into Station Dwell vs Portal Transition Scrub
export function evaluateJourneyTimeline(stageNorm) {
  const clamped = Math.min(1, Math.max(0, stageNorm));
  const totalSegs = JOURNEY_TECHNICAL.transitions.length; // 4 transitions connecting 5 stations
  const u = clamped * totalSegs;
  const segIdx = Math.min(totalSegs - 1, Math.floor(u));
  const localU = u - segIdx; // 0..1 within segment segIdx -> segIdx+1

  // Dwell windows at start [0..0.14] and end [0.86..1.0], active frame scrub in [0.14..0.86]
  const SCRUB_START = 0.14;
  const SCRUB_END = 0.86;
  const BLEND_RAMP = 0.08;

  let scrubProgress = 0;
  let transitionBlend = 0; // 0 = pure High-Res Station, 1 = pure Transition Scrub
  let stationIdx = segIdx;

  if (localU <= SCRUB_START) {
    scrubProgress = 0;
    stationIdx = segIdx;
    transitionBlend = Math.max(0, (localU - (SCRUB_START - BLEND_RAMP)) / BLEND_RAMP);
  } else if (localU >= SCRUB_END) {
    scrubProgress = 1;
    stationIdx = segIdx + 1;
    transitionBlend = Math.max(0, (SCRUB_END + BLEND_RAMP - localU) / BLEND_RAMP);
  } else {
    scrubProgress = (localU - SCRUB_START) / (SCRUB_END - SCRUB_START);
    stationIdx = localU < 0.5 ? segIdx : segIdx + 1;
    transitionBlend = 1;
  }

  // Smooth Hermite interpolation factor between Station A and Station B poses
  const poseT = scrubProgress * scrubProgress * (3 - 2 * scrubProgress);

  return {
    segIdx,
    localU,
    stationIdx,
    scrubProgress,
    transitionBlend,
    poseT,
  };
}
