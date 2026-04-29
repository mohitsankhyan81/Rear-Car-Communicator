import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';

// --------------------------------------------------------------
// 1. Car with rear LED display + roof message
// --------------------------------------------------------------
function Car({ lane, z, color, showLed, message, showRoofMessage = false }) {
  const groupRef = useRef();
  const laneX = lane === 'left' ? -2.6 : lane === 'center' ? 0 : 2.6;

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.x = laneX;
      groupRef.current.position.z = z;
    }
  });

  // Rear LED canvas texture
  const ledTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    return { canvas, ctx, texture };
  }, []);

  useEffect(() => {
    if (!showLed) return;
    const { canvas, ctx, texture } = ledTexture;
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // LED dot matrix effect
    ctx.fillStyle = '#1a1a1a';
    for (let i = 0; i < canvas.width; i += 12) {
      for (let j = 0; j < canvas.height; j += 12) {
        ctx.fillRect(i, j, 5, 5);
      }
    }
    ctx.font = `Bold ${canvas.width * 0.12}px "Monaco", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#00ffcc';
    ctx.fillText(message, canvas.width / 2, canvas.height / 2);
    ctx.fillStyle = '#ffffff';
    ctx.font = `Bold ${canvas.width * 0.11}px monospace`;
    ctx.fillText(message, canvas.width / 2, canvas.height / 2);
    texture.needsUpdate = true;
  }, [message, ledTexture, showLed]);

  return (
    <group ref={groupRef} position={[laneX, 0, z]} castShadow receiveShadow>
      {/* Body */}
      <mesh castShadow receiveShadow position={[0, 0.2, 0]}>
        <boxGeometry args={[1.9, 0.45, 4.2]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.7} />
      </mesh>
      {/* Roof */}
      <mesh castShadow position={[0, 0.6, -0.2]}>
        <boxGeometry args={[1.3, 0.4, 2.2]} />
        <meshStandardMaterial color="#2c3e50" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Windshield */}
      <mesh castShadow position={[0, 0.7, 1.5]}>
        <boxGeometry args={[1.25, 0.25, 0.8]} />
        <meshStandardMaterial color="#88ccff" emissive="#112233" metalness={0.9} />
      </mesh>
      {/* Rear window */}
      <mesh castShadow position={[0, 0.65, -1.8]}>
        <boxGeometry args={[1.25, 0.25, 0.6]} />
        <meshStandardMaterial color="#88ccff" metalness={0.7} />
      </mesh>
      {/* Wheels */}
      {[
        [-0.9, 0.15, 1.2],
        [0.9, 0.15, 1.2],
        [-0.9, 0.15, -1.3],
        [0.9, 0.15, -1.3],
      ].map((pos, i) => (
        <mesh key={i} position={[pos[0], pos[1], pos[2]]} castShadow>
          <cylinderGeometry args={[0.38, 0.38, 0.5, 24]} rotation={[0, Math.PI / 2, 0]} />
          <meshStandardMaterial color="#111" metalness={0.9} roughness={0.4} />
        </mesh>
      ))}
      {/* Headlights */}
      {[0.65, -0.65].map((x) => (
        <mesh key={x} position={[x, 0.28, 2.05]} castShadow>
          <sphereGeometry args={[0.18, 16, 16]} />
          <meshStandardMaterial color="#ffdd99" emissive="#ffaa66" emissiveIntensity={0.8} />
        </mesh>
      ))}
      {/* Taillights */}
      {[0.8, -0.8].map((x) => (
        <mesh key={x} position={[x, 0.25, -2.05]} castShadow>
          <boxGeometry args={[0.3, 0.28, 0.12]} />
          <meshStandardMaterial color="#ff3300" emissive="#ff2200" emissiveIntensity={0.9} />
        </mesh>
      ))}
      {/* Rear LED Panel (visible to following car) */}
      {showLed && (
        <group position={[0, 0.45, -2.12]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[1.5, 0.6, 0.08]} />
            <meshStandardMaterial color="#111" metalness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[1.3, 0.45]} />
            <meshStandardMaterial map={ledTexture.texture} emissive="#00ffaa" emissiveIntensity={0.85} />
          </mesh>
          <pointLight intensity={0.5} distance={2} color="#00ffaa" position={[0, 0, 0.2]} />
        </group>
      )}
      {/* Roof message – additional visibility for the following driver */}
      {showRoofMessage && showLed && (
        <Text
          position={[0, 1.1, 0]}
          fontSize={0.4}
          color="#ffaa00"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000000"
        >
          {message}
        </Text>
      )}
      <mesh position={[0, 0.45, -2.2]}>
        <boxGeometry args={[1.5, 0.1, 0.15]} />
        <meshStandardMaterial color="#222" metalness={0.6} />
      </mesh>
    </group>
  );
}

// --------------------------------------------------------------
// 2. Highway with scrolling lane markings
// --------------------------------------------------------------
function Highway() {
  const [offset, setOffset] = useState(0);
  useFrame((state, delta) => {
    setOffset(prev => (prev + delta * 4.5) % 6);
  });
  const dashes = [];
  for (let z = -120; z < 120; z += 6) dashes.push(z + offset);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 250]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.85} metalness={0.05} />
      </mesh>
      {/* Outer boundaries */}
      {[-5.2, 5.2].map(x => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.04, 0]}>
          <planeGeometry args={[0.2, 250]} />
          <meshStandardMaterial color="#f8f8f8" emissive="#aaaaaa" />
        </mesh>
      ))}
      {/* Lane lines */}
      {[-2.6, 0, 2.6].map(laneX => (
        dashes.map((z, i) => (
          <mesh key={`${laneX}-${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[laneX, 0.045, z]}>
            <planeGeometry args={[0.18, 3.2]} />
            <meshStandardMaterial color={laneX === 0 ? '#ffcc44' : '#ffffff'} />
          </mesh>
        ))
      ))}
    </group>
  );
}

