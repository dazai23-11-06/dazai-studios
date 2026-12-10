"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import {
  createCurvedBladeGeometry,
  createSculptedRibbonGeometry,
  type ScrollRigState,
} from "./studioSceneRig";

/**
 * Shared procedural studio softbox environment using PMREMGenerator.
 * Eliminates external HDR fetches while giving crisp metallic reflections.
 */
function useStudioEnvTexture(): THREE.Texture | null {
  const gl = useThree((state) => state.gl);
  const [envTexture, setEnvTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color("#030304");

    const addStrip = (
      color: [number, number, number],
      position: [number, number, number],
      rotation: [number, number, number],
      scale: [number, number, number]
    ) => {
      const geo = new THREE.PlaneGeometry(1, 1);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color[0], color[1], color[2]),
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...position);
      mesh.rotation.set(...rotation);
      mesh.scale.set(...scale);
      envScene.add(mesh);
    };

    // Exhibition studio softboxes: crisp top/side highlights with deep obsidian shadows
    addStrip([5.8, 5.9, 6.2], [0, 6, 0.5], [Math.PI / 2, 0, 0], [10, 3.0, 1]);
    addStrip([3.4, 3.7, 4.3], [-6, 1.8, 2], [0, Math.PI / 2.4, 0], [4.5, 6.5, 1]);
    addStrip([2.8, 2.7, 2.5], [6, 0.4, 1.5], [0, -Math.PI / 2.2, 0], [3.5, 5.5, 1]);
    addStrip([2.6, 2.7, 3.0], [0, 4.2, -6], [0.4, 0, 0], [7.5, 2.0, 1]);
    addStrip([0.55, 0.58, 0.65], [0, -6, 0], [-Math.PI / 2, 0, 0], [12, 12, 1]);

    const renderTarget = pmrem.fromScene(envScene, 0.035);
    const frame = requestAnimationFrame(() =>
      setEnvTexture(renderTarget.texture)
    );

    return () => {
      cancelAnimationFrame(frame);
      setEnvTexture(null);
      renderTarget.dispose();
      pmrem.dispose();
      envScene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (obj.material instanceof THREE.Material) {
            obj.material.dispose();
          }
        }
      });
    };
  }, [gl]);

  return envTexture;
}

/**
 * Generates a chamfered architectural chrome bar for Capability 01 (Digital Development).
 */
function createChamferedBarGeometry(
  width: number,
  height: number,
  depth: number
): THREE.ExtrudeGeometry {
  const hw = width * 0.5;
  const hh = height * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 4,
  });
  geo.center();
  return geo;
}

/**
 * Scroll-driven & cursor-responsive cinematic camera rig for Chapter 01 -> 02 -> 03.
 */
