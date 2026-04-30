import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Environment, Box, Cylinder, Torus, Sphere } from '@react-three/drei';
import * as THREE from 'three';

// ------------------- Scrolling LED Matrix (Rear Display) -------------------
const ScrollingLED = ({ message }) => {
  const canvasRef = useRef(null);
  const textureRef = useRef(null);
  const offsetRef = useRef(0);
  const speed = 2.2;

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
    ctx.fillStyle = '#050b1a';
    ctx.fillRect(0, 0, w, h);
    
    // LED grid dots
    ctx.fillStyle = '#00ffcc';
    for (let i = 0; i < 200; i++) {
      ctx.fillRect((i * 31) % w, (i * 19) % h, 2, 2);
    }
    
    // Scrolling text
    ctx.font = `bold 46px 'Monaco', monospace`;
    const textWidth = ctx.measureText(msg).width;
    const xPos = w - (offset % (textWidth + w));
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#0ff';
    ctx.shadowColor = '#0af';
    ctx.shadowBlur = 12;
    ctx.fillText(msg, xPos, h/2 + 16);
    ctx.fillStyle = '#fff';
    ctx.fillText(msg, xPos - 1, h/2 + 15);
  };

  return (
    <mesh position={[0, 0.85, -1.95]}>
      <boxGeometry args={[2.5, 0.7, 0.08]} />
      <meshStandardMaterial color="#0a0a0a" metalness={0.9} roughness={0.1} emissive="#004466" />
      <mesh position={[0, 0, 0.05]}>
        <planeGeometry args={[2.3, 0.6]} />
        <meshStandardMaterial map={textureRef.current} emissive="#33aaff" emissiveIntensity={0.8} />
      </mesh>
    </mesh>
  );
};

// ------------------- Roof LED Sign (Top of Car) -------------------
const RoofLED = ({ message }) => {
  const canvasRef = useRef(null);
  const textureRef = useRef(null);
  const offsetRef = useRef(0);
  const speed = 2.0;

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 80;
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
    ctx.fillStyle = '#00ff99';
    for (let i = 0; i < 100; i++) {
      ctx.fillRect((i * 23) % w, (i * 17) % h, 1, 1);
    }
    ctx.font = `bold 32px 'Monaco', monospace`;
    const textWidth = ctx.measureText(msg).width;
    const xPos = w - (offset % (textWidth + w));
    ctx.fillStyle = '#ffdd44';
    ctx.shadowBlur = 8;
    ctx.fillText(msg, xPos, h/2 + 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(msg, xPos - 1, h/2 + 9);
  };

  return (
    <mesh position={[0, 1.32, 0.05]}>
      <boxGeometry args={[1.5, 0.22, 0.7]} />
      <meshStandardMaterial color="#111111" metalness={0.8} emissive="#222222" />
      <mesh position={[0, 0.03, 0.04]}>
        <planeGeometry args={[1.3, 0.16]} />
        <meshStandardMaterial map={textureRef.current} emissive="#ffaa33" emissiveIntensity={0.9} />
      </mesh>
    </mesh>
  );
};

