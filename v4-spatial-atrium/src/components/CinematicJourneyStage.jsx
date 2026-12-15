import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Html, Lightformer, PerformanceMonitor, useGLTF } from '@react-three/drei';
import ArchitectAvatar3D from './ArchitectAvatar3D';
import { evaluateJourneyTimeline, JOURNEY_TECHNICAL } from '../config/journeyConfig';
import { JourneyFrameEngine } from '../utils/frameRingBuffer';
import { ARCHITECT_DATA } from '../config/architectData';
import { playHoverTick, playPressPulse } from '../utils/microAudio';

function checkWebGLSupport() {
  if (typeof window === 'undefined') return true;
  try {
    const c = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

function lerpAngle(a, b, t) {
  const diff = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + diff * t;
}

function drawCoverBitmap(ctx, bmp, cw, ch, offsetX = 0, offsetY = 0, zoom = 1.04) {
  if (!bmp) return;
  const bw = bmp.width || bmp.naturalWidth || 1920;
  const bh = bmp.height || bmp.naturalHeight || 1080;
  const scale = Math.max(cw / bw, ch / bh) * zoom;
  const dw = bw * scale;
  const dh = bh * scale;
  const dx = (cw - dw) * 0.5 + offsetX;
  const dy = (ch - dh) * 0.5 + offsetY;
  ctx.drawImage(bmp, dx, dy, dw, dh);
}

// 2.5D Multi-Slice Depth Parallax + Atmospheric Ground Horizon Blend using sc-01..05-depth.webp
function drawDepthParallaxStation(ctx, bmp, depthBmp, cw, ch, offX = 0, offY = 0, zoom = 1.04, stMeta = null) {
  if (!bmp) return;
  // Pass 1: Deep architectural background plane (moves slower)
  drawCoverBitmap(ctx, bmp, cw, ch, offX * 0.62, offY * 0.62, zoom);

  // Pass 2: Foreground ground/column slice shifted with stronger parallax when pointer/scroll moves
  if (Math.abs(offX) > 0.35 || Math.abs(offY) > 0.25) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, ch * 0.56, cw, ch * 0.44);
    ctx.clip();
    ctx.globalAlpha = 0.68;
    drawCoverBitmap(ctx, bmp, cw, ch, offX * 1.32, offY * 1.18, zoom * 1.007);
    ctx.restore();
  }

  // Pass 3: Subtle depth-map relief luminescence from sc-01..05-depth.webp
  if (depthBmp) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.globalAlpha = 0.085;
    drawCoverBitmap(ctx, depthBmp, cw, ch, offX * 1.15, offY * 1.1, zoom * 1.004);
    ctx.restore();
  }

  // Pass 4: Atmospheric Ground Horizon Mist uniting the 3D character's shoes with the 2D floor
  const grad = ctx.createLinearGradient(0, ch * 0.68, 0, ch);
  grad.addColorStop(0, 'rgba(10, 11, 14, 0)');
  grad.addColorStop(0.55, stMeta?.id === 'sc-03' ? 'rgba(255, 168, 110, 0.055)' : 'rgba(225, 232, 245, 0.038)');
  grad.addColorStop(1, 'rgba(8, 9, 12, 0.24)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, ch * 0.68, cw, ch * 0.32);
}

function BootReadySignal() {
  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.__hd5BootReady === 'function') {
      window.__hd5BootReady();
    }
  }, []);
  return null;
}

