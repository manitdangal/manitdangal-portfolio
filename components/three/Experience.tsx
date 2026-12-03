"use client";

import { Environment, Lightformer, Sparkles, Stars } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, ChromaticAberration, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RING_RADIUS, STATIONS, WORLDS, mulberry32, sceneState, type Tier } from "@/lib/scene";
import { CircuitWorld } from "./CircuitWorld";
import { FarmWorld } from "./FarmWorld";
import { PhonesWorld } from "./PhonesWorld";
import { PrismWorld } from "./PrismWorld";
import { RoadWorld } from "./RoadWorld";

const worldAngle = (i: number) => (i / WORLDS.length) * Math.PI * 2;
const worldCenter = (i: number) =>
  new THREE.Vector3(Math.sin(worldAngle(i)) * RING_RADIUS, 0, Math.cos(worldAngle(i)) * RING_RADIUS);

/** Station camera poses converted from world-local to scene space. */
const POSES = STATIONS.map((s) => {
  const i = WORLDS.indexOf(s.world);
  const rot = new THREE.Euler(0, worldAngle(i), 0);
  const c = worldCenter(i);
  return {
    pos: new THREE.Vector3(...s.pos).applyEuler(rot).add(c),
    look: new THREE.Vector3(...s.look).applyEuler(rot).add(c),
    side: s.side,
    world: i,
  };
});

/** Ambient particles per world: dust in the light, sparks, fireflies, mist, glints. */
const AMBIENT: { count: number; scale: [number, number, number]; position: [number, number, number]; size: number; speed: number; color: string }[] = [
  { count: 140, scale: [14, 8, 8], position: [0, 0, 0], size: 2.2, speed: 0.25, color: "#cfd4ff" },
  { count: 120, scale: [15, 4, 10], position: [0, 2.2, 0], size: 2.4, speed: 0.4, color: "#5dffd9" },
  { count: 160, scale: [22, 5, 14], position: [0, 1.5, 0], size: 3, speed: 0.35, color: "#d8ff6a" },
  { count: 150, scale: [26, 9, 14], position: [0, 3.5, 0], size: 1.8, speed: 0.6, color: "#9fb4ff" },
  { count: 110, scale: [20, 9, 8], position: [0, 0, 2], size: 2.4, speed: 0.3, color: "#ff9be0" },
];

const tmpPos = new THREE.Vector3();
const tmpLook = new THREE.Vector3();
const tmpDir = new THREE.Vector3();
const tmpRight = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

