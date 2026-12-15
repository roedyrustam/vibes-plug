# glsl-shader-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 1. Three Shading Language (TSL) Node System

```typescript
import * as THREE from 'three/webgpu';
import { Fn, float, vec3, color, uv, time, positionLocal, sin, uniform } from 'three/tsl';

// Define custom dynamic uniforms
const uFrequency = uniform(3.0);
const uSpeed = uniform(1.5);

// Reusable TSL shader function (Node-based)
const waterWave = Fn(([freq, spd]) => {
  const coord = uv();
  const wave = sin(coord.x.mul(freq).add(time.mul(spd)))
    .add(sin(coord.y.mul(freq).add(time.mul(spd))))
    .mul(0.5);
  return wave;
});

// Vertex Position displacement in TSL
const displacedPosition = Fn(() => {
  const wave = waterWave(uFrequency, uSpeed);
  const newPos = positionLocal.add(vec3(0.0, wave.mul(0.2), 0.0));
  return newPos;
});

// Create Node Material
const oceanMaterial = new THREE.MeshStandardNodeMaterial();
oceanMaterial.positionNode = displacedPosition();
oceanMaterial.colorNode = Fn(() => {
  const wave = waterWave(uFrequency, uSpeed);
  const baseColor = color(0x004488);
  const foamColor = color(0x88eeff);
  return baseColor.mix(foamColor, wave.add(0.5));
})();
```

<a name="blueprint-2"></a>
## Blueprint 2: 2. WebGPU Compute Shaders (GPGPU Parallel Processing)

```typescript
import * as THREE from 'three/webgpu';
import { Fn, float, vec3, uniform, storage, instanceIndex } from 'three/tsl';

const PARTICLE_COUNT = 65536;

// Create GPU Storage Buffers
const positionBuffer = new THREE.StorageBufferAttribute(new Float32Array(PARTICLE_COUNT * 3), 3);
const velocityBuffer = new THREE.StorageBufferAttribute(new Float32Array(PARTICLE_COUNT * 3), 3);

const posStorage = storage(positionBuffer, 'vec3', PARTICLE_COUNT);
const velStorage = storage(velocityBuffer, 'vec3', PARTICLE_COUNT);

// TSL Compute Kernel (executes per particle on GPU)
const computeParticles = Fn(() => {
  const index = instanceIndex;
  const pos = posStorage.element(index);
  const vel = velStorage.element(index);

  // Update position based on velocity
  pos.addAssign(vel.mul(0.016));

  // Bounce off boundaries [-5, 5]
  vel.y.assign(pos.y.lessThan(-5.0).select(vel.y.abs(), vel.y));
  vel.y.assign(pos.y.greaterThan(5.0).select(vel.y.abs().negate(), vel.y));
})().compute(PARTICLE_COUNT);

// In the render loop:
// renderer.compute(computeParticles);
// renderer.render(scene, camera);
```

<a name="blueprint-3"></a>
## Blueprint 3: 3. Babylon.js Node Material & WebGPU WGSL Compute Shader

```typescript
import {
  Scene,
  Mesh,
  NodeMaterial,
  ComputeShader,
  StorageBuffer,
  UniformBuffer
} from '@babylonjs/core';

export async function initBabylonNodeAndCompute(scene: Scene, targetMesh: Mesh) {
  // 1. Node Material: Type-safe visual shader graph
  const nodeMaterial = new NodeMaterial('oceanNodeMat', scene);
  await nodeMaterial.loadAsync('https://assets.babylonjs.com/materials/nme/ocean.json');
  nodeMaterial.build(false);
  targetMesh.material = nodeMaterial;

  // 2. Native WebGPU WGSL Compute Shader
  const wgslSource = `
    struct Particle {
      position : vec3<f32>,
      velocity : vec3<f32>,
    };

    @group(0) @binding(0) var<storage, read_write> particles : array<Particle>;

    @compute @workgroup_size(64)
    fn main(@builtin(global_invocation_id) global_id : vec3<u32>) {
      let index = global_id.x;
      particles[index].position += particles[index].velocity * 0.016;
    }
  `;

  const computeShader = new ComputeShader(
    'particleCompute',
    scene.getEngine(),
    { computeSource: wgslSource },
    {
      bindingsMapping: {
        particles: { group: 0, binding: 0 }
      }
    }
  );

  return { nodeMaterial, computeShader };
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```glsl
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uSeed;
uniform float uProgress;
uniform float uHover;
uniform vec3 uGround;
uniform vec3 uInk;
uniform vec3 uAccent;

