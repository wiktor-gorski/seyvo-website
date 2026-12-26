import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DynamicDrawUsage,
  Euler,
  ExtrudeGeometry,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Quaternion,
  Scene,
  Shape,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { AGENT_COLORS, AGENT_IDS } from "./agents";
import {
  BAR_LENGTH,
  BARS,
  BEING_TILT,
  beingPose,
  CABLES,
  CLOSED,
  HALF,
  OPEN,
  ringPosition,
  SEG_LEN,
  SEGMENTS,
  type SegmentPose,
} from "./formations";
import { clamp01, coreStore, scopeProgress, type Stage, type StageName } from "./store";

const FOV = 26;
const CAMERA_Z = 16;
const WORLD_H = 2 * CAMERA_Z * Math.tan((FOV * Math.PI) / 360);
const COUNT = BARS.length * SEGMENTS;

/** Everything that distinguishes one visual state from another. */
interface Pose {
  /** Size in world units relative to the stage's shorter side. */
  size: number;
  /** 0 = locked knot, 1 = open tensegrity. */
  open: number;
  /** 0 = bars, 1 = six individual agents. */
  being: number;
  cables: number;
  /** Speed / strength of light travelling along the lines. */
  flow: number;
  light: number;
  /** Rearrangement of single segments ("thinking"). */
  think: number;
  fragments: number;
  /** 0 = scattered fragments, 1 = orderly orbits. */
  order: number;
  yaw: number;
  pitch: number;
  /** Number of bars already in place (0…6). */
  built: number;
  warm: number;
}

const BASE: Pose = {
  size: 0.2,
  open: 0,
  being: 0,
  cables: 0,
  flow: 0.2,
  light: 1,
  think: 0,
  fragments: 0,
  order: 1,
  yaw: 0,
  pitch: 0.34,
  built: 6,
  warm: 0,
};

const ramp = (p: number, a: number, b: number) => {
  const x = clamp01((p - a) / (b - a));
  return x * x * (3 - 2 * x);
};

/** Scroll progress → pose, per stage. */
const POSES: Record<StageName, (p: number) => Partial<Pose>> = {
  // Idle
  hero: (p) => ({ size: 0.235, open: 0.06 + p * 0.3, cables: 0.15 + p * 0.3, fragments: ramp(p, 0.35, 0.9) * 0.35, order: 1, yaw: p * 1.1 }),
  // Listening → Thinking
  problem: (p) => {
    const mid = ramp(p, 0.12, 0.45) * (1 - ramp(p, 0.62, 0.92));
    return {
      size: 0.17,
      open: 0.05 + mid * 0.28,
      think: mid,
      cables: mid * 0.4,
      flow: 0.3 + mid,
      light: 0.8 + mid * 1.1,
      fragments: 1,
      order: ramp(p, 0.3, 0.85),
      yaw: p * 2.1,
    };
  },
  // Processing → Collaboration
  solution: (p) => ({
    size: 0.2 - ramp(p, 0.3, 0.75) * 0.02,
    open: ramp(p, 0.12, 0.62),
    cables: ramp(p, 0.22, 0.6),
    flow: 0.4 + ramp(p, 0.4, 0.8) * 0.8,
    light: 1.2 + ramp(p, 0.2, 0.5) * 0.6,
    fragments: 0.5 * (1 - ramp(p, 0.3, 0.6)),
    yaw: 0.5 + p * 1.3,
  }),
  agents: () => ({ size: 0.142, open: 1, being: 1, cables: 1, flow: 1, light: 1.1, pitch: 0 }),
  build: (p) => ({ size: 0.215, open: 0.35 * (1 - ramp(p, 0.8, 0.98)), cables: 0.35 * ramp(p, 0.5, 0.75), built: p * 7.2, light: 0.35 + p, yaw: p * 1.6, warm: ramp(p, 0.82, 1) * 0.8 }),
  // Completion
  final: (p) => {
    const q = ramp(p, 0.16, 0.42);
    return { size: 0.142 + q * 0.083, being: 1 - q, open: 1 - ramp(p, 0.26, 0.5), cables: 1 - ramp(p, 0.3, 0.52) * 0.8, light: 1.2 + q * 0.6, flow: 0.7, pitch: q * 0.34, warm: q * 0.7, yaw: 0.4 };
  },
};

const COLD = new Color("#5FC8FF");
const WARM = new Color("#FFB37A");

export interface SceneOptions {
  reduced: boolean;
  /** Skip the software-renderer guard (used for tests and poster rendering). */
  force?: boolean;
  onReady?: () => void;
  onLost?: () => void;
}

