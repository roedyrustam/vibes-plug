# webxr-ar-vr-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 1. Babylon.js WebXR Setup (Gold Standard)

```typescript
import {
  Scene,
  Vector3,
  MeshBuilder,
  WebXRFeatureName,
  WebXRDefaultExperience,
  IWebXRHitResult
} from '@babylonjs/core';

export async function initBabylonWebXR(scene: Scene) {
  // 1. Initialize Default WebXR Experience with AR + VR fallbacks
  const xr: WebXRDefaultExperience = await scene.createDefaultXRExperienceAsync({
    uiOptions: {
      sessionMode: 'immersive-ar',
      referenceSpaceType: 'local-floor'
    },
    optionalFeatures: ['hit-test', 'hand-tracking', 'anchors', 'plane-detection', 'mesh-detection']
  });

  const fm = xr.baseExperience.featuresManager;

  // 2. Fixed Foveated Rendering: 20-30% GPU saving on Quest 3 / Vision Pro
  fm.enableFeature(WebXRFeatureName.FOVEATION, 'latest', {
    foveationLevel: 2
  });

  // 3. Hand Tracking with Joint & Pinch Detection
  const handTracking = fm.enableFeature(WebXRFeatureName.HAND_TRACKING, 'latest', {
    xrInput: xr.input,
    jointMeshes: {
      invisible: false,
      scaleFactor: 1
    }
  });

  // 4. Real-World Surface Hit-Testing & Reticle Placement
  const marker = MeshBuilder.CreateTorus('reticle', { diameter: 0.15, thickness: 0.02 }, scene);
  marker.isVisible = false;
  marker.rotation.x = Math.PI / 2;

  const hitTest = fm.enableFeature(WebXRFeatureName.HIT_TESTING, 'latest', {
    testOnPointerDownOnly: false
  });

  hitTest.onHitTestResultObservable.add((results: IWebXRHitResult[]) => {
    if (results.length > 0) {
      marker.isVisible = true;
      results[0].transformationMatrix.decompose(
        marker.scaling,
        marker.rotationQuaternion!,
        marker.position
      );
    } else {
      marker.isVisible = false;
    }
  });

  // 5. Spawn object on user tap/pinch
  scene.onPointerDown = () => {
    if (marker.isVisible) {
      const box = MeshBuilder.CreateBox('placedBox', { size: 0.2 }, scene);
      box.position.copyFrom(marker.position);
    }
  };

  return { xr, handTracking, hitTest };
}
```

<a name="blueprint-2"></a>
## Blueprint 2: 2. React Three Fiber Setup (`@react-three/xr`)

```tsx
import { Canvas } from '@react-three/fiber';
import { XR, createXRStore, Hands, Controllers } from '@react-three/xr';

const store = createXRStore({
  foveation: 1,
  handTracking: true
});

export function SpatialApp() {
  return (
    <>
      <button className="xr-btn" onClick={() => store.enterAR()}>
        Enter Mixed Reality
      </button>
      <Canvas>
        <XR store={store}>
          <ambientLight intensity={0.8} />
          <directionalLight position={[5, 10, 5]} />
          <Controllers />
          <Hands />
          {/* Spatial 3D Objects */}
          <mesh position={[0, 1.2, -1]}>
            <boxGeometry args={[0.3, 0.3, 0.3]} />
            <meshStandardMaterial color="royalblue" />
          </mesh>
        </XR>
      </Canvas>
    </>
  );
}
```

<a name="blueprint-3"></a>
## Blueprint 3: 3. Production Blueprint: Spatial Hit-Testing Reticle & Pinch Placement (`src/xr/spatial-reticle.ts`)

```typescript
import {
  Scene,
  Vector3,
  Mesh,
  MeshBuilder,
  StandardMaterial,
  Color3,
  WebXRDefaultExperience,
  WebXRFeatureName,
  IWebXRHitResult
} from '@babylonjs/core';

export interface SpatialAnchorReticle {
  reticleMesh: Mesh;
  lastValidPosition: Vector3 | null;
  spawnAtReticle: (meshName: string) => Mesh | null;
  dispose: () => void;
}

export function createSpatialReticleManager(scene: Scene, xr: WebXRDefaultExperience): SpatialAnchorReticle {
  const reticle = MeshBuilder.CreateTorus('spatialReticle', { diameter: 0.18, thickness: 0.02 }, scene);
  const mat = new StandardMaterial('reticleMat', scene);
  mat.emissiveColor = new Color3(0.1, 0.9, 0.6);
  mat.disableLighting = true;
  reticle.material = mat;
  reticle.isVisible = false;
  reticle.rotation.x = Math.PI / 2;

  let lastHitPos: Vector3 | null = null;
  const fm = xr.baseExperience.featuresManager;
  const hitTest = fm.enableFeature(WebXRFeatureName.HIT_TESTING, 'latest', {
    testOnPointerDownOnly: false,
  });

  const hitObserver = hitTest.onHitTestResultObservable.add((results: IWebXRHitResult[]) => {
    if (results.length > 0) {
      reticle.isVisible = true;
      results[0].transformationMatrix.decompose(
        reticle.scaling,
        reticle.rotationQuaternion!,
        reticle.position
      );
      lastHitPos = reticle.position.clone();
    } else {
      reticle.isVisible = false;
      lastHitPos = null;
    }
  });

  const spawnAtReticle = (meshName: string): Mesh | null => {
    if (!lastHitPos || !reticle.isVisible) return null;
    const box = MeshBuilder.CreateBox(meshName, { size: 0.25 }, scene);
    box.position.copyFrom(lastHitPos);
    box.position.y += 0.125; // Sit directly on top of surface
    return box;
  };

  return {
    reticleMesh: reticle,
    get lastValidPosition() { return lastHitPos; },
    spawnAtReticle,
    dispose: () => {
      hitTest.onHitTestResultObservable.remove(hitObserver);
      reticle.dispose();
      mat.dispose();
    },
  };
}
```
