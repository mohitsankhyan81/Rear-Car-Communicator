import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Environment, Box, Cylinder, Torus, Sphere, Html } from '@react-three/drei';
import * as THREE from 'three';

// ------------------- Scrolling LED Matrix (Rear Display) -------------------
const ScrollingLED = ({ message }) => {
  const canvasRef = useRef(null);
  const textureRef = useRef(null);
  const offsetRef = useRef(0);
  const speed = 2.0;

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    canvasRef.current = canvas;
    const texture = new THREE.CanvasTexture(canvas);
    textureRef.current = texture;
    drawLED(canvas, message, 0);
    texture.needsUpdate = true;
    return () => texture.dispose();
  }, []);

  useEffect(() => {
    offsetRef.current = 0;
    if (canvasRef.current && textureRef.current) {
      drawLED(canvasRef.current, message, 0);
      textureRef.current.needsUpdate = true;
    }
  }, [message]);

  useFrame(() => {
    if (!canvasRef.current || !textureRef.current) return;
    offsetRef.current += speed;
    drawLED(canvasRef.current, message, offsetRef.current);
    textureRef.current.needsUpdate = true;
  });

  const drawLED = (canvas, msg, offset) => {
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);
    // LED grid dots
    ctx.fillStyle = '#00ffcc';
    for (let i = 0; i < 200; i++) {
      ctx.fillRect((i * 29) % w, (i * 17) % h, 2, 2);
    }
    // Scrolling text
    ctx.font = `bold 48px 'Monaco', monospace`;
    const textWidth = ctx.measureText(msg).width;
    const xPos = w - (offset % (textWidth + w));
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#00ffff';
    ctx.shadowColor = '#00aaff';
    ctx.shadowBlur = 10;
    ctx.fillText(msg, xPos, h/2 + 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(msg, xPos - 1, h/2 + 15);
  };

  return (
    <mesh position={[0, 0.85, -1.9]}>
      <boxGeometry args={[2.4, 0.65, 0.08]} />
      <meshStandardMaterial color="#0a0a0a" metalness={0.9} roughness={0.1} emissive="#004466" />
      <mesh position={[0, 0, 0.05]}>
        <planeGeometry args={[2.2, 0.55]} />
        <meshStandardMaterial map={textureRef.current} emissive="#33aaff" emissiveIntensity={0.8} />
      </mesh>
    </mesh>
  );
};

// ------------------- Roof Message for Front Car -------------------
const RoofSign = ({ message }) => {
  return (
    <mesh position={[0, 1.25, 0.1]}>
      <boxGeometry args={[1.8, 0.2, 0.9]} />
      <meshStandardMaterial color="#111111" metalness={0.7} emissive="#330000" />
      <Text position={[0, 0.12, 0]} fontSize={0.28} color="#ff6666" anchorX="center" anchorY="middle" fontWeight="bold">
        {message}
      </Text>
    </mesh>
  );
};

