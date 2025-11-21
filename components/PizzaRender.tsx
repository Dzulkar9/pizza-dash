import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Stars, Environment, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { ToppingData, ToppingType } from '../types';

// Explicitly declare the intrinsic elements to satisfy TypeScript compiler
// when standard @react-three/fiber types are not automatically picked up.
declare global {
  namespace JSX {
    interface IntrinsicElements {
      mesh: any;
      group: any;
      cylinderGeometry: any;
      meshStandardMaterial: any;
      circleGeometry: any;
      sphereGeometry: any;
      torusGeometry: any;
      planeGeometry: any;
      boxGeometry: any;
      ambientLight: any;
      spotLight: any;
      pointLight: any;
      instancedMesh: any;
      coneGeometry: any;
    }
  }
}

// Augment React's internal JSX as well, as some setups use this instead of global JSX
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      mesh: any;
      group: any;
      cylinderGeometry: any;
      meshStandardMaterial: any;
      circleGeometry: any;
      sphereGeometry: any;
      torusGeometry: any;
      planeGeometry: any;
      boxGeometry: any;
      ambientLight: any;
      spotLight: any;
      pointLight: any;
      instancedMesh: any;
      coneGeometry: any;
    }
  }
}

// --- Individual Topping Meshes ---

// Helper for random organic tilt based on seed
const useOrganicTilt = (seed: string) => {
  return useMemo(() => {
    const hash = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return [
      (Math.sin(hash) * 0.15), // X tilt
      (Math.cos(hash) * 0.15)  // Z tilt
    ];
  }, [seed]);
};

const Pepperoni = ({ x, z, rotation, scale, id }: Omit<ToppingData, 'type'> & { id: string }) => {
  const [tiltX, tiltZ] = useOrganicTilt(id);
  return (
    <mesh position={[x, 0.01, z]} rotation={[tiltX, rotation, tiltZ]} scale={[scale, 1, scale]} castShadow receiveShadow>
      <cylinderGeometry args={[0.35, 0.35, 0.02, 32]} />
      <meshStandardMaterial color="#A93226" roughness={0.4} metalness={0.1} />
      {/* Fat spots/Texture detail */}
      <mesh position={[0.12, 0.011, 0.08]}>
        <circleGeometry args={[0.06, 12]} />
        <meshStandardMaterial color="#CB4335" roughness={0.6} />
      </mesh>
      <mesh position={[-0.1, 0.011, -0.15]}>
        <circleGeometry args={[0.04, 12]} />
        <meshStandardMaterial color="#CB4335" roughness={0.6} />
      </mesh>
    </mesh>
  );
};

const Mushroom = ({ x, z, rotation, scale, id }: Omit<ToppingData, 'type'> & { id: string }) => {
  const [tiltX, tiltZ] = useOrganicTilt(id);
  return (
    <group position={[x, 0, z]} rotation={[tiltX, rotation, tiltZ]} scale={[scale, scale, scale]}>
      {/* Cap */}
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.22, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#E5E7E9" roughness={0.9} />
      </mesh>
      {/* Underside (Gills simulation color) */}
      <mesh position={[0, 0.11, 0]} rotation={[Math.PI, 0, 0]}>
        <circleGeometry args={[0.22, 16]} />
        <meshStandardMaterial color="#A1887F" />
      </mesh>
      {/* Stem */}
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 0.12, 12]} />
        <meshStandardMaterial color="#F4F6F7" roughness={1} />
      </mesh>
    </group>
  );
};

const Olive = ({ x, z, rotation, scale, id }: Omit<ToppingData, 'type'> & { id: string }) => {
  const [tiltX, tiltZ] = useOrganicTilt(id);
  return (
    <mesh position={[x, 0.03, z]} rotation={[Math.PI / 2 + tiltX, rotation, tiltZ]} scale={[scale, scale, scale]} castShadow receiveShadow>
      <torusGeometry args={[0.12, 0.06, 12, 24]} />
      <meshStandardMaterial color="#1b1b1b" roughness={0.2} metalness={0.3} />
    </mesh>
  );
};

