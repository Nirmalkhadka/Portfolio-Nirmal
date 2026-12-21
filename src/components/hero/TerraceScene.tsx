"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { LEVELS, SEGMENTS, levelAt, terracePoint } from "./terrain";

const COLORS = {
  low: new THREE.Color("#7FB7C4"),
  high: new THREE.Color("#ECE4D0"),
  sun: new THREE.Color("#F4B23E"),
};

const vertexShader = /* glsl */ `
  attribute float aLevel;
  uniform float uTime;
  uniform float uProgress;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform vec3 uSunDir;
  varying float vLevel;
  varying float vLight;
  varying float vPulse;
  varying float vRise;

  void main() {
    float rise = clamp(uProgress * 1.6 - aLevel * 0.6, 0.0, 1.0);
    rise = rise * rise * (3.0 - 2.0 * rise);
    vec3 p = vec3(position.x, position.y * rise, position.z);

    vec3 outward = normalize((modelMatrix * vec4(position.x, 0.0, position.z, 0.0)).xyz);
    vLight = max(dot(outward, uSunDir), 0.0);
    vLevel = aLevel;
    vRise = rise;
    // Irrigation: a bright band that flows downhill, terrace by terrace.
    vPulse = pow(0.5 + 0.5 * sin(aLevel * 11.0 + uTime * 1.1), 10.0);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (7.0 / -mv.z);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uLow;
  uniform vec3 uHigh;
  uniform vec3 uSun;
  uniform float uAlpha;
  uniform float uIsPoints;
  varying float vLevel;
  varying float vLight;
  varying float vPulse;
  varying float vRise;

  void main() {
    if (uIsPoints > 0.5) {
      vec2 c = gl_PointCoord - 0.5;
      if (dot(c, c) > 0.25) discard;
    }
    vec3 color = mix(uLow, uHigh, smoothstep(0.0, 0.9, vLevel));
    color = mix(color, uSun, vLight * vLight * 0.85);
    color += vPulse * 0.35 * uLow;
    float alpha = uAlpha * (0.28 + 0.72 * vLight + vPulse * 0.5) * vRise;
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

function buildGeometry(step: number, segmentsAsLines: boolean) {
  const positions: number[] = [];
  const levels: number[] = [];
  const indices: number[] = [];
  let vertex = 0;
  for (let i = 0; i < LEVELS; i++) {
    const level = levelAt(i);
    const ringStart = vertex;
    for (let s = 0; s < SEGMENTS; s += step) {
      const theta = (s / SEGMENTS) * Math.PI * 2;
      positions.push(...terracePoint(theta, level));
      levels.push(level);
      vertex++;
    }
    if (segmentsAsLines) {
      const count = vertex - ringStart;
      for (let k = 0; k < count; k++) indices.push(ringStart + k, ringStart + ((k + 1) % count));
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("aLevel", new THREE.Float32BufferAttribute(levels, 1));
  if (segmentsAsLines) geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}

function makeMaterial(isPoints: boolean, alpha: number, size: number) {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uPixelRatio: { value: 1 },
      uSize: { value: size },
      uAlpha: { value: alpha },
      uIsPoints: { value: isPoints ? 1 : 0 },
      uSunDir: { value: new THREE.Vector3(0.9, 0, 0.42).normalize() },
      uLow: { value: COLORS.low },
      uHigh: { value: COLORS.high },
      uSun: { value: COLORS.sun },
    },
  });
}

const sunVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const sunFragment = /* glsl */ `
  uniform vec3 uSun;
  uniform float uProgress;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float disk = smoothstep(0.36, 0.34, d);
    float glow = pow(max(1.0 - d, 0.0), 2.2) * 0.5;
    float a = min(disk + glow, 1.0) * uProgress;
    gl_FragColor = vec4(uSun, a);
    #include <colorspace_fragment>
  }
`;

type HillProps = { onLowPerf: () => void };

function Hill({ onLowPerf }: HillProps) {
  const group = useRef<THREE.Group>(null);
  const lineRef = useRef<THREE.LineSegments>(null);
  const pointRef = useRef<THREE.Points>(null);
  const sunRef = useRef<THREE.Mesh>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const perf = useRef({ frames: 0, elapsed: 0, done: false });

  // Fit the hill (about 9.7 world units wide) to whatever box the canvas gets.
  const viewport = useThree((s) => s.viewport);
  const fit = Math.min((viewport.width * 0.74) / 9.7, 0.66);
  const baseY = -viewport.height * 0.16;

  const { lines, points, lineMat, pointMat, sunMat } = useMemo(
    () => ({
      lines: buildGeometry(1, true),
      points: buildGeometry(3, false),
      lineMat: makeMaterial(false, 0.55, 0),
      pointMat: makeMaterial(true, 0.95, 2.6),
      sunMat: new THREE.ShaderMaterial({
        vertexShader: sunVertex,
        fragmentShader: sunFragment,
        transparent: true,
        depthWrite: false,
        uniforms: { uSun: { value: COLORS.sun }, uProgress: { value: 0 } },
      }),
    }),
    [],
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      lines.dispose();
      points.dispose();
      lineMat.dispose();
      pointMat.dispose();
      sunMat.dispose();
    };
  }, [lines, points, lineMat, pointMat, sunMat]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const progress = Math.min(t / 2.2, 1);
    for (const obj of [lineRef.current, pointRef.current]) {
      if (!obj) continue;
      const u = (obj.material as THREE.ShaderMaterial).uniforms;
      u.uTime.value = t;
      u.uProgress.value = progress;
      u.uPixelRatio.value = state.gl.getPixelRatio();
    }
    if (sunRef.current) {
      (sunRef.current.material as THREE.ShaderMaterial).uniforms.uProgress.value = Math.min(
        Math.max((t - 0.6) / 1.6, 0),
        1,
      );
    }

    const g = group.current;
    if (g) {
      const scroll = Math.min(window.scrollY / window.innerHeight, 1);
      g.rotation.y += delta * 0.06;
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, 0.08 + pointer.current.y * 0.08 + scroll * 0.25, 0.05);
      g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, -pointer.current.x * 0.05, 0.05);
      g.position.y = THREE.MathUtils.lerp(g.position.y, baseY - scroll * 0.6, 0.08);
    }

    // If the device can't hold ~30fps after the intro, hand over to the static fallback.
    const p = perf.current;
    if (!p.done && t > 0.8) {
      p.frames++;
      p.elapsed += delta;
      if (p.elapsed > 2.5) {
        p.done = true;
        if (p.frames / p.elapsed < 28) onLowPerf();
      }
    }
  });

  return (
    <>
      <mesh
        ref={sunRef}
        position={[viewport.width * 0.26, viewport.height * 0.27, -1]}
        scale={fit * 3.4}
        material={sunMat}
      >
        <planeGeometry args={[1, 1]} />
      </mesh>
      <group ref={group} position={[0, baseY, 0]} scale={fit}>
        <lineSegments ref={lineRef} geometry={lines} material={lineMat} />
        <points ref={pointRef} geometry={points} material={pointMat} />
      </group>
    </>
  );
}

type SceneProps = {
  active: boolean;
  onReady: () => void;
  onLowPerf: () => void;
};

export default function TerraceScene({ active, onReady, onLowPerf }: SceneProps) {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 1.2, 8.2], fov: 36, near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      onCreated={({ camera }) => {
        camera.lookAt(0, 0, 0);
        onReady();
      }}
      aria-hidden
    >
      <Hill onLowPerf={onLowPerf} />
    </Canvas>
  );
}