// ------------------- Reusable Car Component (Bold & Beautiful) -------------------
const Car = ({ color, position, hasRearLED = false, ledMessage = "", hasRoofSign = false, roofMessage = "" }) => {
  // Helper to create shiny materials
  const paintMaterial = new THREE.MeshStandardMaterial({ color: color, metalness: 0.9, roughness: 0.2 });
  
  return (
    <group position={position} scale={1.2}>
      {/* Main body */}
      <Box args={[2.1, 0.6, 4.4]} position={[0, 0.18, 0]} material={paintMaterial} />
      {/* Roof/cabin */}
      <Box args={[1.55, 0.5, 2.3]} position={[0, 0.68, -0.35]} material={paintMaterial} />
      {/* Hood accent */}
      <Box args={[1.8, 0.25, 1.3]} position={[0, 0.42, 1.7]} material={new THREE.MeshStandardMaterial({ color: "#cc4400", metalness: 0.8 })} />
      {/* Windshield */}
      <Box args={[1.4, 0.35, 1.8]} position={[0, 0.92, -0.3]} material={new THREE.MeshStandardMaterial({ color: "#335588", emissive: "#112233", transparent: true, opacity: 0.7 })} />
      <Box args={[1.4, 0.35, 0.9]} position={[0, 0.92, 0.95]} material={new THREE.MeshStandardMaterial({ color: "#335588", transparent: true, opacity: 0.6 })} />
      {/* Headlights */}
      <Box args={[0.45, 0.25, 0.2]} position={[-0.98, 0.38, 2.2]} material={new THREE.MeshStandardMaterial({ color: "#ffdd77", emissive: "#ffaa33", emissiveIntensity: 0.7 })} />
      <Box args={[0.45, 0.25, 0.2]} position={[0.98, 0.38, 2.2]} material={new THREE.MeshStandardMaterial({ color: "#ffdd77", emissive: "#ffaa33", emissiveIntensity: 0.7 })} />
      {/* Taillights */}
      <Box args={[0.5, 0.3, 0.2]} position={[-1.0, 0.45, -2.2]} material={new THREE.MeshStandardMaterial({ color: "#ff3333", emissive: "#ff0000", emissiveIntensity: 0.5 })} />
      <Box args={[0.5, 0.3, 0.2]} position={[1.0, 0.45, -2.2]} material={new THREE.MeshStandardMaterial({ color: "#ff3333", emissive: "#ff0000", emissiveIntensity: 0.5 })} />
      {/* Wheels */}
      {[
        [-1.1, 0.12, 1.3], [1.1, 0.12, 1.3],
        [-1.1, 0.12, -1.4], [1.1, 0.12, -1.4]
      ].map((pos, i) => (
        <group key={i} position={pos}>
          <Cylinder args={[0.55, 0.55, 0.65, 32]} rotation={[0, 0, Math.PI/2]}>
            <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.3} />
          </Cylinder>
          <Torus args={[0.42, 0.07, 16, 48]} rotation={[Math.PI/2, 0, 0]}>
            <meshStandardMaterial color="#ccccdd" metalness={0.9} />
          </Torus>
        </group>
      ))}
      
      {/* Optional rear LED screen */}
      {hasRearLED && <ScrollingLED message={ledMessage} />}
      
      {/* Optional roof sign */}
      {hasRoofSign && <RoofSign message={roofMessage} />}
    </group>
  );
};

// ------------------- Door for Blue Car (Driver side) -------------------
const BlueCarDoor = ({ isOpen }) => {
  const doorAngle = isOpen ? -1.3 : 0;
  return (
    <group position={[-1.35, 0.35, 0.3]} rotation={[0, doorAngle, 0]}>
      <Box args={[0.13, 0.95, 1.55]} material={new THREE.MeshStandardMaterial({ color: "#b85c1a", metalness: 0.5 })} />
      <Box args={[0.07, 0.55, 1.1]} position={[0.09, 0.1, 0]} material={new THREE.MeshStandardMaterial({ color: "#ffaa66" })} />
      <Box args={[0.16, 0.07, 0.08]} position={[0.12, 0.2, 0.75]} material={new THREE.MeshStandardMaterial({ color: "#ffdd88", metalness: 0.9 })} />
    </group>
  );
};

