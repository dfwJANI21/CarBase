import React, { Component, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { Canvas, useFrame } from "@react-three/fiber";
import { MathUtils } from "three";

class GraphicsFallback extends Component {
  state = { unavailable: false };
  static getDerivedStateFromError() { return { unavailable: true }; }
  render() { return this.state.unavailable ? null : this.props.children; }
}

function Contours({ color }) {
  const assembly = useRef(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    function track(event) {
      if (event.pointerType !== "mouse") return;
      pointer.current.x = event.clientX / innerWidth - .5;
      pointer.current.y = event.clientY / innerHeight - .5;
    }
    window.addEventListener("pointermove", track, { passive: true });
    return () => window.removeEventListener("pointermove", track);
  }, []);

  useFrame(({ clock }, delta) => {
    const { rotation } = assembly.current;
    const time = clock.elapsedTime;
    rotation.y = MathUtils.damp(rotation.y, pointer.current.x * .45, 4, delta);
    rotation.x = MathUtils.damp(rotation.x, .94 + pointer.current.y * .3, 4, delta);
    rotation.z = -.36 + Math.sin(time * .45) * .12;
  });

  return (
    <group ref={assembly} rotation={[.94, 0, -.36]} scale={[1.34, .86, 1]}>
      {[1.18, 1.43, 1.68].map((radius, index) => (
        <mesh key={radius} position={[0, 0, index * -.065]}>
          <torusGeometry args={[radius, .005, 6, 88]} />
          <meshBasicMaterial color={color} transparent opacity={.44 - index * .1} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

export function mountDetailAtmosphere(container, color) {
  const root = createRoot(container);
  root.render(
    <GraphicsFallback>
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 5.5], fov: 43 }}
        gl={{ alpha: true, powerPreference: "low-power" }}>
        <Contours color={color} />
      </Canvas>
    </GraphicsFallback>
  );
  return () => root.unmount();
}
