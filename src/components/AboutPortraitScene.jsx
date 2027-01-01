import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox, useTexture } from '@react-three/drei';
import * as THREE from 'three';

const GOLD_LIGHT = '#FCD34D';
const GOLD_DEEP = '#F59E0B';
const GOLD_HIGHLIGHT = '#FEF3C7';
const PURPLE = '#C084FC';
const CYAN = '#22D3EE';
const PHOTO_HEIGHT = 2.34;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const isLand = (lat, lon) => {
  const blobs = [
    [50, -100, 24, 40],
    [58, -120, 14, 20],
    [16, -90, 12, 16],
    [-14, -58, 30, 16],
    [-32, -64, 12, 10],
    [6, 20, 34, 18],
    [-18, 26, 16, 12],
    [50, 12, 14, 20],
    [60, 28, 10, 16],
    [30, 78, 20, 24],
    [38, 108, 16, 26],
    [62, 92, 12, 42],
    [22, 80, 12, 10],
    [-26, 134, 12, 18],
    [36, 138, 8, 6],
    [72, -42, 10, 12],
    [4, 102, 10, 12],
  ];

  return blobs.some(([clat, clon, rlat, rlon]) => {
    const dlat = (lat - clat) / rlat;
    const dlon = (lon - clon) / rlon;
    return dlat * dlat + dlon * dlon < 1;
  });
};

const createGlobeDots = (count) => {
  const positions = [];
  const colors = [];
  const purple = new THREE.Color(PURPLE);
  const cyan = new THREE.Color(CYAN);
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / Math.max(count - 1, 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const x = Math.cos(theta) * radius;
    const z = Math.sin(theta) * radius;
    const lat = Math.asin(clamp(y, -1, 1)) * (180 / Math.PI);
    const lon = Math.atan2(z, x) * (180 / Math.PI);
    const land = isLand(lat, lon);
    if (!land && i % 6 !== 0) continue;

    const scale = land ? 1.78 : 1.74;
    positions.push(x * scale, y * scale, z * scale);
    const color = land ? (i % 2 === 0 ? cyan : purple) : purple.clone().lerp(cyan, 0.4);
    colors.push(color.r, color.g, color.b);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
};

const createRibbonGeometry = () => {
  const radius = 1.5;
  const arc = Math.PI * 0.98;
  const height = 0.52;
  const thickness = 0.085;
  const segments = 80;
  const positions = [];
  const uvs = [];
  const indices = [];

  const pushVertex = (x, y, z, u, v) => {
    positions.push(x, y, z);
    uvs.push(u, v);
  };

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const angle = -arc / 2 + t * arc;
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    const inner = radius - thickness;
    const outer = radius + thickness;

    pushVertex(sin * outer, height / 2, cos * outer, t, 1);
    pushVertex(sin * outer, -height / 2, cos * outer, t, 0);
    pushVertex(sin * inner, height / 2, cos * inner, 1 - t, 1);
    pushVertex(sin * inner, -height / 2, cos * inner, 1 - t, 0);
  }

  for (let i = 0; i < segments; i += 1) {
    const a = i * 4;
    const b = (i + 1) * 4;
    indices.push(a, a + 1, b, b, a + 1, b + 1);
    indices.push(a + 2, b + 2, a + 3, b + 2, b + 3, a + 3);
    indices.push(a, b, a + 2, b, b + 2, a + 2);
    indices.push(a + 1, a + 3, b + 1, b + 1, a + 3, b + 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
};

const createRibbonTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const fill = ctx.createLinearGradient(0, 0, canvas.width, 0);
  fill.addColorStop(0, 'rgba(147, 51, 234, 0.97)');
  fill.addColorStop(0.48, 'rgba(49, 46, 129, 0.95)');
  fill.addColorStop(1, 'rgba(8, 145, 178, 0.97)');
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const sheen = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
  sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.03)');
  sheen.addColorStop(1, 'rgba(34, 211, 238, 0.12)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const edge = ctx.createLinearGradient(0, 0, canvas.width, 0);
  edge.addColorStop(0, '#F5D0FE');
  edge.addColorStop(0.5, '#A5F3FC');
  edge.addColorStop(1, '#67E8F9');
  ctx.strokeStyle = edge;
  ctx.lineWidth = 30;
  ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 168px Segoe UI, sans-serif';
  ctx.shadowColor = 'rgba(255, 255, 255, 0.45)';
  ctx.shadowBlur = 18;
  ctx.fillText('Kyaw Shein', canvas.width / 2, 196);

  ctx.shadowBlur = 12;
  ctx.fillStyle = '#A5F3FC';
  ctx.font = '600 74px Segoe UI, sans-serif';
  ctx.fillText('Aspiring IT Professional', canvas.width / 2, 342);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#E9D5FF';
  ctx.font = '700 86px Segoe UI, sans-serif';
  ctx.fillText('>>>', 430, 250);
  ctx.fillStyle = '#67E8F9';
  ctx.fillText('<<<', canvas.width - 430, 250);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
};

const createRoundedFrameTube = (width, height, radius, tube) => {
  const points = [];
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw - 0.02, hh - 0.02);
  const corners = [
    [hw - r, hh - r, 0, Math.PI / 2],
    [-hw + r, hh - r, Math.PI / 2, Math.PI],
    [-hw + r, -hh + r, Math.PI, Math.PI * 1.5],
    [hw - r, -hh + r, Math.PI * 1.5, Math.PI * 2],
  ];

  corners.forEach(([cx, cy, start, end]) => {
    for (let i = 0; i < 10; i += 1) {
      const angle = start + ((end - start) * i) / 10;
      points.push(new THREE.Vector3(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, 0));
    }
  });

  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true), 140, tube, 8, true);
};