// ------------------- Full 3D Scene with Two Cars -------------------
const TrafficScene = ({ blueCarMessage, doorOpen, blueCarColor, frontRoofMessage }) => {
  // Ensure colors are bright
  const safeColor = blueCarColor || "#1e88e5";
  
  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[5, 10, 3]} intensity={1.4} castShadow />
      <pointLight position={[-2, 3, 2]} intensity={0.7} color="#ffaa66" />
      <pointLight position={[2, 3, -2]} intensity={0.7} color="#66aaff" />
      {/* Fill light from below for underglow effect */}
      <pointLight position={[0, -1, 0]} intensity={0.5} color="#88aaff" />
      
      <Environment preset="sunset" background={false} />
      
      {/* Reflective ground with road markings */}
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, -0.3, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#151515" roughness={0.3} metalness={0.7} />
      </mesh>
      
      {/* Road dashed line */}
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, -0.25, 0]}>
        <planeGeometry args={[0.4, 14]} />
        <meshStandardMaterial color="#ffdd44" emissive="#aa9911" />
      </mesh>
      
      {/* Front Car (Red) */}
      <Car 
        color="#e63946" 
        position={[0, 0, 3.5]} 
        hasRoofSign={true}
        roofMessage={frontRoofMessage}
      />
      
      {/* Rear Car (Blue, customizable) */}
      <group>
        <Car 
          color={safeColor} 
          position={[0, 0, -1.8]} 
          hasRearLED={true}
          ledMessage={blueCarMessage}
        />
        <BlueCarDoor isOpen={doorOpen} />
      </group>
      
      {/* Floating particles for uniqueness */}
      <Sparkles count={300} scale={[8, 3, 8]} size={0.08} color="#44aaff" opacity={0.4} />
      
      <OrbitControls
        enableZoom={true}
        enablePan={true}
        zoomSpeed={0.8}
        rotateSpeed={0.8}
        target={[0, 0.6, 1.0]}
        maxPolarAngle={Math.PI / 2.2}
      />
    </>
  );
};

// Helper component for particles
const Sparkles = ({ count, scale, size, color, opacity }) => {
  const points = useRef();
  const positions = useRef([]);
  
  useEffect(() => {
    const posArray = [];
    for (let i = 0; i < count; i++) {
      posArray.push((Math.random() - 0.5) * scale[0]);
      posArray.push((Math.random() - 0.5) * scale[1]);
      posArray.push((Math.random() - 0.5) * scale[2]);
    }
    positions.current = posArray;
    if (points.current) {
      points.current.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(posArray), 3));
    }
  }, [count, scale]);
  
  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={new Float32Array(positions.current)} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color={color} size={size} transparent opacity={opacity} blending={THREE.AdditiveBlending} />
    </points>
  );
};