/** Flies the camera between stations and hides worlds that are far away. */
function Rig({ worlds, onReady }: { worlds: React.RefObject<(THREE.Group | null)[]>; onReady: () => void }) {
  const { camera, gl, scene, size } = useThree();
  const look = useRef(POSES[0].look.clone());
  const compiled = useRef(false);
  const first = useRef(true);
  const flight = useRef(0);
  const introStart = useRef<number | null>(null);

  // Compile every material up front (all worlds visible) so that revealing a
  // world mid-flight never stalls a frame.
  useEffect(() => {
    let alive = true;
    gl.compileAsync(scene, camera).then(() => {
      if (!alive) return;
      compiled.current = true;
      onReady();
    });
    return () => {
      alive = false;
    };
  }, [gl, scene, camera, onReady]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = THREE.MathUtils.clamp(sceneState.station, 0, POSES.length - 1);
    const i = Math.min(Math.floor(s), POSES.length - 2);
    const a = POSES[i];
    const b = POSES[i + 1];
    // Dwell at each station, then ease across.
    const t = THREE.MathUtils.smootherstep(s - i, 0.12, 0.88);

    tmpPos.lerpVectors(a.pos, b.pos, t);
    tmpLook.lerpVectors(a.look, b.look, t);
    // 0 at a station, 1 mid-flight between two worlds.
    const travel = a.world !== b.world ? Math.sin(t * Math.PI) : 0;
    tmpPos.y += travel * 5;

    const aspect = size.width / size.height;
    const portrait = aspect < 1;
    const side = sceneState.sideOverride ?? THREE.MathUtils.lerp(a.side, b.side, t);

    // Portrait screens are narrow: pull back so the subject still fits.
    if (portrait) tmpPos.sub(tmpLook).multiplyScalar(1.45).add(tmpLook);

    tmpDir.subVectors(tmpLook, tmpPos);
    const dist = tmpDir.length();
    tmpRight.crossVectors(tmpDir.normalize(), UP).normalize();
    if (portrait) {
      // Lift the subject into the upper part of the screen, above the text.
      tmpLook.y -= dist * 0.2;
    } else {
      // Aim to one side so the subject shares the screen with the text column.
      tmpLook.addScaledVector(tmpRight, -side * dist * 0.2 * Math.min(1, aspect - 0.9));
    }

    // Intro: once the scene is ready, fly in from deep space over 3 seconds.
    if (compiled.current && introStart.current === null) introStart.current = state.clock.elapsedTime;
    const introP = introStart.current === null ? 0 : Math.min(1, (state.clock.elapsedTime - introStart.current) / 3);
    const intro = (1 - introP) ** 3;
    if (intro > 0.0005) {
      tmpPos.addScaledVector(tmpDir, -intro * 34);
      tmpPos.y += intro * 7;
    }

    // Mouse parallax.
    tmpPos.addScaledVector(tmpRight, sceneState.pointerX * 0.5);
    tmpPos.y += sceneState.pointerY * 0.3;

    if (first.current) {
      camera.position.copy(tmpPos);
      look.current.copy(tmpLook);
      first.current = false;
    } else {
      const k = 1 - Math.exp(-dt * 3.2);
      camera.position.lerp(tmpPos, k);
      look.current.lerp(tmpLook, k);
    }
    camera.lookAt(look.current);

    // Cinematic flight: widen the lens and bank into the turn between worlds.
    flight.current += (travel - flight.current) * (1 - Math.exp(-dt * 4));
    camera.rotateZ(flight.current * 0.14 * (i % 2 ? -1 : 1));
    const cam = camera as THREE.PerspectiveCamera;
    const warp = Math.max(flight.current, intro * 0.85);
    const fov = (portrait ? 52 : 38) + warp * 20;
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    sceneState.flight = warp;

    if (compiled.current) {
      worlds.current.forEach((g, w) => {
        if (!g) return;
        const d = camera.position.distanceTo(worldCenter(w));
        if (g.visible && d > RING_RADIUS * 0.86) g.visible = false;
        else if (!g.visible && d < RING_RADIUS * 0.78) g.visible = true;
      });
    }
  });

  return null;
}

/** Lens fringing that swells while the camera is in flight between worlds. */
function Aberration() {
  const offset = useMemo(() => new THREE.Vector2(0.0006, 0.0006), []);
  useFrame(() => offset.setScalar(0.0004 + sceneState.flight * 0.0012));
  return <ChromaticAberration offset={offset} radialModulation={false} modulationOffset={0} />;
}

const IDQ = new THREE.Quaternion();
const wM = new THREE.Matrix4();
const wV = new THREE.Vector3();
const wS = new THREE.Vector3();

/**
 * Warp-speed star streaks that ride with the camera. Invisible while parked;
 * they stretch and rush past during flights between worlds and the intro.
 * Kept below the bloom threshold so they never glow or flicker.
 */
