import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { SceneErrorBoundary } from './SceneErrorBoundary';
import { useStore } from '../../context/StoreContext';

function CoutureSculpture({ isDark }: { isDark: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const nodesRef = useRef<THREE.Group>(null);

  const formGeo = useMemo(() => {
    const pts: THREE.Vector2[] = [
      new THREE.Vector2(0.01, -1.65),
      new THREE.Vector2(0.32, -1.55),
      new THREE.Vector2(0.46, -1.1),
      new THREE.Vector2(0.56, -0.55),
      new THREE.Vector2(0.41, 0.02),
      new THREE.Vector2(0.49, 0.45),
      new THREE.Vector2(0.62, 0.92),
      new THREE.Vector2(0.56, 1.15),
      new THREE.Vector2(0.24, 1.28),
      new THREE.Vector2(0.18, 1.56),
      new THREE.Vector2(0.01, 1.62),
    ];
    const geo = new THREE.LatheGeometry(pts, 72);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const landmarkPositions = useMemo(
    () => [
      [0.62, 0.92, 0.0],
      [-0.62, 0.92, 0.0],
      [0.0, 0.52, 0.52],
      [0.0, 0.02, 0.43],
      [0.41, 0.02, 0.14],
      [-0.41, 0.02, 0.14],
      [0.0, -0.55, 0.57],
      [0.0, 1.25, 0.25],
    ] as [number, number, number][],
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.2;
      groupRef.current.rotation.x = Math.sin(t * 0.36) * 0.035;
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.24;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.18;
    if (ring3Ref.current) ring3Ref.current.rotation.y = t * 0.26;
    if (nodesRef.current) {
      nodesRef.current.children.forEach((child, idx) => {
        const s = 1 + Math.sin(t * 2.2 + idx) * 0.18;
        child.scale.setScalar(s);
      });
    }
  });

  const bodyColor = isDark ? '#D9D3C7' : '#EFEBE3';
  const brassColor = isDark ? '#C9A86A' : '#9C7E4F';
  const cobaltColor = isDark ? '#8FA8FF' : '#1E3A8A';

  return (
    <Float speed={1.4} rotationIntensity={0.07} floatIntensity={0.24}>
      <group ref={groupRef} position={[0, 0.05, 0]} scale={0.96}>
        {/* Classic Sculpted Couture Form */}
        <mesh geometry={formGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={bodyColor}
            roughness={0.34}
            metalness={0.08}
            clearcoat={0.28}
            clearcoatRoughness={0.32}
          />
        </mesh>

        {/* Subtle Architectural Tailoring Grid */}
        <mesh geometry={formGeo} scale={1.03}>
          <meshBasicMaterial
            color={cobaltColor}
            wireframe
            transparent
            opacity={isDark ? 0.16 : 0.1}
          />
        </mesh>

        {/* Brushed Brass Shoulder Calibration Ring */}
        <mesh ref={ring1Ref} position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0.14, 0]}>
          <torusGeometry args={[0.78, 0.009, 16, 96]} />
          <meshStandardMaterial color={brassColor} metalness={0.85} roughness={0.22} />
        </mesh>

        {/* Chest Precision Ring */}
        <mesh position={[0, 0.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.62, 0.007, 16, 96]} />
          <meshStandardMaterial
            color={isDark ? '#F5F3EE' : '#0D0D0D'}
            metalness={0.85}
            roughness={0.18}
          />
        </mesh>

        {/* Waist Halo Ring */}
        <mesh ref={ring2Ref} position={[0, 0.02, 0]} rotation={[Math.PI / 2, -0.1, 0]}>
          <torusGeometry args={[0.68, 0.009, 16, 96]} />
          <meshStandardMaterial color={brassColor} metalness={0.82} roughness={0.24} />
        </mesh>

        {/* Orbiting Glass Couture Halo */}
        <mesh ref={ring3Ref} position={[0, 0.18, 0]} rotation={[0.55, 0.25, 0.35]}>
          <torusGeometry args={[1.18, 0.011, 20, 100]} />
          <meshPhysicalMaterial
            color={cobaltColor}
            transparent
            opacity={0.48}
            roughness={0.15}
            metalness={0.55}
          />
        </mesh>

        {/* Vertical Tailoring Meridian Arc */}
        <mesh position={[0, -0.02, 0]}>
          <torusGeometry args={[0.92, 0.004, 12, 80]} />
          <meshStandardMaterial
            color={isDark ? '#EAE6DE' : '#0D0D0D'}
            transparent
            opacity={0.26}
          />
        </mesh>

        {/* Classic Pedestal Collar */}
        <mesh position={[0, -1.72, 0]}>
          <cylinderGeometry args={[0.04, 0.06, 0.36, 24]} />
          <meshStandardMaterial color={brassColor} metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[0, -1.9, 0]}>
          <cylinderGeometry args={[0.55, 0.62, 0.07, 48]} />
          <meshStandardMaterial color={isDark ? '#202026' : '#181818'} metalness={0.78} roughness={0.24} />
        </mesh>

        {/* Subtle AI Landmark Nodes */}
        <group ref={nodesRef}>
          {landmarkPositions.map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <sphereGeometry args={[0.026, 16, 16]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? cobaltColor : brassColor}
                emissive={idx % 2 === 0 ? cobaltColor : brassColor}
                emissiveIntensity={isDark ? 0.8 : 0.45}
                roughness={0.2}
              />
            </mesh>
          ))}
        </group>
      </group>
    </Float>
  );
}

const HeroFallback = () => (
  <div className="w-full h-full flex items-center justify-center bg-[#ECE8E0] rounded-sm">
    <div className="text-center space-y-2 p-6">
      <div className="w-28 h-28 mx-auto rounded-full border border-[#9C7E4F]/40 flex items-center justify-center">
        <div className="w-16 h-16 rounded-full border border-[#0D0D0D]/40" />
      </div>
      <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#5C5954]">
        3D Fit Twin Active
      </p>
    </div>
  </div>
);

export const HeroFashionScene: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme } = useStore();
  const isDark = theme === 'dark';

  return (
    <div className={`relative w-full h-full ${className}`}>
      <SceneErrorBoundary fallback={<HeroFallback />}>
        <Canvas
          shadows
          camera={{ position: [0, 0.15, 4.35], fov: 36 }}
          gl={{ antialias: true, alpha: true }}
          dpr={[1, 2]}
        >
          <ambientLight intensity={isDark ? 0.62 : 0.72} />
          <directionalLight position={[4, 6, 4]} intensity={1.35} castShadow color="#FFFBF2" />
          <directionalLight position={[-4, 2, -2]} intensity={0.65} color="#C7D7F5" />
          <pointLight position={[0, -1, 2.5]} intensity={0.45} color="#E6D2C2" />
          <Environment preset="studio" />
          <CoutureSculpture isDark={isDark} />
          <ContactShadows
            position={[0, -1.95, 0]}
            opacity={isDark ? 0.48 : 0.3}
            scale={5.5}
            blur={2.4}
            far={4}
            color="#0D0D0D"
          />
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI / 2.6}
            maxPolarAngle={Math.PI / 1.75}
            autoRotate={false}
          />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
};
