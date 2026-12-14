"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import {
  REGISTRATION_SERVICE_SPHERES,
  type ServiceSphereMotif,
  type ServiceSphereSpec,
} from "@/data/registrationUniverse";

interface RegistrationUniverseSceneProps {
  selectedId: ServiceSphereMotif | null;
  onSelectSphere: (id: ServiceSphereMotif) => void;
  onCentralClick: () => void;
  reducedMotion: boolean;
  isTouchDevice: boolean;
}

const ROYAL_NAVY = "#0B2244";
const METALLIC_BLUE = "#28658A";
const SKY_BLUE = "#76C7DF";
const CHAMPAGNE_GOLD = "#D4AF70";
const LIGHT_GOLD = "#F2D99C";

function computeSatellitePosition(spec: ServiceSphereSpec): [number, number, number] {
  const rad = (spec.angleDeg * Math.PI) / 180;
  const rx = 3.55;
  const ry = 1.92;
  const rz = 0.72;
  return [
    Math.cos(rad) * rx,
    Math.sin(rad) * ry + spec.orbitYOffset * 0.25,
    Math.sin(rad) * rz - 0.15,
  ];
}

function ProceduralStudioEnv() {
  const { scene } = useThree();

  const envTex = useMemo(() => {
    const w = 128;
    const h = 64;
    const data = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++) {
      const v = y / (h - 1);
      for (let x = 0; x < w; x++) {
        const u = x / (w - 1);
        const idx = (y * w + x) * 4;
        // Soft midnight navy base with sky-blue horizon band and warm champagne gold key lights
        const skyBand = Math.exp(-Math.pow((v - 0.52) * 5.2, 2));
        const goldSpot1 = Math.exp(-Math.pow((u - 0.28) * 6, 2) - Math.pow((v - 0.76) * 5, 2));
        const goldSpot2 = Math.exp(-Math.pow((u - 0.78) * 7, 2) - Math.pow((v - 0.34) * 5, 2));

        const r = Math.min(255, Math.round(10 + skyBand * 55 + goldSpot1 * 212 + goldSpot2 * 150));
        const g = Math.min(255, Math.round(24 + skyBand * 130 + goldSpot1 * 175 + goldSpot2 * 130));
        const b = Math.min(255, Math.round(52 + skyBand * 185 + goldSpot1 * 110 + goldSpot2 * 95));

        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
    const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    const prev = scene.environment;
    scene.environment = envTex;
    return () => {
      scene.environment = prev;
      envTex.dispose();
    };
  }, [scene, envTex]);

  return null;
}

const centralGlowVertex = `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const centralGlowFragment = `
  varying vec3 vNormal;
  void main() {
    float rim = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.4);
    vec3 sky = vec3(0.46, 0.78, 0.87);
    vec3 gold = vec3(0.83, 0.69, 0.44);
    vec3 col = mix(sky, gold, smoothstep(-0.7, 0.6, vNormal.x) * 0.48);
    gl_FragColor = vec4(col, clamp(rim * 0.85, 0.0, 0.78));
  }
