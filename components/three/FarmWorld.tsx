"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mulberry32, type Tier } from "@/lib/scene";

const TERRACES = 6;
const terraceY = (i: number) => -1.6 + i * 0.75;
const terraceZ = (i: number) => 3.4 - i * 2.7;

const PUMP = new THREE.Vector3(2.6, terraceY(1) + 0.35, terraceZ(1) + 0.3);
const PHONE = new THREE.Vector3(0.6, 3.1, 6.4);

const tmpM = new THREE.Matrix4();
const tmpV = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();
const tmpS = new THREE.Vector3();

/** The SMS conversation shown on the phone screen. */
function smsTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 1080;
  const g = c.getContext("2d")!;
  g.fillStyle = "#07080d";
  g.fillRect(0, 0, 512, 1080);
  g.fillStyle = "#12141d";
  g.fillRect(0, 0, 512, 150);
  g.fillStyle = "#e8e8f0";
  g.font = "600 40px sans-serif";
  g.textAlign = "center";
  g.fillText("Field Pump", 256, 96);
  const bubble = (x: number, y: number, w: number, h: number, fill: string) => {
    g.fillStyle = fill;
    g.beginPath();
    g.roundRect(x, y, w, h, 34);
    g.fill();
  };
  g.textAlign = "left";
  bubble(212, 250, 270, 96, "#30d158");
  g.fillStyle = "#03120a";
  g.font = "700 46px sans-serif";
  g.fillText("PUMP ON", 240, 314);
  bubble(30, 400, 330, 150, "#23263a");
  g.fillStyle = "#e8e8f0";
  g.font = "36px sans-serif";
  g.fillText("Pump is ON", 58, 458);
  g.fillText("Soil: moist", 58, 510);
  bubble(252, 610, 230, 96, "#30d158");
  g.fillStyle = "#03120a";
  g.font = "700 46px sans-serif";
  g.fillText("STATUS", 280, 674);
  g.fillStyle = "#1a1c28";
  bubble(30, 960, 452, 80, "#1a1c28");
  g.fillStyle = "#6b6f85";
  g.font = "32px sans-serif";
  g.fillText("Text message", 60, 1012);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function FarmWorld({ tier }: { tier: Tier }) {
  const crops = useRef<THREE.InstancedMesh>(null!);
  const water = useRef<THREE.InstancedMesh>(null!);
  const signal = useRef<THREE.InstancedMesh>(null!);
  const phone = useRef<THREE.Group>(null!);
  const cropCount = tier === "high" ? 1100 : 420;
  const waterCount = tier === "high" ? 70 : 36;
  const signalCount = 22;

  const screen = useMemo(() => smsTexture(), []);
  const curve = useMemo(
    () => new THREE.QuadraticBezierCurve3(PHONE.clone(), new THREE.Vector3(2.4, 5.4, 3.4), PUMP.clone().setY(PUMP.y + 0.6)),
    [],
  );

  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            float y = vUv.y;
            vec3 col = mix(vec3(1.0, 0.45, 0.12), vec3(0.62, 0.12, 0.42), smoothstep(0.0, 0.42, y));
            col = mix(col, vec3(0.12, 0.05, 0.3), smoothstep(0.35, 0.9, y));
            float a = (1.0 - smoothstep(0.25, 1.0, y)) * smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x);
            gl_FragColor = vec4(col * 1.25, a * 0.92);
          }`,
      }),
    [],
  );

  useEffect(() => {
    const rnd = mulberry32(3);
    for (let i = 0; i < cropCount; i++) {
      const t = 1 + Math.floor(rnd() * (TERRACES - 1));
      const w = 23 - t * 1.7;
      const row = Math.floor(rnd() * 5);
      tmpV.set((rnd() - 0.5) * (w - 1), terraceY(t) + 0.52, terraceZ(t) - 1 + row * 0.5 + (rnd() - 0.5) * 0.1);
      tmpQ.setFromEuler(new THREE.Euler((rnd() - 0.5) * 0.3, rnd() * 6, (rnd() - 0.5) * 0.3));
      const s = 0.7 + rnd() * 0.7;
      tmpM.compose(tmpV, tmpQ, tmpS.set(s, s, s));
      crops.current.setMatrixAt(i, tmpM);
    }
    crops.current.instanceMatrix.needsUpdate = true;
  }, [cropCount]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // Water arcs out of the pump and lands in the field.
    for (let i = 0; i < waterCount; i++) {
      const s = (i / waterCount + t * 0.55) % 1;
      const jitter = Math.sin(i * 12.9898) * 0.06;
      tmpV.set(PUMP.x - 0.55 - s * 2.2, PUMP.y + 0.35 + s * 1.2 - s * s * 2.4, PUMP.z + 0.25 + jitter + s * 0.5);
      const sc = 0.6 + (1 - s) * 0.7;
      tmpM.compose(tmpV, tmpQ.identity(), tmpS.set(sc, sc, sc));
      water.current.setMatrixAt(i, tmpM);
    }
    water.current.instanceMatrix.needsUpdate = true;

    // The SMS travelling from phone to pump.
    for (let i = 0; i < signalCount; i++) {
      const u = i / (signalCount - 1);
      curve.getPoint(u, tmpV);
      const pulse = Math.pow(Math.max(0, Math.sin((u - t * 0.5) * Math.PI * 2)), 6);
      const sc = 0.35 + pulse * 1.6;
      tmpM.compose(tmpV, tmpQ.identity(), tmpS.set(sc, sc, sc));
      signal.current.setMatrixAt(i, tmpM);
    }
    signal.current.instanceMatrix.needsUpdate = true;

    phone.current.position.y = PHONE.y + Math.sin(t * 0.9) * 0.14;
    phone.current.rotation.y = -0.2 + Math.sin(t * 0.5) * 0.12;
    phone.current.rotation.x = -0.08 + Math.sin(t * 0.7) * 0.04;
  });

  const mountains: [number, number, number, number][] = [
    [-13, -17, 9, 7],
    [-4, -20, 12, 9],
    [6, -18, 8, 8],
    [15, -16, 10, 7],
    [0, -14, 5, 6],
  ];

  return (
    <group>
      {/* Dusk sky and sun */}
      <mesh position={[0, 6, -24]} material={skyMat}>
        <planeGeometry args={[70, 30]} />
      </mesh>
      <mesh position={[5.2, 0.6, -23.5]}>
        <circleGeometry args={[2.6, 48]} />
        <meshBasicMaterial color={[5, 2.2, 0.7]} toneMapped={false} />
      </mesh>

      {/* Hills */}
      {mountains.map(([x, z, h, r], i) => (
        <mesh key={i} position={[x, h / 2 - 2.5, z]} rotation-y={i * 1.3}>
          <coneGeometry args={[r, h, 6, 1]} />
          <meshStandardMaterial color="#0c0920" roughness={1} flatShading />
        </mesh>
      ))}

      {/* Terraced field */}
      {Array.from({ length: TERRACES }, (_, i) => (
        <group key={i} position={[0, terraceY(i), terraceZ(i)]}>
          <mesh>
            <boxGeometry args={[23 - i * 1.7, 0.75, 3.3]} />
            <meshStandardMaterial color="#1c140c" roughness={1} />
          </mesh>
          <mesh position={[0, 0.39, 0]}>
            <boxGeometry args={[23 - i * 1.7 - 0.04, 0.04, 3.26]} />
            <meshStandardMaterial color={i === 0 ? "#0a1420" : "#14280f"} roughness={i === 0 ? 0.25 : 0.9} metalness={i === 0 ? 0.3 : 0} />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={crops} args={[undefined, undefined, cropCount]}>
        <coneGeometry args={[0.08, 0.42, 4, 1]} />
        <meshStandardMaterial color="#3f8f2a" roughness={0.8} emissive="#0d2a08" />
      </instancedMesh>

      {/* The pump */}
      <group position={PUMP}>
        <mesh>
          <cylinderGeometry args={[0.36, 0.36, 0.7, 24]} />
          <meshStandardMaterial color="#1f5fd8" roughness={0.35} metalness={0.6} />
        </mesh>
        <mesh position={[0.55, -0.05, 0]}>
          <boxGeometry args={[0.7, 0.5, 0.55]} />
          <meshStandardMaterial color="#2a2d38" roughness={0.4} metalness={0.8} />
        </mesh>
        <mesh position={[-0.45, 0.3, 0.2]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.09, 0.09, 0.6, 12]} />
          <meshStandardMaterial color="#9aa0ad" roughness={0.3} metalness={1} />
        </mesh>
        {/* relay box with status LED */}
        <mesh position={[0.55, 0.38, 0]}>
          <boxGeometry args={[0.36, 0.26, 0.3]} />
          <meshStandardMaterial color="#0c0d14" roughness={0.4} />
        </mesh>
        <mesh position={[0.55, 0.54, 0.08]}>
          <sphereGeometry args={[0.05, 10, 10]} />
          <meshBasicMaterial color={[0.6, 6, 1.2]} toneMapped={false} />
        </mesh>
      </group>
      <instancedMesh ref={water} args={[undefined, undefined, waterCount]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshBasicMaterial color={[0.7, 1.9, 3.4]} toneMapped={false} />
      </instancedMesh>

      {/* The SMS in flight */}
      <instancedMesh ref={signal} args={[undefined, undefined, signalCount]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshBasicMaterial color={[0.5, 3.4, 1.1]} toneMapped={false} />
      </instancedMesh>

      {/* The basic phone */}
      <group ref={phone} position={PHONE}>
        <RoundedBox args={[1.2, 2.45, 0.13]} radius={0.1} smoothness={4}>
          <meshStandardMaterial color="#0b0b12" roughness={0.25} metalness={0.8} envMapIntensity={1.4} />
        </RoundedBox>
        <mesh position={[0, 0, 0.07]}>
          <planeGeometry args={[1.06, 2.24]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
