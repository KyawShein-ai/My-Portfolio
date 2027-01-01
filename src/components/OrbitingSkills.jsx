import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, Stars } from '@react-three/drei';

// Skill Icon Component
function SkillIcon({ icon, label, orbitRadius, orbitSpeed, orbitAngle, reducedMotion }) {
  const iconRef = useRef();
  const orbitRef = useRef();

  useFrame((state) => {
    if (reducedMotion) return;
    const time = state.clock.getElapsedTime();
    
    // Orbit around center
    if (orbitRef.current) {
      const angle = time * orbitSpeed + orbitAngle;
      orbitRef.current.position.x = Math.cos(angle) * orbitRadius;
      orbitRef.current.position.z = Math.sin(angle) * orbitRadius;
    }
    
    // Rotate icon to face camera
    if (iconRef.current) {
      iconRef.current.rotation.y = time * 0.5;
    }
  });

  return (
    <group ref={orbitRef} position={[Math.cos(orbitAngle) * orbitRadius, 0, Math.sin(orbitAngle) * orbitRadius]}>
      <group ref={iconRef}>
        {/* Icon Label - Clean without background */}
        <Html
          position={[0, 0, 0]}
          center
          distanceFactor={7}
          style={{
            pointerEvents: 'none',
            userSelect: 'none',
          }}
        >
          <div className="flex flex-col items-center gap-1">
            <div className="text-5xl filter drop-shadow-lg">
              {icon}
            </div>
            <div className="text-sm font-medium text-heading bg-midnight-950/90 border border-white/10 px-2 py-1 rounded-md">
              {label}
            </div>
          </div>
        </Html>
      </group>
    </group>
  );
}

// Orbit Ring Component
function OrbitRing({ radius, color }) {
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius, 0.02, 16, 100]} />
      <meshLambertMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.45}
        transparent
        opacity={0.21}
        depthWrite={false}
      />
    </mesh>
  );
}

// Center Profile Component
function CenterProfile({ imageUrl, reducedMotion }) {
  const profileRef = useRef();

  useFrame((state) => {
    if (reducedMotion) return;
    const time = state.clock.getElapsedTime();
    if (profileRef.current) {
      profileRef.current.rotation.y = Math.sin(time * 0.5) * 0.1;
    }
  });

  return (
    <group ref={profileRef}>
      {/* Profile Image Container - Larger */}
      <Html
        position={[0, 0, 0]}
        center
        distanceFactor={4.7}
        style={{
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        <div className="relative">
          <div aria-hidden="true" className="portrait-glow absolute -inset-16 rounded-full" />
          
          {/* Profile Image - Much Larger */}
          <div className="relative w-64 h-64 rounded-full overflow-hidden border-2 border-accent-hover/40 shadow-2xl">
            <img
              src={imageUrl || '/profile.jpg'}
              alt="Kyaw Shein"
              className="h-full w-full object-cover"
              width="256"
              height="256"
              loading="eager"
              fetchpriority="high"
              decoding="async"
              onError={(event) => {
                event.currentTarget.style.visibility = 'hidden';
              }}
            />
          </div>
        </div>
      </Html>
      
      {/* Center glow sphere */}
      <mesh>
        <sphereGeometry args={[2, 32, 32]} />
        <meshBasicMaterial
          color="#2DD4BF"
          transparent
          opacity={0.045}
        />
      </mesh>
    </group>
  );
}

// Main Orbiting Skills Scene
export default function OrbitingSkills({ profileImage, reducedMotion }) {
  const skills = [
    { icon: '🔷', label: 'HTML', orbitRadius: 4, orbitSpeed: 0.5, orbitAngle: 0 },
    { icon: '🎨', label: 'CSS', orbitRadius: 4, orbitSpeed: 0.5, orbitAngle: Math.PI / 4 },
    { icon: '☕', label: 'Java', orbitRadius: 4.5, orbitSpeed: 0.4, orbitAngle: Math.PI / 2 },
    { icon: '⚡', label: 'JavaScript', orbitRadius: 4.5, orbitSpeed: 0.4, orbitAngle: (3 * Math.PI) / 4 },
    { icon: '🐘', label: 'PHP', orbitRadius: 5, orbitSpeed: 0.3, orbitAngle: Math.PI },
    { icon: '#️⃣', label: 'C#', orbitRadius: 5, orbitSpeed: 0.3, orbitAngle: (5 * Math.PI) / 4 },
    { icon: '🤖', label: 'Android', orbitRadius: 5.5, orbitSpeed: 0.25, orbitAngle: (3 * Math.PI) / 2 },
    { icon: '⚛️', label: 'React', orbitRadius: 5.5, orbitSpeed: 0.25, orbitAngle: (7 * Math.PI) / 4 },
  ];

  return (
    <div style={{ width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}>
      <Canvas
        camera={{ position: [0, 10, 10], fov: 50 }}
        frameloop={reducedMotion ? 'demand' : 'always'}
        style={{ width: '100%', height: '100%' }}
        gl={{ antialias: true, alpha: true, pixelRatio: window.devicePixelRatio }}
        dpr={[1, 2]}
      >
        {/* Lighting */}
        <ambientLight intensity={0.35} />
        <directionalLight position={[5, 5, 5]} intensity={0.9} color="#C4B5FD" />
        <directionalLight position={[-5, 2, -5]} intensity={0.35} color="#2DD4BF" />

        {/* Center Profile */}
        <CenterProfile imageUrl={profileImage} reducedMotion={reducedMotion} />

        {/* Orbit Rings */}
        <OrbitRing radius={4} color="#8B7CFF" />
        <OrbitRing radius={4.5} color="#2DD4BF" />
        <OrbitRing radius={5} color="#E8C47A" />
        <OrbitRing radius={5.5} color="#8B7CFF" />

        {/* Orbiting Skills */}
        {skills.map((skill) => (
          <SkillIcon key={skill.label} {...skill} reducedMotion={reducedMotion} />
        ))}

        {/* Stars Background */}
        <Stars radius={30} depth={30} count={800} factor={2} saturation={0} fade speed={reducedMotion ? 0 : 1} />

        {/* Controls */}
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          autoRotate={false}
          minDistance={8}
          maxDistance={20}
        />
      </Canvas>
    </div>
  );
}
