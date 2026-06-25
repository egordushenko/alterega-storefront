"use client";

// Warm the HeroModel chunk and GLB response without invoking drei's GLTF preload path.
// This keeps CSP strict and avoids WebAssembly-related preload errors.
export async function preloadFrogModel(): Promise<void> {
  await Promise.allSettled([
    import("../../components/landing/HeroModel"),
    fetch("/hero/frog_optimized.glb", { cache: "force-cache" })
  ]);
}
