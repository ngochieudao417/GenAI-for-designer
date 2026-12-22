"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, Grid, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import type { DesignState, TemplateId } from "@/lib/types";
import { BED, buildModel, disposeModel } from "@/lib/geometry";

function Model({ template, design }: { template: TemplateId; design: DesignState }) {
  const group = useMemo(() => buildModel(template, design), [template, design]);
  useEffect(() => () => disposeModel(group), [group]);
  return <primitive object={group} />;
}

export default function ModelCanvas({
  template,
  design,
  autoRotate = false,
  showBed = true,
  compact = false,
}: {
  template: TemplateId;
  design: DesignState;
  autoRotate?: boolean;
  showBed?: boolean;
  compact?: boolean;
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: compact ? [170, 140, 190] : [210, 170, 240], fov: 32, near: 1, far: 5000 }}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
    >
      <color attach="background" args={["#f4f2ee"]} />
      <hemisphereLight args={["#ffffff", "#d6d3d1", 0.9]} />
      <directionalLight
        position={[150, 260, 120]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-200}
        shadow-camera-right={200}
        shadow-camera-top={200}
        shadow-camera-bottom={-200}
      />
      <directionalLight position={[-160, 120, -100]} intensity={0.45} />
      <Model template={template} design={design} />
      <ContactShadows position={[0, 0.05, 0]} opacity={0.35} scale={260} blur={2.4} far={120} />
      {showBed && (
        <>
          <Grid
            args={[BED.x, BED.y]}
            position={[0, 0, 0]}
            cellSize={10}
            cellThickness={0.6}
            cellColor="#d6d3d1"
            sectionSize={50}
            sectionThickness={1.1}
            sectionColor="#a8a29e"
            fadeDistance={900}
            infiniteGrid={false}
          />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} receiveShadow>
            <planeGeometry args={[BED.x, BED.y]} />
            <meshStandardMaterial color="#ebe8e3" />
          </mesh>
        </>
      )}
      <OrbitControls
        makeDefault
        target={[0, 40, 0]}
        enableDamping
        autoRotate={autoRotate}
        autoRotateSpeed={1.2}
        minDistance={80}
        maxDistance={900}
        maxPolarAngle={Math.PI / 2 - 0.02}
      />
    </Canvas>
  );
}