// ------------------- Main Component -------------------
export default function Carinfo() {
  const [blueCarMessage, setBlueCarMessage] = useState('🚗 READY');
  const [activeButton, setActiveButton] = useState(-1);
  const [doorOpen, setDoorOpen] = useState(false);
  const [blueCarColor, setBlueCarColor] = useState('#1e88e5'); // Bright blue
  const [frontRoofMessage, setFrontRoofMessage] = useState('🚦 SAFE GAP');

  const buttons = [
    { label: 'PASS LEFT', message: '← PASS LEFT', color: 'bg-blue-600', icon: '⬅️' },
    { label: 'PASS RIGHT', message: 'PASS RIGHT →', color: 'bg-emerald-600', icon: '➡️' },
    { label: 'WAIT', message: 'WAIT ⏸', color: 'bg-amber-600', icon: '⏸️' },
    { label: 'HELP', message: 'HELP 🚨', color: 'bg-red-600', icon: '🆘' },
  ];

  const colorOptions = [
    { name: 'Red', value: '#e63946' },
    { name: 'Green', value: '#2ecc71' },
    { name: 'Blue', value: '#1e88e5' },
    { name: 'Yellow', value: '#f1c40f' },
    { name: 'Orange', value: '#f39c12' },
    { name: 'Pink', value: '#e91e63' },
    { name: 'White', value: '#f5f5f5' },
    { name: 'Purple', value: '#9b59b6' },
  ];

  const handlePress = (index, msg) => {
    setBlueCarMessage(msg);
    setActiveButton(index);
    // Update front car's roof message based on button
    if (msg.includes('PASS')) {
      setFrontRoofMessage('🚀 OVERTAKE NOW');
      setTimeout(() => setFrontRoofMessage('🚦 SAFE GAP'), 1800);
    } else if (msg === 'WAIT ⏸') {
      setFrontRoofMessage('⏹️ HOLD POSITION');
      setTimeout(() => setFrontRoofMessage('🚦 SAFE GAP'), 1800);
    } else if (msg === 'HELP 🚨') {
      setFrontRoofMessage('🆘 EMERGENCY STOP');
      setTimeout(() => setFrontRoofMessage('🚦 SAFE GAP'), 2500);
    }
    setTimeout(() => setActiveButton(-1), 250);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gradient-to-b from-gray-950 to-black">
      <Canvas shadows camera={{ position: [4.5, 2.8, 7], fov: 45 }} style={{ background: '#03030f' }}>
        <TrafficScene 
          blueCarMessage={blueCarMessage}
          doorOpen={doorOpen}
          blueCarColor={blueCarColor}
          frontRoofMessage={frontRoofMessage}
        />
      </Canvas>

      {/* 4 Premium Buttons */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-6 px-4 z-20 flex-wrap">
        {buttons.map((btn, idx) => (
          <button
            key={idx}
            onClick={() => handlePress(idx, btn.message)}
            className={`
              ${btn.color} transform transition-all duration-200 
              px-8 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 font-bold text-white text-lg 
              backdrop-blur-sm bg-opacity-90 border border-white/30 
              hover:scale-105 hover:shadow-blue-500/30 active:scale-95 focus:outline-none
              ${activeButton === idx ? 'ring-4 ring-white scale-105 shadow-2xl brightness-110' : ''}
            `}
          >
            <span className="text-2xl drop-shadow">{btn.icon}</span>
            <span className="tracking-wide">{btn.label}</span>
          </button>
        ))}
      </div>

      {/* Door Control Button */}
      <div className="absolute bottom-8 left-6 z-20">
        <button
          onClick={() => setDoorOpen(!doorOpen)}
          className="bg-gray-800/90 hover:bg-gray-700 text-white px-6 py-3 rounded-xl shadow-xl flex items-center gap-2 border border-gray-500 transition-all font-medium backdrop-blur-sm"
        >
          <span className="text-2xl">🚪</span>
          <span>{doorOpen ? 'CLOSE DOOR' : 'OPEN DOOR'}</span>
        </button>
      </div>

      {/* Car Color Picker for Blue Car */}
      <div className="absolute top-24 left-4 z-20 bg-black/60 backdrop-blur-md rounded-xl p-3 border border-white/20">
        <p className="text-white text-xs mb-2 font-bold tracking-wider">🎨 COLOR (BLUE CAR)</p>
        <div className="flex gap-2 flex-wrap max-w-[180px]">
          {colorOptions.map((col) => (
            <button
              key={col.value}
              onClick={() => setBlueCarColor(col.value)}
              className={`w-8 h-8 rounded-full border-2 transition-all ${blueCarColor === col.value ? 'border-white scale-110 shadow-lg' : 'border-gray-400'}`}
              style={{ backgroundColor: col.value }}
              title={col.name}
            />
          ))}
        </div>
      </div>

      {/* Info Card */}
      <div className="absolute top-24 right-4 z-20 bg-black/60 backdrop-blur-md rounded-2xl p-4 border-l-4 border-cyan-400 shadow-2xl max-w-[240px]">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🚦</span>
          <span className="font-mono text-sm font-bold text-cyan-300">4 BUTTONS • SAFER ROADS</span>
        </div>
        <p className="text-gray-300 text-xs mt-2">👉 Press any button → rear LED displays message instantly</p>
        <p className="text-gray-300 text-xs mt-1">🚗 Front car roof shows safe gap / overtake status</p>
        <p className="text-gray-300 text-xs mt-1">🚪 Open door, 🎨 change color, 🖱️ drag to rotate</p>
        <div className="mt-2 pt-1 border-t border-gray-600 text-center">
          <span className="text-cyan-400 text-xs font-bold">⚡ Instant Communication • Low Cost</span>
        </div>
      </div>

      {/* Rear LED Live Preview */}
      <div className="absolute bottom-28 left-4 z-20 bg-black/70 backdrop-blur rounded-xl px-4 py-2 border border-cyan-400/60 shadow-lg">
        <p className="text-cyan-400 text-[10px] font-mono tracking-wider">🔴 BLUE CAR REAR LED</p>
        <p className="text-white font-mono font-bold text-base tracking-wider">{blueCarMessage}</p>
      </div>
    </div>
  );
}