import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';

const DRONE_MODEL_URL = '/models/drone_ai.glb';

function attachArchitecturalRimShader(material, rimHex = '#ff8a64', rimPower = 2.6, rimStrength = 0.42) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: new THREE.Color(rimHex) };
    shader.uniforms.uRimPower = { value: rimPower };
    shader.uniforms.uRimStrength = { value: rimStrength };
    shader.fragmentShader = `
      uniform vec3 uRimColor;
      uniform float uRimPower;
      uniform float uRimStrength;
      ${shader.fragmentShader}
    `.replace(
      '#include <dithering_fragment>',
      `
      vec3 viewDir = normalize(vViewPosition);
      float fresnel = pow(1.0 - clamp( abs(dot(normal, viewDir)), 0.0, 1.0 ), uRimPower);
      gl_FragColor.rgb += uRimColor * fresnel * uRimStrength;
      #include <dithering_fragment>
      `
    );
  };
  material.needsUpdate = true;
  return material;
}

// ============================================================================
// AUTONOMOUS AI SURVEY DRONE COMPANION (/models/drone_ai.glb)
// Hovers smoothly above the Architect's right shoulder & projects a scan cone.
// ============================================================================
function AutonomousSurveyDrone({ gaitRef }) {
  const { scene } = useGLTF(DRONE_MODEL_URL);
  const droneGroupRef = useRef();
  const scanBeamRef = useRef();

  const { cloned, normScale } = useMemo(() => {
    const c = scene.clone(true);
    c.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(c);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(0.01, size.x, size.y, size.z);
    const s = 0.34 / maxDim;

    const bodyMat = attachArchitecturalRimShader(
      new THREE.MeshStandardMaterial({
        color: '#222631',
        roughness: 0.25,
        metalness: 0.68,
      }),
      '#ff7a59',
      2.2,
      0.55
    );

    c.traverse((obj) => {
      if (obj.isMesh) {
        obj.material = bodyMat;
        obj.castShadow = true;
      }
    });

    return { cloned: c, normScale: s };
  }, [scene]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const g = gaitRef.current;
    const wb = g ? g.walkBlend : 0;

    if (droneGroupRef.current) {
      droneGroupRef.current.position.x = 0.56 + Math.sin(t * 1.4) * 0.04;
      droneGroupRef.current.position.y = 1.96 + Math.sin(t * 2.5) * 0.055 + wb * 0.04;
      droneGroupRef.current.position.z = -0.14 + Math.cos(t * 1.7) * 0.035;
      droneGroupRef.current.rotation.x = 0.14 * wb + Math.sin(t * 2.0) * 0.04;
      droneGroupRef.current.rotation.z = -0.06 * Math.cos(t * 1.6) - (g ? g.turnBank * 0.4 : 0);
      droneGroupRef.current.rotation.y = Math.sin(t * 0.85) * 0.22;
    }

    if (scanBeamRef.current) {
      scanBeamRef.current.material.opacity = 0.09 + Math.sin(t * 3.2) * 0.025 + wb * 0.05;
    }
  });

  return (
    <group ref={droneGroupRef} position={[0.56, 1.96, -0.14]} raycast={() => null}>
      <group scale={normScale}>
        <primitive object={cloned} />
      </group>
      {/* Glowing Terracotta AI Sensor Core */}
      <mesh position={[0, -0.02, 0.06]}>
        <sphereGeometry args={[0.026, 12, 12]} />
        <meshBasicMaterial color="#ff7a59" />
      </mesh>
      {/* Subtle Orbiting Halo Ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.19, 0.005, 8, 32]} />
        <meshBasicMaterial color="#ff7a59" transparent opacity={0.55} />
      </mesh>
      {/* Downward Architectural Laser Scan Cone */}
      <mesh ref={scanBeamRef} position={[0, -0.46, 0.12]} rotation={[-0.22, 0, 0]}>
        <coneGeometry args={[0.24, 0.88, 20, 1, true]} />
        <meshBasicMaterial
          color="#ff7a59"
          transparent
          opacity={0.1}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ============================================================================
// MODE A: EXTERNAL TRIPO AUTO-RIG .GLB DRIVER (Velocity-Driven AnimationMixer)
// Automatically normalizes heel minY = 0 & height = 1.72m, zero moonwalk.
// ============================================================================
function TripoRiggedGlbCharacter({ glbUrl, gaitRef }) {
  const { scene, animations } = useGLTF(glbUrl);
  const rootRef = useRef();
  const mixerRef = useRef(null);
  const actionsRef = useRef({ walk: null, idle: null });

  const normalizedMetrics = useMemo(() => {
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const rawH = Math.max(0.01, size.y);
    const scale = 1.72 / rawH;
    const offsetY = -box.min.y * scale;

    scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    return { scale, offsetY };
  }, [scene]);

  useEffect(() => {
    if (!animations || animations.length === 0) return undefined;
    const mixer = new THREE.AnimationMixer(scene);
    mixerRef.current = mixer;

    const walkClip =
      animations.find((c) => /walk|run|move|locomotion|step/i.test(c.name)) || animations[0];
    const idleClip =
      animations.find((c) => /idle|stand|breathe|wait/i.test(c.name)) ||
      (animations.length > 1 ? animations[1] : null);

    const walkAct = walkClip ? mixer.clipAction(walkClip) : null;
    const idleAct = idleClip && idleClip !== walkClip ? mixer.clipAction(idleClip) : null;

    if (walkAct) {
      walkAct.play();
      walkAct.paused = false;
      walkAct.timeScale = 0; // Strictly driven by scroll stride!
      walkAct.setEffectiveWeight(idleAct ? 0 : 1);
    }
    if (idleAct) {
      idleAct.play();
      idleAct.timeScale = 1;
      idleAct.setEffectiveWeight(1);
    }

    actionsRef.current = { walk: walkAct, idle: idleAct };
    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
    };
  }, [scene, animations]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const g = gaitRef.current;
    const mixer = mixerRef.current;
    if (!mixer || !g) return;

    const { walk, idle } = actionsRef.current;
    if (walk) {
      walk.time = (walk.time + g.strideAdvance) % Math.max(0.1, walk.getClip().duration);
      if (idle) {
        walk.setEffectiveWeight(g.walkBlend);
        idle.setEffectiveWeight(1 - g.walkBlend);
      }
    }
    mixer.update(dt);
  });

  return (
    <group
      ref={rootRef}
      position={[0, normalizedMetrics.offsetY, 0]}
      scale={normalizedMetrics.scale}
    >
      <primitive object={scene} />
    </group>
  );
}

