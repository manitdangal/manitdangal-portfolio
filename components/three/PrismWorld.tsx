"use client";

import { Edges, MeshTransmissionMaterial } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { sceneState, type Tier } from "@/lib/scene";

const ENTRY = new THREE.Vector3(-0.74, 0.3, 0);
const SOURCE = new THREE.Vector3(-22, -3.1, 0);

const spectrumFrag = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  varying vec2 vUv;
  vec3 spectrum(float v) {
    vec3 r = vec3(1.0, 0.2, 0.36), o = vec3(1.0, 0.6, 0.04), y = vec3(1.0, 0.84, 0.04);
    vec3 g = vec3(0.19, 0.82, 0.35), b = vec3(0.04, 0.52, 1.0), p = vec3(0.75, 0.35, 0.95);
    float x = v * 5.0;
    vec3 c = mix(r, o, smoothstep(0.3, 0.7, x));
    c = mix(c, y, smoothstep(1.3, 1.7, x));
    c = mix(c, g, smoothstep(2.3, 2.7, x));
    c = mix(c, b, smoothstep(3.3, 3.7, x));
    c = mix(c, p, smoothstep(4.3, 4.7, x));
    return c;
  }
  void main() {
    float u = vUv.x, v = 1.0 - vUv.y;
    float a = smoothstep(0.0, 0.015, u) * pow(1.0 - u, 1.3);
    a *= smoothstep(0.0, 0.08, v) * smoothstep(1.0, 0.92, v);
    float shimmer = 0.82 + 0.18 * sin(u * 46.0 - uTime * 2.6 + v * 7.0);
    gl_FragColor = vec4(spectrum(v) * 2.4 * shimmer * (1.0 + uPulse * 0.45), a);
  }
