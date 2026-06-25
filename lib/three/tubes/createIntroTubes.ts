"use client";

import {
  BufferAttribute,
  CatmullRomCurve3,
  Clock,
  DynamicDrawUsage,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Plane,
  PointLight,
  Raycaster,
  Scene,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type MeshStandardMaterialParameters
} from "three";

export type TubesCursorFrame = {
  elapsed: number;
  delta: number;
};

type PointerTrackerState = {
  position: Vector2;
  nPosition: Vector2;
  hover: boolean;
  dispose: () => void;
};

type TubesOptions = {
  colors?: Array<string | number>;
  count?: number;
  minRadius?: number;
  maxRadius?: number;
  minTubularSegments?: number;
  maxTubularSegments?: number;
  radialSegments?: number;
  material?: MeshStandardMaterialParameters;
  lights?: {
    intensity?: number;
    colors?: Array<string | number>;
  };
  lerp?: number;
  noise?: number;
};

type IntroTubesOptions = {
  bloom?: boolean;
  sleepRadiusX?: number;
  sleepRadiusY?: number;
  sleepTimeScale1?: number;
  sleepTimeScale2?: number;
  tubes?: TubesOptions;
};

type RenderHostOptions = {
  canvas: HTMLCanvasElement;
};

type RenderHostSize = {
  width: number;
  height: number;
  ratio: number;
  pixelRatio: number;
  wWidth: number;
  wHeight: number;
};

type RenderHost = {
  camera: PerspectiveCamera;
  scene: Scene;
  renderer: WebGLRenderer;
  size: RenderHostSize;
  minPixelRatio?: number;
  maxPixelRatio?: number;
  targetFrameRate?: number;
  onBeforeRender: (frame: TubesCursorFrame) => void;
  onAfterRender: (frame: TubesCursorFrame) => void;
  resize: () => void;
  dispose: () => void;
};

type IntroTubesRuntime = {
  three: RenderHost;
  tubes: TubesField;
  dispose: () => void;
};

const DEFAULT_OPTIONS = {
  bloom: false,
  sleepRadiusX: 300,
  sleepRadiusY: 150,
  sleepTimeScale1: 1,
  sleepTimeScale2: 2,
  tubes: {
    colors: [0xffffff, 0xffffff, 0xffffff],
    count: 16,
    minRadius: 0.005,
    maxRadius: 0.05,
    minTubularSegments: 32,
    maxTubularSegments: 128,
    radialSegments: 8,
    material: {
      metalness: 1,
      roughness: 0.25
    },
    lights: {
      intensity: 200,
      colors: [0xffffff, 0xffffff, 0xffffff, 0xffffff]
    },
    lerp: 0.5,
    noise: 0.05
  }
} satisfies IntroTubesOptions;

const NOISE_TEMP = new Float32Array(3);
const NOISE_RESULT = new Float32Array(3);
const TARGET_TEMP = new Vector3();
const NOISE_PERIOD: [number, number, number] = [0, 0, 0];
const ONE_THIRD: [number, number, number] = [1 / 3, 1 / 3, 1 / 3];
const ONE_SIXTH: [number, number, number] = [1 / 6, 1 / 6, 1 / 6];

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function colorRamp(colors: Array<string | number>) {
  const ramp = colors.map((entry) => new MeshStandardMaterial({ color: entry }).color.clone());

  return {
    getColorAt(t: number) {
      const index = clamp(t, 0, 1) * (ramp.length - 1);
      const floor = Math.floor(index);
      const start = ramp[floor];

      if (floor >= ramp.length - 1) {
        return start.clone();
      }

      return start.clone().lerp(ramp[floor + 1], index - floor);
    }
  };
}

class TubeRibbonGeometry extends TubeGeometry {
  declare curve: CatmullRomCurve3;
  private readonly curvePoint = new Vector3();
  private readonly normalVector = new Vector3();
  private readonly ringSamples: Array<{ sinAngle: number; cosAngle: number }>;