const createFrameGradient = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 8;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
  gradient.addColorStop(0, '#E879F9');
  gradient.addColorStop(0.5, '#A5F3FC');
  gradient.addColorStop(1, '#22D3EE');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
};

const createParticleGeometry = (count) => {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const purple = new THREE.Color(PURPLE);
  const cyan = new THREE.Color(CYAN);

  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 6.6;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 5.8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 3.6 - 0.8;
    const color = i % 2 === 0 ? purple : cyan;
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
};

function AdaptiveCamera({ compact, mobile }) {
  const { camera, size } = useThree();

  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    camera.fov = mobile ? 40 : compact ? 39 : 38;
    camera.position.set(0, mobile ? 0.04 : compact ? 0.08 : 0.12, mobile ? 9.05 : compact ? 8.35 : 8.55);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }, [camera, compact, mobile, size.height, size.width]);

  return null;
}

function GoldenCable({ motionOn, interaction }) {
  const group = useRef();
  const pulse = useRef();

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.getElapsedTime();
    const sway = motionOn ? Math.sin(t * 0.62) * 0.012 : 0;
    group.current.rotation.z = sway + interaction.current.portrait.y * 0.03;
    if (pulse.current) {
      pulse.current.material.opacity = motionOn ? 0.82 + Math.sin(t * 2.1) * 0.16 : 0.9;
    }
  });

  return (
    <group ref={group} position={[0, 1.48, 0.04]}>
      <mesh position={[0, 0.92, 0]}>
        <cylinderGeometry args={[0.058, 0.058, 1.7, 16]} />
        <meshBasicMaterial color={GOLD_LIGHT} transparent opacity={0.14} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[0, 0.92, 0]}>
        <cylinderGeometry args={[0.028, 0.03, 1.7, 20]} />
        <meshPhysicalMaterial
          color={GOLD_DEEP}
          metalness={0.58}
          roughness={0.2}
          emissive={GOLD_DEEP}
          emissiveIntensity={0.62}
          clearcoat={0.85}
          clearcoatRoughness={0.16}
        />
      </mesh>
      <mesh position={[0.006, 0.92, 0.008]}>
        <cylinderGeometry args={[0.015, 0.016, 1.7, 16]} />
        <meshPhysicalMaterial
          color={GOLD_LIGHT}
          metalness={0.42}
          roughness={0.14}
          emissive={GOLD_LIGHT}
          emissiveIntensity={0.78}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </mesh>
      <mesh ref={pulse} position={[0.013, 0.92, 0.016]}>
        <cylinderGeometry args={[0.0048, 0.0048, 1.7, 8]} />
        <meshBasicMaterial color={GOLD_HIGHLIGHT} transparent opacity={0.92} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.056, 0.038, 0.09, 18]} />
        <meshPhysicalMaterial
          color={GOLD_LIGHT}
          metalness={0.55}
          roughness={0.16}
          emissive={GOLD_DEEP}
          emissiveIntensity={0.58}
          clearcoat={0.9}
          clearcoatRoughness={0.12}
        />
      </mesh>
      <mesh position={[0, 0.038, 0]} rotation={[Math.PI, 0, Math.PI / 4]}>
        <coneGeometry args={[0.06, 0.11, 4]} />
        <meshPhysicalMaterial
          color={GOLD_LIGHT}
          metalness={0.5}
          roughness={0.14}
          emissive={GOLD_DEEP}
          emissiveIntensity={0.64}
          clearcoat={0.95}
          clearcoatRoughness={0.1}
        />
      </mesh>
      <mesh position={[0, 0.038, 0.014]} rotation={[Math.PI, 0, Math.PI / 4]}>
        <coneGeometry args={[0.032, 0.074, 4]} />
        <meshBasicMaterial color={GOLD_HIGHLIGHT} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0.18, 0.22]} color={GOLD_LIGHT} intensity={0.78} distance={2.6} />
    </group>
  );
}