// Soft 0-FBO ambient occlusion shadow disc tracking the character's shoes on Desktop & Mobile
function AvatarGroundContactDisc({ posRef }) {
  const meshRef = useRef();

  useFrame(() => {
    if (meshRef.current && posRef.current) {
      meshRef.current.position.x = posRef.current[0];
      meshRef.current.position.z = posRef.current[2];
    }
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0.12, 0.002, 0.14]} raycast={() => null}>
      <planeGeometry args={[1.25, 1.05]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          varying vec2 vUv;
          void main() {
            float d = length((vUv - 0.5) * 2.0);
            float a = smoothstep(1.0, 0.12, d) * 0.48;
            gl_FragColor = vec4(0.04, 0.05, 0.08, a);
          }
        `}
      />
    </mesh>
  );
}

// Mini 3D Shell Maquette loaded cleanly from our quantized module asset for Station 01
function MiniShellHologram({ url, accentMat, bodyMat }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj) => {
      if (obj.isMesh) {
        obj.material = bodyMat;
        obj.castShadow = true;
      }
    });
    return c;
  }, [scene, bodyMat]);

  return (
    <group scale={0.115} position={[0, -0.1, 0]}>
      <primitive object={cloned} />
      <mesh position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]} material={accentMat}>
        <torusGeometry args={[2.1, 0.045, 8, 36]} />
      </mesh>
    </group>
  );
}

// Real 3D Architectural Prop anchored beside the walkway at each Station
function StationSpatialProp3D({
  stationTech,
  stationCopy,
  shellModelUrl,
  isMobile,
  inContentZone,
  liveRef,
  activeAnchorId,
  onSelectAnchor,
}) {
  const rootRef = useRef();
  const spinRef = useRef();
  const [visReady, setVisReady] = useState(true);
  const visStateRef = useRef(true);

  const mats = useMemo(
    () => ({
      plinth: new THREE.MeshStandardMaterial({
        color: '#17191e',
        roughness: 0.42,
        metalness: 0.35,
      }),
      body: new THREE.MeshStandardMaterial({
        color: '#f2efe9',
        roughness: 0.28,
        metalness: 0.22,
      }),
      wire: new THREE.MeshBasicMaterial({
        color: '#ff7a59',
        wireframe: true,
        transparent: true,
        opacity: 0.72,
      }),
      accent: new THREE.MeshStandardMaterial({
        color: '#ff7a59',
        emissive: '#ff7a59',
        emissiveIntensity: 0.42,
        roughness: 0.25,
        metalness: 0.3,
      }),
      darkGlass: new THREE.MeshStandardMaterial({
        color: '#232833',
        roughness: 0.18,
        metalness: 0.65,
      }),
    }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const tl = liveRef.current.timeline;
    const vis = Math.max(0, 1 - tl.transitionBlend * 1.35);

    const nextReady = vis > 0.55;
    if (nextReady !== visStateRef.current) {
      visStateRef.current = nextReady;
      setVisReady(nextReady);
    }

    if (rootRef.current) {
      const basePos = stationTech.prop.pos;
      const targetX = basePos[0] * (isMobile ? 0.48 : 1.0);
      rootRef.current.position.x = THREE.MathUtils.damp(rootRef.current.position.x, targetX, 6.5, dt);
      rootRef.current.position.y = THREE.MathUtils.damp(
        rootRef.current.position.y,
        basePos[1] - (1 - vis) * 0.28,
        7.5,
        dt
      );
      rootRef.current.position.z = THREE.MathUtils.damp(rootRef.current.position.z, basePos[2], 6.5, dt);
      const s = THREE.MathUtils.damp(rootRef.current.scale.x, Math.max(0.001, vis), 8.5, dt);
      rootRef.current.scale.setScalar(s);
      rootRef.current.visible = s > 0.02;
    }

    if (spinRef.current) {
      spinRef.current.rotation.y += dt * 0.55;
      spinRef.current.position.y = 0.86 + Math.sin(state.clock.elapsedTime * 1.8) * 0.035;
    }
  });

  const anchorKey = `prop:${stationTech.id}`;
  const isSelected = activeAnchorId === anchorKey;
  const propType = stationTech.prop.type;

  const handlePropClick = (e) => {
    e.stopPropagation();
    playPressPulse();
    onSelectAnchor?.(isSelected ? null : anchorKey);
  };

  return (
    <group
      ref={rootRef}
      position={[
        stationTech.prop.pos[0] * (isMobile ? 0.48 : 1.0),
        stationTech.prop.pos[1],
        stationTech.prop.pos[2],
      ]}
    >
      {/* Clean floating hairline terracotta levitation rings */}
      <mesh position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.accent}>
        <torusGeometry args={[0.17, 0.008, 8, 32]} />
      </mesh>

      {/* Floating 3D interactive emblem */}
      <group ref={spinRef} position={[0, 0.86, 0]} onClick={handlePropClick}>
        {propType === 'maquette' && shellModelUrl && (
          <Suspense
            fallback={
              <mesh material={mats.body} castShadow>
                <octahedronGeometry args={[0.2, 0]} />
              </mesh>
            }
          >
            <MiniShellHologram url={shellModelUrl} accentMat={mats.accent} bodyMat={mats.body} />
          </Suspense>
        )}

        {propType === 'prism' && (
          <group>
            <mesh material={mats.wire}>
              <icosahedronGeometry args={[0.23, 0]} />
            </mesh>
            <mesh material={mats.accent} castShadow>
              <octahedronGeometry args={[0.13, 0]} />
            </mesh>
          </group>
        )}

        {propType === 'mapskp' && (
          <group rotation={[0.22, 0.4, 0]}>
            <mesh position={[0, -0.08, 0]} material={mats.darkGlass} castShadow>
              <boxGeometry args={[0.38, 0.04, 0.38]} />
            </mesh>
            <mesh position={[-0.03, -0.035, 0.02]} material={mats.body} castShadow>
              <boxGeometry args={[0.28, 0.035, 0.26]} />
            </mesh>
            <mesh position={[-0.08, 0.04, -0.05]} material={mats.accent} castShadow>
              <boxGeometry args={[0.075, 0.13, 0.075]} />
            </mesh>
            <mesh position={[0.06, 0.02, 0.04]} material={mats.body} castShadow>
              <boxGeometry args={[0.09, 0.09, 0.08]} />
            </mesh>
            <mesh position={[0.05, 0.01, -0.07]} material={mats.body} castShadow>
              <boxGeometry args={[0.06, 0.07, 0.06]} />
            </mesh>
          </group>
        )}

        {propType === 'renderai' && (
          <group>
            <mesh rotation={[0.5, 0.2, 0]} material={mats.body} castShadow>
              <torusGeometry args={[0.21, 0.018, 10, 36]} />
            </mesh>
            <mesh rotation={[-0.4, 0.9, 0.3]} material={mats.accent}>
              <torusGeometry args={[0.16, 0.014, 10, 32]} />
            </mesh>
            <mesh material={mats.darkGlass} castShadow>
              <sphereGeometry args={[0.085, 18, 18]} />
            </mesh>
          </group>
        )}

        {propType === 'portal' && (
          <group>
            <mesh material={mats.body} castShadow>
              <torusGeometry args={[0.21, 0.032, 12, 36]} />
            </mesh>
            <mesh material={mats.accent}>
              <octahedronGeometry args={[0.09, 0]} />
            </mesh>
          </group>
        )}
      </group>

      {/* Clean single spatial anchor dot on Desktop */}
      {!isMobile && !inContentZone && visReady && stationCopy && (
        <Html position={[0, 1.24, 0]} center zIndexRange={[26, 0]}>
          <button
            type="button"
            className={`hotspot ${isSelected ? 'is-active' : ''}`}
            aria-label={stationCopy.propTitle}
            onPointerEnter={playHoverTick}
            onClick={handlePropClick}
          >
            <span className="hotspot-dot" />
            <span className="hotspot-label">{stationCopy.propLabel}</span>
          </button>
        </Html>
      )}
    </group>
  );
}

// 3D Spatial Wind Filaments & Architectural Portal Rings during Transitions
function PortalWarpFX({ liveRef }) {
  const streaksRef = useRef([]);
  const ring1Ref = useRef();
  const ring2Ref = useRef();

  const streakSeeds = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 20; i += 1) {
      const ang = (i / 20) * Math.PI * 2;
      const radius = 1.25 + (i % 4) * 0.42;
      arr.push({
        x: Math.cos(ang) * radius * 1.25,
        y: 0.32 + Math.abs(Math.sin(ang * 1.7)) * 2.15,
        z: -5.2 + ((i * 0.43) % 7.6),
        len: 0.75 + (i % 3) * 0.45,
        tint: i % 3 === 0 ? '#ff7a59' : '#f5f5f7',
      });
    }
    return arr;
  }, []);

  const streakGeo = useMemo(() => new THREE.BoxGeometry(0.012, 0.012, 1.0), []);
  const matAccent = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ff7a59',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    []
  );
  const matLight = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#f5f5f7',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    []
  );
  const ringMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ff7a59',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { timeline, velocity } = liveRef.current;
    const absVel = Math.abs(velocity);
    const warpAlpha = THREE.MathUtils.clamp(
      timeline.transitionBlend * (0.24 + Math.min(0.65, absVel * 2.4)),
      0,
      0.72
    );

    matAccent.opacity = THREE.MathUtils.damp(matAccent.opacity, warpAlpha * 0.85, 9.0, dt);
    matLight.opacity = THREE.MathUtils.damp(matLight.opacity, warpAlpha * 0.52, 9.0, dt);
    ringMat.opacity = THREE.MathUtils.damp(ringMat.opacity, timeline.transitionBlend * 0.28, 7.0, dt);

    const flowDir = velocity >= -0.001 ? 1 : -1;
    const flowSpeed = (2.4 + absVel * 18.0) * dt * flowDir;

    for (let i = 0; i < streakSeeds.length; i += 1) {
      const m = streaksRef.current[i];
      if (!m) continue;
      let nextZ = m.position.z + flowSpeed;
      if (nextZ > 3.2) nextZ -= 8.4;
      if (nextZ < -5.2) nextZ += 8.4;
      m.position.z = nextZ;
      m.visible = matAccent.opacity > 0.015;
    }

    const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.4) * 0.04;
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.25;
      ring1Ref.current.scale.setScalar(pulse);
      ring1Ref.current.visible = ringMat.opacity > 0.015;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * 0.18;
      ring2Ref.current.visible = ringMat.opacity > 0.015;
    }
  });

  return (
    <group raycast={() => null}>
      {streakSeeds.map((s, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            streaksRef.current[idx] = el;
          }}
          geometry={streakGeo}
          material={s.tint === '#ff7a59' ? matAccent : matLight}
          position={[s.x, s.y, s.z]}
          scale={[1, 1, s.len]}
        />
      ))}

      <mesh ref={ring1Ref} position={[0, 1.18, -1.65]} material={ringMat}>
        <torusGeometry args={[1.62, 0.008, 8, 56]} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 1.24, -3.35]} material={ringMat}>
        <torusGeometry args={[2.15, 0.007, 8, 56]} />
      </mesh>
    </group>
  );
}

// Synchronized Camera, Sun/Rim Lights, ShadowCatcher & 3D Rigged Character Controller
function JourneySceneDirector({
  data,
  isMobile,
  useLiteGpu,
  inContentZone,
  liveRef,
  smoothScrollProxyRef,
  povMode = 'thirdPerson',
  activeAnchorId,
  onSelectAnchor,
}) {
  const dirLightRef = useRef();
  const ambLightRef = useRef();
  const rimLightRef = useRef();
  const shadowMatRef = useRef();

  const avatarTargetPosRef = useRef([0.12, 0, 0.14]);
  const [activeStationIdx, setActiveStationIdx] = useState(0);
  const stationIdxRef = useRef(0);

  const [avatarPose, setAvatarPose] = useState(() => ({
    pos: [JOURNEY_TECHNICAL.stations[0].avatarPos[0], 0, JOURNEY_TECHNICAL.stations[0].avatarPos[2]],
    yaw: JOURNEY_TECHNICAL.stations[0].avatarYaw,
    blend: 0,
  }));
  const frameTickRef = useRef(0);

  const lookVec = useMemo(() => new THREE.Vector3(0, 1.1, 0), []);
  const colorA = useMemo(() => new THREE.Color(), []);
  const colorB = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const live = liveRef.current;
    const tl = live.timeline;

    if (tl.stationIdx !== stationIdxRef.current) {
      stationIdxRef.current = tl.stationIdx;
      setActiveStationIdx(tl.stationIdx);
    }

    const stA = JOURNEY_TECHNICAL.stations[tl.segIdx] || JOURNEY_TECHNICAL.stations[0];
    const stB =
      JOURNEY_TECHNICAL.stations[Math.min(JOURNEY_TECHNICAL.stations.length - 1, tl.segIdx + 1)] || stA;
    const tr = JOURNEY_TECHNICAL.transitions[tl.segIdx] || JOURNEY_TECHNICAL.transitions[0];
    const p = tl.poseT;

    // 1. Camera pose + subtle shoulder orbit + Steadicam roll during transition
    const camPushZ = -Math.sin(tl.scrubProgress * Math.PI) * 0.24 * tl.transitionBlend;
    const orbitX = Math.sin(live.dragYaw) * 0.65 + live.pointerX * (isMobile ? 0.04 : 0.14);
    const orbitY = live.pointerY * (isMobile ? 0.02 : 0.07);

    const cx = THREE.MathUtils.lerp(stA.camPos[0], stB.camPos[0], p) + orbitX;
    const cy = THREE.MathUtils.lerp(stA.camPos[1], stB.camPos[1], p) + orbitY;
    const cz = THREE.MathUtils.lerp(stA.camPos[2], stB.camPos[2], p) + camPushZ;

    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, cx, 6.5, dt);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, cy, 6.5, dt);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, cz, 6.5, dt);

    const lx = THREE.MathUtils.lerp(stA.camLook[0], stB.camLook[0], p);
    const ly = THREE.MathUtils.lerp(stA.camLook[1], stB.camLook[1], p);
    const lz = THREE.MathUtils.lerp(stA.camLook[2], stB.camLook[2], p);
    lookVec.set(
      THREE.MathUtils.damp(lookVec.x, lx, 7.0, dt),
      THREE.MathUtils.damp(lookVec.y, ly, 7.0, dt),
      THREE.MathUtils.damp(lookVec.z, lz, 7.0, dt)
    );
    state.camera.lookAt(lookVec);

    const desiredRoll = Math.sin(tl.scrubProgress * Math.PI) * (tr?.camRoll || 0) * tl.transitionBlend;
    state.camera.rotation.z = THREE.MathUtils.damp(state.camera.rotation.z, desiredRoll, 6.0, dt);

    const targetFov = THREE.MathUtils.lerp(stA.fov, stB.fov, p) + (isMobile ? 5 : 0);
    if (Math.abs(state.camera.fov - targetFov) > 0.08) {
      state.camera.fov = THREE.MathUtils.damp(state.camera.fov, targetFov, 5.0, dt);
      state.camera.updateProjectionMatrix();
    }

    // 2. Per-Station Matched Sunlight, Ambient, Rim & Ground Shadow Tint
    if (dirLightRef.current) {
      dirLightRef.current.position.set(
        THREE.MathUtils.lerp(stA.sunPos[0], stB.sunPos[0], p),
        THREE.MathUtils.lerp(stA.sunPos[1], stB.sunPos[1], p),
        THREE.MathUtils.lerp(stA.sunPos[2], stB.sunPos[2], p)
      );
      colorA.set(stA.sunColor);
      colorB.set(stB.sunColor);
      dirLightRef.current.color.copy(colorA.lerp(colorB, p));
      dirLightRef.current.intensity = THREE.MathUtils.lerp(stA.sunIntensity, stB.sunIntensity, p);
    }

    if (ambLightRef.current) {
      colorA.set(stA.ambientColor);
      colorB.set(stB.ambientColor);
      ambLightRef.current.color.copy(colorA.lerp(colorB, p));
      ambLightRef.current.intensity = THREE.MathUtils.lerp(stA.ambientIntensity, stB.ambientIntensity, p);
    }

    if (rimLightRef.current) {
      colorA.set(stA.rimColor);
      colorB.set(stB.rimColor);
      rimLightRef.current.color.copy(colorA.lerp(colorB, p));
    }

    if (shadowMatRef.current) {
      colorA.set(stA.shadowColor);
      colorB.set(stB.shadowColor);
      shadowMatRef.current.color.copy(colorA.lerp(colorB, p));
      shadowMatRef.current.opacity = THREE.MathUtils.lerp(stA.shadowOpacity, stB.shadowOpacity, p);
    }

    // 3. Interpolated Avatar Walkway Coordinates & Heading Yaw
    const xScale = isMobile ? 0.36 : 1.0;
    const ax = THREE.MathUtils.lerp(stA.avatarPos[0], stB.avatarPos[0], p) * xScale;
    const ay = THREE.MathUtils.lerp(stA.avatarPos[1], stB.avatarPos[1], p);
    const az = THREE.MathUtils.lerp(stA.avatarPos[2], stB.avatarPos[2], p);
    const ayaw = lerpAngle(stA.avatarYaw, stB.avatarYaw, p) - live.dragYaw * 0.45;

    avatarTargetPosRef.current = [ax, ay, az];

    // Push smooth target updates at ~30Hz (ArchitectAvatar3D damps internally at 60Hz!)
    frameTickRef.current += 1;
    if (frameTickRef.current % 2 === 0) {
      setAvatarPose({
        pos: [ax, ay, az],
        yaw: ayaw,
        blend: tl.transitionBlend,
      });
    }
  });

  const activeTech = JOURNEY_TECHNICAL.stations[activeStationIdx] || JOURNEY_TECHNICAL.stations[0];
  const activeCopy = data.journey?.stations?.[activeStationIdx] || null;
  const avatarGlbUrl = data.journeySettings?.heroAvatarGlb || '';

  return (
    <>
      <ambientLight ref={ambLightRef} intensity={0.62} color="#dbe8ff" />
      <directionalLight
        ref={dirLightRef}
        position={[-6.0, 8.2, 4.2]}
        intensity={2.35}
        color="#fff5e4"
        castShadow={!useLiteGpu}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0003}
        shadow-camera-near={1}
        shadow-camera-far={22}
        shadow-camera-left={-3.2}
        shadow-camera-right={3.2}
        shadow-camera-top={3.2}
        shadow-camera-bottom={-1.8}
      />
      <pointLight ref={rimLightRef} position={[2.8, 2.6, -1.6]} intensity={1.35} color="#ff7a59" />

      <Environment resolution={useLiteGpu ? 64 : 128}>
        <group rotation={[-Math.PI / 4, -0.3, 0]}>
          <Lightformer
            intensity={1.8}
            rotation-x={Math.PI / 2}
            position={[0, 5, -5]}
            scale={[10, 10, 1]}
            color="#ffffff"
          />
          <Lightformer
            intensity={1.25}
            rotation-y={-Math.PI / 2}
            position={[6, 2.2, 2]}
            scale={[10, 4, 1]}
            color="#ffd8c4"
          />
        </group>
      </Environment>

      {/* Transparent Ground ShadowCatcher Plane aligned to eye-level architectural horizon */}
      {!useLiteGpu && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow raycast={() => null}>
          <planeGeometry args={[14, 14]} />
          <shadowMaterial ref={shadowMatRef} transparent opacity={0.38} color="#16263d" />
        </mesh>
      )}
      {povMode !== 'firstPerson' && <AvatarGroundContactDisc posRef={avatarTargetPosRef} />}

      <PortalWarpFX liveRef={liveRef} />

      <ArchitectAvatar3D
        avatarGlbUrl={avatarGlbUrl}
        targetPos={avatarPose.pos}
        targetYaw={avatarPose.yaw}
        scrollRef={smoothScrollProxyRef}
        transitionBlend={avatarPose.blend}
        visible={povMode !== 'firstPerson'}
      />

      <StationSpatialProp3D
        stationTech={activeTech}
        stationCopy={activeCopy}
        shellModelUrl={data.models?.modules?.shell}
        isMobile={isMobile}
        inContentZone={inContentZone}
        liveRef={liveRef}
        activeAnchorId={activeAnchorId}
        onSelectAnchor={onSelectAnchor}
      />
    </>
  );
}

export default function CinematicJourneyStage({
  data = ARCHITECT_DATA,
  scrollRef,
  isMobile = false,
  canvasSleeping = false,
  inContentZone = false,
  povMode = 'thirdPerson',
  activeAnchorId = null,
  onSelectAnchor,
  onOpenOverview,
}) {
  const [webglOk] = useState(() => checkWebGLSupport());
  const [lowPower, setLowPower] = useState(false);
  const [isGrabbing, setIsGrabbing] = useState(false);

  const backdropCanvasRef = useRef(null);
  const engineRef = useRef(null);

  // Unified smoothed timeline & pointer state shared by 2D Frame Ring-Buffer and 3D WebGL
  const liveRef = useRef({
    smoothNorm: 0,
    velocity: 0,
    timeline: evaluateJourneyTimeline(0),
    pointerX: 0,
    pointerY: 0,
    dragYaw: 0,
    isDragging: false,
    lastClientX: 0,
  });

  // Proxy scrollRef exposing smoothNorm to ArchitectAvatar3D for silky stride motion
  const smoothScrollProxyRef = useRef({ stageNorm: 0 });

  const cdnBase = data.journeySettings?.frameCdnBase || '';
  const useLiteGpu = isMobile || lowPower;

  // Initialize Sliding ImageBitmap Ring Buffer + 2D Backdrop Compositor Loop
  useEffect(() => {
    const engine = new JourneyFrameEngine({
      transitions: JOURNEY_TECHNICAL.transitions,
      stations: JOURNEY_TECHNICAL.stations,
      cdnBase,
    });
    engineRef.current = engine;

    let bootSignaled = false;
    engine.onFrameReady = () => {
      if (!bootSignaled && typeof window !== 'undefined' && typeof window.__hd5BootReady === 'function') {
        bootSignaled = true;
        window.__hd5BootReady();
      }
    };

    engine.ensureStationLoaded('sc-01');
    engine.ensureStationLoaded('sc-02');
    engine.prefetchTransitionBlobs('t-01-02');

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [cdnBase]);

  useEffect(() => {
    if (canvasSleeping) return undefined;

    let rafId = 0;
    let prevTs = performance.now();
    const lastPaint = {
      smoothNorm: -1,
      pointerX: -99,
      pointerY: -99,
      dragYaw: -99,
      cw: 0,
      ch: 0,
      frameGen: -1,
    };

    const syncCanvasSize = (canvas) => {
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      const w = Math.max(1, Math.round(window.innerWidth * dpr));
      const h = Math.max(1, Math.round(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) / 1000));
      prevTs = now;

      const rawNorm = scrollRef?.current?.stageNorm ?? 0;
      const live = liveRef.current;
      const prevSmooth = live.smoothNorm;
      const nextSmooth = THREE.MathUtils.damp(prevSmooth, rawNorm, 10.5, dt);
      live.velocity = (nextSmooth - prevSmooth) / dt;
      live.smoothNorm = nextSmooth;
      live.timeline = evaluateJourneyTimeline(nextSmooth);
      smoothScrollProxyRef.current.stageNorm = nextSmooth;

      if (!live.isDragging) {
        live.dragYaw = THREE.MathUtils.damp(live.dragYaw, 0, 4.5, dt);
      }

      const canvas = backdropCanvasRef.current;
      const engine = engineRef.current;
      if (canvas && engine) {
        syncCanvasSize(canvas);
        const cw = canvas.width;
        const ch = canvas.height;
        const fGen = engine.frameGeneration || 0;

        // Idle-Smart 0% CPU/GPU Dirty Check: skip 2D canvas blit when scroll, pointer, and frame decoder are stationary
        const isDirty =
          Math.abs(nextSmooth - lastPaint.smoothNorm) > 0.00012 ||
          Math.abs(rawNorm - nextSmooth) > 0.00015 ||
          Math.abs(live.pointerX - lastPaint.pointerX) > 0.001 ||
          Math.abs(live.pointerY - lastPaint.pointerY) > 0.001 ||
          Math.abs(live.dragYaw - lastPaint.dragYaw) > 0.0005 ||
          cw !== lastPaint.cw ||
          ch !== lastPaint.ch ||
          fGen !== lastPaint.frameGen;

        if (isDirty) {
          lastPaint.smoothNorm = nextSmooth;
          lastPaint.pointerX = live.pointerX;
          lastPaint.pointerY = live.pointerY;
          lastPaint.dragYaw = live.dragYaw;
          lastPaint.cw = cw;
          lastPaint.ch = ch;
          lastPaint.frameGen = fGen;

          const ctx = canvas.getContext('2d', { alpha: false });
          if (ctx) {
            const tl = live.timeline;
            const tr = JOURNEY_TECHNICAL.transitions[tl.segIdx];
            const stCur = JOURNEY_TECHNICAL.stations[tl.stationIdx];
            const stFrom = JOURNEY_TECHNICAL.stations[tl.segIdx];
            const stTo =
              JOURNEY_TECHNICAL.stations[Math.min(JOURNEY_TECHNICAL.stations.length - 1, tl.segIdx + 1)];

            // 2.5D pointer + scroll push-in parallax while dwelling at a Station
            const panScale = 1 - tl.transitionBlend * 0.7;
            const offX = -live.pointerX * 16 * panScale - live.dragYaw * 28;
            const offY = -live.pointerY * 10 * panScale;
            const stationZoom = 1.042 + tl.localU * 0.022 * (1 - tl.transitionBlend);

            const curStationBmp = stCur ? engine.getStationBitmap(stCur.id) : null;
            const curDepthBmp = stCur ? engine.getStationDepthBitmap(stCur.id) : null;
            let trBmp = null;
            if (tr && tl.transitionBlend > 0.001) {
              const frameFloat = 1 + tl.scrubProgress * (tr.count - 1);
              trBmp = engine.updateWindow(tl.segIdx, frameFloat);
            } else if (tr) {
              engine.prefetchTransitionBlobs(tr.id);
            }

            ctx.globalAlpha = 1;
            if (tl.transitionBlend >= 0.999 && trBmp) {
              drawCoverBitmap(ctx, trBmp, cw, ch, offX * 0.35, offY * 0.35, 1.02);
            } else if (tl.transitionBlend > 0.001 && trBmp) {
              if (curStationBmp) {
                drawDepthParallaxStation(ctx, curStationBmp, curDepthBmp, cw, ch, offX, offY, stationZoom, stCur);
              } else {
                ctx.fillStyle = '#0a0a0b';
                ctx.fillRect(0, 0, cw, ch);
              }
              ctx.globalAlpha = tl.transitionBlend;
              drawCoverBitmap(ctx, trBmp, cw, ch, offX * 0.35, offY * 0.35, 1.02);
              ctx.globalAlpha = 1;
            } else if (curStationBmp) {
              drawDepthParallaxStation(ctx, curStationBmp, curDepthBmp, cw, ch, offX, offY, stationZoom, stCur);
            } else {
              const bmpA = stFrom ? engine.getStationBitmap(stFrom.id) : null;
              const bmpB = stTo ? engine.getStationBitmap(stTo.id) : null;
              if (bmpA) {
                drawCoverBitmap(ctx, bmpA, cw, ch, offX, offY, 1.04 + tl.poseT * 0.06);
                if (bmpB && tl.poseT > 0.01) {
                  ctx.globalAlpha = tl.poseT;
                  drawCoverBitmap(ctx, bmpB, cw, ch, offX, offY, 1.08 - tl.poseT * 0.04);
                  ctx.globalAlpha = 1;
                }
              } else {
                ctx.fillStyle = '#0a0a0b';
                ctx.fillRect(0, 0, cw, ch);
              }
            }
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [canvasSleeping, isMobile, scrollRef]);

  const handlePointerDown = useCallback(
    (e) => {
      if (isMobile) return;
      if (e.target.closest('button, a')) return;
      liveRef.current.isDragging = true;
      liveRef.current.lastClientX = e.clientX;
      setIsGrabbing(true);
    },
    [isMobile]
  );

  const handlePointerMove = useCallback(
    (e) => {
      if (isMobile) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      liveRef.current.pointerX = nx;
      liveRef.current.pointerY = ny;

      if (liveRef.current.isDragging) {
        const dx = e.clientX - liveRef.current.lastClientX;
        liveRef.current.lastClientX = e.clientX;
        liveRef.current.dragYaw = THREE.MathUtils.clamp(
          liveRef.current.dragYaw + dx * 0.0035,
          -0.45,
          0.45
        );
      }
    },
    [isMobile]
  );

  const handlePointerUp = useCallback(() => {
    if (!liveRef.current.isDragging) return;
    liveRef.current.isDragging = false;
    setIsGrabbing(false);
  }, []);

  if (!webglOk) {
    const fb = data.ui.webglFallback;
    return (
      <div className="webgl-fallback-stage">
        <div className="webgl-fallback-card">
          <h2>{fb.title}</h2>
          <p>{fb.desc}</p>
          <button type="button" className="kbtn kbtn-accent" onClick={onOpenOverview}>
            <span className="kbtn-label">{fb.cta}</span>
          </button>
        </div>
      </div>
    );
  }

  const stageClasses = [
    'webgl-stage-fixed',
    'journey-stage-fixed',
    !isMobile ? (isGrabbing ? 'is-grabbing' : 'is-grabbable') : '',
    canvasSleeping ? 'is-sleeping' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={stageClasses}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Layer 1: Zero-VRAM-Bomb Sliding ImageBitmap Backdrop Canvas */}
      <canvas ref={backdropCanvasRef} className="journey-backdrop-canvas" aria-hidden="true" />

      {/* Layer 2: Transparent Real-Time 3D Character + ShadowCatcher + Spatial Props */}
      <div className="journey-webgl-overlay">
        <Canvas
          shadows={!useLiteGpu}
          frameloop={canvasSleeping ? 'demand' : 'always'}
          dpr={useLiteGpu ? [1, 1.25] : [1, 1.75]}
          gl={{ alpha: true, antialias: !useLiteGpu, powerPreference: 'high-performance' }}
          camera={{ position: [0.0, 1.56, 4.65], fov: 40, near: 0.1, far: 50 }}
        >
          <PerformanceMonitor onDecline={() => setLowPower(true)} />
          <BootReadySignal />

          <JourneySceneDirector
            data={data}
            isMobile={isMobile}
            useLiteGpu={useLiteGpu}
            inContentZone={inContentZone}
            liveRef={liveRef}
            smoothScrollProxyRef={smoothScrollProxyRef}
            povMode={povMode}
            activeAnchorId={activeAnchorId}
            onSelectAnchor={onSelectAnchor}
          />
        </Canvas>
      </div>
    </div>
  );
}