  constructor(tubularSegments = 64, radius = 1, radialSegments = 8) {
    const points = new Array(tubularSegments + 1).fill(null).map(() => new Vector3());
    points.forEach((point, index) => {
      point.z = -(index / tubularSegments) * 2;
    });

    const curve = new CatmullRomCurve3(points);
    super(curve, tubularSegments, radius, radialSegments, false);
    this.curve = curve;

    const ringSamples = new Array(radialSegments + 1);
    for (let radialIndex = 0; radialIndex <= radialSegments; radialIndex += 1) {
      const angle = (radialIndex / radialSegments) * Math.PI * 2;
      ringSamples[radialIndex] = {
        sinAngle: Math.sin(angle),
        cosAngle: -Math.cos(angle)
      };
    }

    this.ringSamples = ringSamples;
    (this.getAttribute("position") as BufferAttribute).setUsage(DynamicDrawUsage);
    (this.getAttribute("normal") as BufferAttribute).setUsage(DynamicDrawUsage);
  }

  update() {
    const tubularSegments = Number(this.parameters.tubularSegments);
    const radius = Number(this.parameters.radius);
    const radialSegments = Number(this.parameters.radialSegments);
    const frames = this.curve.computeFrenetFrames(tubularSegments, false);
    const positions = this.getAttribute("position") as BufferAttribute;
    const normals = this.getAttribute("normal") as BufferAttribute;
    const normalVector = this.normalVector;
    const curvePoint = this.curvePoint;

    this.tangents = frames.tangents;
    this.normals = frames.normals;
    this.binormals = frames.binormals;

    for (let tubeIndex = 0; tubeIndex <= tubularSegments; tubeIndex += 1) {
      const progress = tubeIndex / tubularSegments;
      const taperedRadius = Math.sin(progress * Math.PI) * radius;

      curvePoint.copy(this.curve.points[tubeIndex]);
      let attributeIndex = tubeIndex * (radialSegments + 1);
      const frameNormal = frames.normals[tubeIndex];
      const frameBinormal = frames.binormals[tubeIndex];

      for (let radialIndex = 0; radialIndex <= radialSegments; radialIndex += 1) {
        const { sinAngle, cosAngle } = this.ringSamples[radialIndex];

        normalVector.set(
          cosAngle * frameNormal.x + sinAngle * frameBinormal.x,
          cosAngle * frameNormal.y + sinAngle * frameBinormal.y,
          cosAngle * frameNormal.z + sinAngle * frameBinormal.z
        ).normalize();

        positions.setXYZ(
          attributeIndex,
          curvePoint.x + taperedRadius * normalVector.x,
          curvePoint.y + taperedRadius * normalVector.y,
          curvePoint.z + taperedRadius * normalVector.z
        );

        normals.setXYZ(attributeIndex, normalVector.x, normalVector.y, normalVector.z);
        attributeIndex += 1;
      }
    }

    positions.needsUpdate = true;
    normals.needsUpdate = true;
  }
}

class TubeRibbon extends Mesh {
  curve: CatmullRomCurve3;
  points: Vector3[];
  private readonly to = new Vector3();
  private readonly orbitTarget = new Vector3();
  private readonly timeOffset = 100 * Math.random();
  private readonly orbitAngle = Math.random() * Math.PI * 2;
  private readonly orbitSpeed = MathUtils.randFloat(0.18, 0.34);
  private readonly orbitTwistSpeed = MathUtils.randFloat(0.1, 0.22);
  private readonly orbitRadiusX = MathUtils.randFloat(0.18, 0.42);
  private readonly orbitRadiusY = MathUtils.randFloat(0.08, 0.22);
  private readonly orbitDepth = MathUtils.randFloat(-0.08, 0.08);

  constructor(options: { tubularSegments?: number; radius?: number; radialSegments?: number }, material: MeshStandardMaterial) {
    const geometry = new TubeRibbonGeometry(
      options.tubularSegments ?? 64,
      options.radius ?? 0.5,
      options.radialSegments ?? 8
    );

    super(geometry, material);
    this.curve = geometry.curve;
    this.points = this.curve.points;
    this.matrixAutoUpdate = false;
    this.updateMatrix();
    geometry.update();
  }

