"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";

interface TiltRefProps {
  tiltRef: RefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}

/**
 * Generates a closed, organic liquid-metal TubeGeometry with sculpted radial swells.
 */
function createSculptedRibbonGeometry(
  pointsFn: (t: number) => THREE.Vector3,
  samples: number,
  tubularSegments: number,
  radialSegments: number,
  baseRadius: number,
  swellAmplitude: number,
  swellFreq: number
): THREE.TubeGeometry {
  const curvePoints: THREE.Vector3[] = [];
  for (let i = 0; i < samples; i++) {
    const t = (i / samples) * Math.PI * 2;
    curvePoints.push(pointsFn(t));
  }

  const curve = new THREE.CatmullRomCurve3(curvePoints, true, "catmullrom", 0.5);
  const geometry = new THREE.TubeGeometry(
    curve,
    tubularSegments,
    baseRadius,
    radialSegments,
    true
  );

  const pos = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  const uv = geometry.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i) * Math.PI * 2;
    const swell =
      swellAmplitude * Math.sin(u * swellFreq + 0.4) +
      swellAmplitude * 0.45 * Math.cos(u * (swellFreq + 2));

    const offset = baseRadius * swell;
    pos.setXYZ(
      i,
      pos.getX(i) + normal.getX(i) * offset,
      pos.getY(i) + normal.getY(i) * offset,
      pos.getZ(i) + normal.getZ(i) * offset
    );
  }

  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Builds a procedural studio softbox environment texture for high-contrast
 * chrome reflections without external HDR network requests.
 */
function useStudioEnvTexture(): THREE.Texture | null {
  const gl = useThree((state) => state.gl);
  const [envTexture, setEnvTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color("#030304");

    const addPanel = (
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

    // Overhead cool-white studio strip
    addPanel([4.5, 4.6, 4.9], [0, 6, 0], [Math.PI / 2, 0, 0], [10, 3.2, 1]);
    // Left cool-silver rim light
    addPanel([2.8, 3.1, 3.6], [-6, 1.5, 2], [0, Math.PI / 2.4, 0], [5, 7, 1]);
    // Right warm-ivory key accent
    addPanel([3.2, 3.0, 2.75], [6, 0.5, 1.5], [0, -Math.PI / 2.2, 0], [4, 6, 1]);
    // Subtle rear-top rim strip
    addPanel([2.2, 2.3, 2.5], [0, 4, -6], [0.4, 0, 0], [8, 2, 1]);
    // Subtle charcoal floor bounce
    addPanel([0.45, 0.48, 0.55], [0, -6, 0], [-Math.PI / 2, 0, 0], [12, 12, 1]);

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

function AbstractChromeForm({ tiltRef, reducedMotion }: TiltRefProps) {
  const groupRef = useRef<THREE.Group>(null);
  const envTexture = useStudioEnvTexture();

  const { primaryGeo, filamentGeo } = useMemo(() => {
    const primary = createSculptedRibbonGeometry(
      (t) =>
        new THREE.Vector3(
          0.92 * Math.sin(t) + 0.36 * Math.sin(2 * t + 0.65),
          0.8 * Math.cos(t) - 0.32 * Math.sin(3 * t),
          0.54 * Math.sin(2 * t) + 0.24 * Math.cos(3 * t - 0.45)
        ),
      160,
      200,
      36,
      0.21,
      0.38,
      3
    );

    const filament = createSculptedRibbonGeometry(
      (t) =>
        new THREE.Vector3(
          1.12 * Math.cos(t + 0.5) - 0.28 * Math.sin(2 * t),
          0.95 * Math.sin(t + 0.2) + 0.22 * Math.cos(3 * t),
          0.62 * Math.cos(2 * t - 0.3)
        ),
      140,
      160,
      24,
      0.048,
      0.28,
      4
    );

    return {
      primaryGeo: primary,
      filamentGeo: filament,
    };
  }, []);

  useEffect(() => {
    return () => {
      primaryGeo.dispose();
      filamentGeo.dispose();
    };
  }, [primaryGeo, filamentGeo]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group || reducedMotion) return;

    const elapsed = state.clock.elapsedTime;
    const clampedDelta = Math.min(delta, 0.05);
    const tilt = tiltRef.current;

    group.rotation.y += clampedDelta * 0.14;
    const targetX = Math.sin(elapsed * 0.32) * 0.1 - tilt.y * 0.24;
    const targetZ = Math.cos(elapsed * 0.26) * 0.07 + tilt.x * 0.2;

    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetX, 0.04);
    group.rotation.z = THREE.MathUtils.lerp(group.rotation.z, targetZ, 0.04);
    group.position.y = Math.sin(elapsed * 0.65) * 0.055;
  });

  return (
    <group ref={groupRef} rotation={[0.18, -0.35, 0.08]} scale={1.06}>
      <mesh geometry={primaryGeo}>
        <meshPhysicalMaterial
          color="#f4f5f7"
          metalness={1.0}
          roughness={0.055}
          clearcoat={1.0}
          clearcoatRoughness={0.03}
          envMap={envTexture}
          envMapIntensity={1.45}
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
          envMapIntensity={1.45}
        />
      </mesh>
    </group>
  );
}

function SculptureFallback() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-full [mask-image:radial-gradient(closest-side,black_64%,transparent_100%)]">
      <Image
        src="/images/hero-chrome.jpg"
        alt="Abstract liquid-metal chrome 3D sculpture"
        fill
        priority
        sizes="(max-width: 640px) 296px, (max-width: 1024px) 384px, 34vw"
        className="object-cover object-center contrast-[1.06] brightness-[0.98]"
      />
    </div>
  );
}

/**
 * Isolated transparent React Three Fiber canvas rendering the DAZAI Studios
 * abstract chrome sculpture with off-screen pause, WebGL fallback, and
 * seamless loading transition.
 */
export function HeroChromeSculpture({
  tiltRef,
}: {
  tiltRef: RefObject<{ x: number; y: number }>;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [isInView, setIsInView] = useState(true);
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
        const hasContext = Boolean(
          probe.getContext("webgl2") || probe.getContext("webgl")
        );
        setWebglReady(hasContext);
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
        ([entry]) => setIsInView(entry.isIntersecting),
        { threshold: 0.05 }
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

  if (webglReady !== true) {
    return (
      <div ref={wrapperRef} className="relative h-full w-full">
        <SculptureFallback />
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className="relative h-full w-full">
      {/* Keep fallback visible underneath until WebGL canvas paints */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          sceneReady ? "opacity-0" : "opacity-100"
        }`}
      >
        <SculptureFallback />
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
          camera={{ position: [0, 0, 4.3], fov: 38 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.1,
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
            position={[4, 5, 4]}
            intensity={1.8}
            color="#ffffff"
          />
          <directionalLight
            position={[-5, 2, -3]}
            intensity={1.1}
            color="#dbeafe"
          />
          <pointLight position={[0, -4, 2]} intensity={0.5} color="#71717a" />
          <AbstractChromeForm tiltRef={tiltRef} reducedMotion={reducedMotion} />
        </Canvas>
      </div>
    </div>
  );
}
