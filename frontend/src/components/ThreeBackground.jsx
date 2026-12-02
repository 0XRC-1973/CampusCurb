import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles, Float } from '@react-three/drei';
import * as THREE from 'three';

function NeuralConstellation() {
  const groupRef = useRef();
  const linesRef = useRef();

  const { particlePositions, linePositions, count } = useMemo(() => {
    const numPoints = 95;
    const pts = [];
    const posArray = new Float32Array(numPoints * 3);

    for (let i = 0; i < numPoints; i++) {
      const x = (Math.random() - 0.5) * 24;
      const y = (Math.random() - 0.5) * 14;
      const z = (Math.random() - 0.5) * 10 - 2;
      pts.push(new THREE.Vector3(x, y, z));
      posArray[i * 3] = x;
      posArray[i * 3 + 1] = y;
      posArray[i * 3 + 2] = z;
    }

    // Connect nearby nodes with sleek glowing lines
    const lineCoords = [];
    for (let i = 0; i < numPoints; i++) {
      for (let j = i + 1; j < numPoints; j++) {
        const dist = pts[i].distanceTo(pts[j]);
        if (dist < 3.6) {
          lineCoords.push(pts[i].x, pts[i].y, pts[i].z);
          lineCoords.push(pts[j].x, pts[j].y, pts[j].z);
        }
      }
    }

    return {
      particlePositions: posArray,
      linePositions: new Float32Array(lineCoords),
      count: numPoints
    };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.12) * 0.25 + state.pointer.x * 0.25;
      groupRef.current.rotation.x = Math.cos(t * 0.1) * 0.12 - state.pointer.y * 0.18;
    }
    if (linesRef.current) {
      linesRef.current.material.opacity = 0.22 + Math.sin(t * 1.2) * 0.06;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Glowing Nodes */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={count}
            array={particlePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.09}
          color="#34d399"
          transparent
          opacity={0.85}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Neural Connection Lines */}
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={linePositions.length / 3}
            array={linePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color="#10b981"
          transparent
          opacity={0.24}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Subtle Floating 3D Geometric Glass Rings spread across the viewport */}
      <Float speed={1.5} rotationIntensity={0.8} floatIntensity={1.5}>
        <mesh position={[-5.5, 2.2, -3]} rotation={[0.5, 0.4, 0]}>
          <octahedronGeometry args={[1.1, 0]} />
          <meshStandardMaterial color="#10b981" wireframe transparent opacity={0.22} />
        </mesh>
      </Float>

      <Float speed={1.8} rotationIntensity={0.7} floatIntensity={1.4}>
        <mesh position={[5.8, -2.1, -2.5]} rotation={[0.3, 0.8, 0.2]}>
          <icosahedronGeometry args={[1.3, 0]} />
          <meshStandardMaterial color="#6366f1" wireframe transparent opacity={0.24} />
        </mesh>
      </Float>
    </group>
  );
}

export default function ThreeBackground() {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none',
        background: 'radial-gradient(circle at 20% 20%, #071917 0%, #040711 55%, #07091a 100%)'
      }}
    >
      <Canvas camera={{ position: [0, 0, 8], fov: 55 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.6} />
        <pointLight position={[8, 8, 8]} intensity={1.5} color="#10b981" />
        <pointLight position={[-8, -6, 5]} intensity={1.2} color="#6366f1" />

        <NeuralConstellation />

        <Sparkles
          count={110}
          scale={[24, 14, 10]}
          size={1.5}
          speed={0.3}
          opacity={0.45}
          color="#6ee7b7"
        />
      </Canvas>
    </div>
  );
}