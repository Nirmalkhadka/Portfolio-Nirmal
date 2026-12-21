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

/** Decide once per page load whether this device should get the WebGL hill. */
function canRender3D(): boolean {
  if (capable !== null) return capable;
  capable = false;
  try {
    const nav = navigator as NavigatorHints;
    if (new URLSearchParams(location.search).has("lite")) return capable;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return capable;
    if (nav.connection?.saveData) return capable;
    if ((nav.hardwareConcurrency ?? 8) < 4) return capable;
    if ((nav.deviceMemory ?? 8) < 4) return capable;
    const canvas = document.createElement("canvas");
    capable = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    capable = false;
  }
  return capable;
}

const noopSubscribe = () => () => {};

export function HeroVisual() {
  const wants3D = useSyncExternalStore(noopSubscribe, canRender3D, () => false);
  const [lowPerf, setLowPerf] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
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

  const show3D = wants3D && !lowPerf;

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
