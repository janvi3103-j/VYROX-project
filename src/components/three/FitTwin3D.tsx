import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { FitProfile } from '../../types';
import { SceneErrorBoundary } from './SceneErrorBoundary';

interface FitTwin3DProps {
  profile: FitProfile;
  isScanning?: boolean;
  showMeasurements?: boolean;
  className?: string;
}

const FitTwinMesh: React.FC<{
  profile: FitProfile;
  isScanning: boolean;
  showMeasurements: boolean;
}> = ({ profile, isScanning, showMeasurements }) => {
  const groupRef = useRef<THREE.Group>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);

  // Normalized anthropometric multipliers
  const hScale = profile.heightCm / 176;
  const shoulderR = 0.44 + (profile.shoulderCm - 44) * 0.017;
  const chestR = 0.37 + (profile.chestCm - 96) * 0.011;
  const waistR = 0.3 + (profile.waistCm - 80) * 0.011;
  const hipR = 0.38 + (profile.hipsCm - 96) * 0.011;
  const prefEase =
    profile.preference === 'sculpted' ? 0 : profile.preference === 'relaxed' ? 0.045 : 0.02;

  const torsoGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(0.01, -0.92),
      new THREE.Vector2(hipR * 0.56, -0.88),
      new THREE.Vector2(hipR, -0.48),
      new THREE.Vector2(waistR * 1.03, -0.08),
      new THREE.Vector2(waistR, 0.05),
      new THREE.Vector2(chestR * 0.96, 0.34),
      new THREE.Vector2(chestR, 0.52),
      new THREE.Vector2(shoulderR, 0.8),
      new THREE.Vector2(shoulderR * 0.82, 0.95),
      new THREE.Vector2(0.16, 1.04),
      new THREE.Vector2(0.14, 1.24),
      new THREE.Vector2(0.01, 1.28),
    ];
    const geo = new THREE.LatheGeometry(pts, 64);
    geo.scale(1.12, 1, 0.72); // subtle human ellipsoid width vs depth
    geo.computeVertexNormals();
    return geo;
  }, [shoulderR, chestR, waistR, hipR]);

  const garmentOverlayGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(hipR + 0.04 + prefEase, -0.62),
      new THREE.Vector2(waistR + 0.045 + prefEase, 0.04),
      new THREE.Vector2(chestR + 0.045 + prefEase, 0.52),
      new THREE.Vector2(shoulderR + 0.04 + prefEase, 0.84),
      new THREE.Vector2(0.22, 1.02),
    ];
    const geo = new THREE.LatheGeometry(pts, 48);
    geo.scale(1.12, 1, 0.74);
    geo.computeVertexNormals();
    return geo;
  }, [shoulderR, chestR, waistR, hipR, prefEase]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * (isScanning ? 0.65 : 0.16);
    }
    if (scanRingRef.current && isScanning) {
      scanRingRef.current.position.y = Math.sin(t * 2.2) * 1.15 + 0.15;
    }
  });

  const ringColor = isScanning ? '#245C4B' : '#1E3A8A';

  return (
    <group ref={groupRef} scale={[1, hScale, 1]} position={[0, 0.15, 0]}>
      {/* Sculpted Biometric Twin Body */}
      <mesh geometry={torsoGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#EAE5DC"
          roughness={0.36}
          metalness={0.05}
          clearcoat={0.22}
          clearcoatRoughness={0.4}
        />
      </mesh>

      {/* Head Silhouette */}
      <mesh position={[0, 1.54, 0]} castShadow>
        <sphereGeometry args={[0.2, 36, 36]} />
        <meshPhysicalMaterial color="#EAE5DC" roughness={0.38} metalness={0.04} />
      </mesh>

      {/* Legs */}
      <mesh position={[-hipR * 0.42, -1.32, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.085, 0.9, 28]} />
        <meshStandardMaterial color="#DFDAD0" roughness={0.45} />
      </mesh>
      <mesh position={[hipR * 0.42, -1.32, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.085, 0.9, 28]} />
        <meshStandardMaterial color="#DFDAD0" roughness={0.45} />
      </mesh>

      {/* Translucent Fit Ease Wireframe Envelope */}
      <mesh geometry={garmentOverlayGeo}>
        <meshPhysicalMaterial
          color={profile.preference === 'sculpted' ? '#A8573B' : profile.preference === 'relaxed' ? '#1E3A8A' : '#245C4B'}
          transparent
          opacity={0.14}
          roughness={0.25}
          wireframe
        />
      </mesh>

      {/* Pedestal */}
      <mesh position={[0, -1.8, 0]}>
        <cylinderGeometry args={[0.62, 0.68, 0.06, 48]} />
        <meshStandardMaterial color="#191919" metalness={0.65} roughness={0.3} />
      </mesh>

      {/* Dynamic Measurement Rings */}
      {showMeasurements && (
        <>
          {/* Shoulder Line */}
          <mesh position={[0, 0.8, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.15, 0.78, 1]}>
            <torusGeometry args={[shoulderR + 0.055, 0.01, 14, 72]} />
            <meshStandardMaterial color={ringColor} emissive={ringColor} emissiveIntensity={0.35} />
          </mesh>
          {/* Chest */}
          <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.15, 0.78, 1]}>
            <torusGeometry args={[chestR + 0.055, 0.01, 14, 72]} />
            <meshStandardMaterial color="#0D0D0D" metalness={0.7} roughness={0.25} />
          </mesh>
          {/* Waist */}
          <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.15, 0.78, 1]}>
            <torusGeometry args={[waistR + 0.055, 0.01, 14, 72]} />
            <meshStandardMaterial color="#B4654A" emissive="#B4654A" emissiveIntensity={0.25} />
          </mesh>
          {/* Hips */}
          <mesh position={[0, -0.48, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.15, 0.78, 1]}>
            <torusGeometry args={[hipR + 0.055, 0.01, 14, 72]} />
            <meshStandardMaterial color={ringColor} emissive={ringColor} emissiveIntensity={0.25} />
          </mesh>
        </>
      )}

      {/* Laser Scan Ring */}
      {isScanning && (
        <mesh ref={scanRingRef} position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.88, 0.018, 16, 80]} />
          <meshStandardMaterial
            color="#245C4B"
            emissive="#245C4B"
            emissiveIntensity={1.6}
            transparent
            opacity={0.9}
          />
        </mesh>
      )}
    </group>
  );
};

