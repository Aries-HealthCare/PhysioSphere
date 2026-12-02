"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  ORIGIN_MUMBAI,
  WORLD_LAND_DOTS,
  computeGeodesicArcPoints,
  isPointOnFrontHemisphere,
  latLonToVector3,
} from "@/lib/geo";
import { GLOBE_HUBS, PATHWAYS, type GlobeHub } from "@/data/pathways";

const GLOBE_RADIUS = 2.02;

interface LicensureGlobeSceneProps {
  activePathwayId: string;
  onSelectPathway: (pathwayId: string) => void;
  reducedMotion: boolean;
  isTouchDevice: boolean;
}

const atmosphereVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPositionNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPositionNormal = normalize((modelViewMatrix * vec4(position, 1.0)).xyz);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const atmosphereFragmentShader = `
  varying vec3 vNormal;
  varying vec3 vPositionNormal;
  void main() {
    float intensity = pow(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.8);
    vec3 cyanGlow = vec3(0.24, 0.82, 1.0);
    vec3 goldTint = vec3(0.95, 0.80, 0.46);
    vec3 col = mix(cyanGlow, goldTint, smoothstep(-0.85, -0.20, vNormal.y) * 0.42);
    gl_FragColor = vec4(col, clamp(intensity * 1.32, 0.0, 0.98));
  }
`;