// ------------------- Car Body (Single Car) -------------------
const CarBody = ({ color }) => {
  const paintMaterial = new THREE.MeshStandardMaterial({ color: color, metalness: 0.88, roughness: 0.22 });
  
  return (
    <group scale={1.15}>
      {/* Main chassis */}
      <Box args={[2.0, 0.58, 4.3]} position={[0, 0.18, 0]} material={paintMaterial} />
      {/* Roof */}
      <Box args={[1.52, 0.5, 2.25]} position={[0, 0.68, -0.3]} material={paintMaterial} />
      {/* Hood */}
      <Box args={[1.75, 0.26, 1.25]} position={[0, 0.42, 1.65]} material={new THREE.MeshStandardMaterial({ color: "#cc5500", metalness: 0.85 })} />
      {/* Windows */}
      <Box args={[1.38, 0.34, 1.75]} position={[0, 0.92, -0.25]} material={new THREE.MeshStandardMaterial({ color: "#2a4a7a", metalness: 0.8, transparent: true, opacity: 0.7 })} />
      <Box args={[1.38, 0.34, 0.85]} position={[0, 0.92, 0.95]} material={new THREE.MeshStandardMaterial({ color: "#2a4a7a", transparent: true, opacity: 0.65 })} />
      {/* Headlights */}
      <Box args={[0.44, 0.24, 0.18]} position={[-0.95, 0.38, 2.18]} material={new THREE.MeshStandardMaterial({ color: "#ffdd88", emissive: "#ffaa33", emissiveIntensity: 0.7 })} />
      <Box args={[0.44, 0.24, 0.18]} position={[0.95, 0.38, 2.18]} material={new THREE.MeshStandardMaterial({ color: "#ffdd88", emissive: "#ffaa33", emissiveIntensity: 0.7 })} />
      {/* Taillights */}
      <Box args={[0.48, 0.28, 0.18]} position={[-0.98, 0.44, -2.18]} material={new THREE.MeshStandardMaterial({ color: "#ff4444", emissive: "#ff0000", emissiveIntensity: 0.6 })} />
      <Box args={[0.48, 0.28, 0.18]} position={[0.98, 0.44, -2.18]} material={new THREE.MeshStandardMaterial({ color: "#ff4444", emissive: "#ff0000", emissiveIntensity: 0.6 })} />
      {/* Wheels */}
      {[
        [-1.08, 0.12, 1.28], [1.08, 0.12, 1.28],
        [-1.08, 0.12, -1.35], [1.08, 0.12, -1.35]
      ].map((pos, i) => (
        <group key={i} position={pos}>
          <Cylinder args={[0.52, 0.52, 0.6, 32]} rotation={[0, 0, Math.PI/2]} material={new THREE.MeshStandardMaterial({ color: "#1a1a1a", metalness: 0.8 })} />
          <Torus args={[0.4, 0.07, 16, 48]} rotation={[Math.PI/2, 0, 0]} material={new THREE.MeshStandardMaterial({ color: "#ccccdd", metalness: 0.95 })} />
        </group>
      ))}
    </group>
  );
};

// ------------------- Door (Driver Side) -------------------
const CarDoor = ({ isOpen }) => {
  const doorAngle = isOpen ? -1.25 : 0;
  return (
    <group position={[-1.28, 0.35, 0.28]} rotation={[0, doorAngle, 0]}>
      <Box args={[0.12, 0.92, 1.5]} material={new THREE.MeshStandardMaterial({ color: "#b85c1a", metalness: 0.55 })} />
      <Box args={[0.07, 0.55, 1.05]} position={[0.09, 0.1, 0]} material={new THREE.MeshStandardMaterial({ color: "#ffaa66" })} />
      <Box args={[0.15, 0.07, 0.08]} position={[0.12, 0.2, 0.72]} material={new THREE.MeshStandardMaterial({ color: "#ffdd99", metalness: 0.9 })} />
    </group>
  );
};

// ------------------- Full 3D Scene -------------------
const CarScene = ({ currentMessage, doorOpen, carColor }) => {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 8, 3]} intensity={1.3} castShadow />
      <pointLight position={[-2, 2.5, 2]} intensity={0.6} color="#ffaa66" />
      <pointLight position={[2, 2.5, -2]} intensity={0.6} color="#66aaff" />
      <pointLight position={[0, -0.5, 1]} intensity={0.4} color="#88aaff" />
      <Environment preset="city" background={false} />
      
      {/* Reflective ground */}
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, -0.28, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#151515" roughness={0.3} metalness={0.8} />
      </mesh>
      
      {/* Road marking */}
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, -0.23, 0]}>
        <planeGeometry args={[0.35, 10]} />
        <meshStandardMaterial color="#ffdd44" emissive="#aa9911" />
      </mesh>
      
      {/* The Car with Roof LED and Rear LED */}
      <group position={[0, 0, 0]}>
        <CarBody color={carColor} />
        <ScrollingLED message={currentMessage} />
        <RoofLED message={currentMessage} />  {/* New roof LED display */}
        <CarDoor isOpen={doorOpen} />
      </group>
      
      <OrbitControls
        enableZoom={true}
        enablePan={true}
        zoomSpeed={0.9}
        rotateSpeed={0.9}
        target={[0, 0.6, 0]}
        maxPolarAngle={Math.PI / 2.2}
      />
    </>
  );
};