  lerpTo(target: Vector3, lerpAmount = 0.1, noiseScale = 0.05, elapsed = 0) {
    const orbitTime = elapsed * this.orbitSpeed + this.orbitAngle;
    const twistTime = elapsed * this.orbitTwistSpeed + this.orbitAngle * 0.7;

    this.orbitTarget.copy(target);
    this.orbitTarget.x +=
      this.orbitRadiusX * Math.cos(orbitTime) +
      this.orbitRadiusX * 0.38 * Math.cos(twistTime + Math.PI / 3);
    this.orbitTarget.y +=
      this.orbitRadiusY * Math.sin(orbitTime) +
      this.orbitRadiusY * 0.46 * Math.sin(twistTime);
    this.orbitTarget.z +=
      this.orbitDepth +
      this.orbitRadiusX * 0.08 * Math.sin(orbitTime + Math.PI / 4);

    NOISE_TEMP[0] = 0.01 * this.orbitTarget.x + 0.04 * elapsed + this.timeOffset;
    NOISE_TEMP[1] = 0.01 * this.orbitTarget.y + 0.048 * elapsed + this.timeOffset;
    NOISE_TEMP[2] = 0.01 * this.orbitTarget.z + 0.06 * elapsed + this.timeOffset;
    psrdnoise(NOISE_TEMP, NOISE_PERIOD, 2 * elapsed, NOISE_RESULT);

    this.to.copy(this.orbitTarget);
    this.to.x += NOISE_RESULT[0] * noiseScale;
    this.to.y += NOISE_RESULT[1] * noiseScale;
    this.to.z += NOISE_RESULT[2] * noiseScale;
    this.points[0].lerp(this.to, lerpAmount);

    for (let pointIndex = 1; pointIndex < this.points.length; pointIndex += 1) {
      this.points[pointIndex].lerp(this.points[pointIndex - 1], lerpAmount);
    }

    (this.geometry as TubeRibbonGeometry).update();
  }
}

class TubesField extends Scene {
  target = new Vector3();
  lights: PointLight[] = [];
  tubes: TubeRibbon[] = [];
  options: Required<TubesOptions> & {
    radialSegments: number;
    material: MeshStandardMaterialParameters;
    lights: {
      intensity: number;
      colors: Array<string | number>;
    };
  };

  constructor(options?: TubesOptions) {
    super();

    const merged = {
      ...DEFAULT_OPTIONS.tubes,
      ...options,
      material: {
        ...DEFAULT_OPTIONS.tubes.material,
        ...(options?.material ?? {})
      },
      lights: {
        ...DEFAULT_OPTIONS.tubes.lights,
        ...(options?.lights ?? {})
      }
    } as TubesField["options"];

    this.options = merged;
    this.initLights();
    this.initTubes();
  }

  private initLights() {
    for (let index = 0; index < 4; index += 1) {
      const lightColor =
        this.options.lights.colors[Math.min(index, this.options.lights.colors.length - 1)] ??
        0xffffff;
      const light = new PointLight(
        lightColor,
        this.options.lights.intensity
      );

      light.position.set(index < 2 ? -5 : 5, index % 2 === 0 ? -5 : 5, 5);
      light.matrixAutoUpdate = false;
      light.updateMatrix();
      this.lights.push(light);
      this.add(light);
    }
  }

  private initTubes() {
    for (let index = 0; index < this.options.count; index += 1) {
      const radius = MathUtils.randFloat(this.options.minRadius, this.options.maxRadius);
      const tubularSegments = MathUtils.randInt(
        this.options.minTubularSegments,
        this.options.maxTubularSegments
      );
      const material = new MeshStandardMaterial(this.options.material);
      const ribbon = new TubeRibbon(
        {
          radius,
          tubularSegments,
          radialSegments: this.options.radialSegments
        },
        material
      );

      this.tubes.push(ribbon);
      this.add(ribbon);
    }

    this.setColors(this.options.colors);
  }

  setColors(colors: Array<string | number>) {
    const ramp = colorRamp(colors);
    this.tubes.forEach((tube, index) => {
      (tube.material as MeshStandardMaterial).color.copy(
        ramp.getColorAt(index / Math.max(1, this.tubes.length - 1))
      );
    });
  }

  setLightsColors(colors: Array<string | number>) {
    for (let index = 0; index < this.lights.length; index += 1) {
      this.lights[index].color.set(colors[index]);
    }
  }

  setLightsIntensity(intensity: number) {
    this.lights.forEach((light) => {
      light.intensity = intensity;
    });
  }

  update(frame: TubesCursorFrame) {
    for (let index = 0; index < this.options.count; index += 1) {
      this.tubes[index].lerpTo(
        this.target,
        this.options.lerp,
        this.options.noise,
        frame.elapsed
      );
    }
  }
}