`;
const basicVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export function PrismWorld({ tier }: { tier: Tier }) {
  const prism = useRef<THREE.Group>(null!);
  const glass = useRef<THREE.Material | null>(null);
  const pulse = useRef<THREE.Mesh>(null!);
  const pulseMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(1.7, 1.7, 1.9),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );
  const fan = useRef<THREE.Group>(null!);
  const beam = useRef<THREE.Group>(null!);

  const fanGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([0, 0.07, 0, 0, -0.07, 0, 24, 2.2, 0, 24, -3.4, 0], 3),
    );
    g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 1, 1, 0], 2));
    g.setIndex([0, 1, 2, 2, 1, 3]);
    return g;
  }, []);

  const fanMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uPulse: { value: 0 } },
        vertexShader: basicVert,
        fragmentShader: spectrumFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );

  const wedgeGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([-0.74, 0.3, 0, 0.7, 0.38, 0, 0.78, 0.22, 0], 3));
    return g;
  }, []);

  const nebula = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const blob = (x: number, y: number, r: number, col: string) => {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, col);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 256, 256);
    };
    blob(150, 120, 120, "rgba(70,60,200,0.55)");
    blob(90, 160, 90, "rgba(150,50,190,0.35)");
    blob(190, 90, 70, "rgba(40,110,220,0.3)");
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  const shell = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vV;
          void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
        fragmentShader: /* glsl */ `varying vec3 vN; varying vec3 vV;
          void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
            gl_FragColor = vec4(mix(vec3(0.5,0.45,1.0), vec3(1.0), f) * (0.05 + f * 0.9), 1.0); }`,
      }),
    [],
  );

  const white = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5, 5), toneMapped: false }), []);
  const halo = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#cfd4ff",
        transparent: true,
        opacity: 0.07,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [],
  );

  const beamLen = SOURCE.distanceTo(ENTRY);
  const beamAngle = Math.atan2(ENTRY.y - SOURCE.y, ENTRY.x - SOURCE.x);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const { pointerX: px, pointerY: py } = sceneState;
    const k = 1 - Math.exp(-dt * 3);
    prism.current.rotation.y += (px * 0.5 + Math.sin(t * 0.35) * 0.1 - prism.current.rotation.y) * k;
    prism.current.rotation.x += (-py * 0.22 - prism.current.rotation.x) * k;
    prism.current.position.y = Math.sin(t * 0.6) * 0.12;
    // The light bends with the mouse: beam and rainbow swing in opposition.
    fan.current.rotation.z += (-0.16 + py * 0.1 - px * 0.05 - fan.current.rotation.z) * k;
    beam.current.rotation.z += (beamAngle - py * 0.04 - beam.current.rotation.z) * k;
    fanMat.uniforms.uTime.value = t;

    // A packet of light travels down the beam; the rainbow swells as it lands.
    const phase = (t * 0.28) % 1;
    pulse.current.position.x = -beamLen + phase * beamLen;
    pulseMat.opacity = Math.sin(phase * Math.PI) ** 0.6 * 0.85;
    const d = Math.min(phase, 1 - phase);
    fanMat.uniforms.uPulse.value = Math.exp(-((d / 0.08) ** 2));
  });

  // The glass re-renders the whole scene for its refraction every frame. It
  // only skips that when its own material is hidden, so hide it whenever its
  // world is hidden. Priority -1 runs this before the glass's own frame hook.
  useFrame(() => {
    const m = glass.current;
    if (!m) return;
    let o: THREE.Object3D | null = prism.current;
    let shown = true;
    while (o) {
      if (!o.visible) {
        shown = false;
        break;
      }
      o = o.parent;
    }
    m.visible = shown;
  }, -1);

  return (
    <group>
      {/* The moon, lit from behind: a thin bright limb and a dark side. */}
      <mesh position={[-17, 9, -36]}>
        <sphereGeometry args={[9, 48, 48]} />
        <shaderMaterial
          vertexShader={
            /* glsl */ `varying vec3 vN; void main(){ vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`
          }
          fragmentShader={
            /* glsl */ `varying vec3 vN; void main(){ float d = max(dot(normalize(vN), normalize(vec3(-0.85, 0.45, -0.32))), 0.0); gl_FragColor = vec4(vec3(0.9, 0.92, 1.0) * pow(d, 1.2) * 2.6 + vec3(0.02, 0.018, 0.04), 1.0); }`
          }
        />
      </mesh>

      {/* Nebula: gives the glass something to refract */}
      <mesh position={[3, 1, -20]}>
        <planeGeometry args={[60, 40]} />
        <meshBasicMaterial map={nebula} transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>

      {/* Incoming white beam */}
      <group ref={beam} position={ENTRY} rotation-z={beamAngle}>
        <mesh position={[-beamLen / 2, 0, 0]} material={white}>
          <boxGeometry args={[beamLen, 0.03, 0.03]} />
        </mesh>
        <mesh position={[-beamLen / 2, 0, 0]} material={halo}>
          <planeGeometry args={[beamLen, 0.14]} />
        </mesh>
        <mesh ref={pulse} material={pulseMat}>
          <boxGeometry args={[1.6, 0.05, 0.05]} />
        </mesh>
      </group>

      {/* Outgoing spectrum */}
      <group ref={fan} position={[0.74, 0.3, 0]}>
        <mesh geometry={fanGeo} material={fanMat} />
      </group>

      {/* The prism */}
      <group ref={prism}>
        {/* light spreading inside the glass */}
        <mesh geometry={wedgeGeo}>
          <meshBasicMaterial color={[1.6, 1.6, 1.8]} transparent opacity={0.3} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        {/* fresnel shell: bright rims so the glass reads against black space */}
        <mesh rotation-x={-Math.PI / 2} scale={1.002} material={shell}>
          <cylinderGeometry args={[1.7, 1.7, 1.5, 3, 1]} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2}>
          <cylinderGeometry args={[1.7, 1.7, 1.5, 3, 1]} />
          {tier === "high" ? (
            <MeshTransmissionMaterial
              ref={(m: unknown) => {
                glass.current = m as THREE.Material | null;
              }}
              samples={10}
              resolution={512}
              transmission={1}
              thickness={1.2}
              ior={1.45}
              chromaticAberration={0.35}
              anisotropicBlur={0.05}
              distortion={0}
              temporalDistortion={0}
              roughness={0.02}
              envMapIntensity={2.2}
              color="#eeeaff"
              backside={false}
            />
          ) : (
            <meshPhysicalMaterial
              color="#b9b4ff"
              transparent
              opacity={0.22}
              roughness={0.05}
              metalness={0.1}
              envMapIntensity={2}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          )}
          <Edges threshold={20} color="#ffffff" lineWidth={1.5} />
        </mesh>
      </group>
    </group>
  );
}
