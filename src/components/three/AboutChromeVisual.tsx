"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Generates a curved architectural chrome ribbon blade via vertex displacement
 * on a subdivided plane, producing crisp specular light sweeps.
 */
function createCurvedBladeGeometry(
  width: number,
  height: number,
  bendX: number,
  twist: number
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, 44, 24);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = x / (width * 0.5);
    const ny = y / (height * 0.5);

    const z =
      bendX * Math.cos(nx * Math.PI * 0.5) * 0.45 +
      twist * nx * ny * 0.38 +
      0.08 * Math.sin(nx * 2.4 + ny * 1.2);

    pos.setZ(i, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Procedural studio softbox environment tuned for architectural metallic blades.
 */
function useAboutStudioEnv(): THREE.Texture | null {
  const gl = useThree((state) => state.gl);
  const [envTexture, setEnvTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color("#040405");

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

    // High-contrast overhead and side studio softboxes
    addStrip([4.4, 4.5, 4.8], [0, 6, 1], [Math.PI / 2, 0, 0], [11, 2.8, 1]);
    addStrip([2.9, 3.1, 3.5], [-6, 1, 2], [0, Math.PI / 2.3, 0], [4.5, 7, 1]);
    addStrip([3.1, 2.95, 2.75], [6, 0, 1.5], [0, -Math.PI / 2.2, 0], [4, 6, 1]);
    addStrip([0.5, 0.52, 0.58], [0, -6, 0], [-Math.PI / 2, 0, 0], [12, 12, 1]);

    const renderTarget = pmrem.fromScene(envScene, 0.04);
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

function KineticMetallicInstallation({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const envTexture = useAboutStudioEnv();

  const { bladeA, bladeB, bladeC, ringGeo } = useMemo(() => {
    return {
      bladeA: createCurvedBladeGeometry(2.0, 0.62, 0.72, 0.55),
      bladeB: createCurvedBladeGeometry(1.7, 0.44, -0.64, -0.48),
      bladeC: createCurvedBladeGeometry(1.35, 0.3, 0.52, 0.35),
      ringGeo: new THREE.TorusGeometry(0.92, 0.022, 24, 120),
    };
  }, []);

  useEffect(() => {
    return () => {
      bladeA.dispose();
      bladeB.dispose();
      bladeC.dispose();
      ringGeo.dispose();
    };
  }, [bladeA, bladeB, bladeC, ringGeo]);

  useFrame((state) => {
    const group = groupRef.current;
    if (!group || reducedMotion) return;

    const t = state.clock.elapsedTime;
    group.rotation.y = -0.35 + Math.sin(t * 0.24) * 0.22;
    group.rotation.x = 0.22 + Math.cos(t * 0.19) * 0.06;
    group.position.y = Math.sin(t * 0.55) * 0.045;
  });

  return (
    <group ref={groupRef} rotation={[0.22, -0.35, -0.14]} scale={1.08}>
      {/* Primary polished chrome blade */}
      <mesh geometry={bladeA} position={[0, 0.14, 0.08]} rotation={[0.12, 0.2, -0.18]}>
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

      {/* Secondary counter-curved silver blade */}
      <mesh geometry={bladeB} position={[-0.08, -0.22, -0.1]} rotation={[-0.25, -0.32, 0.28]}>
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

      {/* Tertiary accent chrome sliver */}
      <mesh geometry={bladeC} position={[0.16, 0.44, -0.18]} rotation={[0.4, -0.15, -0.35]}>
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

      {/* Brushed graphite precision orbital ring */}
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
  );
}

function AboutVisualFallback() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center"
      style={{
        background:
          "radial-gradient(circle at 50% 48%, rgba(228,228,231,0.09) 0%, rgba(24,24,27,0.22) 38%, rgba(12,12,14,0) 70%)",
      }}
    >
      <div className="h-36 w-36 rounded-full border border-border-strong/50 bg-gradient-to-br from-foreground/15 via-muted/10 to-transparent blur-[1px]" />
    </div>
  );
}

/**
 * Isolated 3D metallic art installation for the About section with
 * off-screen pause, WebGL fallback, and reduced-motion support.
 */
export function AboutChromeVisual() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [hasEnteredView, setHasEnteredView] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(mediaQuery.matches);
    const updateVisibility = () =>
      setTabVisible(document.visibilityState === "visible");

    const frame = requestAnimationFrame(() => {
      updateMotion();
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

    mediaQuery.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);

    const node = wrapperRef.current;
    let observer: IntersectionObserver | undefined;
    if (node) {
      observer = new IntersectionObserver(
        ([entry]) => {
          setIsInView(entry.isIntersecting);
          if (entry.isIntersecting) {
            setHasEnteredView(true);
          }
        },
        { threshold: 0.05, rootMargin: "240px 0px" }
      );
      observer.observe(node);
    }

    return () => {
      cancelAnimationFrame(frame);
      mediaQuery.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
      observer?.disconnect();
    };
  }, []);

  if (webglReady !== true || !hasEnteredView) {
    return (
      <div ref={wrapperRef} className="relative h-full w-full">
        <AboutVisualFallback />
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className="relative h-full w-full">
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          sceneReady ? "opacity-0" : "opacity-100"
        }`}
      >
        <AboutVisualFallback />
      </div>

      <div
        className={`relative h-full w-full transition-opacity duration-500 ${
          sceneReady ? "opacity-100" : "opacity-0"
        }`}
      >
        <Canvas
          dpr={[1, 2]}
          frameloop={
            isInView && tabVisible && !reducedMotion ? "always" : "demand"
          }
          camera={{ position: [0, 0, 3.6], fov: 38 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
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
          <directionalLight
            position={[4, 4, 4]}
            intensity={1.7}
            color="#ffffff"
          />
          <directionalLight
            position={[-4, 1, -3]}
            intensity={1.0}
            color="#dbeafe"
          />
          <pointLight position={[0, -3, 2]} intensity={0.45} color="#71717a" />
          <KineticMetallicInstallation reducedMotion={reducedMotion} />
        </Canvas>
      </div>
    </div>
  );
}