const Basil = ({ x, z, rotation, scale, id }: Omit<ToppingData, 'type'> & { id: string }) => {
  const [tiltX, tiltZ] = useOrganicTilt(id);
  return (
    <mesh position={[x, 0.02, z]} rotation={[-Math.PI / 2 + tiltX, rotation, tiltZ]} scale={[scale, scale, scale]} castShadow receiveShadow>
      <planeGeometry args={[0.45, 0.45, 2, 2]} />
      <meshStandardMaterial color="#4ba152" side={THREE.DoubleSide} roughness={0.7} />
      {/* Simple geometry manipulation in shader would be better, but simple prop rotation works for now */}
    </mesh>
  );
};

const Pineapple = ({ x, z, rotation, scale, id }: Omit<ToppingData, 'type'> & { id: string }) => {
  const [tiltX, tiltZ] = useOrganicTilt(id);
  return (
    <mesh position={[x, 0.05, z]} rotation={[tiltX, rotation, tiltZ]} scale={[scale, scale, scale]} castShadow receiveShadow>
      <boxGeometry args={[0.25, 0.15, 0.2]} />
      <meshStandardMaterial color="#F7DC6F" roughness={0.3} emissive="#F39C12" emissiveIntensity={0.1} />
    </mesh>
  );
};

const Bacon = ({ x, z, rotation, scale, id }: Omit<ToppingData, 'type'> & { id: string }) => {
  const [tiltX, tiltZ] = useOrganicTilt(id);
  return (
    <group position={[x, 0.02, z]} rotation={[tiltX, rotation, tiltZ]} scale={[scale, scale, scale]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.04, 0.18]} />
        <meshStandardMaterial color="#A93226" roughness={0.4} />
      </mesh>
      {/* Fat strip */}
      <mesh position={[0, 0.005, 0]}>
        <boxGeometry args={[0.5, 0.041, 0.06]} />
        <meshStandardMaterial color="#F5B7B1" />
      </mesh>
    </group>
  );
};

const Shrimp = ({ x, z, rotation, scale, id }: Omit<ToppingData, 'type'> & { id: string }) => {
  const [tiltX, tiltZ] = useOrganicTilt(id);
  return (
    <mesh position={[x, 0.04, z]} rotation={[Math.PI / 2 + tiltX, rotation, tiltZ]} scale={[scale, scale, scale]} castShadow receiveShadow>
      {/* Partial torus for curled shrimp shape */}
      <torusGeometry args={[0.15, 0.06, 12, 16, Math.PI * 1.2]} />
      <meshStandardMaterial color="#FFAB91" roughness={0.3} />
    </mesh>
  );
};

