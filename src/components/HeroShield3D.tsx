"use client";

import {
  Component,
  Suspense,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { Shield } from "lucide-react";

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function ShieldMesh({ pointer }: { pointer: { x: number; y: number } }) {
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const nodesRef = useRef<THREE.Group>(null);

  const shieldGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 1.55);
    shape.bezierCurveTo(0.85, 1.38, 1.25, 1.08, 1.25, 0.55);
    shape.bezierCurveTo(1.25, -0.35, 0.72, -1.15, 0, -1.62);
    shape.bezierCurveTo(-0.72, -1.15, -1.25, -0.35, -1.25, 0.55);
    shape.bezierCurveTo(-1.25, 1.08, -0.85, 1.38, 0, 1.55);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.08,
    });
    geo.center();
    return geo;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      const targetY = pointer.x * 0.45 + Math.sin(t * 0.7) * 0.14;
      const targetX = -pointer.y * 0.28 + Math.cos(t * 0.5) * 0.06;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY,
        delta * 3.5
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        delta * 3.5
      );
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.22;
      outerRingRef.current.rotation.x = Math.sin(t * 0.5) * 0.25 + 0.4;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * 0.35;
      innerRingRef.current.rotation.y = Math.cos(t * 0.4) * 0.35;
    }
    if (nodesRef.current) {
      nodesRef.current.rotation.y += delta * 0.45;
    }
  });

  return (
    <Float speed={1.8} rotationIntensity={0.25} floatIntensity={0.45}>
      <group ref={groupRef}>
        {/* Translucent Crimson Core */}
        <mesh geometry={shieldGeometry}>
          <meshPhysicalMaterial
            color="#6E0D25"
            emissive="#4A0718"
            emissiveIntensity={0.7}
            roughness={0.22}
            metalness={0.35}
            transparent
            opacity={0.86}
            clearcoat={1}
            clearcoatRoughness={0.18}
          />
        </mesh>

        {/* Burnished Gold Wireframe Overlay */}
        <mesh geometry={shieldGeometry} scale={[1.03, 1.03, 1.12]}>
          <meshStandardMaterial
            color="#DCAB6B"
            emissive="#DCAB6B"
            emissiveIntensity={0.35}
            wireframe
            transparent
            opacity={0.55}
          />
        </mesh>

        {/* Glowing Inner Emblem Octahedron */}
        <mesh position={[0, 0.08, 0.24]} scale={0.42}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color="#FFFFB3"
            emissive="#DCAB6B"
            emissiveIntensity={0.85}
            metalness={0.85}
            roughness={0.15}
          />
        </mesh>

        {/* Protective Field Orbital Rings */}
        <mesh ref={outerRingRef}>
          <torusGeometry args={[2.15, 0.022, 16, 90]} />
          <meshStandardMaterial
            color="#DCAB6B"
            emissive="#DCAB6B"
            emissiveIntensity={0.65}
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>

        <mesh ref={innerRingRef}>
          <torusGeometry args={[1.82, 0.014, 12, 80]} />
          <meshStandardMaterial
            color="#FFFFB3"
            emissive="#FFFFB3"
            emissiveIntensity={0.45}
            transparent
            opacity={0.65}
          />
        </mesh>

        {/* Orbiting Luminous Protective Nodes */}
        <group ref={nodesRef}>
          {[0, 1, 2, 3].map((idx) => {
            const angle = (idx * Math.PI) / 2;
            const r = 2.15;
            return (
              <mesh
                key={idx}
                position={[Math.cos(angle) * r, Math.sin(angle) * 0.5, Math.sin(angle) * r]}
              >
                <sphereGeometry args={[0.075, 16, 16]} />
                <meshStandardMaterial
                  color="#FFFFB3"
                  emissive="#FFFFB3"
                  emissiveIntensity={1.4}
                />
              </mesh>
            );
          })}
        </group>

        <Sparkles
          count={45}
          scale={4.8}
          size={2.2}
          speed={0.4}
          color="#FFFFB3"
          opacity={0.65}
        />
      </group>
    </Float>
  );
}

function ShieldFallback() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div className="absolute w-72 h-72 rounded-full bg-[#6E0D25]/40 blur-3xl animate-pulse" />
      <div className="relative w-56 h-56 rounded-full border border-[#DCAB6B]/40 flex items-center justify-center bg-[#14060A]/80 shadow-[0_0_60px_rgba(110,13,37,0.55)]">
        <div className="w-40 h-40 rounded-full border border-[#FFFFB3]/30 flex items-center justify-center animate-spin [animation-duration:18s]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FFFFB3] -translate-y-20 shadow-[0_0_12px_#FFFFB3]" />
        </div>
        <Shield className="w-20 h-20 text-[#DCAB6B] absolute drop-shadow-[0_0_24px_rgba(220,171,107,0.5)]" />
      </div>
    </div>
  );
}

const emptySubscribe = () => () => {};

function getWebGLSnapshot(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function HeroShield3D() {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const webglReady = useSyncExternalStore(
    emptySubscribe,
    getWebGLSnapshot,
    () => false
  );

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        setPointer({ x: nx, y: ny });
      }}
      onMouseLeave={() => setPointer({ x: 0, y: 0 })}
      className="relative w-full h-[380px] sm:h-[440px] lg:h-[500px] select-none"
    >
      {/* Ambient Deep Crimson + Gold Aura */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#6E0D25]/45 blur-[95px]" />
      </div>

      {webglReady ? (
        <CanvasErrorBoundary fallback={<ShieldFallback />}>
          <Suspense fallback={<ShieldFallback />}>
            <Canvas
              camera={{ position: [0, 0, 5.4], fov: 42 }}
              dpr={[1, 2]}
              gl={{ antialias: true, alpha: true }}
            >
              <ambientLight intensity={0.75} />
              <pointLight position={[4, 4, 5]} intensity={2.4} color="#FFFFB3" />
              <pointLight position={[-4, -3, 3]} intensity={1.8} color="#DCAB6B" />
              <spotLight position={[0, 5, 2]} intensity={2.2} color="#6E0D25" />
              <ShieldMesh pointer={pointer} />
            </Canvas>
          </Suspense>
        </CanvasErrorBoundary>
      ) : (
        <ShieldFallback />
      )}

      {/* Telemetry HUD corner badge */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full glass-regal text-[11px] font-mono-tech text-[#FFFFB3]/80 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-[#FFFFB3] animate-pulse" />
        <span>ACTIVE PROTECTIVE FIELD • MOVE CURSOR TO INSPECT</span>
      </div>
    </div>
  );
}