function CinematicCamera({
  rigRef,
  reducedMotion,
}: {
  rigRef: RefObject<ScrollRigState>;
  reducedMotion: boolean;
}) {
  const lookTargetRef = useRef(new THREE.Vector3(-1.52, 0.01, 0));
  const desiredPosRef = useRef(new THREE.Vector3(-1.58, 0.04, 5.35));
  const desiredLookRef = useRef(new THREE.Vector3(-1.52, 0.01, 0));

  useFrame((state, delta) => {
    const rig = rigRef.current;
    const dolly = THREE.MathUtils.clamp(rig.heroDolly, 0, 1);
    const p = THREE.MathUtils.clamp(rig.heroToAbout, 0, 1);
    const capP = THREE.MathUtils.clamp(rig.capabilitiesProgress, 0, 3);
    const smoothDolly = dolly * dolly * (3 - 2 * dolly);

    if (rig.isMobile) {
      const capNormalized = Math.min(capP, 1);
      const camPhase = p < 0.48 ? 0 : 1;
      const heroZ = THREE.MathUtils.lerp(7.0, 6.5, smoothDolly);
      const basePosY = camPhase === 0 ? -0.52 : 0.28;
      const basePosZ = camPhase === 0 ? heroZ : 6.2;
      desiredPosRef.current.set(
        0,
        THREE.MathUtils.lerp(basePosY, -0.35, capNormalized),
        THREE.MathUtils.lerp(basePosZ, 6.4, capNormalized)
      );
      desiredLookRef.current.set(
        0,
        THREE.MathUtils.lerp(camPhase === 0 ? 0.48 : 0.28, 0.3, capNormalized),
        0
      );
    } else {
      // Hero (right, subtle dolly-in) -> invisible gap (0.45..0.68) -> About (lower-left) -> Cap 01-03
      const camPhase = p < 0.48 ? 0 : 1;
      const heroX = -1.58;
      const heroY = THREE.MathUtils.lerp(0.04, 0.08, smoothDolly);
      const heroZ = THREE.MathUtils.lerp(5.35, 4.75, smoothDolly);

      const heroAboutX = camPhase === 0 ? heroX : 1.45;
      const heroAboutY = camPhase === 0 ? heroY : 0.38;
      const heroAboutZ = camPhase === 0 ? heroZ : 5.15;

      const heroAboutLookX = camPhase === 0 ? -1.52 : 1.4;
      const heroAboutLookY = camPhase === 0 ? 0.01 : 0.32;

      let targetX = heroAboutX;
      let targetY = heroAboutY;
      let targetZ = heroAboutZ;
      let targetLookX = heroAboutLookX;
      let targetLookY = heroAboutLookY;

      if (capP > 0) {
        if (capP <= 1) {
          const t1 = capP * capP * (3 - 2 * capP);
          targetX = THREE.MathUtils.lerp(heroAboutX, -1.55, t1);
          targetY = THREE.MathUtils.lerp(heroAboutY, 0.08, t1);
          targetZ = THREE.MathUtils.lerp(heroAboutZ, 5.15, t1);
          targetLookX = THREE.MathUtils.lerp(heroAboutLookX, -1.45, t1);
          targetLookY = THREE.MathUtils.lerp(heroAboutLookY, 0.04, t1);
        } else if (capP <= 2) {
          const t2 = (capP - 1) * (capP - 1) * (3 - 2 * (capP - 1));
          targetX = THREE.MathUtils.lerp(-1.55, 1.55, t2);
          targetY = 0.08;
          targetZ = THREE.MathUtils.lerp(5.15, 5.1, t2);
          targetLookX = THREE.MathUtils.lerp(-1.45, 1.45, t2);
          targetLookY = 0.04;
        } else {
          const t3 = Math.min(capP - 2, 1);
          const s3 = t3 * t3 * (3 - 2 * t3);
          targetX = THREE.MathUtils.lerp(1.55, -1.55, s3);
          targetY = 0.08;
          targetZ = THREE.MathUtils.lerp(5.1, 5.15, s3);
          targetLookX = THREE.MathUtils.lerp(1.45, -1.45, s3);
          targetLookY = 0.04;
        }
      }

      const mouseOffsetX = reducedMotion ? 0 : rig.pointerX * 0.1;
      const mouseOffsetY = reducedMotion ? 0 : -rig.pointerY * 0.06;

      desiredPosRef.current.set(
        targetX + mouseOffsetX,
        targetY + mouseOffsetY,
        targetZ
      );
      desiredLookRef.current.set(targetLookX, targetLookY, 0);
    }

    // Complete camera repositioning across brief handoff gap (0.48..0.56)
    const inHandoffGap = p > 0.48 && p < 0.56 && capP === 0;
    const dampFactor = reducedMotion || inHandoffGap ? 60 : 4.5;
    const dt = Math.min(delta, 0.05);

    state.camera.position.x = THREE.MathUtils.damp(
      state.camera.position.x,
      desiredPosRef.current.x,
      dampFactor,
      dt
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      desiredPosRef.current.y,
      dampFactor,
      dt
    );
    state.camera.position.z = THREE.MathUtils.damp(
      state.camera.position.z,
      desiredPosRef.current.z,
      dampFactor,
      dt
    );

    lookTargetRef.current.x = THREE.MathUtils.damp(
      lookTargetRef.current.x,
      desiredLookRef.current.x,
      dampFactor,
      dt
    );
    lookTargetRef.current.y = THREE.MathUtils.damp(
      lookTargetRef.current.y,
      desiredLookRef.current.y,
      dampFactor,
      dt
    );
    lookTargetRef.current.z = THREE.MathUtils.damp(
      lookTargetRef.current.z,
      desiredLookRef.current.z,
      dampFactor,
      dt
    );

    state.camera.lookAt(lookTargetRef.current);
  });

  return null;
}

