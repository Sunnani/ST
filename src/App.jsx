import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Points, PointMaterial, MapControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { Suspense } from 'react';
import { Activity, Plus, Minus, ArrowLeft, Hexagon, Info } from 'lucide-react';

// --- ARBOL DE CONOCIMIENTO (GAMIFICACIÓN) ---
const TOPIC_TREE = [
  {
    id: 'LIDAR',
    label: 'Escaneo LiDAR',
    theme: 'LIDAR',
    position: [2, 1.5, 2.5], // Reducido 10x
    description: "Light Detection and Ranging. El estándar de oro para topografía digital.",
    children: [
      { id: 'LIDAR_AIR', label: 'Aéreo (ALS)', theme: 'LIDAR', position: [2.5, 2, 2], info: "El LiDAR Aéreo se monta en aviones o helicópteros...", related: ['DRONE'] },
      { id: 'LIDAR_TERRA', label: 'Terrestre (TLS)', theme: 'LIDAR', position: [1.5, 1, 2], info: "Escáneres sobre trípode. Precisión milimétrica...", related: ['GNSS'] }
    ]
  },
  {
    id: 'DRONE',
    label: 'Fotogrametría',
    theme: 'DRONE',
    position: [-2, 1.2, 2.5], // Reducido 10x
    description: "Captura de realidad mediante imágenes aéreas y reconstrucción 3D.",
    children: [
      { id: 'DRONE_AGRO', label: 'Agricultura 4.0', theme: 'DRONE', position: [-2.5, 1.8, 2], info: "Uso de cámaras multiespectrales...", related: ['LIDAR'] },
      { id: 'DRONE_MAP', label: 'Cartografía Urbana', theme: 'DRONE', position: [-1.5, 0.8, 2], info: "Generación de ortomosaicos georreferenciados...", related: ['GNSS'] }
    ]
  },
  {
    id: 'GNSS',
    label: 'Precisión GNSS',
    theme: 'GNSS',
    position: [0, 1.8, 1], // Reducido 10x
    description: "Posicionamiento global de alta precisión mediante constelaciones de satélites.",
    children: [
      { id: 'GNSS_RTK', label: 'RTK (Real Time)', theme: 'GNSS', position: [0.5, 2.2, 0.5], info: "Cinemática en Tiempo Real...", related: ['DRONE'] },
      { id: 'GNSS_STATIC', label: 'Estático', theme: 'GNSS', position: [-0.5, 1.4, 0.5], info: "Medición de larga duración...", related: ['LIDAR'] }
    ]
  }
];

// --- Constantes de Temas (Restaurado) ---
const THEMES = {
  DEFAULT: { name: 'Topografía General', color: '#10b981', desc: 'Navega por la topografía digital. Busca los marcadores para explorar nuestras tecnologías.' },
  LIDAR: { name: 'Escaneo LiDAR', color: '#ef4444', desc: 'Visualización precisa mediante pulsos láser. Detecta estructuras y vegetación con detalle milimétrico.' },
  DRONE: { name: 'Fotogrametría', color: '#f59e0b', desc: 'Reconstrucción 3D basada en imágenes aéreas. Texturas reales y modelos digitales de elevación.' },
  GNSS: { name: 'Global Navigation', color: '#3b82f6', desc: 'Sistemas de posicionamiento por satélite de alta precisión para control geodésico.' },
};

