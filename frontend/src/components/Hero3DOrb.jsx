import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';

function SafeZoneKnot({ isSafe }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (meshRef.current) {
      const speed = hovered ? 1.8 : 0.45;
      meshRef.current.rotation.x += delta * speed * 0.7;
      meshRef.current.rotation.y += delta * speed;
    }
  });

  const mainColor = isSafe ? '#10b981' : '#f59e0b';
  const glowColor = isSafe ? '#06b6d4' : '#ef4444';

  return (
    <Float speed={3} rotationIntensity={0.8} floatIntensity={0.9}>
      <mesh
        ref={meshRef}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        scale={hovered ? 1.12 : 1}
      >
        <torusKnotGeometry args={[0.95, 0.28, 128, 32]} />
        <meshStandardMaterial
          color={mainColor}
          emissive={glowColor}
          emissiveIntensity={hovered ? 0.9 : 0.45}
          roughness={0.18}
          metalness={0.85}
        />
      </mesh>
    </Float>
  );
}

export default function Hero3DOrb({ percentage = 0 }) {
  const isSafe = percentage >= 75 || percentage === 0;

  return (
    <div style={{ width: '150px', height: '150px', cursor: 'grab' }} title="Interactive 3D SafeZone Core">
      <Canvas camera={{ position: [0, 0, 3.6], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 4, 4]} intensity={1.8} color="#ffffff" />
        <pointLight position={[-4, -2, 3]} intensity={1.2} color="#06b6d4" />
        <SafeZoneKnot isSafe={isSafe} />
      </Canvas>
    </div>
  );
}