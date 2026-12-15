# web-3d-graphics-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: A. Three.js WebGPU + TSL (Three Shading Language)

```typescript
import * as THREE from 'three/webgpu';
import { color, float, positionLocal, time, vec3, Fn } from 'three/tsl';

const canvas = document.querySelector('#canvas') as HTMLCanvasElement;
const renderer = new THREE.WebGPURenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
await renderer.init();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 3, 6);

// TSL Node Material: Compiles to WGSL on WebGPU, GLSL on WebGL2 fallback
const customMaterial = new THREE.MeshStandardNodeMaterial({ roughness: 0.2, metalness: 0.8 });

const animatedDisplacement = Fn(() => {
  const t = time.mul(1.5);
  return positionLocal.y.add(t).sin().mul(0.1);
});

customMaterial.positionNode = positionLocal.add(vec3(0, animatedDisplacement(), 0));

const geometry = new THREE.IcosahedronGeometry(1.5, 32);
const mesh = new THREE.Mesh(geometry, customMaterial);
scene.add(mesh);

renderer.setAnimationLoop(() => {
  mesh.rotation.y += 0.005;
  renderer.render(scene, camera);
});
```

<a name="blueprint-2"></a>
## Blueprint 2: C. Babylon.js WebGPUEngine, 3D Gaussian Splatting & CSG 2.0 (Manifold Math)

```typescript
import {
  WebGPUEngine,
  Engine,
  Scene,
  Vector3,
  HemisphericLight,
  MeshBuilder,
  Constants,
  GaussianSplattingMesh,
  CSG2
} from '@babylonjs/core';

export async function createBabylonWebGPUScene(canvas: HTMLCanvasElement) {
  // 1. Initialize WebGPUEngine with automatic WebGL2 fallback
  let engine: WebGPUEngine | Engine;
  const isWebGPUSupported = await WebGPUEngine.IsSupportedAsync;
  
  if (isWebGPUSupported) {
    const webgpuEngine = new WebGPUEngine(canvas, {
      antialias: true,
      adaptToDeviceRatio: true
    });
    await webgpuEngine.initAsync();
    // Enable Snapshot Rendering for up to 10x draw call CPU performance boost
    webgpuEngine.snapshotRendering = true;
    webgpuEngine.snapshotRenderingMode = Constants.SNAPSHOTRENDERING_FAST;
    engine = webgpuEngine;
  } else {
    engine = new Engine(canvas, true);
  }

  const scene = new Scene(engine);

  // 2. 3D Gaussian Splatting (.spz / .splat / .ply) with WebGPU compute radix sort
  const splatMesh = new GaussianSplattingMesh('heroSplat', null, scene);
  await splatMesh.loadFileAsync('https://assets.babylonjs.com/splats/lod.spz');
  splatMesh.position.set(0, 0, 0);

  // 3. CSG 2.0 Procedural Boolean Modeling (Manifold Math Kernel)
  // Ensures seamless join continuity and purges hidden internal faces
  const baseBox = MeshBuilder.CreateBox('baseBox', { size: 2 }, scene);
  const drillHole = MeshBuilder.CreateCylinder('drillHole', { diameter: 1.2, height: 3 }, scene);
  
  const csgBase = CSG2.FromMesh(baseBox);
  const csgDrill = CSG2.FromMesh(drillHole);
  const hollowCSG = csgBase.subtract(csgDrill);
  
  const manufacturedMesh = hollowCSG.toMesh('perforatedStructure', null, scene);
  baseBox.dispose();
  drillHole.dispose();

  const light = new HemisphericLight('ambientLight', new Vector3(0, 1, 0), scene);
  light.intensity = 0.8;

  engine.runRenderLoop(() => {
    scene.render();
  });

  window.addEventListener('resize', () => {
    engine.resize();
  });

  return { engine, scene };
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3

```typescript
// src/engine/gl/index.ts — Shared OGL Canvas + DOM-Synced Planes on gsap.ticker
import { Renderer, Camera, Transform, Plane, Mesh, Program, Texture, Vec2 } from 'ogl';
import { registerGLTick, env } from '../index';