export const FitTwin3D: React.FC<FitTwin3DProps> = ({
  profile,
  isScanning = false,
  showMeasurements = true,
  className = '',
}) => {
  return (
    <div className={`relative w-full h-full ${className}`}>
      <SceneErrorBoundary
        fallback={
          <div className="w-full h-full flex items-center justify-center bg-[#F2F0EC] text-[#5C5954] text-xs font-mono">
            3D Fit Twin Ready · {profile.chestCm} / {profile.waistCm} / {profile.hipsCm} cm
          </div>
        }
      >
        <Canvas
          shadows
          camera={{ position: [0, 0.15, 4.7], fov: 36 }}
          gl={{ antialias: true, alpha: true }}
          dpr={[1, 2]}
        >
          <ambientLight intensity={0.72} />
          <directionalLight position={[4, 6, 4]} intensity={1.3} castShadow color="#FFFBF4" />
          <directionalLight position={[-4, 3, -3]} intensity={0.55} color="#CFE0FF" />
          <Environment preset="studio" />
          <FitTwinMesh
            profile={profile}
            isScanning={isScanning}
            showMeasurements={showMeasurements}
          />
          <ContactShadows
            position={[0, -1.78, 0]}
            opacity={0.28}
            scale={5}
            blur={2.2}
            far={4}
          />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI / 2.8}
            maxPolarAngle={Math.PI / 1.75}
          />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
};