export class SeyvoScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  private root = new Group();
  private env: WebGLRenderTarget;
  private segments: InstancedMesh;
  private segMaterial: MeshPhysicalMaterial;
  private glow = new InstancedBufferAttribute(new Float32Array(COUNT * 4), 4);
  private fragments: InstancedMesh;
  private fragmentSeeds: Float32Array;
  private lines: LineSegments;
  private lineMaterial: ShaderMaterial;
  private heart: Mesh;
  private heartMaterial: ShaderMaterial;
  private halo: Sprite;
  private light: PointLight;
  private lightUniforms = { uHeart: { value: new Vector3() }, uHeartColor: { value: new Color() }, uHeartPower: { value: 1 } };

  private pose: Pose = { ...BASE };
  private stageWeight = 1;
  private current: Stage | null = null;
  private previous: Stage | null = null;
  private focus = new Float32Array(6);
  private heartPos = new Vector3();
  private beingPos = BARS.map(() => new Vector3());
  private pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  private raf = 0;
  private last = 0;
  private time = 0;
  private born = 0;
  private running = false;
  private dpr: number;
  private maxDpr: number;
  private slow = 0;
  private frames = 0;
  private w = 0;
  private h = 0;
  private aspect = 1;
  private seenVersion = -1;
  private seenScroll = -1;
  private disposed = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private opts: SceneOptions,
  ) {
    this.renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
      failIfMajorPerformanceCaveat: !opts.force,
    });
    // Software rasterisers draw this scene on the CPU and block the page: use the stills instead.
    const gl = this.renderer.getContext();
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const gpu = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    if (!opts.force && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu)) {
      this.renderer.dispose();
      this.renderer.forceContextLoss();
      throw new Error("Software WebGL");
    }
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setClearColor(0x000000, 0);

    const small = window.innerWidth < 768;
    const cores = navigator.hardwareConcurrency ?? 4;
    const weak = cores <= 4 && small;
    this.maxDpr = Math.min(window.devicePixelRatio || 1, weak ? 1.25 : small ? 1.75 : 1.6);
    this.dpr = this.maxDpr;

    this.camera.position.z = CAMERA_Z;
    this.scene.add(this.root);
    this.env = this.createEnvironment();
    this.scene.environment = this.env.texture;

    // --- the 42 segments -------------------------------------------------
    const geo = barSegmentGeometry();
    geo.setAttribute("aGlow", this.glow);
    this.glow.setUsage(DynamicDrawUsage);
    this.segMaterial = new MeshPhysicalMaterial({
      color: "#474c57",
      metalness: 0.82,
      roughness: 0.3,
      clearcoat: weak ? 0 : 1,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.15,
    });
    this.segMaterial.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.lightUniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec4 aGlow; varying vec4 vGlow; varying vec3 vBox; varying vec3 vRootPos; varying vec3 vRootN;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
           vGlow = aGlow;
           vBox = position / vec3(${(SEG_LEN / 2).toFixed(4)}, ${HALF.toFixed(4)}, ${HALF.toFixed(4)});
           vRootPos = (instanceMatrix * vec4(position, 1.0)).xyz;
           vRootN = mat3(instanceMatrix) * normal;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec4 vGlow; varying vec3 vBox; varying vec3 vRootPos; varying vec3 vRootN; uniform vec3 uHeart; uniform vec3 uHeartColor; uniform float uHeartPower;")
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
           // Light of the core on everything that faces it.
           vec3 toHeart = uHeart - vRootPos;
           float hd = length(toHeart);
           float facing = max(dot(normalize(vRootN), toHeart / hd), 0.0);
           totalEmissiveRadiance += uHeartColor * uHeartPower * facing * exp(-hd * 1.9) * 2.6;
           // The bars conduct that light: it leaves through the end faces …
           float end = step(0.9985, abs(vBox.x));
           float edge = max(abs(vBox.y), abs(vBox.z));
           float pane = smoothstep(0.84, 0.70, edge);
           totalEmissiveRadiance += vGlow.rgb * vGlow.a * end * pane * (0.55 + 0.75 * smoothstep(0.9, 0.0, edge));
           // … and shows as one fine line along the bar.
           float soft = max(fwidth(vBox.y) * 1.4, 0.022);
           float line = (1.0 - end) * step(0.9, abs(vBox.z)) * (1.0 - smoothstep(0.014, 0.014 + soft, abs(vBox.y))) * min(1.0, 0.07 / soft + 0.25);
           totalEmissiveRadiance += mix(vGlow.rgb, vec3(1.0), 0.25) * line * vGlow.a * 1.25;`,
        );
    };
    this.segments = new InstancedMesh(geo, this.segMaterial, COUNT);
    this.segments.instanceMatrix.setUsage(DynamicDrawUsage);
    this.segments.frustumCulled = false;
    for (let i = 0; i < COUNT; i++) this.segments.setColorAt(i, new Color(1, 1, 1));
    this.root.add(this.segments);

    // --- the light in the cavity ------------------------------------------
    this.heartMaterial = new ShaderMaterial({
      uniforms: { uColor: { value: COLD.clone() }, uPower: { value: 1 } },
      vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 m = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix*m; }`,
      fragmentShader: `uniform vec3 uColor; uniform float uPower; varying vec3 vN; varying vec3 vV; void main(){ float f = clamp(dot(normalize(vN), vV), 0.0, 1.0); vec3 c = mix(uColor, vec3(1.0), pow(f, 3.0)*0.9); gl_FragColor = vec4(c*(0.5+uPower*0.6), 1.0); }`,
    });
    this.heart = new Mesh(new RoundedBoxGeometry(0.3, 0.3, 0.3, 3, 0.05), this.heartMaterial);
    this.root.add(this.heart);
    this.light = new PointLight(COLD, 6, 6, 1.8);
    this.root.add(this.light);
    this.halo = new Sprite(new SpriteMaterial({ map: haloTexture(), blending: AdditiveBlending, depthWrite: false, transparent: true }));
    this.root.add(this.halo);

    // --- connections ------------------------------------------------------
    const lg = new BufferGeometry();
    lg.setAttribute("position", new BufferAttribute(new Float32Array(CABLES.length * 6), 3).setUsage(DynamicDrawUsage));
    lg.setAttribute("aT", new BufferAttribute(Float32Array.from({ length: CABLES.length * 2 }, (_, i) => i % 2), 1));
    lg.setAttribute("aPhase", new BufferAttribute(Float32Array.from({ length: CABLES.length * 2 }, (_, i) => ((i >> 1) * 0.6180339) % 1), 1));
    lg.setAttribute("aTint", new BufferAttribute(new Float32Array(CABLES.length * 8), 4).setUsage(DynamicDrawUsage));
    this.lineMaterial = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uAlpha: { value: 0 }, uFlow: { value: 0 } },
      vertexShader: `attribute float aT; attribute float aPhase; attribute vec4 aTint; varying float vT; varying float vP; varying vec4 vTint; void main(){ vT=aT; vP=aPhase; vTint=aTint; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `uniform float uTime; uniform float uAlpha; uniform float uFlow; varying float vT; varying float vP; varying vec4 vTint;
        void main(){ float d = fract(vT - uTime*0.32 + vP); float pulse = smoothstep(0.80, 0.985, d) * (1.0 - smoothstep(0.985, 1.0, d));
        float a = (0.42 + pulse * 1.8 * uFlow) * uAlpha * vTint.a; gl_FragColor = vec4(mix(vTint.rgb, vec3(1.0), pulse*0.6) * a, a); }`,
    });
    this.lines = new LineSegments(lg, this.lineMaterial);
    this.lines.frustumCulled = false;
    this.root.add(this.lines);

    // --- task fragments ---------------------------------------------------
    const n = weak ? 44 : small ? 64 : 120;
    this.fragmentSeeds = Float32Array.from({ length: n * 6 }, () => Math.random());
    this.fragments = new InstancedMesh(
      new PlaneGeometry(0.17, 0.115),
      new MeshBasicMaterial({ transparent: true, blending: AdditiveBlending, depthWrite: false, side: 2 }),
      n,
    );
    this.fragments.frustumCulled = false;
    this.fragments.instanceMatrix.setUsage(DynamicDrawUsage);
    for (let i = 0; i < n; i++) this.fragments.setColorAt(i, new Color(0, 0, 0));
    this.root.add(this.fragments);

    this.resize();
    window.addEventListener("resize", this.resize);
    window.addEventListener("scroll", this.wake, { passive: true });
    window.addEventListener("pointermove", this.onPointer, { passive: true });
    document.addEventListener("visibilitychange", this.wake);
    canvas.addEventListener("webglcontextlost", this.onLost);
    coreStore.wake = this.wake;
    this.born = performance.now();
    this.wake();
  }

  // ----------------------------------------------------------------- set-up

  /** A small virtual photo studio: cold key light, narrow edge strips, one warm reflector. */
  private createEnvironment() {
    const studio = new Scene();
    const panel = (color: string, power: number, w: number, h: number, pos: [number, number, number]) => {
      const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: 2 }));
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      studio.add(m);
      return m;
    };
    const panels = [
      panel("#e8f0ff", 18, 10, 1.5, [0, 8, 4]),
      panel("#d3dff5", 9, 7, 0.75, [-4, 5, 8]),
      panel("#7ea6f2", 9, 3, 3, [-9, 1, 3]),
      panel("#8fdcff", 9, 0.8, 7, [5.5, 1, 8]),
      panel("#ffffff", 11, 0.5, 6, [-4.5, 1, 8.5]),
      panel("#9fc4ff", 5, 2, 6, [9, 3, -1]),
      panel("#a9bbdc", 0.5, 6, 6, [9, -1, 5]),
      panel("#ffb37a", 4, 5, 0.8, [6, -6, 3]),
      panel("#28324a", 1.4, 16, 16, [0, -9, 0]),
      panel("#1d2638", 1, 18, 12, [0, 0, -11]),
      panel("#212838", 1, 18, 12, [0, 0, 12]),
    ];
    const pmrem = new PMREMGenerator(this.renderer);
    const target = pmrem.fromScene(studio, 0.035);
    pmrem.dispose();
    for (const m of panels) {
      m.geometry.dispose();
      (m.material as MeshBasicMaterial).dispose();
    }
    return target;
  }

  // ------------------------------------------------------------------ events

  private onLost = (e: Event) => {
    e.preventDefault();
    this.stop();
    this.opts.onLost?.();
  };

  private onPointer = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    this.pointer.tx = (e.clientX / this.w) * 2 - 1;
    this.pointer.ty = (e.clientY / this.h) * 2 - 1;
  };

  private resize = () => {
    // clientWidth excludes the scrollbar; the canvas is sized with CSS.
    this.w = this.canvas.clientWidth || window.innerWidth;
    this.h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.w / this.h;
    this.camera.updateProjectionMatrix();
    this.seenVersion = -1;
    this.wake();
  };

  private wake = () => {
    if (this.running || document.hidden || this.disposed) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  };

  private stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  // -------------------------------------------------------------------- loop

  private loop = (now: number) => {
    if (!this.running) return;
    if (document.hidden) return this.stop();
    const raw = (now - this.last) / 1000;
    this.last = now;
    const dt = Math.min(raw, 1 / 20);

    const visible = this.pickStage();
    if (!visible) {
      // Nothing on screen: clear once and sleep until the next scroll.
      this.renderer.clear();
      this.canvas.dataset.idle = "true";
      return this.stop();
    }
    delete this.canvas.dataset.idle;

    if (this.opts.reduced) {
      // No autonomous motion: redraw only when the page or a choice changed.
      const y = window.scrollY;
      if (y !== this.seenScroll || this.seenVersion !== coreStore.version) {
        this.seenScroll = y;
        this.seenVersion = coreStore.version;
        this.frame(0, true);
      } else return this.stop();
    } else {
      this.time += dt;
      this.frame(dt, false);
      this.adapt(raw);
    }
    if (this.frames++ === 1 || (this.opts.reduced && this.frames === 1)) this.opts.onReady?.();
    this.raf = requestAnimationFrame(this.loop);
  };

  /** Lower the resolution step by step if the device cannot keep up. */
  private adapt(raw: number) {
    if (this.frames < 30 || raw > 0.25) return;
    this.slow = this.slow * 0.95 + (raw > 1 / 42 ? 1 : 0) * 0.05;
    if (this.slow > 0.6 && this.dpr > 0.7) {
      this.dpr = Math.max(0.7, this.dpr - 0.3);
      this.slow = 0;
      this.fragments.count = Math.ceil(this.fragments.count * 0.7);
      this.resize();
    }
  }

  /** The stage closest to the middle of the screen owns the core. */
  private pickStage() {
    let best: Stage | null = null;
    let score = Infinity;
    for (const s of coreStore.stages.values()) {
      const r = s.el.getBoundingClientRect();
      if (r.width === 0 || r.bottom < -80 || r.top > this.h + 80) continue;
      const d = Math.abs((r.top + r.bottom) / 2 - this.h / 2);
      if (d < score) {
        score = d;
        best = s;
      }
    }
    if (!best) {
      this.current = this.previous = null;
      return false;
    }
    if (best !== this.current) {
      this.previous = this.current;
      this.current = best;
      this.stageWeight = this.previous ? 0 : 1;
    }
    return true;
  }

  private rectToWorld(el: HTMLElement) {
    const r = el.getBoundingClientRect();
    const u = WORLD_H / this.h;
    return {
      x: (r.left + r.width / 2 - this.w / 2) * u,
      y: (this.h / 2 - (r.top + r.height / 2)) * u,
      side: Math.min(r.width, r.height * 1.15) * u,
      aspect: r.width / r.height,
    };
  }

  private frame(dt: number, instant: boolean) {
    const stage = this.current!;
    const k = (l: number) => (instant ? 1 : 1 - Math.exp(-l * dt));
    const t = instant ? 1.4 : this.time;

    // pose
    const target: Pose = { ...BASE, ...POSES[stage.name](scopeProgress(stage.scope, this.h)) };
    const since = (performance.now() - coreStore.pulseAt) / 1000;
    const pulse = instant || since > 1.6 ? 0 : Math.sin(Math.min(1, since / 1.6) * Math.PI);
    target.open += pulse * 0.4;
    target.think += pulse * 0.8;
    target.light += pulse * 1.6;
    target.cables = Math.min(1, target.cables + pulse * 0.7);
    const c = k(5.5);
    for (const key of Object.keys(target) as (keyof Pose)[]) this.pose[key] += (target[key] - this.pose[key]) * c;
    const P = this.pose;

    // placement: travel from the previous stage's box to the current one
    this.stageWeight += (1 - this.stageWeight) * k(3.6);
    const b = this.rectToWorld(stage.el);
    if (this.previous && this.stageWeight < 0.995) {
      const a = this.rectToWorld(this.previous.el);
      const w = this.stageWeight;
      for (const key of ["x", "y", "side", "aspect"] as const) b[key] = a[key] + (b[key] - a[key]) * w;
    }
    this.aspect = b.aspect;
    this.root.position.set(b.x, b.y, 0);
    this.root.scale.setScalar(b.side * P.size);

    // orientation
    this.pointer.x += (this.pointer.tx - this.pointer.x) * k(4);
    this.pointer.y += (this.pointer.ty - this.pointer.y) * k(4);
    const px = instant ? 0 : this.pointer.x;
    const py = instant ? 0 : this.pointer.y;
    const calm = 1 - P.being;
    this.root.rotation.set(P.pitch + py * 0.16 + Math.sin(t * 0.31) * 0.05 * calm, (0.62 + P.yaw + Math.sin(t * 0.17) * 0.42) * calm + px * (0.1 + 0.16 * calm), -0.1 * calm);

    this.updateSegments(t, k(5));
    this.updateLines(t);
    this.updateFragments(t);
    this.updateHeart(t);
    this.renderer.render(this.scene, this.camera);
    this.updateLabels();
  }

  // ----------------------------------------------------------------- content

  private m = new Matrix4();
  private v = new Vector3();
  private v2 = new Vector3();
  private q = new Quaternion();
  private q2 = new Quaternion();
  private s = new Vector3();
  private eu = new Euler();
  private col = new Color();
  private ink = new Color();
  private sp: SegmentPose = { p: new Vector3(), q: new Quaternion(), s: new Vector3() };
  private ends = BARS.map(() => [new Vector3(), new Vector3()]);
  private accents = AGENT_IDS.map((id) => new Color(AGENT_COLORS[id]));

  private updateSegments(t: number, kf: number) {
    const P = this.pose;
    const focusIdx = coreStore.focus && this.current?.name === "agents" ? AGENT_IDS.indexOf(coreStore.focus) : -1;
    let anyFocus = 0;
    for (let i = 0; i < 6; i++) {
      this.focus[i] += ((i === focusIdx ? 1 : 0) - this.focus[i]) * kf;
      anyFocus = Math.max(anyFocus, this.focus[i]);
    }
    const intro = this.opts.reduced ? 10 : (performance.now() - this.born) / 1000;
    const dist = CLOSED + (OPEN - CLOSED) * P.open + (this.opts.reduced ? 0 : Math.sin(t * 0.9) * 0.012 * (1 - P.being));
    this.heartPos.set(0, -1.95 * anyFocus * P.being, -0.6 * anyFocus);

    for (let i = 0; i < 6; i++) {
      const bar = BARS[i];
      const f = this.focus[i];
      // Bars slide home along their own axis, one after the other.
      const enter = easeOut(clamp01((intro - 0.1 - i * 0.13) / 1.25));
      const built = easeOut(clamp01(P.built - i));
      const home = Math.min(enter, built);
      const away = (1 - home) * 7 * bar.slide;

      // Agent body: place on the ring, or centre stage when focused.
      const ring = ringPosition(i, this.aspect, this.v2);
      const bp = this.beingPos[i];
      bp.copy(ring);
      bp.z -= anyFocus * (1 - f) * 1.4;
      bp.multiplyScalar(1 + anyFocus * (1 - f) * 0.16);
      bp.x += (0 - bp.x) * f;
      bp.y += (0.42 - bp.y) * f;
      bp.z += (1.2 - bp.z) * f;
      bp.y += Math.sin(t * 0.7 + i * 1.1) * 0.06;
      const bodyScale = 0.74 * (1 + f * 0.95) * (1 - anyFocus * (1 - f) * 0.22);
      this.q2.setFromEuler(this.eu.set(BEING_TILT[i][0] + Math.sin(t * 0.5 + i) * 0.08, BEING_TILT[i][1] + Math.sin(t * 0.36 + i * 2) * (0.22 + f * 0.2), 0));

      for (let j = 0; j < SEGMENTS; j++) {
        const n = i * SEGMENTS + j;
        // staggered morph: outer segments leave first
        const lag = Math.abs(j - 3) / 3;
        const w = ramp(P.being, 0.25 * (1 - lag), 0.75 + 0.25 * (1 - lag));

        // bar state
        const along = (j - 3) * SEG_LEN + away;
        this.v.copy(bar.axis).multiplyScalar(along).addScaledVector(bar.offset, dist);
        const th = P.think * Math.sin(t * 2.1 + i * 1.7 + j * 1.05);
        this.v.addScaledVector(bar.offset, Math.max(0, th) * 0.16);
        this.v.addScaledVector(bar.axis, th * 0.035);
        this.q.copy(bar.rotation);

        // agent state
        beingPose(i, j, t, f, this.sp);
        this.v2.copy(this.sp.p).applyQuaternion(this.q2).multiplyScalar(bodyScale).add(bp);
        this.sp.q.premultiply(this.q2);

        this.v.lerp(this.v2, w);
        this.q.slerp(this.sp.q, w);
        this.s.set(1, 1, 1).lerp(this.v2.copy(this.sp.s).multiplyScalar(bodyScale), w).multiplyScalar(Math.max(0.0001, Math.min(1, home * 3)));
        this.m.compose(this.v, this.q, this.s);
        this.segments.setMatrixAt(n, this.m);

        // light: a soft pulse runs through every bar, agents carry their colour
        const dim = 1 - anyFocus * (1 - f) * 0.7 * P.being;
        const run = Math.pow(Math.max(0, Math.sin(t * 1.25 - j * 0.5 - i * 1.05)), 12);
        const g = (0.34 + P.light * 0.3) * (1 - w) + (0.95 + f * 0.35) * w + run * (0.7 + P.flow * 1.3) * (1 - w * 0.6);
        this.col.copy(COLD).lerp(this.accents[i], w).lerp(WARM, P.warm * run * (1 - w));
        this.glow.setXYZW(n, this.col.r, this.col.g, this.col.b, g * dim);
        this.ink.setRGB(1, 1, 1).lerp(this.accents[i], w * 0.5).multiplyScalar((1 + w * 2.2) * dim);
        this.segments.setColorAt(n, this.ink);
      }

      // line anchors
      for (let s = 0; s < 2; s++) {
        const sign = s === 0 ? 1 : -1;
        this.ends[i][s].copy(bar.axis).multiplyScalar((sign * BAR_LENGTH) / 2 + away).addScaledVector(bar.offset, dist);
      }
    }
    this.segments.instanceMatrix.needsUpdate = true;
    this.segments.instanceColor!.needsUpdate = true;
    this.glow.needsUpdate = true;
  }

  /** As bars: 24 tension lines. As agents: spokes to the core plus the ring between neighbours. */
  private updateLines(t: number) {
    const P = this.pose;
    this.lineMaterial.uniforms.uTime.value = t;
    this.lineMaterial.uniforms.uAlpha.value = P.cables;
    this.lineMaterial.uniforms.uFlow.value = P.flow;
    this.lines.visible = P.cables > 0.01;
    if (!this.lines.visible) return;
    const pos = this.lines.geometry.getAttribute("position") as BufferAttribute;
    const tint = this.lines.geometry.getAttribute("aTint") as BufferAttribute;
    const w = P.being;
    let anyFocus = 0;
    for (const f of this.focus) anyFocus = Math.max(anyFocus, f);
    for (let c = 0; c < CABLES.length; c++) {
      const [a, ea, b, eb] = CABLES[c];
      const A = this.ends[a][ea === 1 ? 0 : 1];
      const B = this.ends[b][eb === 1 ? 0 : 1];
      const i = c % 6;
      const spoke = c < 12;
      const from = spoke ? this.heartPos : this.beingPos[i];
      const to = spoke ? this.beingPos[i] : this.beingPos[(i + 1) % 6];
      this.v.copy(A).lerp(from, w);
      this.v2.copy(B).lerp(to, w);
      pos.setXYZ(c * 2, this.v.x, this.v.y, this.v.z);
      pos.setXYZ(c * 2 + 1, this.v2.x, this.v2.y, this.v2.z);
      const f = this.focus[i];
      const alpha = 1 - w + w * (spoke ? 0.9 : 0.4) * (1 - anyFocus * 0.8 * (1 - (spoke ? f : 0)));
      this.col.copy(COLD).lerp(this.accents[i], w);
      tint.setXYZW(c * 2, this.col.r, this.col.g, this.col.b, alpha);
      tint.setXYZW(c * 2 + 1, this.col.r, this.col.g, this.col.b, alpha);
    }
    pos.needsUpdate = true;
    tint.needsUpdate = true;
  }

  private updateFragments(t: number) {
    const P = this.pose;
    this.fragments.visible = P.fragments > 0.02;
    if (!this.fragments.visible) return;
    const s = this.fragmentSeeds;
    const n = this.fragments.count;
    for (let i = 0; i < n; i++) {
      const o = i * 6;
      const order = ramp(P.order, s[o] * 0.45, 0.55 + s[o] * 0.45);
      // scattered: drifting without a plan
      const a = s[o + 1] * Math.PI * 2 + t * (s[o + 2] - 0.5) * 0.35;
      const r = 2.6 + s[o + 3] * 3.4;
      this.v.set(Math.cos(a) * r * 1.25, (s[o + 4] - 0.5) * 6.4 + Math.sin(t * 0.6 + s[o] * 9) * 0.3, Math.sin(a) * r * 0.7);
      // ordered: evenly spaced on three orbits, one per axis of the knot
      const lane = i % 3;
      const u = (Math.floor(i / 3) / Math.ceil(n / 3)) * Math.PI * 2 + t * 0.12 * (lane - 1 || 0.6);
      const R = 2.72 + lane * 0.16;
      const x = Math.cos(u) * R;
      const y = Math.sin(u) * R;
      if (lane === 0) this.v2.set(x, y * 0.0, y);
      else if (lane === 1) this.v2.set(x * 0.5, y, x * 0.86);
      else this.v2.set(x * 0.5, y, -x * 0.86);
      const squeeze = 1 - 0.55 * Math.sin(order * Math.PI);
      this.v.lerp(this.v2, order).multiplyScalar(squeeze);
      this.eu.set(s[o + 5] * 6 * (1 - order) + t * 0.2 * (1 - order), lane === 0 ? 0 : (s[o + 2] * 6 + t * 0.3) * (1 - order) + (lane === 1 ? 1.05 : -1.05) * order, s[o + 4] * 6 * (1 - order));
      if (lane === 0) this.eu.x += (Math.PI / 2) * order;
      this.q.setFromEuler(this.eu);
      const size = (1 - order) * (0.7 + s[o] * 0.9) + order * 0.5;
      this.m.compose(this.v, this.q, this.s.setScalar(size));
      this.fragments.setMatrixAt(i, this.m);
      const glow = P.fragments * ((1 - order) * (0.1 + s[o + 3] * 0.2) + order * 0.3);
      this.col.setRGB(0.55, 0.62, 0.75).lerp(COLD, order).multiplyScalar(glow);
      this.fragments.setColorAt(i, this.col);
    }
    this.fragments.instanceMatrix.needsUpdate = true;
    this.fragments.instanceColor!.needsUpdate = true;
  }

  private updateHeart(t: number) {
    const P = this.pose;
    const beat = this.opts.reduced ? 1 : 1 + Math.sin(t * 1.3) * 0.06;
    const c = this.col.copy(COLD).lerp(WARM, P.warm);
    this.heart.position.copy(this.heartPos);
    this.heart.rotation.set(t * 0.2, t * 0.3, 0);
    this.heart.scale.setScalar((0.92 + P.being * 0.45) * beat);
    this.heartMaterial.uniforms.uColor.value.copy(c);
    this.heartMaterial.uniforms.uPower.value = P.light;
    this.lightUniforms.uHeart.value.copy(this.heartPos);
    this.lightUniforms.uHeartColor.value.copy(c);
    this.lightUniforms.uHeartPower.value = P.light * (1 - P.being * 0.4);
    this.light.position.copy(this.heartPos);
    this.light.color.copy(c);
    this.light.intensity = 5 * P.light * this.root.scale.x * this.root.scale.x;
    this.light.distance = 7 * this.root.scale.x;
    this.halo.position.copy(this.heartPos);
    this.halo.scale.setScalar(4.2 + P.light * 0.9);
    (this.halo.material as SpriteMaterial).color.copy(c).multiplyScalar((0.2 + P.light * 0.13) * beat);
  }

  /** Keep the HTML labels attached to their agents. */
  private updateLabels() {
    if (coreStore.labels.size === 0) return;
    const active = this.current?.name === "agents" && this.pose.being > 0.8;
    const overview = coreStore.focus === null;
    for (const [id, el] of coreStore.labels) {
      const i = AGENT_IDS.indexOf(id);
      const show = active && overview;
      if (el.dataset.show !== String(show)) el.dataset.show = String(show);
      if (!show) continue;
      const parent = el.offsetParent?.getBoundingClientRect();
      if (!parent) continue;
      this.v.copy(this.beingPos[i]);
      this.root.localToWorld(this.v).project(this.camera);
      const x = (this.v.x * 0.5 + 0.5) * this.w - parent.left;
      const y = (-this.v.y * 0.5 + 0.5) * this.h - parent.top;
      el.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    }
  }

  // ------------------------------------------------------------ poster export

  /** Render one still with transparent background. Only used by scripts/render-posters.mjs. */
  capture(name: StageName, progress: number, width: number, height: number, focus: number, side = 0.98) {
    this.stop();
    this.disposed = true;
    this.opts.reduced = true;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    const scope = document.createElement("div");
    this.current = { name, el: scope, scope };
    coreStore.focus = focus < 0 ? null : AGENT_IDS[focus];
    this.pose = { ...BASE, ...POSES[name](progress) };
    const worldSide = WORLD_H * side * Math.min(1, width / height);
    this.aspect = width / height;
    this.root.position.set(0, 0, 0);
    this.root.scale.setScalar(worldSide * this.pose.size);
    const calm = 1 - this.pose.being;
    this.root.rotation.set(this.pose.pitch, (0.62 + this.pose.yaw) * calm, -0.1 * calm);
    for (let i = 0; i < 2; i++) {
      this.updateSegments(1.4, 1);
      this.updateLines(1.4);
      this.updateFragments(1.4);
      this.updateHeart(1.4);
    }
    this.renderer.render(this.scene, this.camera);
    return this.canvas.toDataURL("image/png");
  }

  dispose() {
    this.disposed = true;
    this.stop();
    window.removeEventListener("resize", this.resize);
    window.removeEventListener("scroll", this.wake);
    window.removeEventListener("pointermove", this.onPointer);
    document.removeEventListener("visibilitychange", this.wake);
    this.canvas.removeEventListener("webglcontextlost", this.onLost);
    if (coreStore.wake === this.wake) coreStore.wake = null;
    this.segments.geometry.dispose();
    this.segments.dispose();
    this.segMaterial.dispose();
    this.fragments.geometry.dispose();
    (this.fragments.material as MeshBasicMaterial).dispose();
    this.fragments.dispose();
    this.lines.geometry.dispose();
    this.lineMaterial.dispose();
    this.heart.geometry.dispose();
    this.heartMaterial.dispose();
    (this.halo.material as SpriteMaterial).map?.dispose();
    (this.halo.material as SpriteMaterial).dispose();
    this.env.dispose();
    this.renderer.dispose();
  }
}

/**
 * One seventh of a bar: a rounded square profile with plain cut ends, so seven
 * of them read as a single machined piece until they separate.
 */
function barSegmentGeometry() {
  const h = HALF;
  const r = 0.045;
  const s = new Shape();
  s.moveTo(-h + r, -h).lineTo(h - r, -h).absarc(h - r, -h + r, r, -Math.PI / 2, 0, false);
  s.lineTo(h, h - r).absarc(h - r, h - r, r, 0, Math.PI / 2, false);
  s.lineTo(-h + r, h).absarc(-h + r, h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-h, -h + r).absarc(-h + r, -h + r, r, Math.PI, Math.PI * 1.5, false);
  const g = new ExtrudeGeometry(s, { depth: SEG_LEN, bevelEnabled: false, curveSegments: 5 });
  g.translate(0, 0, -SEG_LEN / 2);
  g.rotateY(Math.PI / 2);
  // Extrusion is flat-shaded. Rebuild the normals: rounded corners get their true
  // direction, flat sides a slight crown so they catch gradients instead of one flat tone.
  const p = g.getAttribute("position");
  const n = g.getAttribute("normal");
  const v = new Vector3();
  const inner = h - r;
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(n.getX(i)) > 0.5) continue;
    const y = p.getY(i);
    const z = p.getZ(i);
    const ky = Math.max(-inner, Math.min(inner, y));
    const kz = Math.max(-inner, Math.min(inner, z));
    v.set(0, y - ky, z - kz).normalize();
    v.y += (y / h) * 0.1;
    v.z += (z / h) * 0.1;
    v.normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}

const easeOut = (x: number) => 1 - Math.pow(1 - x, 4);

/** Soft falloff with a little grain, so the dark gradient never shows bands. */
function haloTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const img = g.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.min(1, Math.hypot(x - size / 2, y - size / 2) / (size / 2));
      const v = Math.pow(1 - d, 2) * (0.1 + 0.8 * Math.exp(-d * 7)) * 255 + (d < 0.96 ? (Math.random() - 0.5) * 9 * (1 - d) : 0);
      const i = (y * size + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
      img.data[i + 3] = Math.max(0, v);
    }
  }
  g.putImageData(img, 0, 0);
  return new CanvasTexture(c);
}