`;

function CentralRegistrationSphere({
  onClick,
  reducedMotion,
}: {
  onClick: () => void;
  reducedMotion: boolean;
}) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const coreGroupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (coreGroupRef.current && !reducedMotion) {
      coreGroupRef.current.rotation.y = t * 0.22;
      coreGroupRef.current.position.y = Math.sin(t * 0.9) * 0.05;
    }
    if (ring1Ref.current && !reducedMotion) {
      ring1Ref.current.rotation.z = t * 0.18;
      ring1Ref.current.rotation.x = 1.18 + Math.sin(t * 0.4) * 0.05;
    }
    if (ring2Ref.current && !reducedMotion) {
      ring2Ref.current.rotation.z = -t * 0.14;
      ring2Ref.current.rotation.y = t * 0.12;
    }
    if (ring3Ref.current && !reducedMotion) {
      ring3Ref.current.rotation.z = t * 0.09;
    }
    if (pulseRingRef.current && !reducedMotion) {
      const cycle = (t * 0.36) % 1;
      const scale = 1.05 + cycle * 2.1;
      pulseRingRef.current.scale.set(scale, scale, 1);
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - cycle) * 0.34;
    }
  });

  return (
    <group
      ref={coreGroupRef}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Core Photorealistic Royal-Navy Metallic Sphere */}
      <mesh>
        <sphereGeometry args={[1.02, 48, 48]} />
        <meshPhysicalMaterial
          color={ROYAL_NAVY}
          metalness={0.78}
          roughness={0.18}
          clearcoat={1}
          clearcoatRoughness={0.08}
          emissive="#09294D"
          emissiveIntensity={0.45}
        />
      </mesh>

      {/* Outer Translucent Crystal Glass Shell */}
      <mesh>
        <sphereGeometry args={[1.1, 48, 48]} />
        <meshPhysicalMaterial
          color="#1D4F7A"
          metalness={0.12}
          roughness={0.08}
          transparent
          opacity={0.38}
          clearcoat={1}
          clearcoatRoughness={0.05}
          reflectivity={0.95}
        />
      </mesh>

      {/* Soft Volumetric Rim Illumination */}
      <mesh scale={1.16}>
        <sphereGeometry args={[1.05, 40, 40]} />
        <shaderMaterial
          vertexShader={centralGlowVertex}
          fragmentShader={centralGlowFragment}
          transparent
          depthWrite={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Equator Gold Precision Collar */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.12, 0.022, 16, 80]} />
        <meshStandardMaterial color={CHAMPAGNE_GOLD} metalness={0.94} roughness={0.18} />
      </mesh>

      {/* Gyroscopic Orbital Gold Rings */}
      <mesh ref={ring1Ref} rotation={[1.18, 0.34, 0]}>
        <torusGeometry args={[1.42, 0.018, 16, 96]} />
        <meshStandardMaterial
          color={LIGHT_GOLD}
          metalness={0.92}
          roughness={0.16}
          emissive={CHAMPAGNE_GOLD}
          emissiveIntensity={0.22}
        />
      </mesh>

      <mesh ref={ring2Ref} rotation={[-0.92, -0.48, 0.4]}>
        <torusGeometry args={[1.64, 0.014, 16, 96]} />
        <meshStandardMaterial color={SKY_BLUE} metalness={0.75} roughness={0.22} emissive={SKY_BLUE} emissiveIntensity={0.28} />
      </mesh>

      <mesh ref={ring3Ref} rotation={[1.38, -0.15, 0.25]}>
        <torusGeometry args={[1.86, 0.01, 14, 96]} />
        <meshStandardMaterial color={CHAMPAGNE_GOLD} metalness={0.9} roughness={0.25} transparent opacity={0.7} />
      </mesh>

      {/* Stage 2 Expanding Outward Gold Pulse */}
      <mesh ref={pulseRingRef} rotation={[-Math.PI / 2.25, 0, 0]}>
        <ringGeometry args={[1.28, 1.35, 64]} />
        <meshBasicMaterial color={LIGHT_GOLD} transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function SatelliteSculpture({ motif, active }: { motif: ServiceSphereMotif; active: boolean }) {
  const spinRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (spinRef.current) {
      spinRef.current.rotation.y = clock.getElapsedTime() * (active ? 0.85 : 0.35);
    }
  });

  const goldMat = (
    <meshStandardMaterial
      color={active ? LIGHT_GOLD : CHAMPAGNE_GOLD}
      metalness={0.92}
      roughness={0.18}
      emissive={CHAMPAGNE_GOLD}
      emissiveIntensity={active ? 0.35 : 0.1}
    />
  );

  const blueMat = (
    <meshStandardMaterial
      color={SKY_BLUE}
      metalness={0.55}
      roughness={0.22}
      emissive={SKY_BLUE}
      emissiveIntensity={active ? 0.55 : 0.25}
    />
  );

  return (
    <group ref={spinRef}>
      {motif === "consultation" && (
        <group>
          <mesh position={[-0.12, 0.04, 0.28]}>
            <sphereGeometry args={[0.1, 18, 18]} />
            {goldMat}
          </mesh>
          <mesh position={[0.12, 0.04, 0.28]}>
            <sphereGeometry args={[0.1, 18, 18]} />
            {blueMat}
          </mesh>
          <mesh position={[0, 0.04, 0.26]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.24, 0.018, 12, 32]} />
            {goldMat}
          </mesh>
        </group>
      )}

      {motif === "career_guidance" && (
        <group position={[0, 0, 0.24]}>
          <mesh rotation={[Math.PI / 6, 0, 0]}>
            <octahedronGeometry args={[0.18, 0]} />
            {goldMat}
          </mesh>
          <mesh>
            <torusGeometry args={[0.25, 0.016, 12, 36]} />
            {blueMat}
          </mesh>
        </group>
      )}

      {motif === "country_guidance" && (
        <group>
          <mesh rotation={[0.4, 0, 0.3]}>
            <torusGeometry args={[0.48, 0.016, 12, 48]} />
            {goldMat}
          </mesh>
          <mesh rotation={[-0.5, 0.6, 0]}>
            <torusGeometry args={[0.46, 0.014, 12, 48]} />
            {blueMat}
          </mesh>
        </group>
      )}

      {motif === "credential_docs" && (
        <group position={[0, 0, 0.26]}>
          <mesh rotation={[0.1, 0, 0.08]}>
            <boxGeometry args={[0.26, 0.34, 0.05]} />
            <meshStandardMaterial color="#184170" metalness={0.65} roughness={0.2} />
          </mesh>
          <mesh position={[0.09, -0.1, 0.05]}>
            <cylinderGeometry args={[0.075, 0.075, 0.03, 24]} />
            {goldMat}
          </mesh>
        </group>
      )}

      {motif === "intl_mocks" && (
        <group position={[0, 0, 0.25]}>
          <mesh>
            <boxGeometry args={[0.34, 0.24, 0.04]} />
            <meshStandardMaterial color="#0A284E" metalness={0.7} roughness={0.18} />
          </mesh>
          <mesh position={[-0.08, -0.02, 0.035]}>
            <boxGeometry args={[0.05, 0.1, 0.03]} />
            {blueMat}
          </mesh>
          <mesh position={[0, 0.01, 0.035]}>
            <boxGeometry args={[0.05, 0.16, 0.03]} />
            {goldMat}
          </mesh>
          <mesh position={[0.08, -0.04, 0.035]}>
            <boxGeometry args={[0.05, 0.08, 0.03]} />
            {blueMat}
          </mesh>
        </group>
      )}

      {motif === "subject_mocks" && (
        <group>
          {[0, 1, 2].map((i) => {
            const a = (i * Math.PI * 2) / 3;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.34, Math.sin(a) * 0.2, 0.22]}>
                <boxGeometry args={[0.12, 0.12, 0.12]} />
                {i === 1 ? goldMat : blueMat}
              </mesh>
            );
          })}
        </group>
      )}

      {motif === "learning" && (
        <group position={[0, 0, 0.24]}>
          <mesh position={[0, -0.07, 0]} rotation={[0.15, 0.2, 0]}>
            <boxGeometry args={[0.3, 0.07, 0.22]} />
            <meshStandardMaterial color="#194B7A" metalness={0.55} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.02, 0.02]} rotation={[0.15, -0.1, 0]}>
            <boxGeometry args={[0.26, 0.06, 0.2]} />
            {goldMat}
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[0.1, Math.PI / 4, 0]}>
            <boxGeometry args={[0.22, 0.03, 0.22]} />
            {blueMat}
          </mesh>
        </group>
      )}

      {motif === "online_lectures" && (
        <group position={[0, 0, 0.26]}>
          <mesh>
            <torusGeometry args={[0.22, 0.02, 12, 40]} />
            {blueMat}
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 2]} position={[0.02, 0, 0.03]}>
            <coneGeometry args={[0.1, 0.18, 3]} />
            {goldMat}
          </mesh>
        </group>
      )}
    </group>
  );
}

function PathwayArcWithParticles({
  target,
  active,
  reducedMotion,
  phaseOffset,
}: {
  target: [number, number, number];
  active: boolean;
  reducedMotion: boolean;
  phaseOffset: number;
}) {
  const particleRef = useRef<THREE.Mesh>(null);

  const curve = useMemo(() => {
    const start = new THREE.Vector3(0, 0, 0);
    const end = new THREE.Vector3(...target);
    const mid = start.clone().lerp(end, 0.5);
    mid.y += 0.35;
    mid.z += 0.4;
    return new THREE.QuadraticBezierCurve3(start, mid, end);
  }, [target]);

  const points = useMemo(() => curve.getPoints(28), [curve]);

  useFrame(({ clock }) => {
    if (!particleRef.current || reducedMotion) return;
    const t = ((clock.getElapsedTime() * (active ? 0.55 : 0.24) + phaseOffset) % 1 + 1) % 1;
    const pos = curve.getPoint(t);
    particleRef.current.position.copy(pos);
  });

  return (
    <group>
      <Line
        points={points}
        color={active ? LIGHT_GOLD : SKY_BLUE}
        lineWidth={active ? 2.4 : 1.05}
        transparent
        opacity={active ? 0.92 : 0.42}
      />
      {!reducedMotion && (
        <mesh ref={particleRef}>
          <sphereGeometry args={[active ? 0.055 : 0.036, 10, 10]} />
          <meshBasicMaterial color={active ? LIGHT_GOLD : SKY_BLUE} />
        </mesh>
      )}
    </group>
  );
}

function AtmosphericParticles({ reducedMotion }: { reducedMotion: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 140;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 * 3.7;
      const r = 1.8 + ((i * 19) % 42) * 0.09;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = (((i * 29) % 40) - 20) * 0.14;
      arr[i * 3 + 2] = Math.sin(a) * r * 0.55 - 0.6;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (pointsRef.current && !reducedMotion) {
      pointsRef.current.rotation.y = clock.getElapsedTime() * 0.03;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={LIGHT_GOLD}
        size={0.042}
        transparent
        opacity={0.55}
        sizeAttenuation
      />
    </points>
  );
}

export function RegistrationUniverseScene({
  selectedId,
  onSelectSphere,
  onCentralClick,
  reducedMotion,
  isTouchDevice,
}: RegistrationUniverseSceneProps) {
  const ecosystemRef = useRef<THREE.Group>(null);
  const { pointer } = useThree();

  const satellitePositions = useMemo(
    () =>
      REGISTRATION_SERVICE_SPHERES.map((s) => ({
        spec: s,
        pos: computeSatellitePosition(s),
      })),
    []
  );

  useFrame(() => {
    if (!ecosystemRef.current || reducedMotion || isTouchDevice) return;
    // Gentle pointer parallax keeping all labels in stable readable zones
    const targetRotY = pointer.x * 0.08;
    const targetRotX = -pointer.y * 0.05;
    ecosystemRef.current.rotation.y = THREE.MathUtils.lerp(
      ecosystemRef.current.rotation.y,
      targetRotY,
      0.06
    );
    ecosystemRef.current.rotation.x = THREE.MathUtils.lerp(
      ecosystemRef.current.rotation.x,
      targetRotX,
      0.06
    );
  });

  return (
    <>
      <ProceduralStudioEnv />
      <ambientLight intensity={0.42} color="#B8D8F8" />
      <directionalLight position={[5, 6, 7]} intensity={2.1} color="#F7E6BC" />
      <pointLight position={[-5, -3, 4]} intensity={1.8} color={SKY_BLUE} distance={18} />
      <pointLight position={[0, 0, 2.5]} intensity={1.1} color={CHAMPAGNE_GOLD} distance={8} />

      <AtmosphericParticles reducedMotion={reducedMotion} />

      <group ref={ecosystemRef}>
        {/* Inclined Elliptical Gold Orbital Tracks */}
        <mesh rotation={[Math.PI / 2 - 0.56, 0, 0]} scale={[1.82, 1.04, 1]}>
          <torusGeometry args={[1.95, 0.01, 12, 128]} />
          <meshStandardMaterial
            color={CHAMPAGNE_GOLD}
            metalness={0.9}
            roughness={0.22}
            transparent
            opacity={0.58}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2 - 0.42, 0.14, 0]} scale={[1.95, 1.12, 1]}>
          <torusGeometry args={[1.95, 0.006, 12, 128]} />
          <meshStandardMaterial
            color={METALLIC_BLUE}
            metalness={0.78}
            roughness={0.25}
            transparent
            opacity={0.45}
          />
        </mesh>

        {/* Central Registration Sphere */}
        <CentralRegistrationSphere onClick={onCentralClick} reducedMotion={reducedMotion} />

        {/* 8 Connecting Pathways + Individually Crafted 3D Satellites */}
        {satellitePositions.map(({ spec, pos }, idx) => {
          const isSelected = selectedId === spec.id;
          const dimmed = selectedId !== null && !isSelected;
          const targetScale = isSelected ? 1.2 : dimmed ? 0.9 : 1;

          return (
            <group key={spec.id}>
              <PathwayArcWithParticles
                target={pos}
                active={isSelected}
                reducedMotion={reducedMotion}
                phaseOffset={idx / 8}
              />
              <group
                position={pos}
                scale={targetScale}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  if (!isTouchDevice) onSelectSphere(spec.id);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSphere(spec.id);
                }}
              >
                <mesh>
                  <sphereGeometry args={[0.36, 32, 32]} />
                  <meshPhysicalMaterial
                    color={isSelected ? "#164072" : ROYAL_NAVY}
                    metalness={0.72}
                    roughness={0.18}
                    clearcoat={1}
                    clearcoatRoughness={0.08}
                    emissive={isSelected ? METALLIC_BLUE : "#081C38"}
                    emissiveIntensity={isSelected ? 0.65 : 0.25}
                  />
                </mesh>
                <mesh rotation={[Math.PI / 2.4, idx * 0.35, 0]}>
                  <torusGeometry args={[0.42, 0.014, 12, 48]} />
                  <meshStandardMaterial
                    color={isSelected ? LIGHT_GOLD : CHAMPAGNE_GOLD}
                    metalness={0.92}
                    roughness={0.18}
                    emissive={CHAMPAGNE_GOLD}
                    emissiveIntensity={isSelected ? 0.45 : 0.12}
                  />
                </mesh>
                <SatelliteSculpture motif={spec.id} active={isSelected} />
              </group>
            </group>
          );
        })}
      </group>
    </>
  );
}
