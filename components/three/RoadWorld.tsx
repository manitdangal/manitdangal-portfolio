"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mulberry32, type Tier } from "@/lib/scene";

const ROAD_W = 2.3;
const tmpM = new THREE.Matrix4();
const tmpV = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();
const tmpS = new THREE.Vector3();
const Y = new THREE.Vector3(0, 1, 0);

/** A stylised live map for the rescue dashboard (no third-party map imagery). */
function mapTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0a1220";
  g.fillRect(0, 0, 1024, 640);
  const rnd = mulberry32(21);
  g.strokeStyle = "rgba(90,130,200,0.18)";
  g.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.ellipse(300 + rnd() * 400, 200 + rnd() * 240, 120 + i * 46, 70 + i * 30, rnd(), 0, Math.PI * 2);
    g.stroke();
  }
  g.strokeStyle = "#2a6cff";
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(0, 520);
  g.bezierCurveTo(260, 420, 420, 620, 1024, 470);
  g.stroke();
  g.strokeStyle = "#e9ecf5";
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(60, 90);
  g.bezierCurveTo(300, 180, 380, 330, 560, 300);
  g.bezierCurveTo(720, 276, 760, 140, 980, 190);
  g.stroke();
  g.lineWidth = 3;
  g.strokeStyle = "rgba(233,236,245,0.5)";
  g.beginPath();
  g.moveTo(560, 300);
  g.lineTo(620, 560);
  g.moveTo(300, 190);
  g.lineTo(190, 400);
  g.stroke();
  // pin
  for (let r = 3; r > 0; r--) {
    g.strokeStyle = `rgba(255,69,58,${0.25 * r})`;
    g.lineWidth = 4;
    g.beginPath();
    g.arc(560, 300, 22 + (4 - r) * 26, 0, Math.PI * 2);
    g.stroke();
  }
  g.fillStyle = "#ff453a";
  g.beginPath();
  g.arc(560, 300, 18, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#ff453a";
  g.fillRect(0, 0, 1024, 70);
  g.fillStyle = "#fff";
  g.font = "700 38px monospace";
  g.fillText("ACCIDENT ALERT  ·  LIVE LOCATION", 30, 48);
  g.strokeStyle = "rgba(255,255,255,0.5)";
  g.lineWidth = 4;
  g.strokeRect(2, 2, 1020, 636);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function RoadWorld({ tier }: { tier: Tier }) {
  const dashes = useRef<THREE.InstancedMesh>(null!);
  const posts = useRef<THREE.InstancedMesh>(null!);
  const rocks = useRef<THREE.InstancedMesh>(null!);
  const pulses = useRef<THREE.InstancedMesh>(null!);
  const rings = useRef<(THREE.Mesh | null)[]>([]);
  const hazard = useRef<THREE.MeshBasicMaterial>(null!);
  const map = useRef<THREE.Group>(null!);
  const rockCount = tier === "high" ? 46 : 22;

  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-13, 0.9, -7),
        new THREE.Vector3(-7, 0.6, -2.5),
        new THREE.Vector3(-1.5, 0.2, 1.8),
        new THREE.Vector3(4, 0, 2.6),
        new THREE.Vector3(9, -0.3, 0.4),
        new THREE.Vector3(14, -0.6, -4),
      ]),
    [],
  );

  /** Road ribbon plus the cliff face that drops away from its outer edge. */
  const { roadGeo, cliffGeo } = useMemo(() => {
    const N = 80;
    const road: number[] = [];
    const cliff: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= N; i++) {
      const p = curve.getPoint(i / N);
      const tan = curve.getTangent(i / N);
      const side = new THREE.Vector3().crossVectors(Y, tan).normalize();
      const inner = p.clone().addScaledVector(side, ROAD_W / 2);
      const outer = p.clone().addScaledVector(side, -ROAD_W / 2);
      road.push(inner.x, inner.y, inner.z, outer.x, outer.y, outer.z);
      cliff.push(outer.x, outer.y, outer.z, outer.x - side.x * 2.5, outer.y - 9, outer.z - side.z * 2.5);
      if (i < N) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
    }
    const mk = (arr: number[]) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    };
    return { roadGeo: mk(road), cliffGeo: mk(cliff) };
  }, [curve]);

  const busT = 0.5;
  const bus = useMemo(() => {
    const p = curve.getPoint(busT);
    const tan = curve.getTangent(busT);
    const side = new THREE.Vector3().crossVectors(Y, tan).normalize();
    // Half off the outer edge, slewed across the lane.
    const pos = p.clone().addScaledVector(side, -ROAD_W * 0.42);
    return { pos, yaw: Math.atan2(-tan.z, tan.x) - 0.5 };
  }, [curve]);

  const mapTex = useMemo(() => mapTexture(), []);

  useEffect(() => {
    let n = 0;
    for (let i = 2; i < 40; i += 2) {
      const u = i / 40;
      const p = curve.getPoint(u);
      const tan = curve.getTangent(u);
      tmpQ.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tan);
      tmpM.compose(p.setY(p.y + 0.02), tmpQ, tmpS.set(1, 1, 1));
      dashes.current.setMatrixAt(n++, tmpM);
    }
    dashes.current.count = n;
    dashes.current.instanceMatrix.needsUpdate = true;

    n = 0;
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      if (Math.abs(u - busT) < 0.07) continue; // the bus went through the barrier here
      const p = curve.getPoint(u);
      const side = new THREE.Vector3().crossVectors(Y, curve.getTangent(u)).normalize();
      p.addScaledVector(side, -ROAD_W / 2 - 0.1).setY(p.y + 0.25);
      tmpM.compose(p, tmpQ.identity(), tmpS.set(1, 1, 1));
      posts.current.setMatrixAt(n++, tmpM);
    }
    posts.current.count = n;
    posts.current.instanceMatrix.needsUpdate = true;

    // Mountainside rising behind the road.
    const rnd = mulberry32(8);
    for (let i = 0; i < rockCount; i++) {
      const u = rnd();
      const p = curve.getPoint(u);
      const side = new THREE.Vector3().crossVectors(Y, curve.getTangent(u)).normalize();
      const out = 2.5 + rnd() * 9;
      p.addScaledVector(side, ROAD_W / 2 + out).setY(p.y + out * 0.75 - 1 + rnd() * 1.5);
      tmpQ.setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3));
      const s = 2 + rnd() * 3.2;
      tmpM.compose(p, tmpQ, tmpS.set(s, s * (0.8 + rnd() * 0.8), s));
      rocks.current.setMatrixAt(i, tmpM);
    }
    rocks.current.instanceMatrix.needsUpdate = true;
  }, [curve, rockCount]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    // GPS ping rippling out from the bus.
    rings.current.forEach((r, i) => {
      if (!r) return;
      const ph = (t * 0.45 + i / 3) % 1;
      r.scale.setScalar(0.6 + ph * 7);
      (r.material as THREE.MeshBasicMaterial).opacity = (1 - ph) * 0.9;
    });
    // Alert packets climbing the beam to the map.
    for (let i = 0; i < 10; i++) {
      const ph = (t * 0.6 + i / 10) % 1;
      tmpV.set(bus.pos.x, bus.pos.y + 1.5 + ph * 3.4, bus.pos.z);
      const s = 0.6 + Math.sin(ph * Math.PI) * 1.2;
      tmpM.compose(tmpV, tmpQ.identity(), tmpS.set(s, s, s));
      pulses.current.setMatrixAt(i, tmpM);
    }
    pulses.current.instanceMatrix.needsUpdate = true;
    // Hazard light: a soft pulse, not a strobe.
    const on = 0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(t * 3), 2);
    hazard.current.color.setRGB(6 * on, 2.6 * on, 0.2 * on);
    map.current.position.y = bus.pos.y + 6.6 + Math.sin(t * 0.8) * 0.12;
    map.current.rotation.y = -0.18 + Math.sin(t * 0.4) * 0.05;
  });

  return (
    <group>
      <mesh geometry={roadGeo}>
        <meshStandardMaterial color="#101016" roughness={0.85} metalness={0.1} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={cliffGeo}>
        <meshStandardMaterial color="#090912" roughness={1} side={THREE.DoubleSide} flatShading />
      </mesh>
      <instancedMesh ref={dashes} args={[undefined, undefined, 20]}>
        <boxGeometry args={[0.7, 0.01, 0.08]} />
        <meshBasicMaterial color={[1.3, 1.3, 1.2]} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={posts} args={[undefined, undefined, 32]}>
        <boxGeometry args={[0.1, 0.5, 0.1]} />
        <meshStandardMaterial color="#d8dbe6" roughness={0.4} metalness={0.6} emissive="#33363f" />
      </instancedMesh>
      <instancedMesh ref={rocks} args={[undefined, undefined, rockCount]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#0c0c18" roughness={1} flatShading />
      </instancedMesh>

      {/* The bus, stopped half over the edge */}
      <group position={bus.pos} rotation={[0.06, bus.yaw, -0.16]}>
        <RoundedBox args={[3.3, 1.25, 1.2]} radius={0.14} smoothness={3} position={[0, 0.9, 0]}>
          <meshStandardMaterial color="#1c3f9c" roughness={0.35} metalness={0.55} envMapIntensity={1.2} />
        </RoundedBox>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[3.32, 0.22, 1.22]} />
          <meshStandardMaterial color="#e9ecf5" roughness={0.4} metalness={0.4} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[-0.1, 1.12, s * 0.61]} rotation-y={s > 0 ? 0 : Math.PI}>
            <planeGeometry args={[2.6, 0.42]} />
            <meshBasicMaterial color={[2.2, 1.5, 0.7]} toneMapped={false} />
          </mesh>
        ))}
        <mesh position={[1.66, 1.1, 0]} rotation-y={Math.PI / 2}>
          <planeGeometry args={[1.0, 0.5]} />
          <meshBasicMaterial color={[1.4, 1.1, 0.7]} toneMapped={false} />
        </mesh>
        {[-0.42, 0.42].map((z) => (
          <group key={z} position={[1.67, 0.55, z]}>
            <mesh>
              <sphereGeometry args={[0.1, 12, 12]} />
              <meshBasicMaterial color={[7, 6.4, 5]} toneMapped={false} />
            </mesh>
            <mesh position={[2.6, -0.2, 0]} rotation-z={Math.PI / 2}>
              <coneGeometry args={[1.1, 5.2, 20, 1, true]} />
              <meshBasicMaterial color="#fff2cf" transparent opacity={0.05} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
        {[-0.5, 0.5].map((z) => (
          <mesh key={z} position={[-1.67, 0.6, z]}>
            <boxGeometry args={[0.04, 0.14, 0.2]} />
            <meshBasicMaterial ref={z < 0 ? hazard : undefined} color={[6, 2.6, 0.2]} toneMapped={false} />
          </mesh>
        ))}
        {[
          [-1.05, 0.62],
          [-1.05, -0.62],
          [1.05, 0.62],
          [1.05, -0.62],
        ].map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, 0.28, z]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.28, 0.28, 0.2, 18]} />
            <meshStandardMaterial color="#07070a" roughness={0.9} />
          </mesh>
        ))}
        {/* the module on the roof */}
        <mesh position={[0.4, 1.6, 0]}>
          <boxGeometry args={[0.4, 0.14, 0.3]} />
          <meshStandardMaterial color="#0c0d14" roughness={0.4} />
        </mesh>
        <mesh position={[0.4, 1.7, 0]}>
          <sphereGeometry args={[0.06, 10, 10]} />
          <meshBasicMaterial color={[8, 0.7, 0.5]} toneMapped={false} />
        </mesh>
      </group>

      {/* GPS ping */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(m) => {
            rings.current[i] = m;
          }}
          position={[bus.pos.x, bus.pos.y + 0.06, bus.pos.z]}
          rotation-x={-Math.PI / 2}
        >
          <ringGeometry args={[0.92, 1, 64]} />
          <meshBasicMaterial color={[5, 0.5, 0.4]} toneMapped={false} transparent depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Alert beam up to the rescue map */}
      <mesh position={[bus.pos.x, bus.pos.y + 3.2, bus.pos.z]}>
        <cylinderGeometry args={[0.03, 0.03, 3.6, 8]} />
        <meshBasicMaterial color={[6, 0.5, 0.35]} toneMapped={false} />
      </mesh>
      <mesh position={[bus.pos.x, bus.pos.y + 3.2, bus.pos.z]}>
        <cylinderGeometry args={[0.3, 0.3, 3.6, 16, 1, true]} />
        <meshBasicMaterial color="#ff453a" transparent opacity={0.07} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <instancedMesh ref={pulses} args={[undefined, undefined, 10]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshBasicMaterial color={[8, 1, 0.7]} toneMapped={false} />
      </instancedMesh>

      <group ref={map} position={[bus.pos.x + 0.4, bus.pos.y + 6.6, bus.pos.z]}>
        <mesh>
          <planeGeometry args={[5.2, 3.25]} />
          <meshBasicMaterial map={mapTex} toneMapped={false} transparent opacity={0.94} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}
