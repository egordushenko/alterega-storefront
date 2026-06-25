"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Center,
  ContactShadows,
  OrbitControls,
  useGLTF
} from "@react-three/drei";
import * as THREE from "three";
import { useReducedMotion } from "framer-motion";

type HeroModelProps = {
  className?: string;
};

function RenderLoop({ active, fps }: { active: boolean; fps: number }) {
  const { advance } = useThree((state) => ({
    advance: state.advance
  }));

  useEffect(() => {
    if (!active) {
      return;
    }
    let rafId = 0;
    let last = 0;
    const interval = 1000 / fps;

    const loop = (time: number) => {
      if (time - last >= interval) {
        last = time;
        advance(time);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, fps, advance]);

  return null;
}

function FrogModel() {
  const { scene } = useGLTF("/hero/frog_optimized.glb", false, false);

  useEffect(() => {
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  }, [scene]);

  return (
    <Center position={[0, -0.1, 0]} scale={0.92}>
      <primitive object={scene} rotation={[0, -(2 * Math.PI) / 3, 0]} />
    </Center>
  );
}

function FrogRig({
  pointerRef,
  enableParallax,
  reduceMotion,
  isInteracting
}: {
  pointerRef: React.RefObject<{ x: number; y: number }>;
  enableParallax: boolean;
  reduceMotion: boolean;
  isInteracting: boolean;
}) {
  const rigRef = useRef<THREE.Group | null>(null);

  useFrame((state, delta) => {
    const rig = rigRef.current;
    if (!rig) {
      return;
    }

    const t = state.clock.getElapsedTime();
    const smooth = 1 - Math.pow(0.001, delta);

    const idleY = reduceMotion ? 0 : Math.sin((t * Math.PI * 2) / 5.4) * 0.085;
    const idleBreath = reduceMotion ? 0 : Math.sin(t * 0.6) * 0.015;

    const pointer = pointerRef.current ?? { x: 0.5, y: 0.5 };
    const px = pointer.x - 0.5;
    const py = pointer.y - 0.5;

    const parallaxOn = enableParallax && !reduceMotion && !isInteracting;
    const parX = parallaxOn ? px * -0.18 : 0;
    const parY = parallaxOn ? py * 0.12 : 0;

    const targetX = parX;
    const targetY = idleY + parY;
    const targetRotY = parallaxOn ? px * -0.16 : 0;
    const targetRotX = idleBreath + (parallaxOn ? py * 0.12 : 0);
    const targetRotZ = idleBreath * 0.65;

    rig.position.x = THREE.MathUtils.lerp(rig.position.x, targetX, smooth);
    rig.position.y = THREE.MathUtils.lerp(rig.position.y, targetY, smooth);
    rig.rotation.y = THREE.MathUtils.lerp(rig.rotation.y, targetRotY, smooth);
    rig.rotation.x = THREE.MathUtils.lerp(rig.rotation.x, targetRotX, smooth);
    rig.rotation.z = THREE.MathUtils.lerp(rig.rotation.z, targetRotZ, smooth);
  });

  return (
    <group ref={rigRef}>
      <FrogModel />
    </group>
  );
}

export default function HeroModel({ className = "" }: HeroModelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const reduceMotion = useReducedMotion() ?? false;
  const pointerRef = useRef({ x: 0.5, y: 0.5 });
  const [enableParallax, setEnableParallax] = useState(false);

  useEffect(() => {
    const onVisibility = () => {
      setPageVisible(!document.hidden);
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const media = window.matchMedia("(pointer: fine)");
    const update = () => setEnableParallax(media.matches);
    update();

    // Support older browsers.
    if ("addEventListener" in media) {
      media.addEventListener("change", update);
      return () => media.removeEventListener("change", update);
    }

    // Older Safari
    (media as unknown as { addListener: (fn: () => void) => void }).addListener(update);
    return () =>
      (media as unknown as { removeListener: (fn: () => void) => void }).removeListener(update);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (!entry.isIntersecting) {
          setIsInteracting(false);
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const active = inView && pageVisible;
  const targetFps = isInteracting ? 60 : 30;
  const controlsEnabled = enableParallax;

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full will-change-transform ${className}`}
      onPointerMove={(event) => {
        if (!enableParallax || reduceMotion || event.pointerType === "touch") {
          return;
        }
        const node = containerRef.current;
        if (!node) {
          return;
        }
        const rect = node.getBoundingClientRect();
        const x = rect.width ? (event.clientX - rect.left) / rect.width : 0.5;
        const y = rect.height ? (event.clientY - rect.top) / rect.height : 0.5;
        pointerRef.current = {
          x: Math.max(0, Math.min(1, x)),
          y: Math.max(0, Math.min(1, y))
        };
      }}
      onPointerLeave={() => {
        pointerRef.current = { x: 0.5, y: 0.5 };
      }}
    >
      <Canvas
        shadows
        frameloop="demand"
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.3, 2.8], fov: 30 }}
        gl={{ alpha: true, antialias: true }}
        className="touch-pan-y"
      >
        <RenderLoop active={active} fps={targetFps} />
        <ambientLight intensity={0.74} />
        <hemisphereLight
          intensity={0.46}
          color="#e4f4ff"
          groundColor="#0a0c10"
        />
        <directionalLight
          castShadow
          position={[1.5, 2.5, 3.0]}
          intensity={1.62}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <directionalLight
          position={[-1.9, 1.35, 2.3]}
          intensity={0.64}
          color="#eaf9ff"
        />
        <directionalLight
          position={[-1.5, 1.75, -2.5]}
          intensity={1.22}
          color="#63ece3"
        />
        <directionalLight
          position={[1.1, -0.4, 2.2]}
          intensity={0.34}
          color="#f6fbff"
        />
        <Suspense fallback={null}>
          <FrogRig
            pointerRef={pointerRef}
            enableParallax={enableParallax}
            reduceMotion={reduceMotion}
            isInteracting={isInteracting}
          />
        </Suspense>
        <ContactShadows
          position={[0, -0.62, 0]}
          opacity={0.22}
          scale={3.2}
          blur={2.6}
          far={1.6}
        />
        <OrbitControls
          makeDefault
          enabled={controlsEnabled}
          enableDamping
          dampingFactor={0.12}
          enablePan={false}
          enableZoom={false}
          minPolarAngle={0}
          maxPolarAngle={Math.PI}
          autoRotate={active}
          autoRotateSpeed={0.6}
          onStart={controlsEnabled ? () => setIsInteracting(true) : undefined}
          onEnd={controlsEnabled ? () => setIsInteracting(false) : undefined}
        />
      </Canvas>
    </div>
  );
}

// Model preloading is handled lazily near the Hero section to avoid eager asset fetch.
