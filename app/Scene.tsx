import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useRef } from "react";
import { Group, Shape } from "three";
const leaf = new Shape();
leaf.moveTo(-0.5, 0);
leaf.quadraticCurveTo(0, 0.5, 0.5, 0);
leaf.quadraticCurveTo(0, -0.5, -0.5, 0);
function Leaves() {
  const ref = useRef<Group>(null);
  useFrame(({ pointer }) => {
    ref.current.rotation.y +=
      (pointer.x * 0.45 - ref.current.rotation.y) * 0.04;
    ref.current.position.y +=
      (pointer.y * 0.32 - ref.current.position.y) * 0.05;
  });
  return (
    <group ref={ref}>
      {[
        [-2.9, 2.25, 0.7],
        [3, -0.3, -0.7],
        [-2.75, -0.45, -0.45],
      ].map(([x, y, r], i) => (
        <Float key={i} speed={1.6} floatIntensity={0.7}>
          <mesh position={[x, y, 0.2]} rotation={[0.5, 0.4, r]} scale={0.55}>
            <extrudeGeometry
              args={[
                leaf,
                { depth: 0.02, bevelSize: 0.015, bevelThickness: 0.01 },
              ]}
            />
            <meshStandardMaterial color="#77aa24" />
          </mesh>
        </Float>
      ))}
    </group>
  );
}
export default function Scene() {
  return (
    <Canvas
      dpr={1}
      camera={{ position: [0, 0, 6], fov: 50 }}
      fallback={<span />}
    >
      <ambientLight intensity={1.5} />
      <directionalLight position={[2, 5, 4]} intensity={2} />
      <Leaves />
    </Canvas>
  );
}