function createPointerTracker(canvas: HTMLCanvasElement) {
  const state: PointerTrackerState = {
    position: new Vector2(),
    nPosition: new Vector2(),
    hover: false,
    dispose: () => { }
  };

  const updateFromRect = (rect: DOMRect) => {
    state.nPosition.x = (state.position.x / rect.width) * 2 - 1;
    state.nPosition.y = -(state.position.y / rect.height) * 2 + 1;
  };

  const onPointerMove = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    const inside =
      event.clientX >= rect.left &&
      event.clientX <= rect.left + rect.width &&
      event.clientY >= rect.top &&
      event.clientY <= rect.top + rect.height;

    if (!inside) {
      state.hover = false;
      return;
    }

    state.hover = true;
    state.position.x = event.clientX - rect.left;
    state.position.y = event.clientY - rect.top;
    updateFromRect(rect);
  };

  const onPointerLeave = () => {
    state.hover = false;
  };

  document.body.addEventListener("pointermove", onPointerMove);
  document.body.addEventListener("pointerleave", onPointerLeave);

  state.dispose = () => {
    document.body.removeEventListener("pointermove", onPointerMove);
    document.body.removeEventListener("pointerleave", onPointerLeave);
  };

  return state;
}

function createRenderHost({ canvas }: RenderHostOptions): RenderHost {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: "high-performance"
  });
  const camera = new PerspectiveCamera();
  const clock = new Clock();
  const size: RenderHostSize = {
    width: 0,
    height: 0,
    ratio: 0,
    pixelRatio: 0,
    wWidth: 0,
    wHeight: 0
  };

  let frameHandle: number | null = null;
  let visible = true;
  let intersecting = true;
  let disposed = false;
  let lastTimestamp = 0;
  let accumulatedDelta = 0;
  let resizeTimer: number | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let intersectionObserver: IntersectionObserver | null = null;

  const host: RenderHost = {
    camera,
    scene: new Scene(),
    renderer,
    size,
    minPixelRatio: 1,
    maxPixelRatio: 1,
    targetFrameRate: 60,
    onBeforeRender: () => { },
    onAfterRender: () => { },
    resize,
    dispose
  };

  canvas.style.display = "block";
  renderer.outputColorSpace = SRGBColorSpace;

  function updateWorldSize() {
    const fov = (camera.fov * Math.PI) / 180;
    size.wHeight = 2 * Math.tan(fov / 2) * camera.position.length();
    size.wWidth = size.wHeight * camera.aspect;
  }

  function resize() {
    const parent = canvas.parentElement;
    const width = parent?.clientWidth ?? window.innerWidth;
    const height = parent?.clientHeight ?? window.innerHeight;

    size.width = width;
    size.height = height;
    size.ratio = width / height;
    camera.aspect = size.ratio;
    camera.updateProjectionMatrix();
    updateWorldSize();
    renderer.setSize(width, height, false);

    let pixelRatio = window.devicePixelRatio;
    if (typeof host.maxPixelRatio === "number" && pixelRatio > host.maxPixelRatio) {
      pixelRatio = host.maxPixelRatio;
    }
    if (typeof host.minPixelRatio === "number" && pixelRatio < host.minPixelRatio) {
      pixelRatio = host.minPixelRatio;
    }

    renderer.setPixelRatio(pixelRatio);
    size.pixelRatio = pixelRatio;
  }

  function stop() {
    if (frameHandle !== null) {
      cancelAnimationFrame(frameHandle);
      frameHandle = null;
    }
    lastTimestamp = 0;
    accumulatedDelta = 0;
    clock.stop();
  }

  function tick(timestamp: number) {
    if (disposed) {
      return;
    }

    frameHandle = requestAnimationFrame(tick);

    if (!lastTimestamp) {
      lastTimestamp = timestamp;
      return;
    }

    const delta = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;
    accumulatedDelta += delta;

    const targetFrameRate = Math.max(1, host.targetFrameRate ?? 60);
    const targetDelta = 1 / targetFrameRate;

    if (accumulatedDelta < targetDelta) {
      return;
    }

    const frameDelta = accumulatedDelta;
    accumulatedDelta = 0;
    const frame: TubesCursorFrame = {
      delta: frameDelta,
      elapsed: clock.getElapsedTime() + frameDelta
    };

    host.onBeforeRender(frame);
    renderer.render(host.scene, camera);
    host.onAfterRender(frame);
  }

  function start() {
    if (frameHandle !== null || !intersecting || !visible || disposed) {
      return;
    }
    clock.start();
    frameHandle = requestAnimationFrame(tick);
  }

  function handleVisibility() {
    visible = !document.hidden;
    if (visible) {
      start();
    } else {
      stop();
    }
  }

  function handleResize() {
    if (resizeTimer) {
      window.clearTimeout(resizeTimer);
    }
    resizeTimer = window.setTimeout(resize, 100);
  }

  function disposeObjectGraph() {
    host.scene.traverse((child) => {
      if (child instanceof Mesh) {
        child.geometry.dispose();

        if (Array.isArray(child.material)) {
          child.material.forEach((material) => material.dispose());
        } else {
          child.material.dispose();
        }
      }
    });
    host.scene.clear();
  }

  function dispose() {
    disposed = true;
    if (resizeTimer) {
      window.clearTimeout(resizeTimer);
      resizeTimer = null;
    }
    stop();
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    document.removeEventListener("visibilitychange", handleVisibility);
    window.removeEventListener("resize", handleResize);
    disposeObjectGraph();
    renderer.dispose();
  }

  resizeObserver = new ResizeObserver(handleResize);
  if (canvas.parentElement) {
    resizeObserver.observe(canvas.parentElement);
  }

  intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      intersecting = entry.isIntersecting;
      if (intersecting) {
        start();
      } else {
        stop();
      }
    },
    { threshold: 0 }
  );
  intersectionObserver.observe(canvas);

  document.addEventListener("visibilitychange", handleVisibility);
  window.addEventListener("resize", handleResize);

  resize();
  start();
  return host;
}

