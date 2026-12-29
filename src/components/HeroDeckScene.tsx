'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Meme } from '@/types/meme';
import { useTheme } from './ThemeProvider';

/**
 * Chamfered architectural plate geometry with crisp diagonal corner cuts
 * on top-left and bottom-right corners and exact planar UV mapping.
 */
function createCutCardGeometry(width: number, height: number, cut: number) {
  const hw = width / 2;
  const hh = height / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-hw + cut, hh); // top edge left (after cut)
  shape.lineTo(hw, hh); // top-right sharp corner
  shape.lineTo(hw, -hh + cut); // right edge down (before cut)
  shape.lineTo(hw - cut, -hh); // bottom-right diagonal cut
  shape.lineTo(-hw, -hh); // bottom-left sharp corner
  shape.lineTo(-hw, hh - cut); // left edge up (before cut)
  shape.closePath();

  const geo = new THREE.ShapeGeometry(shape, 1);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uv[i * 2] = (px + hw) / width;
    uv[i * 2 + 1] = (py + hh) / height;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

const SLOT_COUNT = 4;

interface CardPlaneProps {
  meme: Meme;
  slotIndex: number;
  isShufflingOut: boolean;
  shuffleRef: React.MutableRefObject<number>;
  hovered: boolean;
  isDark: boolean;
  onSelect: (meme: Meme) => void;
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function CardPlane({
  meme,
  slotIndex,
  isShufflingOut,
  shuffleRef,
  hovered,
  isDark,
  onSelect,
}: CardPlaneProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(meme.imageUrl, (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      setTexture(tex);
    });
    return () => {
      active = false;
    };
  }, [meme.imageUrl]);

  const cardGeo = useMemo(() => createCutCardGeometry(2.0, 2.26, 0.22), []);
  const backingGeo = useMemo(() => createCutCardGeometry(2.09, 2.35, 0.23), []);

  useEffect(() => {
    return () => {
      cardGeo.dispose();
      backingGeo.dispose();
    };
  }, [cardGeo, backingGeo]);

  // Balanced centered fan so no card edge ever clips inside the canvas
  const slotTransform = (slot: number, isHovered: boolean) => {
    const spread = isHovered ? 0.25 : 0.17;
    const x = 0.24 - slot * spread;
    const y = (slot - 1.2) * 0.035;
    const z = -slot * 0.24 - (isHovered ? slot * 0.06 : 0);
    const rotZ = slot * (isHovered ? 0.028 : 0.018);
    const rotY = -0.1 - slot * 0.025;
    return { x, y, z, rotZ, rotY };
  };

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const p = shuffleRef.current; // 0 when idle, 0..1 during shuffle
    const ep = easeInOutCubic(p);

    let targetX: number;
    let targetY: number;
    let targetZ: number;
    let targetRotZ: number;
    let targetRotY: number;

    if (p > 0 && isShufflingOut) {
      // Front card swings cleanly out to the right/up, dips behind stack, lands at back slot (SLOT_COUNT - 1)
      const start = slotTransform(0, hovered);
      const end = slotTransform(SLOT_COUNT - 1, hovered);
      const arc = Math.sin(p * Math.PI);

      targetX = THREE.MathUtils.lerp(start.x, end.x, ep) + arc * 1.15;
      targetY = THREE.MathUtils.lerp(start.y, end.y, ep) + arc * 0.22;
      // Drop z behind the entire stack right around midpoint so it cleanly tucks behind
      targetZ = THREE.MathUtils.lerp(start.z, end.z - 0.18, Math.pow(p, 0.72));
      targetRotZ = THREE.MathUtils.lerp(start.rotZ, end.rotZ, ep) - arc * 0.12;
      targetRotY = THREE.MathUtils.lerp(start.rotY, end.rotY, ep) - arc * 0.28;
    } else if (p > 0) {
      // Other cards glide forward one slot smoothly
      const from = slotTransform(slotIndex, hovered);
      const to = slotTransform(slotIndex - 1, hovered);
      targetX = THREE.MathUtils.lerp(from.x, to.x, ep);
      targetY = THREE.MathUtils.lerp(from.y, to.y, ep);
      targetZ = THREE.MathUtils.lerp(from.z, to.z, ep);
      targetRotZ = THREE.MathUtils.lerp(from.rotZ, to.rotZ, ep);
      targetRotY = THREE.MathUtils.lerp(from.rotY, to.rotY, ep);
    } else {
      const rest = slotTransform(slotIndex, hovered);
      targetX = rest.x;
      targetY = rest.y;
      targetZ = rest.z;
      targetRotZ = rest.rotZ;
      targetRotY = rest.rotY;
    }

    const damp = p > 0 ? 1 : Math.min(1, delta * 9);
    meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, targetX, damp);
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, targetY, damp);
    meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, targetZ, damp);
    meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, targetRotZ, damp);
    meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetRotY, damp);
  });

  const frameColor = isDark ? '#0D1021' : '#F8F7F2';
  const fallbackColor = isDark ? '#1B213B' : '#E9E7E0';
  const init = slotTransform(slotIndex, false);

  return (
    <group
      ref={meshRef}
      position={[init.x, init.y, init.z]}
      rotation={[0.02, init.rotY, init.rotZ]}
      onClick={(e) => {
        e.stopPropagation();
        if (slotIndex === 0 && shuffleRef.current === 0) onSelect(meme);
      }}
    >
      <mesh geometry={backingGeo} position={[0, 0, -0.015]}>
        <meshBasicMaterial color={frameColor} toneMapped={false} />
      </mesh>
      <mesh geometry={cardGeo} position={[0, 0, 0.002]}>
        {texture ? (
          <meshBasicMaterial key="textured" map={texture} color="#ffffff" toneMapped={false} />
        ) : (
          <meshBasicMaterial key="fallback" color={fallbackColor} toneMapped={false} />
        )}
      </mesh>
    </group>
  );
}