// ============================================================================
// MODE B: CYBER-ARCHITECT DIGITAL TWIN RIG (Fresnel Rim-Light + Telemetry Spine)
// Biomechanical 2-link walk cycle + idle breathing + head look + coat physics.
// Local +Z = Forward, +Y = Up, Heels planted cleanly at Y = 0.000.
// ============================================================================
function ProceduralArchitectRig({ gaitRef }) {
  const pelvisRef = useRef();
  const spineRef = useRef();
  const headRef = useRef();
  const coatHemRef = useRef();

  const armLRef = useRef();
  const forearmLRef = useRef();
  const armRRef = useRef();
  const forearmRRef = useRef();

  const thighLRef = useRef();
  const shinLRef = useRef();
  const footLRef = useRef();

  const thighRRef = useRef();
  const shinRRef = useRef();
  const footRRef = useRef();

  const materials = useMemo(() => {
    const coat = attachArchitecturalRimShader(
      new THREE.MeshStandardMaterial({
        color: '#222630',
        roughness: 0.34,
        metalness: 0.34,
      }),
      '#ff8863',
      2.4,
      0.48
    );
    const trouser = attachArchitecturalRimShader(
      new THREE.MeshStandardMaterial({
        color: '#181b22',
        roughness: 0.42,
        metalness: 0.24,
      }),
      '#dbe8ff',
      2.8,
      0.32
    );
    return {
      coat,
      trouser,
      shirt: new THREE.MeshStandardMaterial({
        color: '#eceae4',
        roughness: 0.38,
        metalness: 0.08,
      }),
      skin: new THREE.MeshStandardMaterial({
        color: '#dfc2ae',
        roughness: 0.48,
        metalness: 0.05,
      }),
      hair: new THREE.MeshStandardMaterial({
        color: '#15161a',
        roughness: 0.36,
        metalness: 0.22,
      }),
      accent: new THREE.MeshStandardMaterial({
        color: '#ff7a59',
        emissive: '#ff7a59',
        emissiveIntensity: 0.55,
        roughness: 0.24,
        metalness: 0.35,
      }),
      visor: new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#38bdf8',
        emissiveIntensity: 0.45,
        roughness: 0.15,
        metalness: 0.8,
      }),
      shoe: new THREE.MeshStandardMaterial({
        color: '#1e2128',
        roughness: 0.34,
        metalness: 0.32,
      }),
      sole: new THREE.MeshStandardMaterial({
        color: '#e8e6e1',
        roughness: 0.58,
      }),
    };
  }, []);

  useFrame((state) => {
    const g = gaitRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const phase = g.phase;
    const wb = g.walkBlend;
    const idleW = 1 - wb;

    // 1. Pelvis vertical gait bounce + subtle idle breath
    if (pelvisRef.current) {
      const walkBob = Math.abs(Math.cos(phase)) * 0.036 * wb;
      const idleBob = Math.sin(t * 1.9) * 0.007 * idleW;
      pelvisRef.current.position.y = 0.88 + walkBob + idleBob;
      pelvisRef.current.rotation.y = Math.sin(phase) * 0.065 * wb;
      pelvisRef.current.rotation.z = Math.cos(phase) * 0.024 * wb;
    }

    // 2. Spine forward momentum lean + counter-twist
    if (spineRef.current) {
      spineRef.current.rotation.x = 0.08 * wb + Math.sin(t * 1.9) * 0.015 * idleW;
      spineRef.current.rotation.y = -Math.sin(phase) * 0.075 * wb;
    }

    // 3. Head subtle architectural observation when idle, steady horizon lock when walking
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.65) * 0.16 * idleW - g.turnBank * 0.35;
      headRef.current.rotation.x = -0.04 * wb + Math.cos(t * 0.9) * 0.03 * idleW;
    }

    // 4. Coat hem secondary follow-through
    if (coatHemRef.current) {
      coatHemRef.current.rotation.x = -0.06 - Math.abs(Math.sin(phase)) * 0.08 * wb;
    }

    // 5. Legs
    const swingL = Math.sin(phase);
    const swingR = Math.sin(phase + Math.PI);
    const liftL = Math.max(0, Math.cos(phase - 0.35));
    const liftR = Math.max(0, Math.cos(phase + Math.PI - 0.35));

    if (thighLRef.current && shinLRef.current && footLRef.current) {
      const thL = -swingL * 0.52 * wb;
      const shL = liftL * 0.82 * wb;
      thighLRef.current.rotation.x = thL;
      shinLRef.current.rotation.x = shL;
      footLRef.current.rotation.x = -(thL + shL) * 0.62;
    }

    if (thighRRef.current && shinRRef.current && footRRef.current) {
      const thR = -swingR * 0.52 * wb;
      const shR = liftR * 0.82 * wb;
      thighRRef.current.rotation.x = thR;
      shinRRef.current.rotation.x = shR;
      footRRef.current.rotation.x = -(thR + shR) * 0.62;
    }

    // 6. Arms
    if (armLRef.current && forearmLRef.current) {
      const aL = swingL * 0.42 * wb + 0.04 * idleW;
      armLRef.current.rotation.x = aL;
      armLRef.current.rotation.z = 0.08 + 0.03 * wb;
      forearmLRef.current.rotation.x = -0.22 - Math.max(0, -swingL) * 0.36 * wb;
    }

    if (armRRef.current && forearmRRef.current) {
      const aR = swingR * 0.42 * wb - 0.04 * idleW;
      armRRef.current.rotation.x = aR;
      armRRef.current.rotation.z = -0.08 - 0.03 * wb;
      forearmRRef.current.rotation.x = -0.26 - Math.max(0, -swingR) * 0.36 * wb;
    }
  });

  return (
    <group ref={pelvisRef} position={[0, 0.88, 0]}>
      {/* Pelvis / Tailored Belt Block */}
      <mesh material={materials.trouser} castShadow receiveShadow>
        <capsuleGeometry args={[0.115, 0.075, 10, 16]} />
      </mesh>

      {/* UPPER BODY SPINE */}
      <group ref={spineRef} position={[0, 0.06, 0]}>
        {/* Sculpted Tapered Architect Coat Torso */}
        <mesh position={[0, 0.25, 0]} material={materials.coat} castShadow receiveShadow>
          <cylinderGeometry args={[0.158, 0.132, 0.45, 20]} />
        </mesh>

        {/* Tailored Shoulder Yoke */}
        <mesh
          position={[0, 0.44, 0]}
          rotation={[0, 0, Math.PI / 2]}
          material={materials.coat}
          castShadow
        >
          <capsuleGeometry args={[0.076, 0.23, 10, 16]} />
        </mesh>

        {/* Crisp Alabaster High Collar + Terracotta Studio Telemetry Collar Ring */}
        <mesh position={[0, 0.475, 0.025]} material={materials.shirt} castShadow>
          <cylinderGeometry args={[0.068, 0.082, 0.085, 14]} />
        </mesh>
        <mesh position={[0, 0.458, -0.008]} rotation={[0.14, 0, 0]} material={materials.accent}>
          <torusGeometry args={[0.086, 0.011, 8, 28]} />
        </mesh>

        {/* Dorsal Cyber-Architect Spine Telemetry Light Bar (Visible from Third-Person Back View) */}
        <mesh position={[0, 0.27, -0.148]} material={materials.accent}>
          <boxGeometry args={[0.018, 0.28, 0.012]} />
        </mesh>

        {/* Architectural Coat Lower Tail */}
        <group ref={coatHemRef} position={[0, 0.04, -0.01]}>
          <mesh position={[0, -0.115, -0.01]} material={materials.coat} castShadow>
            <cylinderGeometry args={[0.138, 0.172, 0.25, 20, 1, true]} />
          </mesh>
        </group>

        {/* Cross-body Architect Blueprint Tube & Digital Holo-Slate on Back */}
        <mesh
          position={[0.045, 0.26, -0.158]}
          rotation={[0, 0, 0.42]}
          material={materials.shoe}
          castShadow
        >
          <capsuleGeometry args={[0.033, 0.33, 8, 14]} />
        </mesh>
        <mesh position={[0.112, 0.41, -0.158]} rotation={[0, 0, 0.42]} material={materials.accent}>
          <cylinderGeometry args={[0.036, 0.036, 0.024, 14]} />
        </mesh>

        {/* HEAD & NECK */}
        <group ref={headRef} position={[0, 0.53, 0.01]}>
          <mesh position={[0, 0.02, 0]} material={materials.skin} castShadow>
            <cylinderGeometry args={[0.045, 0.052, 0.08, 14]} />
          </mesh>
          <mesh position={[0, 0.135, 0.01]} material={materials.skin} castShadow>
            <sphereGeometry args={[0.102, 20, 20]} />
          </mesh>
          {/* Sculpted Modern Hair Cap */}
          <mesh
            position={[0, 0.155, -0.012]}
            rotation={[-0.18, 0, 0]}
            material={materials.hair}
            castShadow
          >
            <sphereGeometry args={[0.106, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.64]} />
          </mesh>
          {/* AR Spatial Architect Visor / Rimless Smart Glasses */}
          <mesh position={[0, 0.142, 0.095]} material={materials.visor}>
            <boxGeometry args={[0.124, 0.022, 0.022]} />
          </mesh>
        </group>

        {/* LEFT ARM */}
        <group ref={armLRef} position={[0.19, 0.43, 0]}>
          <mesh position={[0, -0.13, 0]} material={materials.coat} castShadow>
            <capsuleGeometry args={[0.044, 0.2, 8, 14]} />
          </mesh>
          <group ref={forearmLRef} position={[0, -0.26, 0]}>
            <mesh position={[0, -0.11, 0]} material={materials.coat} castShadow>
              <capsuleGeometry args={[0.037, 0.18, 8, 14]} />
            </mesh>
            <mesh position={[0, -0.23, 0.01]} material={materials.skin} castShadow>
              <sphereGeometry args={[0.033, 12, 12]} />
            </mesh>
          </group>
        </group>

        {/* RIGHT ARM */}
        <group ref={armRRef} position={[-0.19, 0.43, 0]}>
          <mesh position={[0, -0.13, 0]} material={materials.coat} castShadow>
            <capsuleGeometry args={[0.044, 0.2, 8, 14]} />
          </mesh>
          <group ref={forearmRRef} position={[0, -0.26, 0]}>
            <mesh position={[0, -0.11, 0]} material={materials.coat} castShadow>
              <capsuleGeometry args={[0.037, 0.18, 8, 14]} />
            </mesh>
            <mesh position={[0, -0.23, 0.01]} material={materials.skin} castShadow>
              <sphereGeometry args={[0.033, 12, 12]} />
            </mesh>
          </group>
        </group>
      </group>

      {/* LEFT LEG */}
      <group ref={thighLRef} position={[0.085, -0.02, 0]}>
        <mesh position={[0, -0.2, 0]} material={materials.trouser} castShadow>
          <capsuleGeometry args={[0.058, 0.32, 8, 14]} />
        </mesh>
        <group ref={shinLRef} position={[0, -0.41, 0]}>
          <mesh position={[0, -0.19, 0]} material={materials.trouser} castShadow>
            <capsuleGeometry args={[0.045, 0.32, 8, 14]} />
          </mesh>
          <group ref={footLRef} position={[0, -0.39, 0]}>
            <mesh position={[0, -0.025, 0.045]} material={materials.shoe} castShadow>
              <boxGeometry args={[0.084, 0.052, 0.205]} />
            </mesh>
            <mesh position={[0, -0.052, 0.045]} material={materials.sole}>
              <boxGeometry args={[0.088, 0.015, 0.212]} />
            </mesh>
          </group>
        </group>
      </group>

      {/* RIGHT LEG */}
      <group ref={thighRRef} position={[-0.085, -0.02, 0]}>
        <mesh position={[0, -0.2, 0]} material={materials.trouser} castShadow>
          <capsuleGeometry args={[0.058, 0.32, 8, 14]} />
        </mesh>
        <group ref={shinRRef} position={[0, -0.41, 0]}>
          <mesh position={[0, -0.19, 0]} material={materials.trouser} castShadow>
            <capsuleGeometry args={[0.045, 0.32, 8, 14]} />
          </mesh>
          <group ref={footRRef} position={[0, -0.39, 0]}>
            <mesh position={[0, -0.025, 0.045]} material={materials.shoe} castShadow>
              <boxGeometry args={[0.084, 0.052, 0.205]} />
            </mesh>
            <mesh position={[0, -0.052, 0.045]} material={materials.sole}>
              <boxGeometry args={[0.088, 0.015, 0.212]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

// ============================================================================
// UNIFIED AVATAR CONTROLLER (Position, Yaw, Turn Banking, Drone & Ground Ring)
// Calibrated at 0.78x architectural scale for natural third-person integration.
// ============================================================================
export default function ArchitectAvatar3D({
  avatarGlbUrl = '',
  targetPos = [0, 0, -0.16],
  targetYaw = Math.PI,
  scrollRef,
  transitionBlend = 0,
  visible = true,
}) {
  const outerRef = useRef();
  const ringMatRef = useRef();
  const prevNormRef = useRef(0);

  const gaitRef = useRef({
    phase: 0,
    walkBlend: 0,
    strideAdvance: 0,
    turnBank: 0,
    facingReverse: 0,
  });

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const curNorm = scrollRef?.current?.stageNorm ?? 0;
    const rawDelta = curNorm - prevNormRef.current;
    prevNormRef.current = curNorm;

    const absDelta = Math.abs(rawDelta);
    const speed = absDelta / Math.max(0.008, dt);

    const g = gaitRef.current;
    const targetWalk = Math.min(1, speed * 9.5 + transitionBlend * 0.22 * (speed > 0.002 ? 1 : 0));
    g.walkBlend = THREE.MathUtils.damp(g.walkBlend, targetWalk, 11.0, dt);

    const stepAdvance = absDelta * 58.0;
    g.phase += stepAdvance;
    g.strideAdvance = absDelta * 18.0;

    const wantReverse = rawDelta < -0.0012 ? 0.35 : 0.0;
    g.facingReverse = THREE.MathUtils.damp(g.facingReverse, wantReverse, 6.5, dt);

    if (outerRef.current) {
      outerRef.current.position.x = THREE.MathUtils.damp(
        outerRef.current.position.x,
        targetPos[0],
        5.5,
        dt
      );
      outerRef.current.position.y = THREE.MathUtils.damp(
        outerRef.current.position.y,
        targetPos[1],
        6.5,
        dt
      );
      outerRef.current.position.z = THREE.MathUtils.damp(
        outerRef.current.position.z,
        targetPos[2],
        5.5,
        dt
      );

      const desiredYaw = targetYaw + g.facingReverse;
      const prevYaw = outerRef.current.rotation.y;
      const nextYaw = THREE.MathUtils.damp(prevYaw, desiredYaw, 5.2, dt);
      g.turnBank = THREE.MathUtils.clamp((nextYaw - prevYaw) / Math.max(0.008, dt), -0.35, 0.35);
      outerRef.current.rotation.y = nextYaw;
      outerRef.current.rotation.z = THREE.MathUtils.damp(
        outerRef.current.rotation.z,
        -g.turnBank * 0.14,
        8.0,
        dt
      );

      const targetScale = visible ? 0.78 : 0.001;
      const nextScale = THREE.MathUtils.damp(outerRef.current.scale.x, targetScale, 9.0, dt);
      outerRef.current.scale.setScalar(nextScale);
      outerRef.current.visible = nextScale > 0.02;
    }

    if (ringMatRef.current) {
      ringMatRef.current.opacity = 0.16 + g.walkBlend * 0.34;
    }
  });

  return (
    <group ref={outerRef} position={targetPos} rotation={[0, targetYaw, 0]} scale={0.78}>
      {/* Subtle spatial ground-contact ring right under the character's shoes */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0.02]} raycast={() => null}>
        <ringGeometry args={[0.25, 0.285, 40]} />
        <meshBasicMaterial
          ref={ringMatRef}
          color="#ff7a59"
          transparent
          opacity={0.18}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Autonomous AI Survey Drone Companion (/models/drone_ai.glb) */}
      <Suspense fallback={null}>
        <AutonomousSurveyDrone gaitRef={gaitRef} />
      </Suspense>

      {avatarGlbUrl ? (
        <Suspense fallback={<ProceduralArchitectRig gaitRef={gaitRef} />}>
          <TripoRiggedGlbCharacter glbUrl={avatarGlbUrl} gaitRef={gaitRef} />
        </Suspense>
      ) : (
        <ProceduralArchitectRig gaitRef={gaitRef} />
      )}
    </group>
  );
}

useGLTF.preload(DRONE_MODEL_URL);