function mergeOptions(options?: IntroTubesOptions) {
  return {
    ...DEFAULT_OPTIONS,
    ...options,
    tubes: {
      ...DEFAULT_OPTIONS.tubes,
      ...(options?.tubes ?? {}),
      material: {
        ...DEFAULT_OPTIONS.tubes.material,
        ...(options?.tubes?.material ?? {})
      },
      lights: {
        ...DEFAULT_OPTIONS.tubes.lights,
        ...(options?.tubes?.lights ?? {})
      }
    }
  };
}

export default function createIntroTubes(
  canvas: HTMLCanvasElement,
  options?: IntroTubesOptions
): IntroTubesRuntime {
  const merged = mergeOptions(options);
  const three = createRenderHost({ canvas });
  const tubes = new TubesField(merged.tubes);
  const tracker = createPointerTracker(canvas);
  const raycaster = new Raycaster();
  const plane = new Plane(new Vector3(0, 0, 1), 0);
  const pointerWorldPoint = new Vector3();

  three.camera.position.set(0, 0, 5);
  three.camera.lookAt(0, 0, 0);
  three.scene = tubes;

  three.onBeforeRender = (frame) => {
    if (tracker.hover) {
      raycaster.setFromCamera(tracker.nPosition, three.camera);
      three.camera.getWorldDirection(plane.normal);
      raycaster.ray.intersectPlane(plane, pointerWorldPoint);
      tubes.target.copy(pointerWorldPoint);
      three.targetFrameRate = 60;
    } else {
      const worldPerPixelX =
        three.size.width > 0 ? three.size.wWidth / three.size.width : 0;
      const worldRadiusX = (merged.sleepRadiusX ?? DEFAULT_OPTIONS.sleepRadiusX) * worldPerPixelX;
      const worldRadiusY = (merged.sleepRadiusY ?? DEFAULT_OPTIONS.sleepRadiusY) * worldPerPixelX;

      tubes.target.x = worldRadiusX * Math.cos(frame.elapsed * (merged.sleepTimeScale1 ?? DEFAULT_OPTIONS.sleepTimeScale1));
      tubes.target.y = worldRadiusY * Math.sin(frame.elapsed * (merged.sleepTimeScale2 ?? DEFAULT_OPTIONS.sleepTimeScale2));
      three.targetFrameRate = 48;
    }

    tubes.update(frame);
  };

  return {
    three,
    tubes,
    dispose() {
      tracker.dispose();
      three.dispose();
    }
  };
}

