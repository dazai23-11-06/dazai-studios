import * as THREE from "three";

export interface ScrollRigState {
  /** 0..1 subtle scroll-linked dolly-in within the Hero section */
  heroDolly: number;
  /** 0 = Chapter 01 (Hero), 1 = Chapter 02 (About) */
  heroToAbout: number;
  /** 0..1 scroll progress within About before Capabilities */
  aboutExit: number;
  /** 0..3 scroll progress across Capabilities 01, 02, 03 */
  capabilitiesProgress: number;
  /** Active capability index (0, 1, 2) synced to scroll or user selection */
  activeCapability: number;
  /** Active hovered capability index (0, 1, 2) or null */
  hoveredCapability: number | null;
  /** 0..1 overall page scroll progress */
  overallProgress: number;
  /** Normalized pointer coordinates (-0.5..0.5) */
  pointerX: number;
  pointerY: number;
  /** Simplified rendering flag for small/touch viewports */
  isMobile: boolean;
}

export function createInitialRigState(): ScrollRigState {
  return {
    heroDolly: 0,
    heroToAbout: 0,
    aboutExit: 0,
    capabilitiesProgress: 0,
    activeCapability: 0,
    hoveredCapability: null,
    overallProgress: 0,
    pointerX: 0,
    pointerY: 0,
    isMobile: false,
  };
}

/**
 * Generates a closed, organic liquid-metal TubeGeometry with sculpted radial swells.
 */
export function createSculptedRibbonGeometry(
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
 * Generates a curved architectural chrome ribbon blade via vertex displacement
 * on a subdivided plane, producing crisp specular light sweeps.
 */
export function createCurvedBladeGeometry(
  width: number,
  height: number,
  bendX: number,
  twist: number
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, 40, 20);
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