/**
 * Evolving chrome sculpture:
 * - Chapter 01: Interlocking liquid-metal chrome ribbons
 * - Chapter 02: Evolves into kinetic architectural blades + brushed graphite ring
 */
function EvolvingStudioSculpture({
  rigRef,
  reducedMotion,
}: {
  rigRef: RefObject<ScrollRigState>;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const heroGroupRef = useRef<THREE.Group>(null);
  const aboutGroupRef = useRef<THREE.Group>(null);
  const cap01GroupRef = useRef<THREE.Group>(null);
  const cap02GroupRef = useRef<THREE.Group>(null);
  const cap03GroupRef = useRef<THREE.Group>(null);
  const cap01MatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const cap02MatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const cap03MatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const envTexture = useStudioEnvTexture();

  const {
    primaryGeo,
    filamentGeo,
    bladeA,
    bladeB,
    bladeC,
    ringGeo,
    barLongGeo,
    barMidGeo,
    barCrossGeo,
    designKnotGeo,
    designHaloGeo,
    techCoreGeo,
    techRingGeo,
  } = useMemo(() => {
    const primary = createSculptedRibbonGeometry(
      (t) =>
        new THREE.Vector3(
          0.94 * Math.sin(t) + 0.36 * Math.sin(2 * t + 0.65),
          0.82 * Math.cos(t) - 0.32 * Math.sin(3 * t),
          0.54 * Math.sin(2 * t) + 0.24 * Math.cos(3 * t - 0.45)
        ),
      150,
      180,
      32,
      0.21,
      0.38,
      3
    );

    const filament = createSculptedRibbonGeometry(
      (t) =>
        new THREE.Vector3(
          1.14 * Math.cos(t + 0.5) - 0.28 * Math.sin(2 * t),
          0.96 * Math.sin(t + 0.2) + 0.22 * Math.cos(3 * t),
          0.62 * Math.cos(2 * t - 0.3)
        ),
      120,
      140,
      22,
      0.048,
      0.28,
      4
    );

    return {
      primaryGeo: primary,
      filamentGeo: filament,
      bladeA: createCurvedBladeGeometry(2.1, 0.64, 0.72, 0.55),
      bladeB: createCurvedBladeGeometry(1.75, 0.45, -0.64, -0.48),
      bladeC: createCurvedBladeGeometry(1.4, 0.32, 0.52, 0.35),
      ringGeo: new THREE.TorusGeometry(0.95, 0.022, 24, 110),
      barLongGeo: createChamferedBarGeometry(1.65, 0.14, 0.14),
      barMidGeo: createChamferedBarGeometry(1.2, 0.12, 0.12),
      barCrossGeo: createChamferedBarGeometry(0.14, 1.35, 0.14),
      designKnotGeo: new THREE.TorusKnotGeometry(0.58, 0.11, 160, 28, 2, 3),
      designHaloGeo: new THREE.TorusGeometry(0.98, 0.02, 20, 100),
      techCoreGeo: new THREE.IcosahedronGeometry(0.68, 0),
      techRingGeo: new THREE.TorusGeometry(1.02, 0.028, 20, 100),
    };
  }, []);

  useEffect(() => {
    return () => {
      primaryGeo.dispose();
      filamentGeo.dispose();
      bladeA.dispose();
      bladeB.dispose();
      bladeC.dispose();
      ringGeo.dispose();
      barLongGeo.dispose();
      barMidGeo.dispose();
      barCrossGeo.dispose();
      designKnotGeo.dispose();
      designHaloGeo.dispose();
      techCoreGeo.dispose();
      techRingGeo.dispose();
    };
  }, [
    primaryGeo,
    filamentGeo,
    bladeA,
    bladeB,
    bladeC,
    ringGeo,
    barLongGeo,
    barMidGeo,
    barCrossGeo,
    designKnotGeo,
    designHaloGeo,
    techCoreGeo,
    techRingGeo,
  ]);

  useFrame((state, delta) => {
    const root = rootRef.current;
    const heroGroup = heroGroupRef.current;
    const aboutGroup = aboutGroupRef.current;
    const cap01Group = cap01GroupRef.current;
    const cap02Group = cap02GroupRef.current;
    const cap03Group = cap03GroupRef.current;
    if (
      !root ||
      !heroGroup ||
      !aboutGroup ||
      !cap01Group ||
      !cap02Group ||
      !cap03Group
    ) {
      return;
    }

    const rig = rigRef.current;
    const p = THREE.MathUtils.clamp(rig.heroToAbout, 0, 1);
    const exitP = THREE.MathUtils.clamp(rig.aboutExit, 0, 1);
    const capP = THREE.MathUtils.clamp(rig.capabilitiesProgress, 0, 3);
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isCap01Hovered = rig.hoveredCapability === 0;
    const isCap02Hovered = rig.hoveredCapability === 1;
    const isCap03Hovered = rig.hoveredCapability === 2;
    const activeIdx =
      capP < 1.35 ? 0 : capP < 2.35 ? 1 : 2;
    rig.activeCapability = activeIdx;

    // Controlled gallery-grade rotation & subtle vertical poise
    if (!reducedMotion) {
      root.position.y = Math.sin(t * 0.55) * 0.045;
      heroGroup.rotation.y += dt * 0.16;
      aboutGroup.rotation.y = -0.35 + Math.sin(t * 0.22) * 0.14 + exitP * 0.25;
      cap01Group.rotation.y += dt * (isCap01Hovered ? 0.22 : activeIdx === 0 ? 0.12 : 0.06);
      cap02Group.rotation.y += dt * (isCap02Hovered ? 0.22 : activeIdx === 1 ? 0.12 : 0.06);
      cap03Group.rotation.y += dt * (isCap03Hovered ? 0.24 : activeIdx === 2 ? 0.13 : 0.06);
      cap03Group.rotation.x = 0.2 + Math.sin(t * 0.3) * 0.08;

      if (!rig.isMobile) {
        const targetRotX = -rig.pointerY * 0.09;
        const targetRotZ = rig.pointerX * 0.07;
        root.rotation.x = THREE.MathUtils.lerp(root.rotation.x, targetRotX, 0.04);
        root.rotation.z = THREE.MathUtils.lerp(root.rotation.z, targetRotZ, 0.04);
      }
    }

    // Hover & active metallic lighting/reflection responses
    if (cap01MatRef.current) {
      cap01MatRef.current.roughness = THREE.MathUtils.lerp(
        cap01MatRef.current.roughness,
        isCap01Hovered ? 0.03 : activeIdx === 0 ? 0.055 : 0.14,
        0.08
      );
      cap01MatRef.current.envMapIntensity = THREE.MathUtils.lerp(
        cap01MatRef.current.envMapIntensity,
        isCap01Hovered ? 2.2 : activeIdx === 0 ? 1.85 : 0.65,
        0.08
      );
    }
    if (cap02MatRef.current) {
      cap02MatRef.current.roughness = THREE.MathUtils.lerp(
        cap02MatRef.current.roughness,
        isCap02Hovered ? 0.03 : activeIdx === 1 ? 0.055 : 0.14,
        0.08
      );
      cap02MatRef.current.envMapIntensity = THREE.MathUtils.lerp(
        cap02MatRef.current.envMapIntensity,
        isCap02Hovered ? 2.2 : activeIdx === 1 ? 1.9 : 0.65,
        0.08
      );
    }
    if (cap03MatRef.current) {
      cap03MatRef.current.roughness = THREE.MathUtils.lerp(
        cap03MatRef.current.roughness,
        isCap03Hovered ? 0.03 : activeIdx === 2 ? 0.065 : 0.15,
        0.08
      );
      cap03MatRef.current.envMapIntensity = THREE.MathUtils.lerp(
        cap03MatRef.current.envMapIntensity,
        isCap03Hovered ? 2.25 : activeIdx === 2 ? 1.95 : 0.65,
        0.08
      );
    }

    // Sequential visibility & scale handoffs: Hero exits on right (<=0.50); About enters in lower-left (>=0.55)
    const smoothStep = (v: number) => v * v * (3 - 2 * v);
    const heroFade = smoothStep(THREE.MathUtils.clamp(p / 0.5, 0, 1));
    const aboutFade = smoothStep(THREE.MathUtils.clamp((p - 0.55) / 0.45, 0, 1));
    const aboutOut = 1 - smoothStep(THREE.MathUtils.clamp(capP / 0.45, 0, 1));

    const capStageIn = smoothStep(THREE.MathUtils.clamp((capP - 0.3) / 0.55, 0, 1));

    heroGroup.visible = heroFade < 0.98 && capP < 0.1;
    const targetHeroScale = THREE.MathUtils.lerp(
      rig.isMobile ? 0.64 : 0.9,
      0.01,
      heroFade
    );
    heroGroup.scale.setScalar(
      reducedMotion
        ? targetHeroScale
        : THREE.MathUtils.lerp(heroGroup.scale.x, targetHeroScale, 0.07)
    );
    heroGroup.rotation.x = 0.18;
    heroGroup.rotation.z = 0.08;

    const aboutScaleFactor = aboutFade * aboutOut;
    aboutGroup.visible = aboutScaleFactor > 0.02;
    aboutGroup.position.set(
      0,
      THREE.MathUtils.lerp(-0.85, rig.isMobile ? -0.32 : -0.36, aboutFade),
      0
    );
    aboutGroup.scale.setScalar(
      THREE.MathUtils.lerp(0.35, rig.isMobile ? 0.72 : 0.96, aboutScaleFactor)
    );
    aboutGroup.rotation.x = 0.22;

    // All three Capabilities objects stay in the 3D space: active in foreground, others subdued in depth
    const capVisible = capStageIn > 0.02;
    const baseDesktop = rig.isMobile ? 0.68 : 0.96;
    const inactiveScale = rig.isMobile ? 0.22 : 0.34;

    const s1 =
      (activeIdx === 0 ? baseDesktop : inactiveScale) *
      (isCap01Hovered ? 1.04 : 1.0) *
      capStageIn;
    const s2 =
      (activeIdx === 1 ? baseDesktop : inactiveScale) *
      (isCap02Hovered ? 1.04 : 1.0) *
      capStageIn;
    const s3 =
      (activeIdx === 2 ? baseDesktop : inactiveScale) *
      (isCap03Hovered ? 1.04 : 1.0) *
      capStageIn;

    cap01Group.visible = capVisible;
    cap01Group.scale.setScalar(
      THREE.MathUtils.lerp(cap01Group.scale.x, Math.max(s1, 0.001), 0.1)
    );
    cap01Group.position.z = THREE.MathUtils.lerp(
      cap01Group.position.z,
      activeIdx === 0 ? 0.15 : -2.6,
      0.08
    );
    cap01Group.position.y = THREE.MathUtils.lerp(
      cap01Group.position.y,
      activeIdx === 0 ? 0 : 0.95,
      0.08
    );

    cap02Group.visible = capVisible;
    cap02Group.scale.setScalar(
      THREE.MathUtils.lerp(cap02Group.scale.x, Math.max(s2, 0.001), 0.1)
    );
    cap02Group.position.z = THREE.MathUtils.lerp(
      cap02Group.position.z,
      activeIdx === 1 ? 0.15 : -2.8,
      0.08
    );
    cap02Group.position.y = THREE.MathUtils.lerp(
      cap02Group.position.y,
      activeIdx === 1 ? 0 : -0.95,
      0.08
    );

    cap03Group.visible = capVisible;
    cap03Group.scale.setScalar(
      THREE.MathUtils.lerp(cap03Group.scale.x, Math.max(s3, 0.001), 0.1)
    );
    cap03Group.position.z = THREE.MathUtils.lerp(
      cap03Group.position.z,
      activeIdx === 2 ? 0.15 : -2.7,
      0.08
    );
    cap03Group.position.y = THREE.MathUtils.lerp(
      cap03Group.position.y,
      activeIdx === 2 ? 0 : 0.85,
      0.08
    );
  });

  return (
    <group ref={rootRef}>
      {/* Chapter 01 Sculpture: Liquid-metal fluid chrome ribbons */}
      <group
        ref={heroGroupRef}
        rotation={[0.18, -0.35, 0.08]}
        scale={0.72}
      >
        <mesh geometry={primaryGeo}>
          <meshPhysicalMaterial
            color="#f4f5f7"
            metalness={1.0}
            roughness={0.055}
            clearcoat={1.0}
            clearcoatRoughness={0.03}
            envMap={envTexture}
            envMapIntensity={1.85}
          />
        </mesh>
        <mesh geometry={filamentGeo}>
          <meshPhysicalMaterial
            color="#f4f5f7"
            metalness={1.0}
            roughness={0.055}
            clearcoat={1.0}
            clearcoatRoughness={0.03}
            envMap={envTexture}
            envMapIntensity={1.85}
          />
        </mesh>
      </group>

      {/* Chapter 02 Sculpture: Kinetic architectural blades + graphite ring */}
      <group ref={aboutGroupRef} scale={0.001}>
        <mesh
          geometry={bladeA}
          position={[0, 0.14, 0.08]}
          rotation={[0.12, 0.2, -0.18]}
        >
          <meshPhysicalMaterial
            color="#f4f5f7"
            metalness={1.0}
            roughness={0.06}
            clearcoat={1.0}
            clearcoatRoughness={0.03}
            side={THREE.DoubleSide}
            envMap={envTexture}
            envMapIntensity={1.45}
          />
        </mesh>
        <mesh
          geometry={bladeB}
          position={[-0.08, -0.22, -0.1]}
          rotation={[-0.25, -0.32, 0.28]}
        >
          <meshPhysicalMaterial
            color="#d4d4d8"
            metalness={1.0}
            roughness={0.11}
            clearcoat={0.85}
            clearcoatRoughness={0.06}
            side={THREE.DoubleSide}
            envMap={envTexture}
            envMapIntensity={1.3}
          />
        </mesh>
        <mesh
          geometry={bladeC}
          position={[0.16, 0.44, -0.18]}
          rotation={[0.4, -0.15, -0.35]}
        >
          <meshPhysicalMaterial
            color="#e4e4e7"
            metalness={1.0}
            roughness={0.07}
            clearcoat={1.0}
            clearcoatRoughness={0.04}
            side={THREE.DoubleSide}
            envMap={envTexture}
            envMapIntensity={1.4}
          />
        </mesh>
        <mesh geometry={ringGeo} rotation={[1.15, 0.42, 0.2]}>
          <meshStandardMaterial
            color="#71717a"
            metalness={0.95}
            roughness={0.24}
            envMap={envTexture}
            envMapIntensity={1.2}
          />
        </mesh>
      </group>

      {/* Chapter 03 Sculpture 01: Modular Chrome Architectural Lattice (Digital Development) */}
      <group ref={cap01GroupRef} scale={0.001} rotation={[0.28, -0.45, 0.12]}>
        <mesh geometry={barLongGeo} position={[0, 0.36, 0.24]}>
          <meshPhysicalMaterial
            ref={cap01MatRef}
            color="#f4f5f7"
            metalness={1.0}
            roughness={0.06}
            clearcoat={1.0}
            clearcoatRoughness={0.03}
            envMap={envTexture}
            envMapIntensity={1.8}
          />
        </mesh>
        <mesh geometry={barLongGeo} position={[0, -0.36, -0.24]}>
          <meshPhysicalMaterial
            color="#e4e4e7"
            metalness={1.0}
            roughness={0.08}
            clearcoat={1.0}
            clearcoatRoughness={0.04}
            envMap={envTexture}
            envMapIntensity={1.7}
          />
        </mesh>
        <mesh geometry={barCrossGeo} position={[-0.42, 0, 0.14]}>
          <meshPhysicalMaterial
            color="#f4f5f7"
            metalness={1.0}
            roughness={0.055}
            clearcoat={1.0}
            clearcoatRoughness={0.03}
            envMap={envTexture}
            envMapIntensity={1.85}
          />
        </mesh>
        <mesh geometry={barCrossGeo} position={[0.42, 0, -0.14]}>
          <meshPhysicalMaterial
            color="#d4d4d8"
            metalness={1.0}
            roughness={0.1}
            clearcoat={0.9}
            clearcoatRoughness={0.05}
            envMap={envTexture}
            envMapIntensity={1.65}
          />
        </mesh>
        <mesh
          geometry={barMidGeo}
          position={[0, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
        >
          <meshStandardMaterial
            color="#71717a"
            metalness={0.95}
            roughness={0.22}
            envMap={envTexture}
            envMapIntensity={1.3}
          />
        </mesh>
      </group>

      {/* Chapter 03 Sculpture 02: Sculpted Continuous Chrome Knot & Halo (Creative Design) */}
      <group ref={cap02GroupRef} scale={0.001} rotation={[0.15, 0.3, -0.1]}>
        <mesh geometry={designKnotGeo}>
          <meshPhysicalMaterial
            ref={cap02MatRef}
            color="#f4f5f7"
            metalness={1.0}
            roughness={0.06}
            clearcoat={1.0}
            clearcoatRoughness={0.03}
            envMap={envTexture}
            envMapIntensity={1.85}
          />
        </mesh>
        <mesh geometry={designHaloGeo} rotation={[1.2, 0.35, 0.1]}>
          <meshStandardMaterial
            color="#a1a1aa"
            metalness={0.96}
            roughness={0.18}
            envMap={envTexture}
            envMapIntensity={1.45}
          />
        </mesh>
      </group>

      {/* Chapter 03 Sculpture 03: Faceted Chrome Polyhedron & Orbital Ring (Creative Technology) */}
      <group ref={cap03GroupRef} scale={0.001} rotation={[0.2, -0.2, 0.15]}>
        <mesh geometry={techCoreGeo}>
          <meshPhysicalMaterial
            ref={cap03MatRef}
            color="#f4f5f7"
            metalness={1.0}
            roughness={0.075}
            clearcoat={1.0}
            clearcoatRoughness={0.04}
            flatShading
            envMap={envTexture}
            envMapIntensity={1.9}
          />
        </mesh>
        <mesh geometry={techRingGeo} rotation={[0.9, 0.5, -0.25]}>
          <meshPhysicalMaterial
            color="#d4d4d8"
            metalness={1.0}
            roughness={0.08}
            clearcoat={0.9}
            envMap={envTexture}
            envMapIntensity={1.65}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Persistent full-viewport WebGL environment shared across the DAZAI Studios
 * experience, with graceful WebGL fallback, tab-visibility pause, and reduced-motion.
 */
export function StudioCanvas({
  rigRef,
}: {
  rigRef: RefObject<ScrollRigState>;
}) {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileQuery = window.matchMedia("(max-width: 767px)");

    const updateMotion = () => setReducedMotion(motionQuery.matches);
    const updateMobile = () => {
      setIsMobile(mobileQuery.matches);
      rigRef.current.isMobile = mobileQuery.matches;
    };
    const updateVisibility = () =>
      setTabVisible(document.visibilityState === "visible");

    const frame = requestAnimationFrame(() => {
      updateMotion();
      updateMobile();
      updateVisibility();
      try {
        const probe = document.createElement("canvas");
        setWebglReady(
          Boolean(probe.getContext("webgl2") || probe.getContext("webgl"))
        );
      } catch {
        setWebglReady(false);
      }
    });

    motionQuery.addEventListener("change", updateMotion);
    mobileQuery.addEventListener("change", updateMobile);
    document.addEventListener("visibilitychange", updateVisibility);

    return () => {
      cancelAnimationFrame(frame);
      motionQuery.removeEventListener("change", updateMotion);
      mobileQuery.removeEventListener("change", updateMobile);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, [rigRef]);

  return (
    <div
      aria-hidden="true"
      className="lighting-ambient pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Static fallback image when WebGL is unavailable or initializing */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-opacity duration-700 lg:justify-end lg:pr-[6vw] ${
          webglReady === true && sceneReady ? "opacity-0" : "opacity-65"
        }`}
      >
        <div className="relative aspect-square w-[19rem] overflow-hidden rounded-full [mask-image:radial-gradient(closest-side,black_62%,transparent_100%)] sm:w-[26rem] lg:w-[36rem]">
          <Image
            src="/images/hero-chrome.jpg"
            alt=""
            fill
            priority
            sizes="(max-width: 768px) 320px, 576px"
            className="object-cover object-center contrast-[1.06] brightness-[0.92]"
          />
        </div>
      </div>

      {/* Persistent WebGL Canvas */}
      {webglReady === true ? (
        <div
          className={`absolute inset-0 transition-opacity duration-500 ease-out ${
            sceneReady ? "opacity-100" : "opacity-0"
          }`}
        >
          <Canvas
            dpr={isMobile ? [1, 1.35] : [1, 2]}
            frameloop={tabVisible && !reducedMotion ? "always" : "demand"}
            camera={{ position: [-1.58, 0.04, 5.35], fov: 38 }}
            gl={{
              alpha: true,
              antialias: true,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.18,
            }}
            onCreated={({ gl }) => {
              requestAnimationFrame(() => setSceneReady(true));
              gl.domElement.addEventListener(
                "webglcontextlost",
                (event) => {
                  event.preventDefault();
                  setWebglReady(false);
                },
                { once: true }
              );
            }}
            style={{ background: "transparent" }}
          >
            <fog attach="fog" args={["#050506", 7.0, 13.0]} />
            <directionalLight
              position={[5, 6, 4]}
              intensity={2.35}
              color="#ffffff"
            />
            <directionalLight
              position={[-5, 2.5, -4]}
              intensity={1.65}
              color="#dce6f2"
            />
            <pointLight position={[0, -4, 2]} intensity={0.45} color="#71717a" />

            <CinematicCamera rigRef={rigRef} reducedMotion={reducedMotion} />
            <EvolvingStudioSculpture
              rigRef={rigRef}
              reducedMotion={reducedMotion}
            />
          </Canvas>
        </div>
      ) : null}
    </div>
  );
}
