import React, { Component, Suspense, useEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { Canvas, useLoader, useThree } from "@react-three/fiber";
import { Box3, LoadingManager, PMREMGenerator, Spherical, Vector3 } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import dracoWrapper from "three/addons/libs/draco/gltf/draco_wasm_wrapper.js?url&no-inline";
import dracoWasm from "three/addons/libs/draco/gltf/draco_decoder.wasm?url&no-inline";
import modelUrl from "../assets/porsche-911-carrera-4s.glb?url";

const decoderFiles = {
  "draco_wasm_wrapper.js": dracoWrapper,
  "draco_decoder.wasm": dracoWasm
};

const decoder = new DRACOLoader(new LoadingManager().setURLModifier((url) => decoderFiles[url] ?? url))
  .setDecoderConfig({ type: "wasm" });

class ViewerBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function StudioLighting() {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const reflection = generator.fromScene(room, .04);
    scene.environment = reflection.texture;
    scene.environmentIntensity = .95;
    room.dispose();
    generator.dispose();
    invalidate();
    return () => {
      scene.environment = null;
      reflection.dispose();
    };
  }, [gl, scene, invalidate]);
  return (
    <>
      <hemisphereLight args={["#dce8ff", "#9a7e69", .48]} />
      <directionalLight color="#e4ecff" position={[4, 5, 4]} intensity={1.7} />
      <directionalLight color="#accbff" position={[-3, 1.5, -4]} intensity={.85} />
    </>
  );
}

function Carrera({ onReady }) {
  const { scene } = useLoader(GLTFLoader, modelUrl, (loader) => loader.setDRACOLoader(decoder));
  const model = useMemo(() => {
    const car = scene.clone(true);
    car.getObjectByName("Plane")?.removeFromParent();
    const bounds = new Box3().setFromObject(car, true);
    const size = bounds.getSize(new Vector3());
    car.position.sub(bounds.getCenter(new Vector3()));
    return { car, scale: 3.8 / Math.max(size.x, size.y, size.z) };
  }, [scene]);

  useEffect(() => { onReady(); }, [onReady]);
  return <group scale={model.scale}><primitive object={model.car} /></group>;
}

function FitCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    if (!size.width || !size.height) return;
    const aspect = size.width / size.height;
    camera.fov = 2 * Math.atan(Math.tan(16 * Math.PI / 180) * Math.max(1, 1.15 / aspect)) * 180 / Math.PI;
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

function Turntable({ controls }) {
  const { camera, gl, invalidate } = useThree();

  useEffect(() => {
    const orbit = new OrbitControls(camera, gl.domElement);
    orbit.enablePan = false;
    orbit.enableZoom = false;
    orbit.minPolarAngle = .55;
    orbit.maxPolarAngle = Math.PI / 2;
    orbit.addEventListener("change", invalidate);
    orbit.update();
    orbit.saveState();

    controls.current = {
      reset: () => orbit.reset(),
      turn: (direction) => {
        const offset = camera.position.clone().sub(orbit.target);
        const angle = new Spherical().setFromVector3(offset);
        angle.theta += direction * Math.PI / 6;
        camera.position.setFromSpherical(angle).add(orbit.target);
        orbit.update();
        invalidate();
      }
    };

    return () => {
      controls.current = null;
      orbit.dispose();
    };
  }, [camera, gl, invalidate, controls]);

  return null;
}

export function mountPorscheViewer(container, { onReady, onError }) {
  const root = createRoot(container);
  const controls = { current: null };
  root.render(
    <ViewerBoundary onError={onError}>
      <Canvas camera={{ position: [4.3, 2.5, 4.9], fov: 32 }} dpr={[1, 1.5]}
        frameloop="demand" gl={{ alpha: true, antialias: true }}>
        <StudioLighting />
        <FitCamera />
        <Turntable controls={controls} />
        <Suspense fallback={null}>
          <Carrera onReady={onReady} />
        </Suspense>
      </Canvas>
    </ViewerBoundary>
  );
  return {
    turn: (direction) => controls.current?.turn(direction),
    reset: () => controls.current?.reset(),
    dispose: () => root.unmount()
  };
}