const Egg = ({ x, z, rotation, scale, id }: Omit<ToppingData, 'type'> & { id: string }) => {
  const [tiltX, tiltZ] = useOrganicTilt(id);
  return (
    <group position={[x, 0.01, z]} rotation={[tiltX, rotation, tiltZ]} scale={[scale, scale, scale]}>
      {/* White */}
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <circleGeometry args={[0.3, 16]} />
        <MeshDistortMaterial color="#FFFFFF" roughness={0.9} distort={0.2} speed={0.5} />
      </mesh>
      {/* Yolk */}
      <mesh position={[0, 0.05, 0]} castShadow>
        <sphereGeometry args={[0.12, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#FFC107" roughness={0.2} metalness={0.1} />
      </mesh>
    </group>
  );
};

const Chili = ({ x, z, rotation, scale, id }: Omit<ToppingData, 'type'> & { id: string }) => {
  const [tiltX, tiltZ] = useOrganicTilt(id);
  return (
    <group position={[x, 0.02, z]} rotation={[tiltX, rotation, tiltZ]} scale={[scale, scale, scale]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        {/* Tapered cylinder for chili shape */}
        <cylinderGeometry args={[0.02, 0.06, 0.4, 8]} />
        <meshStandardMaterial color="#C0392B" roughness={0.4} />
      </mesh>
      {/* Stem */}
      <mesh position={[0, 0, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.03, 0.08, 6]} />
        <meshStandardMaterial color="#2E7D32" roughness={0.8} />
      </mesh>
    </group>
  );
};

const ToppingRenderer: React.FC<{ data: ToppingData }> = ({ data }) => {
  const props = { x: data.x, z: data.z, rotation: data.rotation, scale: data.scale, id: data.id };
  switch (data.type) {
    case ToppingType.PEPPERONI: return <Pepperoni {...props} />;
    case ToppingType.MUSHROOM: return <Mushroom {...props} />;
    case ToppingType.OLIVE: return <Olive {...props} />;
    case ToppingType.BASIL: return <Basil {...props} />;
    case ToppingType.PINEAPPLE: return <Pineapple {...props} />;
    case ToppingType.BACON: return <Bacon {...props} />;
    case ToppingType.SHRIMP: return <Shrimp {...props} />;
    case ToppingType.EGG: return <Egg {...props} />;
    case ToppingType.CHILI: return <Chili {...props} />;
    default: return null;
  }
};

// --- Pizza Box Component ---

const PizzaBox = ({ children, isOpen, isDelivering, isSuccess }: { children: React.ReactNode, isOpen: boolean, isDelivering?: boolean, isSuccess?: boolean }) => {
  const boxRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!boxRef.current || !lidRef.current) return;

    // Lid Animation
    const targetRotation = isOpen ? -Math.PI * 0.65 : 0;
    lidRef.current.rotation.x = THREE.MathUtils.lerp(lidRef.current.rotation.x, targetRotation, 0.08);

    // Box Shake (Driving)
    if (isDelivering && !isOpen) {
      boxRef.current.position.x = Math.sin(state.clock.elapsedTime * 25) * 0.03;
      boxRef.current.position.y = -0.2 + Math.cos(state.clock.elapsedTime * 20) * 0.03;
      boxRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 15) * 0.01;
    }
    // Success Bounce/Shimmer (Gentle float when open and success)
    else if (isOpen && isSuccess) {
      boxRef.current.position.y = -0.2 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
      boxRef.current.position.x = 0;
      boxRef.current.rotation.z = 0;
    } else {
      // Reset to steady
      boxRef.current.position.lerp(new THREE.Vector3(0, -0.2, 0), 0.1);
      boxRef.current.rotation.set(0, 0, 0);
    }
  });

  // Updated Wall Height to 0.75
  const WALL_HEIGHT = 0.75;
  const WALL_Y = WALL_HEIGHT / 2; // 0.375

  return (
    <group ref={boxRef} position={[0, -0.2, 0]}>
      {/* --- Bottom Tray Group --- */}
      <group>
        {/* Floor */}
        <mesh position={[0, 0, 0]} receiveShadow castShadow>
          <boxGeometry args={[9, 0.05, 9]} />
          <meshStandardMaterial color="#8D6E63" roughness={0.8} />
        </mesh>

        {/* Walls (Height 0.75) */}
        {/* Back Wall */}
        <mesh position={[0, WALL_Y, -4.45]} receiveShadow castShadow>
          <boxGeometry args={[9, WALL_HEIGHT, 0.1]} />
          <meshStandardMaterial color="#8D6E63" roughness={0.8} />
        </mesh>
        {/* Front Wall */}
        <mesh position={[0, WALL_Y, 4.45]} receiveShadow castShadow>
          <boxGeometry args={[9, WALL_HEIGHT, 0.1]} />
          <meshStandardMaterial color="#8D6E63" roughness={0.8} />
        </mesh>
        {/* Left Wall */}
        <mesh position={[-4.45, WALL_Y, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.1, WALL_HEIGHT, 8.8]} />
          <meshStandardMaterial color="#8D6E63" roughness={0.8} />
        </mesh>
        {/* Right Wall */}
        <mesh position={[4.45, WALL_Y, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.1, WALL_HEIGHT, 8.8]} />
          <meshStandardMaterial color="#8D6E63" roughness={0.8} />
        </mesh>
      </group>

      {/* The Pizza Inside - Lifted to sit on floor */}
      {/* Pizza half height is ~0.075. Floor top is ~0.025. 
          We lift it slightly more (0.15) to be safe and visible */}
      <group position={[0, 0.15, 0]}>
        {children}
      </group>

      {/* Lid Pivot Group (Back edge, Top of walls y=0.75) */}
      <group position={[0, WALL_HEIGHT, -4.5]} ref={lidRef}>
        {/* Lid Mesh (Centered relative to pivot) */}
        <group position={[0, 0, 4.5]}>
          <mesh castShadow>
            <boxGeometry args={[9.2, 0.05, 9.2]} />
            <meshStandardMaterial color="#8D6E63" roughness={0.8} />
          </mesh>

          {/* Success Shimmer Overlay on Lid Top */}
          {isSuccess && isOpen && (
            <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[8.5, 8.5]} />
              <MeshDistortMaterial
                color="#FFD700"
                transparent
                opacity={0.3}
                speed={3}
                distort={0.3}
                radius={1}
              />
            </mesh>
          )}

          {/* Lid Flaps */}
          {/* Front Flap */}
          <mesh position={[0, -0.1, 4.55]} rotation={[0, 0, 0]}>
            <boxGeometry args={[9.2, 0.2, 0.1]} />
            <meshStandardMaterial color="#8D6E63" />
          </mesh>
          {/* Side Flaps */}
          <mesh position={[4.55, -0.1, 0]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[9.0, 0.2, 0.1]} />
            <meshStandardMaterial color="#8D6E63" />
          </mesh>
          <mesh position={[-4.55, -0.1, 0]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[9.0, 0.2, 0.1]} />
            <meshStandardMaterial color="#8D6E63" />
          </mesh>
        </group>
      </group>
    </group>
  );
};