function PortraitAssembly({ motionOn, interaction, compact }) {
  const group = useRef();
  const glow = useRef();
  const texture = useTexture('/profile.jpg');
  const photo = useMemo(() => {
    const image = texture.image;
    const aspect = image?.width && image?.height ? image.width / image.height : 0.72;
    const height = compact ? 2.12 : PHOTO_HEIGHT;
    return { width: height * aspect, height };
  }, [compact, texture.image]);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
  }, [texture]);

  useFrame((state, delta) => {
    if (!group.current) return;
    const data = interaction.current;
    const t = state.clock.getElapsedTime();

    if (!data.dragging) {
      data.portrait.x += data.portraitVel.x;
      data.portrait.y += data.portraitVel.y;
      data.portraitVel.x *= 0.9;
      data.portraitVel.y *= 0.9;
    }

    data.portrait.x = clamp(data.portrait.x, -0.26, 0.26);
    data.portrait.y = clamp(data.portrait.y, -0.5, 0.5);

    const idleX = motionOn ? Math.sin(t * 0.5) * 0.028 : 0;
    const idleY = motionOn ? Math.sin(t * 0.34) * 0.04 : 0;
    const floatY = motionOn ? Math.sin(t * 0.85) * 0.038 : 0;
    const hoverBoost = data.hover ? 1 : 0;
    const targetX = data.portrait.x + idleX + data.pointer.y * 0.07;
    const targetY = data.portrait.y + idleY + data.pointer.x * 0.1;

    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetX, 5.5, delta);
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 5.5, delta);
    group.current.position.y = THREE.MathUtils.damp(group.current.position.y, floatY, 4, delta);

    if (glow.current) {
      glow.current.material.opacity = 0.14 + hoverBoost * 0.1 + (motionOn ? Math.sin(t * 1.5) * 0.025 : 0);
    }
  });

  const frameW = photo.width + 0.2;
  const frameH = photo.height + 0.2;
  const frameTube = useMemo(() => createRoundedFrameTube(frameW, frameH, 0.16, 0.018), [frameH, frameW]);
  const frameGradient = useMemo(() => createFrameGradient(), []);

  useEffect(() => () => {
    frameTube.dispose();
    frameGradient.dispose();
  }, [frameGradient, frameTube]);

  return (
    <group ref={group} position={[0, 0.1, 0.18]}>
      <RoundedBox args={[frameW, frameH, 0.14]} radius={0.13} smoothness={5} position={[0, 0, -0.03]}>
        <meshPhysicalMaterial
          color="#0B1224"
          metalness={0.42}
          roughness={0.14}
          transmission={0.22}
          thickness={0.45}
          transparent
          opacity={0.94}
          clearcoat={1}
          clearcoatRoughness={0.1}
        />
      </RoundedBox>

      <mesh position={[0, 0, 0.055]}>
        <planeGeometry args={[photo.width, photo.height]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>

      <mesh position={[-frameW / 2 + 0.01, 0, 0.07]}>
        <boxGeometry args={[0.038, frameH - 0.08, 0.034]} />
        <meshStandardMaterial color={PURPLE} emissive={PURPLE} emissiveIntensity={2.05} toneMapped={false} />
      </mesh>
      <mesh position={[frameW / 2 - 0.01, 0, 0.07]}>
        <boxGeometry args={[0.038, frameH - 0.08, 0.034]} />
        <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={2.1} toneMapped={false} />
      </mesh>
      <mesh position={[0, frameH / 2 - 0.01, 0.07]}>
        <boxGeometry args={[frameW - 0.08, 0.038, 0.034]} />
        <meshStandardMaterial color="#67E8F9" emissive="#C084FC" emissiveIntensity={1.55} toneMapped={false} />
      </mesh>
      <mesh position={[0, -frameH / 2 + 0.01, 0.07]}>
        <boxGeometry args={[frameW - 0.08, 0.038, 0.034]} />
        <meshStandardMaterial color="#A78BFA" emissive={CYAN} emissiveIntensity={1.55} toneMapped={false} />
      </mesh>
      {[
        [-frameW / 2 + 0.08, frameH / 2 - 0.08],
        [frameW / 2 - 0.08, frameH / 2 - 0.08],
        [-frameW / 2 + 0.08, -frameH / 2 + 0.08],
        [frameW / 2 - 0.08, -frameH / 2 + 0.08],
      ].map(([x, y]) => (
        <mesh key={`${x}-${y}`} position={[x, y, 0.07]}>
          <sphereGeometry args={[0.028, 12, 12]} />
          <meshStandardMaterial color={x < 0 ? PURPLE : CYAN} emissive={x < 0 ? PURPLE : CYAN} emissiveIntensity={1.9} toneMapped={false} />
        </mesh>
      ))}

      <mesh geometry={frameTube} position={[0, 0, 0.078]}>
        <meshStandardMaterial map={frameGradient} emissive="#67E8F9" emissiveIntensity={0.95} metalness={0.42} roughness={0.14} toneMapped={false} />
      </mesh>

      <mesh ref={glow} position={[0, 0, -0.1]}>
        <planeGeometry args={[frameW + 0.28, frameH + 0.28]} />
        <meshBasicMaterial color="#C084FC" transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh position={[0.04, 0, -0.12]}>
        <planeGeometry args={[frameW + 0.18, frameH + 0.18]} />
        <meshBasicMaterial color="#22D3EE" transparent opacity={0.12} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>

      <mesh
        position={[0, 0, 0.13]}
        onPointerOver={() => {
          interaction.current.hover = true;
        }}
        onPointerOut={() => {
          interaction.current.hover = false;
        }}
      >
        <planeGeometry args={[frameW, frameH]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

function DigitalGlobe({ motionOn, compact }) {
  const group = useRef();
  const dots = useMemo(() => createGlobeDots(compact ? 980 : 1700), [compact]);

  useEffect(() => () => dots.dispose(), [dots]);

  useFrame((state, delta) => {
    if (!group.current || !motionOn) return;
    group.current.rotation.y += delta * 0.1;
    group.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.14) * 0.06;
  });

  return (
    <group ref={group} position={[0, 0.4, -2.18]} scale={compact ? 0.94 : 1.12}>
      <mesh>
        <sphereGeometry args={[1.7, 36, 36]} />
        <meshBasicMaterial color="#5B21B6" transparent opacity={0.4} depthWrite={false} />
      </mesh>
      <points geometry={dots}>
        <pointsMaterial
          size={compact ? 0.05 : 0.056}
          vertexColors
          transparent
          opacity={1}
          depthWrite={false}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>
      <mesh scale={1.08}>
        <sphereGeometry args={[1.7, 28, 28]} />
        <meshBasicMaterial color="#C084FC" transparent opacity={0.24} side={THREE.BackSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh scale={1.16}>
        <sphereGeometry args={[1.7, 28, 28]} />
        <meshBasicMaterial color="#22D3EE" transparent opacity={0.16} side={THREE.BackSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  );
}

function OrbitPaths({ motionOn }) {
  const a = useRef();
  const b = useRef();
  const c = useRef();

  useFrame((_, delta) => {
    if (!motionOn) return;
    if (a.current) a.current.rotation.z += delta * 0.14;
    if (b.current) b.current.rotation.x += delta * 0.1;
    if (c.current) c.current.rotation.y += delta * 0.12;
  });

  return (
    <group position={[0, 0.16, -1.58]}>
      <mesh ref={a} rotation={[1.18, 0.18, 0.08]}>
        <torusGeometry args={[2.22, 0.011, 10, 96]} />
        <meshBasicMaterial color={PURPLE} transparent opacity={0.92} />
      </mesh>
      <mesh ref={b} rotation={[0.42, 0.78, 0.28]}>
        <torusGeometry args={[2.46, 0.01, 10, 96]} />
        <meshBasicMaterial color={CYAN} transparent opacity={0.88} />
      </mesh>
      <mesh ref={c} rotation={[1.38, -0.36, 0.46]}>
        <torusGeometry args={[2.66, 0.008, 10, 96]} />
        <meshBasicMaterial color="#67E8F9" transparent opacity={0.62} />
      </mesh>
      <mesh position={[-2.12, 0.32, 0.38]}>
        <sphereGeometry args={[0.065, 16, 16]} />
        <meshStandardMaterial color={PURPLE} emissive={PURPLE} emissiveIntensity={1.55} />
      </mesh>
      <mesh position={[2.16, -0.18, 0.18]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial color={CYAN} emissive={CYAN} emissiveIntensity={1.55} />
      </mesh>
    </group>
  );
}

function NameRibbon({ motionOn, interaction }) {
  const group = useRef();
  const geometry = useMemo(() => createRibbonGeometry(), []);
  const texture = useMemo(() => createRibbonTexture(), []);

  useEffect(() => () => {
    geometry.dispose();
    texture.dispose();
  }, [geometry, texture]);

  useFrame((state, delta) => {
    if (!group.current) return;
    const data = interaction.current;
    if (!data.dragging) {
      data.ribbon += data.ribbonVel;
      data.ribbonVel *= 0.91;
    }
    data.ribbon = clamp(data.ribbon, -0.48, 0.48);
    const orbit = motionOn && data.dragging !== 'ribbon'
      ? Math.sin(state.clock.getElapsedTime() * 0.32) * 0.26
      : 0;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, data.ribbon + orbit, 6.5, delta);
    group.current.position.y = -0.8 + (motionOn ? Math.sin(state.clock.getElapsedTime() * 0.85) * 0.016 : 0);
  });

  return (
    <group ref={group} position={[0, -0.8, 0.3]}>
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          map={texture}
          transparent
          roughness={0.14}
          metalness={0.32}
          clearcoat={0.9}
          side={THREE.FrontSide}
          emissive="#6D28D9"
          emissiveIntensity={0.46}
        />
      </mesh>
      <mesh geometry={geometry} scale={[1.014, 1.06, 1.014]}>
        <meshBasicMaterial color="#67E8F9" transparent opacity={0.16} side={THREE.FrontSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

function HolographicPlatform({ motionOn }) {
  const rings = useRef([]);
  const pulse = useRef();

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    rings.current.forEach((ring, index) => {
      if (!ring || !motionOn) return;
      ring.rotation.z += delta * (index % 2 === 0 ? 0.14 : -0.11);
    });
    if (pulse.current) {
      const scale = motionOn ? 1 + Math.sin(t * 1.6) * 0.028 : 1;
      pulse.current.scale.set(scale, scale, scale);
      pulse.current.material.opacity = 0.2 + (motionOn ? Math.sin(t * 1.6) * 0.06 : 0);
    }
  });

  return (
    <group position={[0, -1.86, 0.04]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <ringGeometry args={[0.42, 1.86, 64]} />
        <meshStandardMaterial color="#111827" metalness={0.88} roughness={0.22} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      {[1.28, 1.54, 1.82].map((radius, index) => (
        <mesh
          key={radius}
          ref={(node) => {
            rings.current[index] = node;
          }}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[radius, 0.016, 12, 80]} />
          <meshStandardMaterial
            color={index === 1 ? CYAN : PURPLE}
            emissive={index === 1 ? CYAN : PURPLE}
            emissiveIntensity={1.62}
            metalness={0.72}
            roughness={0.16}
            toneMapped={false}
          />
        </mesh>
      ))}
      <mesh ref={pulse} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.36, 1.96, 48]} />
        <meshBasicMaterial color="#22D3EE" transparent opacity={0.32} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <pointLight position={[0, 0.28, 0]} color={CYAN} intensity={0.9} distance={3.4} />
    </group>
  );
}

function FloatingParticles({ motionOn, compact }) {
  const points = useRef();
  const geometry = useMemo(() => createParticleGeometry(compact ? 56 : 110), [compact]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    if (!points.current || !motionOn) return;
    points.current.rotation.y = state.clock.getElapsedTime() * 0.025;
    points.current.position.y = Math.sin(state.clock.getElapsedTime() * 0.36) * 0.04;
  });

  return (
    <points ref={points} geometry={geometry}>
      <pointsMaterial size={compact ? 0.032 : 0.036} vertexColors transparent opacity={0.72} depthWrite={false} sizeAttenuation />
    </points>
  );
}

function SceneLights({ interaction }) {
  const left = useRef();
  const right = useRef();

  useFrame(() => {
    const boost = interaction.current.hover ? 1.42 : 1.05;
    if (left.current) left.current.intensity = boost;
    if (right.current) right.current.intensity = boost;
  });

  return (
    <>
      <ambientLight intensity={0.54} />
      <directionalLight position={[3.2, 4.2, 4]} intensity={1.16} color="#F8FAFC" />
      <pointLight ref={left} position={[-2.4, 0.6, 1.6]} color={PURPLE} intensity={1.42} distance={7.2} />
      <pointLight ref={right} position={[2.4, 0.4, 1.6]} color={CYAN} intensity={1.46} distance={7.2} />
      <pointLight position={[0, 2.6, 1.2]} color={GOLD_LIGHT} intensity={0.64} distance={5.2} />
    </>
  );
}

function AboutWorld({ motionOn, compact, mobile, interaction }) {
  const sceneScale = mobile ? 0.88 : compact ? 0.94 : 1;

  return (
    <>
      <AdaptiveCamera compact={compact} mobile={mobile} />
      <SceneLights interaction={interaction} />
      <group scale={sceneScale}>
        <FloatingParticles motionOn={motionOn} compact={compact} />
        <DigitalGlobe motionOn={motionOn} compact={compact} />
        <OrbitPaths motionOn={motionOn} />
        <HolographicPlatform motionOn={motionOn} />
        <GoldenCable motionOn={motionOn} interaction={interaction} />
        <Suspense fallback={null}>
          <PortraitAssembly motionOn={motionOn} interaction={interaction} compact={compact} />
        </Suspense>
        <NameRibbon motionOn={motionOn} interaction={interaction} />
      </group>
    </>
  );
}

function canUseWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
  } catch {
    return false;
  }
}

