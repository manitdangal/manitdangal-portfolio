"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mulberry32, type Tier } from "@/lib/scene";

const BOARD_W = 15;
const BOARD_D = 10.5;

/** All traces merged into one mesh; a shader runs data pulses along them. */
function useTraces(count: number) {
  return useMemo(() => {
    const rnd = mulberry32(11);
    const pos: number[] = [];
    const along: number[] = [];
    const seed: number[] = [];
    const pads: [number, number][] = [];
    const dirs = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
      [0.7071, 0.7071],
      [-0.7071, 0.7071],
      [0.7071, -0.7071],
      [-0.7071, -0.7071],
    ];
    const w = 0.028;
    for (let p = 0; p < count; p++) {
      let x = (rnd() - 0.5) * (BOARD_W - 1.5);
      let z = (rnd() - 0.5) * (BOARD_D - 1.5);
      let d = Math.floor(rnd() * 4);
      let dist = 0;
      const s = rnd();
      pads.push([x, z]);
      const segs = 3 + Math.floor(rnd() * 4);
      for (let i = 0; i < segs; i++) {
        const len = 0.5 + rnd() * 2.4;
        const [dx, dz] = dirs[d];
        const nx = THREE.MathUtils.clamp(x + dx * len, -BOARD_W / 2 + 0.4, BOARD_W / 2 - 0.4);
        const nz = THREE.MathUtils.clamp(z + dz * len, -BOARD_D / 2 + 0.4, BOARD_D / 2 - 0.4);
        const l = Math.hypot(nx - x, nz - z);
        if (l > 0.05) {
          const px = (-(nz - z) / l) * w;
          const pz = ((nx - x) / l) * w;
          // two triangles
          pos.push(x + px, 0, z + pz, x - px, 0, z - pz, nx + px, 0, nz + pz);
          pos.push(nx + px, 0, nz + pz, x - px, 0, z - pz, nx - px, 0, nz - pz);
          along.push(dist, dist, dist + l, dist + l, dist, dist + l);
          for (let k = 0; k < 6; k++) seed.push(s);
          dist += l;
        }
        x = nx;
        z = nz;
        // turn 45° or 90°
        d = i % 2 === 0 ? 4 + Math.floor(rnd() * 4) : Math.floor(rnd() * 4);
      }
      pads.push([x, z]);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("aAlong", new THREE.Float32BufferAttribute(along, 1));
    geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
    return { geo, pads };
  }, [count]);
}

/** LED positions for the Dark Side of the Moon wall piece. */
function ledLayout() {
  const pts: { x: number; y: number; c: THREE.Color }[] = [];
  const white = new THREE.Color(1, 1, 1);
  const line = (ax: number, ay: number, bx: number, by: number, n: number, c: THREE.Color) => {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      pts.push({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t, c });
    }
  };
  line(-1.65, -0.32, -0.42, 0.02, 15, white);
  line(0, 0.78, 0.78, -0.57, 15, white);
  line(0.78, -0.57, -0.78, -0.57, 16, white);
  line(-0.78, -0.57, 0, 0.78, 15, white);
  const bands = ["#ff375f", "#ff9f0a", "#ffd60a", "#30d158", "#0a84ff", "#bf5af2"];
  bands.forEach((hex, i) => line(0.46 + i * 0.012, 0.05 - i * 0.035, 1.68, 0.02 - i * 0.14, 13, new THREE.Color(hex)));
  return pts;
}

const tmpM = new THREE.Matrix4();
const tmpC = new THREE.Color();