function DotMatrixContinents() {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const { positions, colors } = useMemo(() => {
    const pos: [number, number, number][] = [];
    const cols: THREE.Color[] = [];
    const cyan = new THREE.Color("#4FD3FF");
    const paleIce = new THREE.Color("#9AE6FF");
    const warmGold = new THREE.Color("#F5DF9E");

    for (const [lat, lon] of WORLD_LAND_DOTS) {
      pos.push(latLonToVector3(lat, lon, GLOBE_RADIUS + 0.015));
      // Illuminate India/UAE/Europe/Australia hubs in radiant champagne-gold blending into electric cyan
      const nearHub =
        Math.hypot(lat - 21, lon - 70) < 26 ||
        Math.hypot(lat - 50, lon - 5) < 18 ||
        Math.hypot(lat + 26, lon - 138) < 16;
      if (nearHub) {
        cols.push(warmGold.clone().lerp(cyan, 0.24));
      } else {
        cols.push(cyan.clone().lerp(paleIce, ((lat + 60) % 25) / 34));
      }
    }
    return { positions: pos, colors: cols };
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    positions.forEach((p, idx) => {
      dummy.position.set(p[0], p[1], p[2]);
      dummy.lookAt(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
      mesh.setColorAt(idx, colors[idx]);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [positions, colors]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, positions.length]}
    >
      <circleGeometry args={[0.025, 6]} />
      <meshBasicMaterial side={THREE.DoubleSide} toneMapped={false} />
    </instancedMesh>
  );
}

function MeridianGrid() {
  const lines = useMemo(() => {
    const out: [number, number, number][][] = [];
    // Latitude rings
    for (const lat of [-45, -22.5, 0, 22.5, 45, 67.5]) {
      const pts: [number, number, number][] = [];
      for (let lon = -180; lon <= 180; lon += 6) {
        pts.push(latLonToVector3(lat, lon, GLOBE_RADIUS + 0.006));
      }
      out.push(pts);
    }
    // Longitude meridians
    for (let lon = -180; lon < 180; lon += 30) {
      const pts: [number, number, number][] = [];
      for (let lat = -84; lat <= 84; lat += 6) {
        pts.push(latLonToVector3(lat, lon, GLOBE_RADIUS + 0.006));
      }
      out.push(pts);
    }
    return out;
  }, []);

  return (
    <group>
      {lines.map((pts, i) => (
        <Line
          key={i}
          points={pts}
          color="#38BDF8"
          lineWidth={0.6}
          transparent
          opacity={0.14}
        />
      ))}
    </group>
  );
}

function GeodesicArc({
  hub,
  isActive,
  reducedMotion,
}: {
  hub: GlobeHub;
  isActive: boolean;
  reducedMotion: boolean;
}) {
  const pulseRef = useRef<THREE.Mesh>(null);
  const points = useMemo(
    () =>
      computeGeodesicArcPoints(
        ORIGIN_MUMBAI.lat,
        ORIGIN_MUMBAI.lon,
        hub.lat,
        hub.lon,
        GLOBE_RADIUS + 0.02,
        48,
        isActive ? 0.56 : 0.42
      ),
    [hub.lat, hub.lon, isActive]
  );

  const offset = useMemo(
    () => Math.abs((hub.lat * 17 + hub.lon * 13) % 100) / 100,
    [hub.lat, hub.lon]
  );

  useFrame(({ clock }) => {
    if (!pulseRef.current) return;
    if (reducedMotion) {
      const mid = points[Math.floor(points.length * 0.5)];
      pulseRef.current.position.set(mid[0], mid[1], mid[2]);
      return;
    }
    const speed = isActive ? 0.34 : 0.18;
    const t = (clock.getElapsedTime() * speed + offset) % 1;
    const idx = Math.min(points.length - 1, Math.floor(t * (points.length - 1)));
    const p = points[idx];
    pulseRef.current.position.set(p[0], p[1], p[2]);
  });

  return (
    <group>
      <Line
        points={points}
        color={isActive ? "#F7E4AD" : "#E5C16C"}
        lineWidth={isActive ? 2.4 : 1.1}
        transparent
        opacity={isActive ? 0.95 : 0.36}
      />
      <mesh ref={pulseRef}>
        <sphereGeometry args={[isActive ? 0.048 : 0.028, 12, 12]} />
        <meshBasicMaterial
          color={isActive ? "#FFF4D2" : "#38BDF8"}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function DestinationBeacon({
  hub,
  isActive,
  onSelect,
  reducedMotion,
}: {
  hub: GlobeHub;
  isActive: boolean;
  onSelect: () => void;
  reducedMotion: boolean;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const pos = useMemo(
    () => latLonToVector3(hub.lat, hub.lon, GLOBE_RADIUS + 0.03),
    [hub.lat, hub.lon]
  );

  const quaternion = useMemo(() => {
    const dir = new THREE.Vector3(...pos).normalize();
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    return q;
  }, [pos]);

  useFrame(({ clock }) => {
    if (!ringRef.current || reducedMotion) return;
    const pulse = 1 + Math.sin(clock.getElapsedTime() * 3.2) * (isActive ? 0.35 : 0.18);
    ringRef.current.scale.setScalar(pulse);
  });

  return (
    <group position={pos} quaternion={quaternion}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[isActive ? 0.07 : 0.048, 16, 16]} />
        <meshBasicMaterial
          color={isActive ? "#FFF2C2" : "#38BDF8"}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={ringRef}>
        <ringGeometry args={[isActive ? 0.095 : 0.068, isActive ? 0.135 : 0.092, 24]} />
        <meshBasicMaterial
          color={isActive ? "#E5C16C" : "#38BDF8"}
          side={THREE.DoubleSide}
          transparent
          opacity={isActive ? 0.92 : 0.55}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function AmbientStardust({ reducedMotion }: { reducedMotion: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const count = 160;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.85 + ((i * 73) % 100) * 0.018;
      const theta = i * 2.399963;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current && !reducedMotion) {
      pointsRef.current.rotation.y += delta * 0.025;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.028}
        color="#F5DF9E"
        transparent
        opacity={0.5}
        sizeAttenuation
      />
    </points>
  );
}

function GoldPedestalRings({ reducedMotion }: { reducedMotion: boolean }) {
  const haloRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (haloRef.current && !reducedMotion) {
      const pulse = 0.24 + Math.sin(clock.getElapsedTime() * 1.8) * 0.05;
      (haloRef.current.material as THREE.MeshBasicMaterial).opacity = pulse;
    }
  });

  return (
    <group position={[0, -2.26, 0]}>
      {/* Top luminous contact crown directly under globe */}
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.96, 1.06, 0.12, 64]} />
        <meshStandardMaterial
          color="#F7E4AD"
          emissive="#E5C16C"
          emissiveIntensity={0.45}
          metalness={0.88}
          roughness={0.2}
        />
      </mesh>
      {/* Middle brushed metallic gold tier */}
      <mesh position={[0, 0.01, 0]}>
        <cylinderGeometry args={[1.18, 1.28, 0.14, 64]} />
        <meshStandardMaterial
          color="#D4A645"
          emissive="#8F651A"
          emissiveIntensity={0.25}
          metalness={0.92}
          roughness={0.26}
        />
      </mesh>
      {/* Wide lower stepped plinth */}
      <mesh position={[0, -0.13, 0]}>
        <cylinderGeometry args={[1.38, 1.48, 0.14, 64]} />
        <meshStandardMaterial
          color="#C59638"
          emissive="#704B10"
          emissiveIntensity={0.2}
          metalness={0.9}
          roughness={0.28}
        />
      </mesh>
      {/* Glowing warm gold light ring recessed between tiers */}
      <mesh position={[0, 0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.98, 0.028, 16, 72]} />
        <meshBasicMaterial color="#FFF4CC" toneMapped={false} />
      </mesh>
      {/* Outer reflective cyan-gold reflection pool */}
      <mesh
        ref={haloRef}
        position={[0, -0.22, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.5, 1.72, 64]} />
        <meshBasicMaterial
          color="#38BDF8"
          side={THREE.DoubleSide}
          transparent
          opacity={0.22}
        />
      </mesh>
    </group>
  );
}

export function LicensureGlobeScene({
  activePathwayId,
  onSelectPathway,
  reducedMotion,
  isTouchDevice,
}: LicensureGlobeSceneProps) {
  const globeGroupRef = useRef<THREE.Group>(null);
  const mumbaiBeaconRef = useRef<THREE.Group>(null);
  const mumbaiBadgeRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const userDraggingRef = useRef(false);
  const idleTimerRef = useRef(0);
  const worldPosVec = useMemo(() => new THREE.Vector3(), []);
  const homeCamPos = useMemo(() => new THREE.Vector3(0, 0.2, 6.85), []);

  const activePathway = useMemo(
    () => PATHWAYS.find((p) => p.id === activePathwayId) ?? PATHWAYS[0],
    [activePathwayId]
  );

  // Target Y rotation so BOTH Mumbai origin and the selected destination hub shine prominently in front
  const targetRot = useMemo(() => {
    const focusLon = activePathway.lon * 0.46 + ORIGIN_MUMBAI.lon * 0.54;
    const focusLat = activePathway.lat * 0.38;
    const targetY = -((focusLon + 90) * Math.PI) / 180;
    const targetX = ((focusLat * Math.PI) / 180) * 0.48;
    return { x: targetX, y: targetY };
  }, [activePathway.lat, activePathway.lon]);

  const manualFocusRef = useRef(true);

  useEffect(() => {
    manualFocusRef.current = true;
    idleTimerRef.current = 0;
  }, [activePathwayId]);

  const mumbaiPos = useMemo(
    () => latLonToVector3(ORIGIN_MUMBAI.lat, ORIGIN_MUMBAI.lon, GLOBE_RADIUS + 0.04),
    []
  );

  const atmosphereMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: atmosphereVertexShader,
        fragmentShader: atmosphereFragmentShader,
        blending: THREE.AdditiveBlending,
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
      }),
    []
  );

  useFrame(({ camera }, delta) => {
    const group = globeGroupRef.current;
    if (!group) return;

    // Occlude Mumbai HTML badge whenever Mumbai rotates behind the sphere
    if (mumbaiBeaconRef.current && mumbaiBadgeRef.current) {
      mumbaiBeaconRef.current.getWorldPosition(worldPosVec);
      const visible = isPointOnFrontHemisphere(
        [worldPosVec.x, worldPosVec.y, worldPosVec.z],
        [camera.position.x, camera.position.y, camera.position.z],
        [0, 0.28, 0]
      );
      mumbaiBadgeRef.current.style.opacity = visible ? "1" : "0";
    }

    if (userDraggingRef.current) {
      manualFocusRef.current = false;
      return;
    }

    if (manualFocusRef.current) {
      // Smoothly return camera toward canonical +Z viewpoint so OrbitControls and targetRot stay in sync
      camera.position.lerp(homeCamPos, Math.min(1, delta * 3.8));
      controlsRef.current?.update();

      // Smoothly slerp to the chosen pathway orientation
      const shortestDeltaY =
        Math.atan2(
          Math.sin(targetRot.y - group.rotation.y),
          Math.cos(targetRot.y - group.rotation.y)
        );
      group.rotation.y += shortestDeltaY * Math.min(1, delta * 3.4);
      group.rotation.x += (targetRot.x - group.rotation.x) * Math.min(1, delta * 3.4);

      if (
        Math.abs(shortestDeltaY) < 0.015 &&
        Math.abs(targetRot.x - group.rotation.x) < 0.015
      ) {
        idleTimerRef.current += delta;
        if (idleTimerRef.current > 3.2 && !reducedMotion) {
          manualFocusRef.current = false;
        }
      }
    } else if (!reducedMotion) {
      group.rotation.y += delta * 0.11;
    }
  });

  return (
    <>
      <ambientLight intensity={0.95} color="#d6eeff" />
      <directionalLight position={[5, 4, 6]} intensity={2.2} color="#fff0c8" />
      <pointLight position={[-5, 3, -2]} intensity={1.9} color="#38BDF8" />
      <pointLight position={[0, -3.2, 2.5]} intensity={1.55} color="#FFD66B" />

      <group position={[0, 0.24, 0]}>
        <group
          ref={globeGroupRef}
          rotation={[0.2, -((52 + 90) * Math.PI) / 180, 0]}
        >
          {/* Luminous Translucent Sapphire Core Sphere */}
          <mesh>
            <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
            <meshPhysicalMaterial
              color="#0A2E57"
              emissive="#072549"
              emissiveIntensity={0.95}
              roughness={0.22}
              metalness={0.35}
              clearcoat={0.92}
              clearcoatRoughness={0.16}
            />
          </mesh>

          <MeridianGrid />
          <DotMatrixContinents />

          {/* Mumbai Origin Hub Beacon & Glass Pill */}
          <group ref={mumbaiBeaconRef} position={mumbaiPos}>
            <mesh>
              <sphereGeometry args={[0.075, 16, 16]} />
              <meshBasicMaterial color="#FFF4CC" toneMapped={false} />
            </mesh>
            <Html
              position={[0.14, -0.16, 0.08]}
              center
              distanceFactor={7.5}
              style={{ pointerEvents: "none" }}
            >
              <div
                ref={mumbaiBadgeRef}
                className="whitespace-nowrap rounded-full border border-[#E5C16C]/70 bg-[#050D1A]/85 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#F5DF9E] shadow-lg backdrop-blur-md transition-opacity duration-200"
              >
                Mumbai
              </div>
            </Html>
          </group>

          {/* 7 Regional Beacons & Geodesic Flight Arcs serving all 9 pathways */}
          {GLOBE_HUBS.map((hub) => {
            const isActive = hub.hubId === activePathway.hubId;
            return (
              <React.Fragment key={hub.hubId}>
                <GeodesicArc
                  hub={hub}
                  isActive={isActive}
                  reducedMotion={reducedMotion}
                />
                <DestinationBeacon
                  hub={hub}
                  isActive={isActive}
                  reducedMotion={reducedMotion}
                  onSelect={() => onSelectPathway(hub.pathwayIds[0])}
                />
              </React.Fragment>
            );
          })}
        </group>

        {/* Fresnel Atmosphere Rim Halo */}
        <mesh material={atmosphereMaterial}>
          <sphereGeometry args={[GLOBE_RADIUS + 0.34, 64, 64]} />
        </mesh>

        {/* Dual Tilted Champagne-Gold & Cyan Orbital Light Rings */}
        <mesh rotation={[Math.PI / 2.45, 0.35, -0.22]}>
          <torusGeometry args={[GLOBE_RADIUS + 0.52, 0.011, 12, 120]} />
          <meshBasicMaterial color="#FFE5A0" transparent opacity={0.58} />
        </mesh>
        <mesh rotation={[Math.PI / 2.9, -0.45, 0.28]}>
          <torusGeometry args={[GLOBE_RADIUS + 0.62, 0.007, 12, 120]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.36} />
        </mesh>

        <GoldPedestalRings reducedMotion={reducedMotion} />
        <AmbientStardust reducedMotion={reducedMotion} />
      </group>

      {!isTouchDevice && (
        <OrbitControls
          ref={controlsRef}
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.07}
          rotateSpeed={0.55}
          minPolarAngle={Math.PI * 0.25}
          maxPolarAngle={Math.PI * 0.78}
          onStart={() => {
            userDraggingRef.current = true;
          }}
          onEnd={() => {
            userDraggingRef.current = false;
          }}
        />
      )}
    </>
  );
}
