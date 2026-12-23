import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { SceneErrorBoundary } from './SceneErrorBoundary';
import { useStore } from '../../context/StoreContext';

const ClassicAtelierCore: React.FC<{ isDark: boolean }> = ({ isDark }) => {
  const outerRing = useRef<THREE.Mesh>(null);
  const middleRing = useRef<THREE.Mesh>(null);
  const innerRing = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (outerRing.current) {
      outerRing.current.rotation.y += delta * 0.22;
      outerRing.current.rotation.x = Math.sin(t * 0.35) * 0.25 + 0.35;
    }
    if (middleRing.current) {
      middleRing.current.rotation.z -= delta * 0.28;
      middleRing.current.rotation.y = Math.cos(t * 0.3) * 0.4;
    }
    if (innerRing.current) {
      innerRing.current.rotation.x += delta * 0.36;
      innerRing.current.rotation.z = t * 0.16;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.15;
    }
  });

  const pearlColor = isDark ? '#1D1D24' : '#F2EDE4';
  const brassColor = isDark ? '#C9A86A' : '#9C7E4F';
  const accentColor = isDark ? '#8FA8FF' : '#1E3A8A';
  const inkRingColor = isDark ? '#EAE6DE' : '#141414';

  return (
    <Float speed={1.3} rotationIntensity={0.08} floatIntensity={0.22}>
      <group scale={0.98}>
        {/* Satin Architectural Core */}
        <mesh ref={coreRef} castShadow>
          <icosahedronGeometry args={[0.72, 4]} />
          <meshPhysicalMaterial
            color={pearlColor}
            roughness={isDark ? 0.26 : 0.32}
            metalness={isDark ? 0.35 : 0.08}
            clearcoat={0.5}
            clearcoatRoughness={0.24}
          />
        </mesh>

        {/* Subtle Inner Lattice Wire */}
        <mesh scale={1.06}>
          <icosahedronGeometry args={[0.72, 1]} />
          <meshBasicMaterial
            color={brassColor}
            wireframe
            transparent
            opacity={isDark ? 0.28 : 0.22}
          />
        </mesh>

        {/* Brushed Brass Meridian Ring */}
        <mesh ref={outerRing}>
          <torusGeometry args={[1.28, 0.014, 18, 120]} />
          <meshStandardMaterial color={brassColor} metalness={0.88} roughness={0.22} />
        </mesh>

        {/* Classic Ink Ring */}
        <mesh ref={middleRing} rotation={[Math.PI / 2.4, 0.4, 0]}>
          <torusGeometry args={[1.08, 0.01, 16, 100]} />
          <meshStandardMaterial color={inkRingColor} metalness={0.75} roughness={0.28} />
        </mesh>

        {/* Editorial Cobalt Calibration Ring */}
        <mesh ref={innerRing} rotation={[0.8, -0.5, 0.2]}>
          <torusGeometry args={[0.92, 0.009, 16, 96]} />
          <meshStandardMaterial
            color={accentColor}
            metalness={0.7}
            roughness={0.2}
            emissive={accentColor}
            emissiveIntensity={isDark ? 0.35 : 0.08}
          />
        </mesh>

        {/* Minimal Cardinal Markers */}
        {[
          [1.28, 0, 0],
          [-1.28, 0, 0],
          [0, 1.08, 0],
          [0, -1.08, 0],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos as [number, number, number]}>
            <sphereGeometry args={[0.036, 16, 16]} />
            <meshStandardMaterial color={brassColor} metalness={0.9} roughness={0.18} />
          </mesh>
        ))}
      </group>
    </Float>
  );
};

export const AtelierOrb3D: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme } = useStore();
  const isDark = theme === 'dark';

  return (
    <div className={`relative w-full h-full ${className}`}>
      <SceneErrorBoundary
        fallback={
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-36 h-36 rounded-full border border-[#9C7E4F]/40 flex items-center justify-center">
              <div className="w-24 h-24 rounded-full border border-[#1E3A8A]/40" />
            </div>
          </div>
        }
      >
        <Canvas
          shadows
          camera={{ position: [0, 0, 3.85], fov: 36 }}
          gl={{ antialias: true, alpha: true }}
          dpr={[1, 2]}
        >
          <ambientLight intensity={isDark ? 0.55 : 0.72} />
          <directionalLight position={[4, 5, 4]} intensity={1.35} color="#FFFBF0" />
          <directionalLight position={[-4, -2, -3]} intensity={0.65} color="#B8CCF7" />
          <Environment preset="studio" />
          <ClassicAtelierCore isDark={isDark} />
          <ContactShadows
            position={[0, -1.52, 0]}
            opacity={isDark ? 0.45 : 0.24}
            scale={4.2}
            blur={2.6}
            far={3.5}
          />
          <OrbitControls enableZoom={false} enablePan={false} />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
};