// ------------------- Main Component -------------------
export default function Carinfo() {
  const [currentMessage, setCurrentMessage] = useState('🚗 READY');
  const [activeButton, setActiveButton] = useState(-1);
  const [doorOpen, setDoorOpen] = useState(false);
  const [carColor, setCarColor] = useState('#e63946'); // Start with red

  const buttons = [
    { label: 'PASS FROM LEFT', message: '← PASS LEFT', color: 'bg-blue-600', icon: '⬅️' },
    { label: 'PASS FROM RIGHT', message: 'PASS RIGHT →', color: 'bg-emerald-600', icon: '➡️' },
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
    { name: 'Black', value: '#2c2c2c' },
    { name: 'Purple', value: '#9b59b6' },
  ];

  const handlePress = (index, msg) => {
    setCurrentMessage(msg);
    setActiveButton(index);
    setTimeout(() => setActiveButton(-1), 250);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gradient-to-b from-gray-950 to-black">
      <Canvas shadows camera={{ position: [3.5, 2.5, 5.5], fov: 45 }} style={{ background: '#03030f' }}>
        <CarScene 
          currentMessage={currentMessage}
          doorOpen={doorOpen}
          carColor={carColor}
        />
      </Canvas>

      {/* 4 Buttons */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-5 px-4 z-20 flex-wrap">
        {buttons.map((btn, idx) => (
          <button
            key={idx}
            onClick={() => handlePress(idx, btn.message)}
            className={`
              ${btn.color} transform transition-all duration-200 
              px-7 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 font-bold text-white text-lg 
              backdrop-blur-sm bg-opacity-90 border border-white/30 
              hover:scale-105 hover:shadow-lg active:scale-95 focus:outline-none
              ${activeButton === idx ? 'ring-4 ring-white scale-105 brightness-110' : ''}
            `}
          >
            <span className="text-2xl">{btn.icon}</span>
            <span>{btn.label}</span>
          </button>
        ))}
      </div>

      {/* Door Control */}
      <div className="absolute bottom-8 left-5 z-20">
        <button
          onClick={() => setDoorOpen(!doorOpen)}
          className="bg-gray-800/90 hover:bg-gray-700 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-2 border border-gray-500 transition-all font-medium backdrop-blur-sm"
        >
          <span className="text-xl">🚪</span>
          <span>{doorOpen ? 'CLOSE DOOR' : 'OPEN DOOR'}</span>
        </button>
      </div>

      {/* Color Picker */}
      <div className="absolute top-24 left-4 z-20 bg-black/60 backdrop-blur-md rounded-xl p-3 border border-white/20">
        <p className="text-white text-xs mb-2 font-bold tracking-wider">🎨 CAR COLOR</p>
        <div className="flex gap-2 flex-wrap max-w-[200px]">
          {colorOptions.map((col) => (
            <button
              key={col.value}
              onClick={() => setCarColor(col.value)}
              className={`w-8 h-8 rounded-full border-2 transition-all ${carColor === col.value ? 'border-white scale-110 shadow-lg' : 'border-gray-400'}`}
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
        <p className="text-gray-300 text-xs mt-2">👉 Press any button → rear + roof LED displays message</p>
        <p className="text-gray-300 text-xs mt-1">🚪 Open door, 🎨 change color, 🖱️ drag to rotate</p>
        <div className="mt-2 pt-1 border-t border-gray-600 text-center">
          <span className="text-cyan-400 text-xs font-bold">⚡ Instant Communication • Low Cost</span>
        </div>
      </div>

      {/* Live Preview for Both Displays */}
      <div className="absolute bottom-28 left-4 z-20 bg-black/70 backdrop-blur rounded-xl px-4 py-2 border border-cyan-400/60 shadow-lg">
        <p className="text-cyan-400 text-[10px] font-mono tracking-wider">🔴 REAR & ROOF LED</p>
        <p className="text-white font-mono font-bold text-base tracking-wider">{currentMessage}</p>
      </div>
    </div>
  );
}