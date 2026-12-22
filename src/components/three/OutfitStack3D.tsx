import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { SceneErrorBoundary } from './SceneErrorBoundary';
import { useStore } from '../../context/StoreContext';

interface OutfitStack3DProps {
  outerHex?: string;
  topHex?: string;
  bottomHex?: string;
  footwearHex?: string;
  harmonyScore?: number;
  selectedSize?: string;
  className?: string;
}

const LayeredForm: React.FC<{
  outerHex: string;
  topHex: string;
  bottomHex: string;
  footwearHex: string;
  sizeScale: number;
}> = ({ outerHex, topHex, bottomHex, footwearHex, sizeScale }) => {
  const groupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.28;
    }
    if (haloRef.current) {
      haloRef.current.rotation.z = t * 0.25;
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.05} floatIntensity={0.2}>
      <group ref={groupRef} scale={sizeScale} position={[0, 0.08, 0]}>
        {/* Outerwear Draped Shoulders / Mantle */}
        <mesh position={[0, 0.56, 0]} scale={[1.18, 1, 0.72]} castShadow>
          <cylinderGeometry args={[0.42, 0.56, 0.85, 42]} />
          <meshPhysicalMaterial
            color={outerHex}
            roughness={0.58}
            metalness={0.08}
            sheen={0.5}
            sheenRoughness={0.6}
          />
        </mesh>

        {/* Inner Top Layer */}
        <mesh position={[0, 0.62, 0.04]} scale={[0.92, 1, 0.62]} castShadow>
          <cylinderGeometry args={[0.31, 0.36, 0.78, 36]} />
          <meshPhysicalMaterial color={topHex} roughness={0.52} sheen={0.35} />
        </mesh>

        {/* Tailored Collar Ring */}
        <mesh position={[0, 1.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.21, 0.045, 16, 48]} />
          <meshStandardMaterial color={topHex} roughness={0.48} />
        </mesh>

        {/* Bottoms Column (Left & Right Tailored Drape) */}
        <mesh position={[-0.22, -0.45, 0]} scale={[1, 1, 0.82]} castShadow>
          <cylinderGeometry args={[0.22, 0.17, 1.12, 32]} />
          <meshPhysicalMaterial color={bottomHex} roughness={0.65} sheen={0.25} />
        </mesh>
        <mesh position={[0.22, -0.45, 0]} scale={[1, 1, 0.82]} castShadow>
          <cylinderGeometry args={[0.22, 0.17, 1.12, 32]} />
          <meshPhysicalMaterial color={bottomHex} roughness={0.65} sheen={0.25} />
        </mesh>

        {/* Belt / Waist Separator */}
        <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.1, 0.75, 1]}>
          <torusGeometry args={[0.38, 0.025, 12, 64]} />
          <meshStandardMaterial color="#181818" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Footwear Pair */}
        <mesh position={[-0.23, -1.1, 0.14]} scale={[0.85, 0.55, 1.45]} castShadow>
          <sphereGeometry args={[0.16, 24, 24]} />
          <meshPhysicalMaterial color={footwearHex} roughness={0.32} clearcoat={0.4} />
        </mesh>
        <mesh position={[0.23, -1.1, 0.14]} scale={[0.85, 0.55, 1.45]} castShadow>
          <sphereGeometry args={[0.16, 24, 24]} />
          <meshPhysicalMaterial color={footwearHex} roughness={0.32} clearcoat={0.4} />
        </mesh>

        {/* Harmony Orbit Ring */}
        <mesh ref={haloRef} position={[0, 0.15, 0]} rotation={[1.25, 0.3, 0]}>
          <torusGeometry args={[1.08, 0.008, 12, 96]} />
          <meshStandardMaterial color="#C9A86A" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>
    </Float>
  );
};

export const OutfitStack3D: React.FC<OutfitStack3DProps> = ({
  outerHex = '#181818',
  topHex = '#EDE8DE',
  bottomHex = '#34363A',
  footwearHex = '#141414',
  selectedSize = 'M',
  className = '',
}) => {
  const { theme } = useStore();
  const isDark = theme === 'dark';
  const sizeMap: Record<string, number> = {
    XS: 0.9,
    S: 0.95,
    M: 1,
    L: 1.06,
    XL: 1.11,
  };
  const scale = sizeMap[selectedSize] ?? 1;

  return (
    <div className={`relative w-full h-full ${className}`}>
      <SceneErrorBoundary
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center bg-[#F2F0EC] gap-3 p-4">
            <div className="flex gap-2">
              {[outerHex, topHex, bottomHex, footwearHex].map((hex, i) => (
                <span
                  key={i}
                  className="w-8 h-8 rounded-full border border-black/10"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#5C5954]">
              3D Drape Layer · Size {selectedSize}
            </p>
          </div>
        }
      >
        <Canvas
          shadows
          camera={{ position: [0, 0.1, 4.15], fov: 36 }}
          gl={{ antialias: true, alpha: true }}
          dpr={[1, 2]}
        >
          <ambientLight intensity={0.75} />
          <directionalLight position={[4, 6, 4]} intensity={1.3} castShadow color="#FFFBF4" />
          <directionalLight position={[-4, 2, -2]} intensity={0.5} color="#CFE0FF" />
          <Environment preset="studio" />
          <LayeredForm
            outerHex={outerHex}
            topHex={topHex}
            bottomHex={bottomHex}
            footwearHex={footwearHex}
            sizeScale={scale}
          />
          <ContactShadows
            position={[0, -1.35, 0]}
            opacity={isDark ? 0.5 : 0.28}
            scale={4.8}
            blur={2.4}
            far={3.5}
          />
          <OrbitControls enableZoom={false} enablePan={false} />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
};