// --- Confetti Component ---

const Confetti = () => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 150;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Initial random data for each particle
  const particles = useMemo(() => {
    return new Array(count).fill(0).map(() => ({
      position: new THREE.Vector3(
        (Math.random() - 0.5) * 15, // x spread
        8 + Math.random() * 10,     // y start height
        (Math.random() - 0.5) * 15  // z spread
      ),
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 0.05, // drift x
        -(Math.random() * 0.05 + 0.05), // fall speed
        (Math.random() - 0.5) * 0.05  // drift z
      ),
      rotation: new THREE.Vector3(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      ),
      rotSpeed: new THREE.Vector3(
        (Math.random() - 0.5) * 0.2,
        (Math.random() - 0.5) * 0.2,
        (Math.random() - 0.5) * 0.2
      ),
      color: new THREE.Color().setHSL(Math.random(), 0.8, 0.6)
    }));
  }, []);

  useFrame(() => {
    if (!meshRef.current) return;

    particles.forEach((p, i) => {
      p.position.add(p.velocity);
      p.rotation.x += p.rotSpeed.x;
      p.rotation.y += p.rotSpeed.y;
      p.rotation.z += p.rotSpeed.z;

      // Reset if too low
      if (p.position.y < -5) {
        p.position.y = 12 + Math.random() * 5;
        p.position.x = (Math.random() - 0.5) * 15;
        p.position.z = (Math.random() - 0.5) * 15;
      }

      dummy.position.copy(p.position);
      dummy.rotation.set(p.rotation.x, p.rotation.y, p.rotation.z);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      meshRef.current!.setColorAt(i, p.color);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <planeGeometry args={[0.15, 0.08]} />
      <meshStandardMaterial side={THREE.DoubleSide} />
    </instancedMesh>
  );
};

// --- Main Pizza Component ---

const Pizza = ({ toppings, isSuccess, disableFloat }: { toppings: ToppingData[], isSuccess?: boolean, disableFloat?: boolean }) => {
  const pizzaRef = useRef<THREE.Group>(null);

  // Subtle floating animation
  useFrame((state) => {
    if (pizzaRef.current) {
      if (!disableFloat) {
        // Standard Architect Mode Float
        // If success (and not in box which disables float), spin faster
        const speed = isSuccess ? 2.5 : 1;
        const bounceHeight = isSuccess ? 0.2 : 0.1;

        pizzaRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5 * speed) * bounceHeight;
        pizzaRef.current.rotation.y += isSuccess ? 0.01 : 0.001;
      } else {
        // Inside Box Mode - Static relative to parent
        pizzaRef.current.position.y = 0;
        // We can still have a very slow rotation or just keep it fixed
        pizzaRef.current.rotation.y = 0;
      }
    }
  });

  return (
    <group ref={pizzaRef}>
      {/* 1. Base Dough / Bottom Crust */}
      <mesh position={[0, 0, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[4, 4, 0.15, 64]} />
        <meshStandardMaterial color="#eebb99" roughness={0.7} />
      </mesh>

      {/* 2. Crust Rim - Detailed and Organic */}
      <mesh position={[0, 0.15, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow castShadow>
        <torusGeometry args={[3.8, 0.35, 32, 64]} />
        {/* Distort material gives the crust a hand-tossed, irregular look */}
        <MeshDistortMaterial
          color="#d98e45"
          roughness={0.8}
          speed={0.5}
          distort={0.15}
        />
      </mesh>

      {/* 3. Sauce Layer - Rich and slightly reflective */}
      <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.7, 64]} />
        <meshStandardMaterial color="#900c0c" roughness={0.3} />
      </mesh>

      {/* 4. Cheese Layer - Melted and uneven */}
      <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[3.55, 128]} />
        {/* Distortion simulates melted cheese surface */}
        <MeshDistortMaterial
          color="#ffefd5"
          roughness={0.5}
          metalness={0.1}
          distort={0.12}
          speed={0.2}
        />
      </mesh>

      {/* 5. Toppings Container */}
      {/* Raised slightly above the cheese layer */}
      <group position={[0, 0.18, 0]}>
        {toppings.map((t) => (
          <ToppingRenderer key={t.id} data={t} />
        ))}
      </group>
    </group>
  );
};

// --- Scene Wrapper ---

interface PizzaSceneProps {
  toppings: ToppingData[];
  isSuccess?: boolean;
  isDelivering?: boolean;
  hasResult?: boolean;
}

const PizzaScene: React.FC<PizzaSceneProps> = ({ toppings, isSuccess, isDelivering, hasResult }) => {
  // If we are delivering OR we have a result to show, display the box.
  const showBox = isDelivering || hasResult;

  // Basic mobile detection
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  // Adjust camera for mobile to fit the wider pizza box in portrait mode (Zoom Out)
  // and shift it up to avoid UI overlap (Position Higher)
  const cameraPosition: [number, number, number] = isMobile ? [0, 16, 24] : [0, 8, 10];
  const targetPosition: [number, number, number] = isMobile ? [0, -3, 0] : [0, 0, 0];

  return (
    <div className="w-full h-full bg-gradient-to-b from-gray-900 to-gray-800">
      <Canvas shadows camera={{ position: cameraPosition, fov: 35 }}>
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

        {/* Lighting Setup */}
        <ambientLight intensity={0.4} />
        <spotLight
          position={[5, 10, 5]}
          angle={0.3}
          penumbra={0.5}
          intensity={1.5}
          castShadow
          shadow-bias={-0.0001}
        />
        <pointLight position={[-5, 5, -5]} intensity={0.5} color="#ffaa00" />

        {showBox ? (
          <PizzaBox isOpen={!!hasResult} isDelivering={isDelivering} isSuccess={isSuccess}>
            <Pizza toppings={toppings} isSuccess={isSuccess} disableFloat={true} />
          </PizzaBox>
        ) : (
          <Pizza toppings={toppings} isSuccess={isSuccess} disableFloat={false} />
        )}

        {isSuccess && <Confetti />}

        <ContactShadows position={[0, -1, 0]} opacity={0.6} scale={30} blur={2.5} far={4} color="#000000" />
        <Environment preset="city" />
        <OrbitControls
          target={targetPosition}
          minPolarAngle={0}
          maxPolarAngle={Math.PI / 2.2}
          enableZoom={true}
          minDistance={5}
          maxDistance={isMobile ? 40 : 20}
        />
      </Canvas>
    </div>
  );
};

export default PizzaScene;