// --------------------------------------------------------------
// 3. 3D Scene
// --------------------------------------------------------------
function Scene({ frontLane, frontZ, rearLane, rearZ, ledMessage }) {
  return (
    <Canvas shadows camera={{ position: [0, 5.5, 18], fov: 48 }} style={{ background: '#05070d' }}>
      <ambientLight intensity={0.6} />
      <directionalLight castShadow intensity={1.8} position={[8, 12, 5]} shadow-mapSize={1024} />
      <pointLight position={[-4, 5, 2]} intensity={0.8} color="#5577aa" />
      <fog attach="fog" args={['#05070d', 40, 95]} />
      <Environment preset="night" background={false} />
      <Highway />
      {/* Front car (red) with LED and roof message */}
      <Car lane={frontLane} z={frontZ} color="#d64531" showLed message={ledMessage} showRoofMessage />
      {/* Rear car (blue) without LED */}
      <Car lane={rearLane} z={rearZ} color="#2c7da0" showLed={false} />
      <OrbitControls enableZoom enablePan={false} maxPolarAngle={Math.PI / 2.5} minDistance={6} maxDistance={22} target={[0, 1, -5]} />
    </Canvas>
  );
}

// --------------------------------------------------------------
// 4. Main App – Rear car stops at safe gap, waits for signal, overtakes only on PASS
// --------------------------------------------------------------
export default function App() {
  const FRONT_Z = -10;               // stationary front car
  const FRONT_LANE = 'center';
  const START_Z = 18;                // rear car starts far behind
  const SAFE_GAP = 5.5;              // stops when distance <= 5.5 (visible gap)
  const NORMAL_SPEED = 0.1;
  const OVERTAKE_SPEED = 0.28;
  const RESPAWN_DELAY = 500;

  const [rearZ, setRearZ] = useState(START_Z);
  const [rearLane, setRearLane] = useState('center');
  const [ledMessage, setLedMessage] = useState('READY');
  const [isOvertaking, setIsOvertaking] = useState(false);
  const [waitingForSignal, setWaitingForSignal] = useState(false);

  // Movement: rear car approaches until it reaches safe gap, then stops
  useEffect(() => {
    const interval = setInterval(() => {
      if (isOvertaking) return;

      const distanceToFront = rearZ - FRONT_Z; // positive when behind
      const isBehind = rearZ > FRONT_Z;
      const tooClose = isBehind && distanceToFront <= SAFE_GAP;

      if (!waitingForSignal && isBehind && !tooClose) {
        // Move forward
        setRearZ(prev => prev - NORMAL_SPEED);
      } else if (isBehind && tooClose && !waitingForSignal) {
        // Arrived at safe distance – stop and wait for signal
        setWaitingForSignal(true);
      } else if (!isBehind && !isOvertaking) {
        // Safety: if ahead, respawn
        setRearZ(START_Z);
        setWaitingForSignal(false);
      }
    }, 16);
    return () => clearInterval(interval);
  }, [rearZ, isOvertaking, waitingForSignal]);

  // Overtaking maneuver (only allowed when waiting and signal is PASS)
  const startOvertake = (direction) => {
    if (!waitingForSignal || isOvertaking) return;
    const targetLane = direction === 'left' ? 'left' : 'right';
    setLedMessage(direction === 'left' ? 'PASS LEFT' : 'PASS RIGHT');
    setIsOvertaking(true);
    setRearLane(targetLane);

    let frames = 0;
    const ovInterval = setInterval(() => {
      frames++;
      setRearZ(prev => prev - OVERTAKE_SPEED);
      // Overtake complete when rear car is ahead of front car
      if (rearZ <= FRONT_Z - 2.5 || frames > 80) {
        clearInterval(ovInterval);
        // Respawn rear car far behind after a short delay
        setTimeout(() => {
          setRearZ(START_Z);
          setRearLane('center');
          setLedMessage('READY');
          setIsOvertaking(false);
          setWaitingForSignal(false);
        }, RESPAWN_DELAY);
      }
    }, 16);
  };

  // Signal handlers
  const passLeft = () => startOvertake('left');
  const passRight = () => startOvertake('right');

  const waitSignal = () => {
    if (!waitingForSignal || isOvertaking) return;
    setLedMessage('WAIT');
    setTimeout(() => {
      if (ledMessage === 'WAIT') setLedMessage('READY');
    }, 2000);
  };

  const helpSignal = () => {
    if (!waitingForSignal || isOvertaking) return;
    setLedMessage('HELP');
    setTimeout(() => {
      if (ledMessage === 'HELP') setLedMessage('READY');
    }, 2000);
  };

  const resetSimulation = () => {
    if (isOvertaking) return;
    setRearZ(START_Z);
    setRearLane('center');
    setLedMessage('READY');
    setIsOvertaking(false);
    setWaitingForSignal(false);
  };

  // Safety: if rear car somehow passes front without overtaking, respawn
  useEffect(() => {
    if (!isOvertaking && rearZ < FRONT_Z - 1) {
      setRearZ(START_Z);
      setWaitingForSignal(false);
    }
  }, [rearZ, isOvertaking]);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <Scene
        frontLane={FRONT_LANE}
        frontZ={FRONT_Z}
        rearLane={rearLane}
        rearZ={rearZ}
        ledMessage={ledMessage}
      />

      {/* UI Controls – matches hardware buttons */}
      <div className="absolute bottom-5 left-5 right-5 flex flex-wrap justify-center gap-3 bg-black/80 backdrop-blur-md rounded-2xl p-3 border border-white/20 z-10 shadow-xl">
        <button onClick={passLeft} className="px-5 py-2 rounded-full bg-emerald-700 hover:bg-emerald-600 text-white font-bold transition hover:scale-105 shadow-md">
          ⬅️ PASS LEFT
        </button>
        <button onClick={passRight} className="px-5 py-2 rounded-full bg-emerald-700 hover:bg-emerald-600 text-white font-bold transition hover:scale-105 shadow-md">
          PASS RIGHT ➡️
        </button>
        <button onClick={waitSignal} className="px-5 py-2 rounded-full bg-red-700 hover:bg-red-600 text-white font-bold transition hover:scale-105 shadow-md">
          ⚠️ WAIT
        </button>
        <button onClick={helpSignal} className="px-5 py-2 rounded-full bg-yellow-600 hover:bg-yellow-500 text-white font-bold transition hover:scale-105 shadow-md">
          🆘 HELP
        </button>
        <button onClick={resetSimulation} className="px-6 py-2 rounded-full bg-blue-700 hover:bg-blue-600 text-white font-bold transition hover:scale-105 shadow-md">
          ⟳ RESET
        </button>
        <div className="px-4 py-2 rounded-full bg-black/70 border-2 border-green-400 text-green-400 font-mono font-bold text-base md:text-lg tracking-wider shadow-inner">
          {ledMessage}
        </div>
      </div>

      {/* Instructions */}
      <div className="absolute top-4 left-4 text-xs text-white/70 bg-black/50 px-3 py-1.5 rounded-full pointer-events-none backdrop-blur-sm z-10">
        🚗 Front car (red) shows LED & roof message | Rear car (blue) stops at safe gap, waits for signal, overtakes only on PASS
      </div>
    </div>
  );
}