function vec4(a = 0, b = a, c = b, d = c): [number, number, number, number] {
  return [a, b, c, d];
}

function dot(a: number[], b: number[]) {
  let sum = 0;
  for (let index = 0; index < a.length; index += 1) {
    sum += a[index] * b[index];
  }
  return sum;
}

function floorVec(a: number[]) {
  return a.map(Math.floor);
}

function fractVec(a: number[]) {
  return a.map((value) => value - Math.floor(value));
}

function maxVec(a: number[] | number, b: number[] | number): number[] | number {
  if (Array.isArray(a)) {
    return Array.isArray(b)
      ? a.map((value, index) => Math.max(value, b[index]))
      : a.map((value) => Math.max(value, b));
  }
  return Array.isArray(b) ? b.map((value) => Math.max(a, value)) : Math.max(a, b);
}

function compareStep(a: number[] | number, b: number[] | number): number[] | number {
  if (Array.isArray(a)) {
    return Array.isArray(b)
      ? a.map((value, index) => (value > b[index] ? 1 : 0))
      : a.map((value) => (value > b ? 1 : 0));
  }
  return Array.isArray(b) ? b.map((value) => (a > value ? 1 : 0)) : a > b ? 1 : 0;
}

function mod289(a: number[] | number, b: number[] | number): number[] | number {
  if (Array.isArray(a)) {
    return Array.isArray(b)
      ? a.map((value, index) => (value === 0 || b[index] === 0 ? 0 : value % b[index]))
      : a.map((value) => (value === 0 || b === 0 ? 0 : value % b));
  }
  return Array.isArray(b) ? b.map((value) => (a === 0 || value === 0 ? 0 : a % value)) : a % b;
}

function cosVec(a: number[] | number): number[] | number {
  return Array.isArray(a) ? a.map((value) => Math.cos(value)) : Math.cos(a);
}

function sinVec(a: number[] | number): number[] | number {
  return Array.isArray(a) ? a.map((value) => Math.sin(value)) : Math.sin(a);
}

function sqrtVec(a: number[] | number): number[] | number {
  return Array.isArray(a) ? a.map((value) => Math.sqrt(value)) : Math.sqrt(a);
}

function permute(a: number[]) {
  const m = mod289(a, 289) as number[];
  return mod289(
    [
      (34 * m[0] + 10) * m[0],
      (34 * m[1] + 10) * m[1],
      (34 * m[2] + 10) * m[2],
      (34 * m[3] + 10) * m[3]
    ],
    289
  ) as number[];
}