const SHUFFLE_DURATION = 0.85; // seconds

interface DeckRigProps {
  memes: Meme[];
  frontIndex: number;
  paused: boolean;
  shuffleTrigger: number;
  onAdvance: () => void;
  isDark: boolean;
  onCardClick?: (meme: Meme) => void;
}

function DeckRig({
  memes,
  frontIndex,
  paused,
  shuffleTrigger,
  onAdvance,
  isDark,
  onCardClick,
}: DeckRigProps) {
  const rigRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const lastXRef = useRef(0);
  const lastYRef = useRef(0);
  const velRef = useRef({ x: 0, y: 0 });
  const rotOffsetRef = useRef({ x: 0, y: 0 });
  const shuffleRef = useRef(0);
  const isShufflingRef = useRef(false);
  const lastTriggerRef = useRef(shuffleTrigger);
  const idleTimerRef = useRef(0);
  const { pointer, gl } = useThree();

  // Start shuffle when parent triggers next card manually
  useEffect(() => {
    if (shuffleTrigger !== lastTriggerRef.current) {
      lastTriggerRef.current = shuffleTrigger;
      if (!isShufflingRef.current) {
        isShufflingRef.current = true;
        shuffleRef.current = 0.001;
        idleTimerRef.current = 0;
      }
    }
  }, [shuffleTrigger]);

  useEffect(() => {
    const dom = gl.domElement;
    const onPointerDown = (e: PointerEvent) => {
      draggingRef.current = true;
      movedRef.current = false;
      lastXRef.current = e.clientX;
      lastYRef.current = e.clientY;
      dom.style.cursor = 'grabbing';
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastXRef.current;
      const dy = e.clientY - lastYRef.current;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) movedRef.current = true;
      lastXRef.current = e.clientX;
      lastYRef.current = e.clientY;
      velRef.current.y = dx * 0.004;
      velRef.current.x = dy * 0.0025;
      rotOffsetRef.current.y = THREE.MathUtils.clamp(
        rotOffsetRef.current.y + velRef.current.y,
        -0.42,
        0.42
      );
      rotOffsetRef.current.x = THREE.MathUtils.clamp(
        rotOffsetRef.current.x + velRef.current.x,
        -0.25,
        0.25
      );
    };
    const onPointerUp = () => {
      draggingRef.current = false;
      dom.style.cursor = hovered ? 'grab' : 'auto';
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [gl, hovered]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    // Advance auto-shuffle timer when not paused / hovered / dragging
    if (isShufflingRef.current) {
      shuffleRef.current += dt / SHUFFLE_DURATION;
      if (shuffleRef.current >= 1) {
        shuffleRef.current = 0;
        isShufflingRef.current = false;
        idleTimerRef.current = 0;
        onAdvance();
      }
    } else if (!paused && !hovered && !draggingRef.current) {
      idleTimerRef.current += dt;
      if (idleTimerRef.current >= 2.8) {
        isShufflingRef.current = true;
        shuffleRef.current = 0.001;
        idleTimerRef.current = 0;
      }
    }

    if (!rigRef.current) return;
    if (!draggingRef.current) {
      rotOffsetRef.current.y += velRef.current.y;
      rotOffsetRef.current.x += velRef.current.x;
      velRef.current.x *= Math.pow(0.06, dt);
      velRef.current.y *= Math.pow(0.06, dt);
      rotOffsetRef.current.y = THREE.MathUtils.lerp(rotOffsetRef.current.y, 0, Math.min(1, dt * 1.4));
      rotOffsetRef.current.x = THREE.MathUtils.lerp(rotOffsetRef.current.x, 0, Math.min(1, dt * 1.4));
    }

    const floatY = Math.sin(t * 1.2) * 0.04;
    const parallaxY = pointer.x * 0.1;
    const parallaxX = -pointer.y * 0.06;

    rigRef.current.position.y = THREE.MathUtils.lerp(rigRef.current.position.y, floatY, Math.min(1, dt * 5));
    rigRef.current.rotation.y = THREE.MathUtils.lerp(
      rigRef.current.rotation.y,
      parallaxY + rotOffsetRef.current.y,
      Math.min(1, dt * 6)
    );
    rigRef.current.rotation.x = THREE.MathUtils.lerp(
      rigRef.current.rotation.x,
      parallaxX + rotOffsetRef.current.x,
      Math.min(1, dt * 6)
    );
  });

  const count = Math.min(SLOT_COUNT, memes.length);

  return (
    <group
      ref={rigRef}
      position={[0, 0, 0]}
      onPointerOver={() => {
        setHovered(true);
        gl.domElement.style.cursor = 'grab';
      }}
      onPointerOut={() => {
        setHovered(false);
        if (!draggingRef.current) gl.domElement.style.cursor = 'auto';
      }}
    >
      {Array.from({ length: count }).map((_, slotIdx) => {
        const memeIdx = (frontIndex + slotIdx) % memes.length;
        const meme = memes[memeIdx];
        return (
          <CardPlane
            key={meme.id}
            meme={meme}
            slotIndex={slotIdx}
            isShufflingOut={slotIdx === 0}
            shuffleRef={shuffleRef}
            hovered={hovered}
            isDark={isDark}
            onSelect={(m) => {
              if (!movedRef.current) onCardClick?.(m);
            }}
          />
        );
      })}
    </group>
  );
}

export default function HeroDeckScene({
  memes,
  frontIndex,
  paused,
  shuffleTrigger,
  onAdvance,
  onCardClick,
}: {
  memes: Meme[];
  frontIndex: number;
  paused: boolean;
  shuffleTrigger: number;
  onAdvance: () => void;
  onCardClick?: (meme: Meme) => void;
}) {
  const { mode } = useTheme();
  const isDark = mode === 'dark';

  return (
    <div
      className="relative w-full max-w-[560px] aspect-[5/4.1] mx-auto select-none"
      aria-label="Interactive shuffling 3D stack of featured memes — drag to rotate, hover to pause, click front card to inspect"
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0.1, 0.04, 6.25], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <DeckRig
          memes={memes}
          frontIndex={frontIndex}
          paused={paused}
          shuffleTrigger={shuffleTrigger}
          onAdvance={onAdvance}
          isDark={isDark}
          onCardClick={onCardClick}
        />
      </Canvas>
    </div>
  );
}
