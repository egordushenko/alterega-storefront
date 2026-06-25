"use client";

import { useEffect, useRef } from "react";

export default function IntroParticleField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const particlesRef = useRef<{
    positions: Float32Array;
    velocities: Float32Array;
    sizes: Float32Array;
    colors: Float32Array;
    ratios: Float32Array;
    count: number;
  } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) {
      return;
    }

    const vertexSource = `
      attribute vec2 a_position;
      attribute vec2 a_velocity;
      attribute float a_size;
      attribute vec4 a_color;
      attribute vec2 a_ratio;
      uniform vec2 u_resolution;
      uniform float u_time;
      uniform float u_dpr;
      varying vec4 v_color;
      varying vec2 v_ratio;
      void main() {
        vec2 pos = a_position + a_velocity * u_time;
        pos = mod(pos + u_resolution, u_resolution);
        vec2 zeroToOne = pos / u_resolution;
        vec2 clipSpace = zeroToOne * 2.0 - 1.0;
        gl_Position = vec4(clipSpace * vec2(1.0, -1.0), 0.0, 1.0);
        gl_PointSize = a_size * u_dpr;
        v_color = a_color;
        v_ratio = a_ratio;
      }
    `;

    const fragmentSource = `
      precision mediump float;
      varying vec4 v_color;
      varying vec2 v_ratio;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        uv /= v_ratio;
        float dist = length(uv);
        float alpha = smoothstep(0.52, 0.18, dist);
        gl_FragColor = vec4(v_color.rgb, v_color.a * alpha);
      }
    `;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) {
        return null;
      }
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = compileShader(gl.VERTEX_SHADER, vertexSource);
    const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
    if (!vertexShader || !fragmentShader) {
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      return;
    }
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      return;
    }

    const positionBuffer = gl.createBuffer();
    const velocityBuffer = gl.createBuffer();
    const sizeBuffer = gl.createBuffer();
    const colorBuffer = gl.createBuffer();
    const ratioBuffer = gl.createBuffer();
    if (!positionBuffer || !velocityBuffer || !sizeBuffer || !colorBuffer || !ratioBuffer) {
      return;
    }

    const aPosition = gl.getAttribLocation(program, "a_position");
    const aVelocity = gl.getAttribLocation(program, "a_velocity");
    const aSize = gl.getAttribLocation(program, "a_size");
    const aColor = gl.getAttribLocation(program, "a_color");
    const aRatio = gl.getAttribLocation(program, "a_ratio");
    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uDpr = gl.getUniformLocation(program, "u_dpr");

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);

      const area = width * height;
      const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
      const densityDivisor = coarsePointer ? 17000 : 26000;
      const minCount = coarsePointer ? 48 : 35;
      const maxCount = coarsePointer ? 82 : 60;
      const count = Math.max(minCount, Math.min(maxCount, Math.floor(area / densityDivisor)));
      const speedFactor = coarsePointer ? 8 : 12;
      const palette = coarsePointer
        ? [
          [1, 1, 1, 0.38],
          [1, 0.92, 0.92, 0.34]
        ]
        : [
          [1, 1, 1, 0.3],
          [1, 0.92, 0.92, 0.28]
        ];
      const positions = new Float32Array(count * 2);
      const velocities = new Float32Array(count * 2);
      const sizes = new Float32Array(count);
      const colors = new Float32Array(count * 4);
      const ratios = new Float32Array(count * 2);

      for (let i = 0; i < count; i += 1) {
        const index = i * 2;
        positions[index] = Math.random() * width;
        positions[index + 1] = Math.random() * height;
        velocities[index] = (Math.random() - 0.5) * speedFactor;
        velocities[index + 1] = (Math.random() - 0.5) * speedFactor;
        sizes[i] = coarsePointer ? 8 + Math.random() * 3.3 : 7 + Math.random() * 3;
        ratios[index] = 0.8 + Math.random() * 0.5;
        ratios[index + 1] = 0.8 + Math.random() * 0.5;
        const tint = palette[Math.floor(Math.random() * palette.length)];
        const colorIndex = i * 4;
        colors[colorIndex] = tint[0];
        colors[colorIndex + 1] = tint[1];
        colors[colorIndex + 2] = tint[2];
        colors[colorIndex + 3] = tint[3];
      }

      particlesRef.current = { positions, velocities, sizes, colors, ratios, count };

      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, velocityBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, velocities, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, sizes, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, colors, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, ratioBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, ratios, gl.STATIC_DRAW);
    };

    resize();

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const lockResizeDuringScroll = coarsePointer;
    let lastTime = 0;
    const frameInterval = 1000 / 30;

    const draw = (time: number) => {
      rafRef.current = window.requestAnimationFrame(draw);
      if (!prefersReduced.matches) {
        if (time - lastTime < frameInterval) {
          return;
        }
        lastTime = time;
      }

      const data = particlesRef.current;
      if (!data) {
        return;
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);
      gl.uniform2f(uResolution, width, height);
      gl.uniform1f(uTime, prefersReduced.matches ? 0 : time / 1000);
      gl.uniform1f(uDpr, dpr);

      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.enableVertexAttribArray(aPosition);
      gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, velocityBuffer);
      gl.enableVertexAttribArray(aVelocity);
      gl.vertexAttribPointer(aVelocity, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuffer);
      gl.enableVertexAttribArray(aSize);
      gl.vertexAttribPointer(aSize, 1, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
      gl.enableVertexAttribArray(aColor);
      gl.vertexAttribPointer(aColor, 4, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, ratioBuffer);
      gl.enableVertexAttribArray(aRatio);
      gl.vertexAttribPointer(aRatio, 2, gl.FLOAT, false, 0, 0);

      gl.drawArrays(gl.POINTS, 0, data.count);
    };

    rafRef.current = window.requestAnimationFrame(draw);
    if (lockResizeDuringScroll) {
      window.addEventListener("orientationchange", resize);
    } else {
      window.addEventListener("resize", resize);
    }

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (lockResizeDuringScroll) {
        window.removeEventListener("orientationchange", resize);
      } else {
        window.removeEventListener("resize", resize);
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="intro-particles" />;
}