export function CircuitWorld({ tier }: { tier: Tier }) {
  const { geo, pads } = useTraces(tier === "high" ? 90 : 45);
  const leds = useMemo(() => ledLayout(), []);
  const ledMesh = useRef<THREE.InstancedMesh>(null!);
  const padMesh = useRef<THREE.InstancedMesh>(null!);
  const pinMesh = useRef<THREE.InstancedMesh>(null!);
  const blink = useRef<THREE.InstancedMesh>(null!);

  const traceMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        side: THREE.DoubleSide,
        vertexShader: /* glsl */ `
          attribute float aAlong; attribute float aSeed;
          varying float vAlong; varying float vSeed;
          void main() { vAlong = aAlong; vSeed = aSeed;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; varying float vAlong; varying float vSeed;
          void main() {
            float f = fract(vAlong * 0.11 - uTime * (0.18 + vSeed * 0.22) + vSeed * 9.0);
            float head = pow(f, 18.0);
            vec3 base = mix(vec3(0.0, 0.32, 0.26), vec3(0.75, 0.55, 0.12), step(0.8, vSeed));
            vec3 hot = mix(vec3(0.35, 1.0, 0.85), vec3(1.0, 0.85, 0.4), step(0.8, vSeed));
            gl_FragColor = vec4(base * 0.75 + hot * head * 5.0, 1.0);
          }`,
      }),
    [],
  );

  const chipLabel = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#9da3ad";
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#2b2f36";
    g.font = "bold 72px monospace";
    g.textAlign = "center";
    g.fillText("ESP32", 256, 120);
    g.font = "30px monospace";
    g.fillText("WROOM · 2.4 GHz", 256, 180);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  useEffect(() => {
    pads.forEach(([x, z], i) => {
      tmpM.makeTranslation(x, 0.012, z);
      padMesh.current.setMatrixAt(i, tmpM);
    });
    padMesh.current.instanceMatrix.needsUpdate = true;

    let n = 0;
    for (const sx of [-1.18, 1.18]) {
      for (let i = 0; i < 19; i++) {
        tmpM.makeTranslation(1.6 + sx, 0.2, -2.0 + i * 0.22);
        pinMesh.current.setMatrixAt(n++, tmpM);
      }
    }
    pinMesh.current.instanceMatrix.needsUpdate = true;

    leds.forEach((p, i) => {
      tmpM.makeTranslation(p.x, p.y, 0.08);
      ledMesh.current.setMatrixAt(i, tmpM);
    });
    ledMesh.current.instanceMatrix.needsUpdate = true;

    const rnd = mulberry32(5);
    for (let i = 0; i < 14; i++) {
      tmpM.makeTranslation((rnd() - 0.5) * 12, 0.05, (rnd() - 0.5) * 8);
      blink.current.setMatrixAt(i, tmpM);
    }
    blink.current.instanceMatrix.needsUpdate = true;
  }, [pads, leds]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    traceMat.uniforms.uTime.value = t;

    // Light travels left to right through the LED prism, holds, then restarts.
    const head = ((t * 0.32) % 1.5) * 2.6 - 0.25;
    leds.forEach((p, i) => {
      const xn = (p.x + 1.65) / 3.33;
      const lit = xn < head ? 1 : 0.06;
      const flash = Math.exp(-Math.pow((xn - head) * 7, 2)) * 2.5;
      tmpC.copy(p.c).multiplyScalar(0.25 + (lit + flash) * 2.2);
      ledMesh.current.setColorAt(i, tmpC);
    });
    if (ledMesh.current.instanceColor) ledMesh.current.instanceColor.needsUpdate = true;

    for (let i = 0; i < 14; i++) {
      // Smooth breathing instead of hard on/off blinking.
      const on = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * (0.6 + (i % 5) * 0.25) + i * 2.1));
      tmpC.setRGB(i % 3 === 0 ? 3 * on : 0.2 * on, 2.6 * on, i % 3 === 1 ? 3 * on : 0.6 * on);
      blink.current.setColorAt(i, tmpC);
    }
    if (blink.current.instanceColor) blink.current.instanceColor.needsUpdate = true;
  });

  const chips: [number, number, number, number][] = [
    [-3.2, 2.4, 1.5, 1.5],
    [-5.4, -0.4, 1.1, 1.9],
    [4.9, 3.1, 1.3, 1.0],
    [5.2, -2.9, 1.7, 1.2],
    [-1.6, -3.4, 1.0, 1.0],
    [-5.6, 3.6, 0.9, 0.9],
  ];
  const caps: [number, number][] = [
    [3.9, 0.4],
    [4.5, 1.2],
    [-2.3, 0.2],
    [-0.4, 3.6],
    [-3.9, -2.6],
    [6.2, 0.2],
  ];

  return (
    <group>
      {/* The board */}
      <mesh position={[0, -0.16, 0]}>
        <boxGeometry args={[BOARD_W, 0.3, BOARD_D]} />
        <meshStandardMaterial color="#03130f" roughness={0.42} metalness={0.35} envMapIntensity={0.8} />
      </mesh>
      <mesh geometry={geo} material={traceMat} position={[0, 0.004, 0]} />
      <instancedMesh ref={padMesh} args={[undefined, undefined, pads.length]}>
        <cylinderGeometry args={[0.07, 0.07, 0.02, 10]} />
        <meshStandardMaterial color="#e8c15a" metalness={1} roughness={0.3} />
      </instancedMesh>

      {/* ESP32 dev board */}
      <group position={[1.6, 0, 0.3]}>
        <mesh position={[0, 0.07, 0]}>
          <boxGeometry args={[2.7, 0.12, 4.8]} />
          <meshStandardMaterial color="#090a10" roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.3, -0.75]}>
          <boxGeometry args={[2.0, 0.34, 2.1]} />
          <meshStandardMaterial color="#c5c9d2" roughness={0.22} metalness={1} envMapIntensity={1.6} />
        </mesh>
        <mesh position={[0, 0.475, -0.75]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[1.7, 0.85]} />
          <meshStandardMaterial map={chipLabel} roughness={0.35} metalness={0.8} />
        </mesh>
        {/* antenna meander */}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[-0.7 + i * 0.35, 0.135, -2.1]}>
            <boxGeometry args={[0.06, 0.012, 0.42]} />
            <meshStandardMaterial color="#e8c15a" metalness={1} roughness={0.3} />
          </mesh>
        ))}
        {/* USB connector */}
        <mesh position={[0, 0.22, 2.2]}>
          <boxGeometry args={[0.8, 0.26, 0.6]} />
          <meshStandardMaterial color="#aeb3bd" roughness={0.3} metalness={1} />
        </mesh>
        {/* power LED */}
        <mesh position={[0.7, 0.15, 1.5]}>
          <boxGeometry args={[0.12, 0.06, 0.08]} />
          <meshBasicMaterial color={[6, 0.6, 0.4]} toneMapped={false} />
        </mesh>
      </group>
      <instancedMesh ref={pinMesh} args={[undefined, undefined, 38]} position={[0, 0, 0.3]}>
        <boxGeometry args={[0.09, 0.22, 0.09]} />
        <meshStandardMaterial color="#e8c15a" metalness={1} roughness={0.25} />
      </instancedMesh>

      {/* Other components */}
      {chips.map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, 0.11, z]}>
          <boxGeometry args={[w, 0.22, d]} />
          <meshStandardMaterial color="#0b0c12" roughness={0.35} metalness={0.5} />
        </mesh>
      ))}
      {caps.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.3, z]}>
          <cylinderGeometry args={[0.24, 0.24, 0.6, 20]} />
          <meshStandardMaterial color={i % 2 ? "#1a1c2b" : "#b9bdc8"} roughness={0.3} metalness={0.9} />
        </mesh>
      ))}
      <instancedMesh ref={blink} args={[undefined, undefined, 14]}>
        <boxGeometry args={[0.14, 0.07, 0.09]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* The LED prism wall piece */}
      <group position={[-4.4, 1.55, -2.4]} rotation-y={0.38}>
        <mesh>
          <boxGeometry args={[3.9, 2.5, 0.12]} />
          <meshStandardMaterial color="#04040a" roughness={0.3} metalness={0.6} />
        </mesh>
        <mesh position={[0, -1.4, -0.3]}>
          <boxGeometry args={[0.14, 0.4, 0.7]} />
          <meshStandardMaterial color="#111" roughness={0.5} metalness={0.5} />
        </mesh>
        <instancedMesh ref={ledMesh} args={[undefined, undefined, leds.length]}>
          <sphereGeometry args={[0.034, 8, 8]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
      </group>
    </group>
  );
}