function Warp({ count }: { count: number }) {
  const { camera } = useThree();
  const group = useRef<THREE.Group>(null!);
  const mesh = useRef<THREE.InstancedMesh>(null!);
  const streaks = useMemo(() => {
    const r = mulberry32(42);
    return Array.from({ length: count }, () => ({ a: r() * Math.PI * 2, rad: 1.8 + r() * 7, z: -r() * 70, s: 0.6 + r() * 0.8 }));
  }, [count]);
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(0.72, 0.82, 1),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );

  useFrame((_, rawDt) => {
    group.current.position.copy(camera.position);
    group.current.quaternion.copy(camera.quaternion);
    const f = sceneState.flight;
    mat.opacity = Math.min(1, Math.max(0, f - 0.04) * 1.1) * 0.5;
    if (f < 0.04) return;
    const dt = Math.min(rawDt, 0.05);
    const len = 0.4 + f * 9;
    streaks.forEach((p, i) => {
      p.z += dt * (16 + f * 70) * p.s;
      if (p.z > 0) p.z -= 70;
      wV.set(Math.cos(p.a) * p.rad, Math.sin(p.a) * p.rad, p.z - len / 2);
      wM.compose(wV, IDQ, wS.set(1, 1, len));
      mesh.current.setMatrixAt(i, wM);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={group}>
      <instancedMesh ref={mesh} args={[undefined, mat, count]} frustumCulled={false}>
        <boxGeometry args={[0.018, 0.018, 1]} />
      </instancedMesh>
    </group>
  );
}

function Scene({ tier, onReady }: { tier: Tier; onReady: () => void }) {
  const worlds = useRef<(THREE.Group | null)[]>([]);
  const comps = useMemo(() => [PrismWorld, CircuitWorld, FarmWorld, RoadWorld, PhonesWorld], []);

  return (
    <>
      <color attach="background" args={["#03000f"]} />
      <Rig worlds={worlds} onReady={onReady} />

      <ambientLight intensity={0.35} color="#8f8cff" />
      <directionalLight position={[30, 40, 20]} intensity={0.9} color="#cfd4ff" />
      {/* One fixed light per world: a constant light count means no shader recompiles. */}
      {WORLDS.map((w, i) => {
        const c = worldCenter(i);
        const color = { prism: "#b9b4ff", circuit: "#3dffd2", farm: "#ff9a4a", road: "#6a8cff", phones: "#ff7bd5" }[w];
        return <pointLight key={w} position={[c.x, 7, c.z]} intensity={260} distance={34} decay={2} color={color} />;
      })}

      <Warp count={tier === "high" ? 320 : 140} />
      <Stars radius={120} depth={70} count={tier === "high" ? 4500 : 1500} factor={5} saturation={0.4} fade speed={0} />

      {/* Procedural studio environment: reflections without downloading an HDRI. */}
      <Environment resolution={tier === "high" ? 256 : 64} frames={1}>
        <color attach="background" args={["#05030f"]} />
        <Lightformer form="rect" intensity={6} position={[0, 6, -6]} scale={[14, 3, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={3} position={[-8, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 5, 1]} color="#8f8cff" />
        <Lightformer form="rect" intensity={3} position={[8, 0, 2]} rotation-y={-Math.PI / 2} scale={[8, 5, 1]} color="#ff7bd5" />
        <Lightformer form="ring" intensity={4} position={[0, -6, 4]} rotation-x={Math.PI / 2} scale={6} color="#3dffd2" />
      </Environment>

      {comps.map((World, i) => {
        const c = worldCenter(i);
        return (
          <group
            key={WORLDS[i]}
            ref={(g) => {
              worlds.current[i] = g;
            }}
            position={c}
            rotation-y={worldAngle(i)}
          >
            <World tier={tier} />
            <Sparkles
              count={tier === "high" ? AMBIENT[i].count : Math.round(AMBIENT[i].count / 3)}
              scale={AMBIENT[i].scale}
              position={AMBIENT[i].position}
              size={AMBIENT[i].size}
              speed={AMBIENT[i].speed}
              color={AMBIENT[i].color}
              opacity={0.9}
              noise={1.2}
            />
          </group>
        );
      })}

      {tier === "high" && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.32} luminanceThreshold={1.15} luminanceSmoothing={0.2} radius={0.55} />
          <Aberration />
          <Vignette offset={0.28} darkness={0.72} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </>
  );
}

export default function Experience({ tier, onReady }: { tier: Tier; onReady: () => void }) {
  // Fixed for the whole visit: changing it reallocates the canvas (a blank frame).
  const dpr = tier === "high" ? 1.6 : 1.15;
  const [active, setActive] = useState(true);

  // Stop rendering entirely while the tab is in the background.
  useEffect(() => {
    const onVis = () => setActive(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={dpr}
      gl={{ antialias: tier === "low", alpha: false, powerPreference: "high-performance", stencil: false }}
      camera={{ fov: 38, near: 0.1, far: 400, position: [0, 0.2, 10.5] }}
      style={{ pointerEvents: "none" }}
    >
      <Scene tier={tier} onReady={onReady} />
    </Canvas>
  );
}
