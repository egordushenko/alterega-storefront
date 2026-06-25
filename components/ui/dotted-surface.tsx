"use client";

import { useTheme } from "next-themes";
import type { ComponentProps } from "react";
import { useEffect, useRef } from "react";
import * as THREE from "three";

import { cn } from "../../lib/utils";

type DottedSurfaceProps = Omit<ComponentProps<"div">, "ref">;

export function DottedSurface({ className, ...props }: DottedSurfaceProps) {
  const { resolvedTheme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const isDark = resolvedTheme !== "light";

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(isDark ? 0x060708 : 0xffffff, 2000, 10000);

    const getSize = () => ({
      width: Math.max(window.innerWidth, 1),
      height: Math.max(window.innerHeight, 1)
    });

    const { width, height } = getSize();

    const camera = new THREE.PerspectiveCamera(60, width / height, 1, 14000);
    camera.position.set(0, 80, 1500);
    camera.lookAt(0, 0, -2400);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(scene.fog.color, 0);

    container.appendChild(renderer.domElement);

    const separation = 140;
    const amountX = 72;
    const amountY = 120;

    const geometry = new THREE.BufferGeometry();
    const positions: number[] = [];
    const colors: number[] = [];
    const color = new THREE.Color(isDark ? "#d7d7d7" : "#121212");

    for (let ix = 0; ix < amountX; ix += 1) {
      for (let iy = 0; iy < amountY; iy += 1) {
        positions.push(
          ix * separation - (amountX * separation) / 2,
          0,
          iy * separation - (amountY * separation) / 2
        );
        colors.push(color.r, color.g, color.b);
      }
    }

    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 8,
      vertexColors: true,
      transparent: true,
      opacity: isDark ? 0.42 : 0.28,
      sizeAttenuation: true
    });

    const points = new THREE.Points(geometry, material);
    points.rotation.x = (Math.PI * 2) / 9;
    scene.add(points);

    let count = 0;
    let animationId = 0;

    const animate = () => {
      animationId = window.requestAnimationFrame(animate);

      const positionAttribute = geometry.getAttribute("position");
      const positionArray = positionAttribute.array as Float32Array;

      let i = 0;
      for (let ix = 0; ix < amountX; ix += 1) {
        for (let iy = 0; iy < amountY; iy += 1) {
          const index = i * 3;
          const baseWave =
            Math.sin((ix + count) * 0.3) * 50 + Math.sin((iy + count) * 0.5) * 50;
          positionArray[index + 1] = baseWave;
          i += 1;
        }
      }

      positionAttribute.needsUpdate = true;
      renderer.render(scene, camera);
      count += 0.0105;
    };

    const handleResize = () => {
      const nextSize = getSize();
      camera.aspect = nextSize.width / nextSize.height;
      camera.updateProjectionMatrix();
      renderer.setSize(nextSize.width, nextSize.height);
    };

    window.addEventListener("resize", handleResize);
    animate();

    return () => {
      window.removeEventListener("resize", handleResize);
      window.cancelAnimationFrame(animationId);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [resolvedTheme]);

  return (
    <div
      ref={containerRef}
      className={cn("pointer-events-none fixed inset-0 w-screen h-screen overflow-hidden", className)}
      style={{
        background: isDark
          ? "radial-gradient(circle at center, rgba(99, 236, 227, 0.11) 0%, rgba(56, 169, 161, 0.08) 28%, rgba(17, 20, 22, 0.985) 66%, rgba(7, 8, 9, 1) 100%)"
          : "radial-gradient(circle at center, rgba(99, 236, 227, 0.14) 0%, rgba(56, 169, 161, 0.1) 32%, rgba(242, 242, 242, 0.92) 70%, rgba(255, 255, 255, 1) 100%)"
      }}
      {...props}
    />
  );
}
