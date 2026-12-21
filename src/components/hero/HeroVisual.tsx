"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { TerraceFallback } from "./TerraceFallback";

const TerraceScene = dynamic(() => import("./TerraceScene"), { ssr: false });

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

let capable: boolean | null = null;

/**
 * Decide once per page load whether this device should get the WebGL hill.
 * `?lite=1` forces the SVG. `?3d=1` skips the hardware hints and the
 * software-renderer check (for QA on GPU-less machines); reduced motion still wins.
 */
function canRender3D(): boolean {
  if (capable !== null) return capable;
  capable = false;
  try {
    const nav = navigator as NavigatorHints;
    const params = new URLSearchParams(location.search);
    if (params.has("lite")) return capable;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return capable;
    const force = params.has("3d");
    if (!force) {
      if (nav.connection?.saveData) return capable;
      if ((nav.hardwareConcurrency ?? 8) < 4) return capable;
      if ((nav.deviceMemory ?? 8) < 4) return capable;
    }
    const canvas = document.createElement("canvas");
    // A software rasteriser (SwiftShader, llvmpipe) reports a major performance
    // caveat; the hill would drop under the FPS guard anyway, after costing
    // seconds of main-thread time and a 250 kB download. Skip it up front.
    const opts = { failIfMajorPerformanceCaveat: !force };
    const gl = (canvas.getContext("webgl2", opts) ?? canvas.getContext("webgl", opts)) as
      | WebGLRenderingContext
      | null;
    if (gl && !force) {
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
      capable = !/swiftshader|llvmpipe|softpipe|software/i.test(renderer);
    } else {
      capable = Boolean(gl);
    }
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    capable = false;
  }
  return capable;
}

/** Resolve once the browser is idle after hydration, so three.js never competes with first paint. */
function useIdle(timeout = 1500) {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(() => setIdle(true), { timeout });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(() => setIdle(true), 300);
    return () => clearTimeout(id);
  }, [timeout]);
  return idle;
}

const noopSubscribe = () => () => {};

export function HeroVisual() {
  const wants3D = useSyncExternalStore(noopSubscribe, canRender3D, () => false);
  const [lowPerf, setLowPerf] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const idle = useIdle();
  const box = useRef<HTMLDivElement>(null);

  // Stop rendering frames while the hero is off screen.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), {
      rootMargin: "80px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const show3D = wants3D && !lowPerf && idle;

  return (
    <div ref={box} className="hero-visual" data-mode={show3D && ready ? "3d" : "svg"}>
      <TerraceFallback className="hero-visual__svg" />
      {show3D && (
        <TerraceScene
          active={active}
          onReady={() => setReady(true)}
          onLowPerf={() => setLowPerf(true)}
        />
      )}
    </div>
  );
}