// --- Componente: Marcadores Interactivos Recursivos ---
// --- Componente: Marcadores Interactivos Recursivos ---
function LocationMarkers({ currentNode, onNavigate }) {
  const [hoveredNodeId, setHoveredNodeId] = useState(null);
  const nodesToShow = currentNode ? (currentNode.children || []) : TOPIC_TREE;

  return (
    <>
      {nodesToShow.map((node) => (
        <group key={node.id} position={node.position}>
          <Html center distanceFactor={12} style={{ pointerEvents: 'none' }}>
            <div
              className="pointer-events-auto flex flex-col items-center"
              onMouseEnter={() => setHoveredNodeId(node.id)}
              onMouseLeave={() => setHoveredNodeId(null)}
              onClick={(e) => { e.stopPropagation(); onNavigate(node); }}
            >
              <div className="cursor-pointer group relative flex flex-col items-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-blue-500/30 rounded-full animate-ping blur-sm"></div>
                  <div className={`relative w-8 h-8 rounded-full backdrop-blur-md border border-white/20 flex items-center justify-center transition-transform group-hover:scale-110 group-hover:border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.5)] ${node.theme === 'LIDAR' ? 'bg-red-900/80' : node.theme === 'DRONE' ? 'bg-amber-900/80' : 'bg-blue-900/80'}`}>
                    <Hexagon className="w-4 h-4 text-white" />
                  </div>
                </div>

                <div className="mt-2 bg-black/60 backdrop-blur-sm border border-white/10 px-3 py-1 rounded text-center">
                  <span className="text-white text-[10px] font-bold tracking-widest uppercase block whitespace-nowrap">{node.label}</span>
                </div>
              </div>

              {/* DESPLEGABLE HACIA ABAJO (HOVER) */}
              {hoveredNodeId === node.id && node.children && (
                <div className="absolute top-14 flex flex-col gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="w-px h-4 bg-blue-500/50 mx-auto -mt-2 mb-1"></div>
                  {node.children.map((child) => (
                    <div
                      key={child.id}
                      onClick={(e) => { e.stopPropagation(); onNavigate(child); }}
                      className="bg-black/80 backdrop-blur-md border border-white/10 px-3 py-2 rounded flex items-center gap-3 w-48 hover:bg-blue-900/50 hover:border-blue-400/50 transition-colors cursor-pointer"
                    >
                      <div className={`w-2 h-2 rounded-full ${child.theme === 'LIDAR' ? 'bg-red-500' : child.theme === 'DRONE' ? 'bg-amber-500' : 'bg-blue-500'}`}></div>
                      <div className="text-left">
                        <span className="text-white text-[9px] font-bold uppercase block">{child.label}</span>
                        <span className="text-slate-400 text-[8px] block leading-tight truncate">{child.info?.substring(0, 30)}...</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Html>
        </group>
      ))}
    </>
  );
}

// --- Componente: Modal de Información ---
function InfoCard({ node, onJump, onClose }) {
  if (!node || !node.info) return null;

  return (
    <Html center position={[0, 0, 0]} zIndexRange={[100, 0]}>
      <div className="w-80 md:w-96 bg-[#0a0f1e]/95 backdrop-blur-xl border border-blue-500/30 p-6 rounded-2xl shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white">✕</button>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-500/20 rounded-lg"><Info className="w-5 h-5 text-blue-400" /></div>
          <div>
            <h3 className="text-blue-400 text-xs font-mono tracking-widest uppercase">MÓDULO EDUCATIVO</h3>
            <h2 className="text-white text-xl font-bold">{node.label}</h2>
          </div>
        </div>
        <div className="text-slate-300 text-sm leading-relaxed mb-6 border-l-2 border-blue-500/30 pl-4">{node.info}</div>
        {node.related && (
          <div className="space-y-2">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest">Temas Relacionados:</p>
            <div className="flex gap-2">
              {node.related.map(relId => {
                const relNode = TOPIC_TREE.find(n => n.id === relId);
                if (!relNode) return null;
                return (
                  <button key={relId} onClick={(e) => { e.stopPropagation(); onJump(relNode); }} className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded text-xs text-blue-300 transition-colors flex items-center gap-2">
                    <span>Ir a {relNode.label}</span>
                    <ArrowLeft className="w-3 h-3 rotate-180" />
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Html>
  );
}

// --- Componente: Hero Overlay (Restaurado) ---
const HeroOverlay = ({ theme, currentNode }) => {
  const themeData = THEMES[theme] || THEMES['DEFAULT'];
  const title = currentNode ? currentNode.label : (theme === 'DEFAULT' ? 'EXPLORA EL TERRENO' : themeData.name);
  const desc = currentNode ? (currentNode.description || themeData.desc) : themeData.desc;

  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-end pb-32 px-8 md:px-20 pointer-events-none">
      <div className="transition-all duration-500 ease-out">
        <h2 className="font-mono text-xs md:text-sm tracking-[0.5em] mb-4" style={{ color: themeData.color }}>
                // {theme === 'DEFAULT' ? 'SISTEMA_ACTIVO' : `MODO_${theme}`}
        </h2>
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-light text-white leading-tight tracking-wide mb-8 max-w-4xl">
          {theme === 'DEFAULT' && !currentNode ? (
            <>
              DESCUBRIENDO<br />
              <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-white">LA REALIDAD</span>
            </>
          ) : (
            <span className="font-bold text-white">{title.toUpperCase()}</span>
          )}
        </h1>
        <p className="max-w-md text-slate-400 text-sm md:text-base leading-relaxed mb-10 border-l-2 pl-6 transition-colors duration-300" style={{ borderColor: themeData.color }}>
          {desc}
        </p>
      </div>
    </div>
  );
}

// --- Componente: Terreno ---
function TerrainParticles({ activeTheme, rotationSpeed }) {
  const pointsRef = useRef();
  const count = 100000; const size = 120;

  useFrame((state, delta) => { if (pointsRef.current) pointsRef.current.rotation.y += delta * rotationSpeed * 0.5; });

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3); const col = new Float32Array(count * 3); const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      let x = (Math.random() - 0.5) * size; let z = (Math.random() - 0.5) * size; let y = 0;
      if (activeTheme === 'LIDAR') {
        y = Math.sin(x * 0.5) * Math.cos(z * 0.5) * 2; if (Math.random() > 0.98) y += 5; if (x > -10 && x < 10 && z > -10 && z < 10) y = Math.floor(y + 2);
      } else if (activeTheme === 'DRONE') {
        y += Math.sin(x * 0.1 + z * 0.15) * 3; y += Math.random() * 0.5;
      } else if (activeTheme === 'GNSS') {
        x = Math.round(x); z = Math.round(z); y = Math.sin(x * 0.2) * Math.cos(z * 0.2) * 2;
      } else { y += Math.sin(x * 0.05 + z * 0.05) * 4; y += Math.sin(x * 0.2 + z * 0.1) * 1.5; y += Math.sin(x * 0.5 + z * 0.4) * 0.5; y += Math.random() * 0.2; }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      const height = (y + 6) / 12;
      if (activeTheme === 'LIDAR') {
        const scanBand = (x + 60) % 20; if (scanBand < 2) color.setHex(0xff0000); else color.setHSL(0.0, 1.0, 0.1 + height * 0.2);
      } else if (activeTheme === 'DRONE') {
        if (height < 0.3) color.setHex(0x1e293b); else if (height < 0.6) color.setHex(0x4ade80); else color.setHex(0xd97706);
      } else if (activeTheme === 'GNSS') {
        if (Math.abs(x) < 0.5 || Math.abs(z) < 0.5) color.setHex(0xffffff); else color.setHSL(0.6, 1.0, 0.5);
      } else { if (height < 0.25) color.setHSL(0.6, 0.8, 0.1 + height * 0.4); else if (height < 0.5) color.setHSL(0.3, 0.6, 0.1 + (height - 0.25) * 0.5); else if (height < 0.8) color.setHSL(0.08, 0.4, 0.3 + (height - 0.5) * 0.5); else color.setHSL(0.55, 0.2, 0.8 + (height - 0.8)); }
      color.toArray(col, i * 3);
    }
    return [pos, col];
  }, [activeTheme]);
  return <Points ref={pointsRef} positions={positions} colors={colors} stride={3} frustumCulled={false}><PointMaterial transparent vertexColors size={activeTheme === 'GNSS' ? 0.1 : 0.15} sizeAttenuation={true} depthWrite={false} opacity={0.8} /></Points>;
}

const Header = () => (
  <header className="absolute top-0 left-0 w-full z-20 flex items-center justify-between p-8 md:p-12 pointer-events-none">
    <div className="flex items-center gap-4 pointer-events-auto cursor-pointer group">
      <div className="w-10 h-10 border border-blue-500/50 rounded-full flex items-center justify-center group-hover:bg-blue-500/10 transition-colors duration-300">
        <span className="text-blue-400 font-bold tracking-wider text-xs">ST</span>
      </div>
      <div className="flex flex-col">
        <h1 className="text-white font-medium tracking-[0.2em] text-sm md:text-base leading-none">
          SOLUCIÓN<span className="text-blue-500 font-bold">TOPOGRAFÍA</span>
        </h1>
      </div>
    </div>

    {/* --- MENÚ DE NAVEGACIÓN (RESTAURADO) --- */}
    <nav className="hidden md:flex gap-8 pointer-events-auto">
      {['Servicios', 'Tecnología', 'Proyectos', 'Contacto'].map((item) => (
        <a key={item} href="#" className="text-sm text-slate-400 hover:text-white tracking-widest uppercase transition-colors duration-300 text-[10px]">
          {item}
        </a>
      ))}
    </nav>
  </header>
);

const SpeedControl = ({ rotationSpeed, setRotationSpeed }) => (
  <div className="absolute bottom-10 left-10 z-20 pointer-events-auto flex flex-col gap-2">
    <div className="flex items-center gap-2 mb-1">
      <Activity className="w-3 h-3 text-blue-400" />
      <span className="text-[10px] text-blue-400 font-mono tracking-widest uppercase">Velocidad</span>
    </div>
    <div className="flex items-center gap-4 bg-black/50 backdrop-blur-sm border border-white/10 p-3 rounded-lg hover:border-blue-500/30 transition-colors">
      <button onClick={() => setRotationSpeed(Math.max(0, rotationSpeed - 0.1))} className="text-slate-400 hover:text-white"><Minus className="w-3 h-3" /></button>
      <input type="range" min="0" max="1" step="0.01" value={rotationSpeed} onChange={(e) => setRotationSpeed(parseFloat(e.target.value))} className="w-32 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:rounded-full" />
      <button onClick={() => setRotationSpeed(Math.min(1, rotationSpeed + 0.1))} className="text-slate-400 hover:text-white"><Plus className="w-3 h-3" /></button>
    </div>
  </div>
);

export default function App() {
  const [currentNode, setCurrentNode] = useState(null);
  const [rotationSpeed, setRotationSpeed] = useState(0.2);
  const [showInfo, setShowInfo] = useState(false);
  const activeTheme = currentNode ? currentNode.theme : 'DEFAULT';

  const handleNavigate = (node) => {
    if (node.children && node.children.length > 0) setCurrentNode(node);
    else { setCurrentNode(node); setShowInfo(true); }
  };

  const handleBack = () => {
    if (showInfo) { setShowInfo(false); const parent = TOPIC_TREE.find(p => p.children && p.children.find(c => c.id === currentNode.id)); setCurrentNode(parent || null); }
    else setCurrentNode(null);
  };
  const handleJump = (targetNode) => { setCurrentNode(targetNode); setShowInfo(false); };

  return (
    <div className="w-full h-screen bg-[#01030a] overflow-hidden relative font-sans">
      <Header />

      {currentNode && (
        <div className="absolute top-32 left-8 z-30 pointer-events-auto">
          <button onClick={handleBack} className="flex items-center gap-2 text-white/70 hover:text-white transition-colors bg-black/40 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-xs font-bold tracking-widest uppercase">Volver</span>
          </button>
        </div>
      )}

      {/* Hero Overlay Restaurado */}
      <HeroOverlay theme={activeTheme} currentNode={currentNode} />

      <SpeedControl rotationSpeed={rotationSpeed} setRotationSpeed={setRotationSpeed} />

      <Canvas camera={{ position: [0, 40, 50], fov: 40 }}>
        <color attach="background" args={['#01030a']} />
        <fog attach="fog" args={['#01030a', 20, 90]} />
        <Suspense fallback={null}>
          <TerrainParticles activeTheme={activeTheme} rotationSpeed={rotationSpeed} />
          {!showInfo && <LocationMarkers currentNode={currentNode} onNavigate={handleNavigate} />}
          {showInfo && <InfoCard node={currentNode} onJump={handleJump} onClose={handleBack} />}
        </Suspense>
        <MapControls enableDamping={true} dampingFactor={0.05} screenSpacePanning={false} minDistance={5} maxDistance={60} maxPolarAngle={Math.PI / 2.2} />
      </Canvas>

      {/* --- HUD INFERIOR DERECHO (RESTAURADO) --- */}
      <div className="absolute bottom-10 right-10 z-10 hidden md:flex gap-8 text-[10px] text-slate-600 tracking-widest font-mono pointer-events-none select-none">
        <span>COORDS: 40.4168° N, 3.7038° W</span>
        <span>MODE: {activeTheme}</span>
        <span className="text-blue-500 opacity-80 animate-pulse">
          SCAN_SPEED: {(rotationSpeed * 100).toFixed(0)}%
        </span>
      </div>
    </div>
  );
}