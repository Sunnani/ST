import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

// --- Componente: Nube de Puntos Dinámica y Colorida ---
function TerrainParticles() {
  const pointsRef = useRef();
  const { mouse } = useThree();
  
  const count = 20000; // Alta densidad para realismo
  const size = 15;
  
  // Generamos posiciones y colores basados en la altura (Y)
  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const color = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * size;
      const z = (Math.random() - 0.5) * size;
      
      // Simulación de terreno topográfico
      const y = (Math.sin(x * 0.3) * Math.cos(z * 0.3) * 2) + (Math.random() * 0.2);
      
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      // MAPA DE CALOR: Azul para valles, Blanco/Cian para cimas
      // Esto imita la visualización de precisión LiDAR
      const intensity = (y + 1) / 3; 
      color.setHSL(0.6, 0.8, 0.2 + intensity * 0.5); 
      color.toArray(col, i * 3);
    }
    return [pos, col];
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    // Rotación lenta
    pointsRef.current.rotation.y = t * 0.02;
    // Interacción suave con el mouse
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(pointsRef.current.rotation.x, mouse.y * 0.3, 0.05);
    pointsRef.current.rotation.z = THREE.MathUtils.lerp(pointsRef.current.rotation.z, -mouse.x * 0.3, 0.05);
  });

  return (
    <Points ref={pointsRef} positions={positions} colors={colors} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        vertexColors // Habilita los colores por punto
        size={0.025}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}

// --- Componente: Interfaz Refinada ---
const Overlay = () => (
  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none">
    <div className="text-center p-10 backdrop-blur-md bg-black/10 rounded-[3rem] border border-white/10 pointer-events-auto">
      <div className="mb-6 inline-flex items-center justify-center px-6 py-2 border-2 border-blue-500 rounded-full">
         <span className="text-xl font-bold tracking-[0.5em] text-white">ST</span>
      </div>
      <h1 className="text-6xl md:text-8xl font-black text-white mb-2 tracking-tighter uppercase">
        solución<span className="text-blue-500">topografía</span>
      </h1>
      <p className="text-blue-400 text-sm md:text-base font-medium tracking-[0.8em] uppercase mb-8">
        Precisión Milimétrica
      </p>
      
      <div className="flex gap-4 justify-center">
        <button className="px-8 py-3 bg-blue-600 text-white hover:bg-blue-400 transition-all duration-500 rounded-full font-bold uppercase tracking-widest text-[10px] pointer-events-auto shadow-[0_0_30px_rgba(37,99,235,0.4)]">
          Iniciar Escaneo
        </button>
      </div>
    </div>
    
    <div className="absolute bottom-10 flex flex-col items-center gap-2">
      <div className="w-px h-12 bg-gradient-to-b from-blue-500 to-transparent"></div>
      <span className="text-[9px] tracking-[0.5em] text-slate-500 uppercase">Interactive LiDAR View</span>
    </div>
  </div>
);

export default function App() {
  return (
    <div className="w-full h-screen bg-[#01030a] overflow-hidden">
      <Overlay />
      <Canvas camera={{ position: [0, 4, 8], fov: 40 }}>
        <color attach="background" args={['#01030a']} />
        <fog attach="fog" args={['#01030a', 5, 12]} />
        <TerrainParticles />
      </Canvas>
    </div>
  );
}