float hash(vec2 p) {
  return fract(sin(dot(p + uSeed, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

/**
 * Organic noise-edge reveal mask (uProgress: 0 -> 1)
 */
float revealMask(vec2 uv, float progress) {
  float n = fbm(uv * 3.5) * 0.18;
  float edge = (1.0 - uv.y) - (progress * 1.25 - 0.12) + n;
  return 1.0 - smoothstep(-0.04, 0.04, edge);
}

void main() {
  vec2 p = vUv * 2.4;
  vec2 q = vec2(fbm(p + 0.08 * uTime), fbm(p + vec2(1.0)));
  vec2 r = vec2(
    fbm(p + 1.8 * q + vec2(1.7, 9.2) + 0.12 * uTime),
    fbm(p + 1.8 * q + vec2(8.3, 2.8) + 0.09 * uTime)
  );
  float f = fbm(p + r * (1.0 + 0.35 * uHover));

  vec3 col = mix(uGround, uInk, smoothstep(0.15, 0.85, f));
  col = mix(col, uAccent, smoothstep(0.62, 0.92, length(r)) * 0.55);

  // Tactile analog film grain
  float grain = (hash(vUv * 800.0 + fract(uTime)) - 0.5) * 0.045;
  col += grain;

  float alpha = revealMask(vUv, uProgress);
  gl_FragColor = vec4(col, alpha);
}
```

<a name="blueprint-5"></a>
## Blueprint 5: 6. Production Blueprint: WebGPU WGSL Particle Advection Compute Kernel (`shaders/particle-advect.wgsl`)

```wgsl
struct Particle {
  pos : vec2<f32>,
  vel : vec2<f32>,
  life : f32,
  maxLife : f32,
};

struct SimParams {
  deltaTime : f32,
  curlScale : f32,
  decayRate : f32,
  pad : f32,
};

@group(0) @binding(0) var<uniform> params : SimParams;
@group(0) @binding(1) var<storage, read> currentParticles : array<Particle>;
@group(0) @binding(2) var<storage, read_write> nextParticles : array<Particle>;

// Branchless analytical curl noise approximation
fn curlNoise(p : vec2<f32>) -> vec2<f32> {
  let e = 0.01;
  let n1 = sin(p.y * 3.14159) * cos(p.x * 2.718);
  let n2 = sin((p.y + e) * 3.14159) * cos(p.x * 2.718);
  let n3 = cos(p.x * 3.14159) * sin(p.y * 2.718);
  let n4 = cos((p.x + e) * 3.14159) * sin(p.y * 2.718);

  let dx = (n2 - n1) / e;
  let dy = (n4 - n3) / e;
  return vec2<f32>(dy, -dx);
}

@compute @workgroup_size(64, 1, 1)
fn main(@builtin(global_invocation_id) global_id : vec3<u32>) {
  let idx = global_id.x;
  if (idx >= arrayLength(&currentParticles)) {
    return;
  }

  var p : Particle = currentParticles[idx];

  // Advance lifespan
  p.life -= params.deltaTime * params.decayRate;

  // Branchless respawn calculation using select
  let isDead = p.life <= 0.0;
  let respawnPos = vec2<f32>(sin(f32(idx) * 0.1), cos(f32(idx) * 0.1)) * 0.5;
  p.pos = select(p.pos + p.vel * params.deltaTime, respawnPos, isDead);
  p.life = select(p.life, p.maxLife, isDead);

  // Compute curl advection
  let force = curlNoise(p.pos * params.curlScale);
  p.vel = mix(p.vel, force, 0.05);

  nextParticles[idx] = p;
}
```