const VERT = /* glsl */ `
  attribute vec3 position;
  attribute vec2 uv;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  uniform float uVelocity;
  uniform float uHover;
  uniform vec2 uMouse;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // Scroll velocity wave bend + subtle pointer push
    float wave = sin(uv.x * 3.14159265) * clamp(uVelocity * 0.0018, -0.18, 0.18);
    float dist = distance(uv, uMouse);
    pos.y += wave;
    pos.z += smoothstep(0.45, 0.0, dist) * uHover * 0.08;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D tMap;
  uniform vec2 uImageSizes;
  uniform vec2 uPlaneSizes;
  uniform float uHover;
  uniform float uVelocity;
  uniform vec2 uMouse;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 planeSize, vec2 imageSize) {
    vec2 ratio = vec2(
      min((planeSize.x / planeSize.y) / (imageSize.x / imageSize.y), 1.0),
      min((planeSize.y / planeSize.x) / (imageSize.y / imageSize.x), 1.0)
    );
    return vec2(
      uv.x * ratio.x + (1.0 - ratio.x) * 0.5,
      uv.y * ratio.y + (1.0 - ratio.y) * 0.5
    );
  }

  void main() {
    vec2 uv = coverUv(vUv, uPlaneSizes, uImageSizes);
    // Subtle zoom + RGB chromatic split proportional to velocity & hover
    uv = (uv - 0.5) * (1.0 - 0.04 * uHover) + 0.5;
    float shift = (abs(uVelocity) * 0.00015 + uHover * 0.0035);
    float r = texture2D(tMap, uv + vec2(shift, 0.0)).r;
    float g = texture2D(tMap, uv).g;
    float b = texture2D(tMap, uv - vec2(shift, 0.0)).b;
    gl_FragColor = vec4(r, g, b, 1.0);
  }
`;

interface SyncedPlane {
  el: HTMLElement;
  mesh: Mesh;
  program: Program;
}

export function mountSharedGL(canvas: HTMLCanvasElement): () => void {
  if (env.reduced || env.coarse) return () => undefined;

  const renderer = new Renderer({
    canvas,
    alpha: true,
    antialias: false,
    dpr: Math.min(window.devicePixelRatio, 2),
  });
  const gl = renderer.gl;
  const camera = new Camera(gl, { fov: 45 });
  camera.position.z = 5;
  const scene = new Transform();
  const geometry = new Plane(gl, { widthSegments: 24, heightSegments: 24 });
  const planes: SyncedPlane[] = [];

  let vpWidth = window.innerWidth;
  let vpHeight = window.innerHeight;
  let fovHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
  let fovWidth = fovHeight * camera.aspect;

  const onResize = () => {
    vpWidth = window.innerWidth;
    vpHeight = window.innerHeight;
    renderer.setSize(vpWidth, vpHeight);
    camera.perspective({ aspect: vpWidth / vpHeight });
    fovHeight = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    fovWidth = fovHeight * camera.aspect;
  };
  onResize();
  window.addEventListener('resize', onResize);

  document.documentElement.classList.add('gl-on');

  document.querySelectorAll<HTMLElement>('[data-gl]').forEach((el) => {
    const img = el.querySelector<HTMLImageElement>('img');
    if (!img) return;
    const texture = new Texture(gl, { generateMipmaps: false });
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = img.currentSrc || img.src;
    image.onload = () => {
      texture.image = image;
      program.uniforms.uImageSizes.value.set(image.naturalWidth, image.naturalHeight);
      img.style.opacity = '0';
    };

    const program = new Program(gl, {
      vertex: VERT,
      fragment: FRAG,
      uniforms: {
        tMap: { value: texture },
        uImageSizes: { value: new Vec2(1, 1) },
        uPlaneSizes: { value: new Vec2(1, 1) },
        uVelocity: { value: 0 },
        uHover: { value: 0 },
        uMouse: { value: new Vec2(0.5, 0.5) },
      },
      transparent: true,
    });

    const mesh = new Mesh(gl, { geometry, program });
    mesh.setParent(scene);
    planes.push({ el, mesh, program });
  });

  registerGLTick((_time, velocity) => {
    for (const p of planes) {
      const rect = p.el.getBoundingClientRect();
      p.mesh.scale.x = (fovWidth * rect.width) / vpWidth;
      p.mesh.scale.y = (fovHeight * rect.height) / vpHeight;
      p.mesh.position.x = fovWidth * ((rect.left + rect.width / 2) / vpWidth - 0.5);
      p.mesh.position.y = fovHeight * (0.5 - (rect.top + rect.height / 2) / vpHeight);
      p.program.uniforms.uPlaneSizes.value.set(rect.width, rect.height);
      p.program.uniforms.uVelocity.value = velocity;
    }
    renderer.render({ scene, camera });
  });

  return () => {
    registerGLTick(null);
    window.removeEventListener('resize', onResize);
    document.documentElement.classList.remove('gl-on');
  };
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```typescript
import * as THREE from 'three/webgpu';

export function createDeterministicLoop(renderer: THREE.WebGPURenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
  const FIXED_DT = 1 / 60;
  let accumulator = 0;
  let last = performance.now();
  renderer.setAnimationLoop(() => {
    const now = performance.now();
    accumulator = Math.min(accumulator + (now - last) / 1000, 0.1);
    last = now;
    while (accumulator >= FIXED_DT) {
      scene.userData.stepPhysics?.(FIXED_DT);
      accumulator -= FIXED_DT;
    }
    renderer.render(scene, camera);
  });
}
```