function psrdnoise(position: Float32Array, period: [number, number, number], alpha: number, out: Float32Array) {
  let uvw = [
    position[0] + dot(Array.from(position), ONE_THIRD),
    position[1] + dot(Array.from(position), ONE_THIRD),
    position[2] + dot(Array.from(position), ONE_THIRD)
  ];

  let i0 = floorVec(uvw);
  const f0 = fractVec(uvw);
  const gStep = compareStep([f0[0], f0[1], f0[0]], [f0[1], f0[2], f0[2]]) as number[];
  const lStep = [1 - gStep[0], 1 - gStep[1], 1 - gStep[2]];
  const g = [lStep[2], gStep[0], gStep[1]];
  const l = [lStep[0], lStep[1], gStep[2]];
  const o1 = [
    Math.min(g[0], l[0]),
    Math.min(g[1], l[1]),
    Math.min(g[2], l[2])
  ];
  const o2 = [
    Math.max(g[0], l[0]),
    Math.max(g[1], l[1]),
    Math.max(g[2], l[2])
  ];

  let i1 = [i0[0] + o1[0], i0[1] + o1[1], i0[2] + o1[2]];
  let i2 = [i0[0] + o2[0], i0[1] + o2[1], i0[2] + o2[2]];
  let i3 = [i0[0] + 1, i0[1] + 1, i0[2] + 1];

  let v0 = [
    i0[0] - dot(i0, ONE_SIXTH),
    i0[1] - dot(i0, ONE_SIXTH),
    i0[2] - dot(i0, ONE_SIXTH)
  ];
  let v1 = [
    i1[0] - dot(i1, ONE_SIXTH),
    i1[1] - dot(i1, ONE_SIXTH),
    i1[2] - dot(i1, ONE_SIXTH)
  ];
  let v2 = [
    i2[0] - dot(i2, ONE_SIXTH),
    i2[1] - dot(i2, ONE_SIXTH),
    i2[2] - dot(i2, ONE_SIXTH)
  ];
  let v3 = [
    i3[0] - dot(i3, ONE_SIXTH),
    i3[1] - dot(i3, ONE_SIXTH),
    i3[2] - dot(i3, ONE_SIXTH)
  ];

  const x0 = [position[0] - v0[0], position[1] - v0[1], position[2] - v0[2]];
  const x1 = [position[0] - v1[0], position[1] - v1[1], position[2] - v1[2]];
  const x2 = [position[0] - v2[0], position[1] - v2[1], position[2] - v2[2]];
  const x3 = [position[0] - v3[0], position[1] - v3[1], position[2] - v3[2]];

  if ((compareStep(Array.from(period), [0, 0, 0]) as number[]).some(Boolean)) {
    let vx = [v0[0], v1[0], v2[0], v3[0]];
    let vy = [v0[1], v1[1], v2[1], v3[1]];
    let vz = [v0[2], v1[2], v2[2], v3[2]];

    if (period[0] > 0) {
      vx = mod289(vx, period[0]) as number[];
    }
    if (period[1] > 0) {
      vy = mod289(vy, period[1]) as number[];
    }
    if (period[2] > 0) {
      vz = mod289(vz, period[2]) as number[];
    }

    v0 = [vx[0], vy[0], vz[0]];
    v1 = [vx[1], vy[1], vz[1]];
    v2 = [vx[2], vy[2], vz[2]];
    v3 = [vx[3], vy[3], vz[3]];

    i0 = floorVec([v0[0] + 0.5, v0[1] + 0.5, v0[2] + 0.5]);
    i1 = floorVec([v1[0] + 0.5, v1[1] + 0.5, v1[2] + 0.5]);
    i2 = floorVec([v2[0] + 0.5, v2[1] + 0.5, v2[2] + 0.5]);
    i3 = floorVec([v3[0] + 0.5, v3[1] + 0.5, v3[2] + 0.5]);
  }

  const hash = permute(
    vec4(
      permute(
        vec4(
          permute([i0[2], i1[2], i2[2], i3[2]])[0] + i0[1],
          permute([i0[2], i1[2], i2[2], i3[2]])[1] + i1[1],
          permute([i0[2], i1[2], i2[2], i3[2]])[2] + i2[1],
          permute([i0[2], i1[2], i2[2], i3[2]])[3] + i3[1]
        )
      )[0] + i0[0],
      permute(
        vec4(
          permute([i0[2], i1[2], i2[2], i3[2]])[0] + i0[1],
          permute([i0[2], i1[2], i2[2], i3[2]])[1] + i1[1],
          permute([i0[2], i1[2], i2[2], i3[2]])[2] + i2[1],
          permute([i0[2], i1[2], i2[2], i3[2]])[3] + i3[1]
        )
      )[1] + i1[0],
      permute(
        vec4(
          permute([i0[2], i1[2], i2[2], i3[2]])[0] + i0[1],
          permute([i0[2], i1[2], i2[2], i3[2]])[1] + i1[1],
          permute([i0[2], i1[2], i2[2], i3[2]])[2] + i2[1],
          permute([i0[2], i1[2], i2[2], i3[2]])[3] + i3[1]
        )
      )[2] + i2[0],
      permute(
        vec4(
          permute([i0[2], i1[2], i2[2], i3[2]])[0] + i0[1],
          permute([i0[2], i1[2], i2[2], i3[2]])[1] + i1[1],
          permute([i0[2], i1[2], i2[2], i3[2]])[2] + i2[1],
          permute([i0[2], i1[2], i2[2], i3[2]])[3] + i3[1]
        )
      )[3] + i3[0]
    )
  );

  const theta = hash.map((value) => 3.883222077 * value);
  const sz = hash.map((value) => -0.006920415 * value + 0.996539792);
  let psi = hash.map((value) => 0.108705628 * value);
  const ct = cosVec(theta) as number[];
  const st = sinVec(theta) as number[];
  const szPrime = sqrtVec(sz.map((value) => 1 - value * value)) as number[];
  let gx: number[] = [];
  let gy: number[] = [];
  let gz: number[] = [];

  psi = psi.map((value) => value + alpha);
  const sa = sinVec(psi) as number[];
  const ca = cosVec(psi) as number[];
  const px = [ct[0] * szPrime[0], ct[1] * szPrime[1], ct[2] * szPrime[2], ct[3] * szPrime[3]];
  const py = [st[0] * szPrime[0], st[1] * szPrime[1], st[2] * szPrime[2], st[3] * szPrime[3]];
  const pz = sz;
  const ctp = [
    st[0] * sa[0] - ct[0] * ca[0],
    st[1] * sa[1] - ct[1] * ca[1],
    st[2] * sa[2] - ct[2] * ca[2],
    st[3] * sa[3] - ct[3] * ca[3]
  ];
  const qx = [
    (1 - sz[0]) * ctp[0] * st[0] + sz[0] * sa[0],
    (1 - sz[1]) * ctp[1] * st[1] + sz[1] * sa[1],
    (1 - sz[2]) * ctp[2] * st[2] + sz[2] * sa[2],
    (1 - sz[3]) * ctp[3] * st[3] + sz[3] * sa[3]
  ];
  const qy = [
    (1 - sz[0]) * -ctp[0] * ct[0] + sz[0] * ca[0],
    (1 - sz[1]) * -ctp[1] * ct[1] + sz[1] * ca[1],
    (1 - sz[2]) * -ctp[2] * ct[2] + sz[2] * ca[2],
    (1 - sz[3]) * -ctp[3] * ct[3] + sz[3] * ca[3]
  ];
  const qz = [
    -(py[0] * ca[0] + px[0] * sa[0]),
    -(py[1] * ca[1] + px[1] * sa[1]),
    -(py[2] * ca[2] + px[2] * sa[2]),
    -(py[3] * ca[3] + px[3] * sa[3])
  ];

  gx = [ca[0] * px[0] + sa[0] * qx[0], ca[1] * px[1] + sa[1] * qx[1], ca[2] * px[2] + sa[2] * qx[2], ca[3] * px[3] + sa[3] * qx[3]];
  gy = [ca[0] * py[0] + sa[0] * qy[0], ca[1] * py[1] + sa[1] * qy[1], ca[2] * py[2] + sa[2] * qy[2], ca[3] * py[3] + sa[3] * qy[3]];
  gz = [ca[0] * pz[0] + sa[0] * qz[0], ca[1] * pz[1] + sa[1] * qz[1], ca[2] * pz[2] + sa[2] * qz[2], ca[3] * pz[3] + sa[3] * qz[3]];

  const g0 = [gx[0], gy[0], gz[0]];
  const g1 = [gx[1], gy[1], gz[1]];
  const g2 = [gx[2], gy[2], gz[2]];
  const g3 = [gx[3], gy[3], gz[3]];
  let w = [dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)].map((value) => 0.5 - value);
  w = maxVec(w, 0) as number[];
  const w2 = w.map((value) => value * value);
  const w3 = w2.map((value, index) => value * w[index]);
  const gdotx = [dot(g0, x0), dot(g1, x1), dot(g2, x2), dot(g3, x3)];
  const dw = gdotx.map((value, index) => -6 * w2[index] * value);
  const dn0 = [w3[0] * g0[0] + dw[0] * x0[0], w3[0] * g0[1] + dw[0] * x0[1], w3[0] * g0[2] + dw[0] * x0[2]];
  const dn1 = [w3[1] * g1[0] + dw[1] * x1[0], w3[1] * g1[1] + dw[1] * x1[1], w3[1] * g1[2] + dw[1] * x1[2]];
  const dn2 = [w3[2] * g2[0] + dw[2] * x2[0], w3[2] * g2[1] + dw[2] * x2[1], w3[2] * g2[2] + dw[2] * x2[2]];
  const dn3 = [w3[3] * g3[0] + dw[3] * x3[0], w3[3] * g3[1] + dw[3] * x3[1], w3[3] * g3[2] + dw[3] * x3[2]];

  out[0] = 39.5 * (dn0[0] + dn1[0] + dn2[0] + dn3[0]);
  out[1] = 39.5 * (dn0[1] + dn1[1] + dn2[1] + dn3[1]);
  out[2] = 39.5 * (dn0[2] + dn1[2] + dn2[2] + dn3[2]);
  return 39.5 * dot(w3, gdotx);
}
