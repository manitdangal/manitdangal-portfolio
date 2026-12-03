"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";
import type { Tier } from "@/lib/scene";

const tmpM = new THREE.Matrix4();
const tmpV = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();
const tmpS = new THREE.Vector3(1, 1, 1);
const tmpE = new THREE.Euler();

/** A curved wall of vertical phone screens, each playing its own "clip". */
export function PhonesWorld({ tier }: { tier: Tier }) {
  const cols = tier === "high" ? 9 : 7;
  const rows = 3;
  const count = cols * rows;
  const bodies = useRef<THREE.InstancedMesh>(null!);
  const screens = useRef<THREE.InstancedMesh>(null!);

  const bodyGeo = useMemo(() => new RoundedBoxGeometry(1.2, 2.4, 0.1, 3, 0.09), []);
  const screenGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1.08, 2.26);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) seeds[i] = (Math.sin(i * 91.7) * 0.5 + 0.5) * 0.999;
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 1));
    return g;
  }, [count]);

  const screenMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: /* glsl */ `
          attribute float aSeed; varying vec2 vUv; varying float vSeed;
          void main() { vUv = uv; vSeed = aSeed;
            gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform float uTime; varying vec2 vUv; varying float vSeed;
          vec3 pal(float t) { return 0.5 + 0.5 * cos(6.2831 * (t + vec3(0.0, 0.33, 0.67))); }
          float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
          void main() {
            float t = uTime * (0.5 + vSeed * 0.5) + vSeed * 40.0;
            float cut = floor(t * 0.45);              // a new "shot" every couple of seconds
            float h = hash(cut + vSeed * 17.0);
            vec2 uv = vUv;
            // subject: a soft moving shape, like a talking head
            vec2 c = vec2(0.5 + 0.12 * sin(t * 0.9), 0.56 + 0.05 * cos(t * 1.4));
            float subj = smoothstep(0.34, 0.1, length((uv - c) * vec2(1.0, 0.55)));
            float body = smoothstep(0.5, 0.2, length((uv - vec2(c.x, 0.12)) * vec2(0.8, 0.6)));
            vec3 bg = pal(h) * (0.18 + 0.25 * uv.y);
            bg += 0.06 * sin(uv.y * 24.0 + t * 3.0 + uv.x * 6.0);
            vec3 col = mix(bg, pal(h + 0.4) * 1.1, max(subj, body * 0.8));
                        // caption block
            float words = step(0.5, hash(floor(uv.x * 9.0) + floor(t * 3.0)));
            float cap = step(0.16, uv.x) * step(uv.x, 0.84) * step(0.27, uv.y) * step(uv.y, 0.315);
            col = mix(col, vec3(2.4), cap * (0.55 + 0.45 * words));
            float cap2 = step(0.26, uv.x) * step(uv.x, 0.74) * step(0.215, uv.y) * step(uv.y, 0.255);
            col = mix(col, vec3(2.6, 2.2, 0.4), cap2);
            // side action buttons and progress bar
            float dots = 0.0;
            for (int i = 0; i < 4; i++) dots += smoothstep(0.035, 0.025, length((uv - vec2(0.9, 0.36 + float(i) * 0.09)) * vec2(1.0, 0.48)));
            col = mix(col, vec3(1.6), dots * 0.8);
            col = mix(col, vec3(3.0, 0.5, 0.9), step(uv.y, 0.012) * step(uv.x, fract(t * 0.12)));
            // rounded screen corners
            vec2 q = abs(uv - 0.5) * vec2(1.08, 2.26) - vec2(0.54, 1.13) + 0.08;
            float corner = step(length(max(q, 0.0)), 0.08);
            gl_FragColor = vec4(col * corner * 0.6, 1.0);
          }`,
      }),
    [],
  );

  useEffect(() => {
    const R = 10;
    let n = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const th = (c - (cols - 1) / 2) * 0.155;
        tmpV.set(Math.sin(th) * R, (r - 1) * 2.62 + (c % 2 ? 0.35 : -0.35), R - Math.cos(th) * R);
        tmpQ.setFromEuler(tmpE.set(0, -th, 0));
        tmpM.compose(tmpV, tmpQ, tmpS);
        bodies.current.setMatrixAt(n, tmpM);
        tmpM.setPosition(tmpV.x - Math.sin(th) * 0.056, tmpV.y, tmpV.z + Math.cos(th) * 0.056);
        screens.current.setMatrixAt(n, tmpM);
        n++;
      }
    }
    bodies.current.instanceMatrix.needsUpdate = true;
    screens.current.instanceMatrix.needsUpdate = true;
  }, [cols, rows]);

  const wall = useRef<THREE.Group>(null!);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    screenMat.uniforms.uTime.value = t;
    wall.current.position.y = Math.sin(t * 0.4) * 0.25;
    wall.current.rotation.y = Math.sin(t * 0.25) * 0.05;
  });

  return (
    <group ref={wall} position={[0, 0, -3]}>
      <instancedMesh ref={bodies} args={[bodyGeo, undefined, count]} frustumCulled={false}>
        <meshStandardMaterial color="#0a0a11" roughness={0.22} metalness={0.9} envMapIntensity={1.5} />
      </instancedMesh>
      <instancedMesh ref={screens} args={[screenGeo, screenMat, count]} frustumCulled={false} />
    </group>
  );
}