export default function AboutPortraitScene() {
  const wrapRef = useRef(null);
  const interaction = useRef({
    dragging: null,
    lastX: 0,
    lastY: 0,
    portrait: { x: 0, y: 0 },
    portraitVel: { x: 0, y: 0 },
    ribbon: 0,
    ribbonVel: 0,
    pointer: { x: 0, y: 0 },
    hover: false,
  });
  const [inView, setInView] = useState(true);
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 1023px)').matches);
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 639px)').matches);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [webgl] = useState(() => canUseWebGL());
  const motionOn = inView && !reducedMotion;

  useEffect(() => {
    const compactMedia = window.matchMedia('(max-width: 1023px)');
    const mobileMedia = window.matchMedia('(max-width: 639px)');
    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setCompact(compactMedia.matches);
      setMobile(mobileMedia.matches);
      setReducedMotion(motionMedia.matches);
    };
    compactMedia.addEventListener('change', update);
    mobileMedia.addEventListener('change', update);
    motionMedia.addEventListener('change', update);
    return () => {
      compactMedia.removeEventListener('change', update);
      mobileMedia.removeEventListener('change', update);
      motionMedia.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    const node = wrapRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '80px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return undefined;

    const onPointerMove = (event) => {
      const rect = node.getBoundingClientRect();
      const data = interaction.current;
      data.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      data.pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);

      if (!data.dragging) return;
      const dx = event.clientX - data.lastX;
      const dy = event.clientY - data.lastY;
      data.lastX = event.clientX;
      data.lastY = event.clientY;

      if (data.dragging === 'ribbon') {
        data.ribbon += dx * 0.007;
        data.ribbonVel = dx * 0.007;
      } else if (data.dragging === 'portrait') {
        data.portrait.y += dx * 0.0055;
        data.portrait.x += dy * 0.0045;
        data.portraitVel.y = dx * 0.0055;
        data.portraitVel.x = dy * 0.0045;
      }
    };

    const stopDrag = () => {
      interaction.current.dragging = null;
    };

    const onPointerDown = (event) => {
      const rect = node.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const data = interaction.current;
      data.lastX = event.clientX;
      data.lastY = event.clientY;

      if (y > 0.58 && y < 0.82 && x > 0.12 && x < 0.88) {
        data.dragging = 'ribbon';
      } else if (y > 0.18 && y < 0.78 && x > 0.22 && x < 0.78) {
        data.dragging = 'portrait';
      } else {
        data.dragging = null;
      }

      if (data.dragging) {
        node.setPointerCapture?.(event.pointerId);
        if (event.pointerType !== 'mouse') event.preventDefault();
      }
    };

    const preventTouchScroll = (event) => {
      if (interaction.current.dragging) event.preventDefault();
    };

    node.addEventListener('pointermove', onPointerMove);
    node.addEventListener('pointerup', stopDrag);
    node.addEventListener('pointercancel', stopDrag);
    node.addEventListener('pointerdown', onPointerDown);
    node.addEventListener('touchmove', preventTouchScroll, { passive: false });

    return () => {
      node.removeEventListener('pointermove', onPointerMove);
      node.removeEventListener('pointerup', stopDrag);
      node.removeEventListener('pointercancel', stopDrag);
      node.removeEventListener('pointerdown', onPointerDown);
      node.removeEventListener('touchmove', preventTouchScroll);
    };
  }, []);

  if (!webgl) {
    return (
      <div className="relative mx-auto flex h-[420px] w-full max-w-[420px] items-center justify-center">
        <img
          src="/profile.jpg"
          alt="Kyaw Shein"
          className="h-[320px] w-auto rounded-2xl object-cover"
          width="240"
          height="320"
        />
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className="relative mx-auto h-[min(68vh,500px)] w-[min(100%,360px)] sm:h-[min(70vh,560px)] sm:w-full sm:max-w-[500px] lg:h-[660px] lg:max-w-[620px]"
      style={{ touchAction: 'pan-y' }}
      role="img"
      aria-label="Interactive 3D portrait of Kyaw Shein"
    >
      <Canvas
        dpr={compact ? [1, 1.35] : [1, 1.6]}
        frameloop={inView ? 'always' : 'never'}
        gl={{ antialias: !compact, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0.12, 8.55], fov: 38 }}
        onPointerMissed={() => {
          interaction.current.dragging = null;
        }}
      >
        <AboutWorld motionOn={motionOn} compact={compact} mobile={mobile} interaction={interaction} />
      </Canvas>
    </div>
  );
}
