import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import type { SpatialModelDefinition, SpatialNode } from './model-data';

export type CameraActions = {
  reset: () => void;
  overview: () => void;
  zoom: (amount: number) => void;
  pan: (x: number, y: number) => void;
};

type Props = {
  model: SpatialModelDefinition;
  selected: string | null;
  onSelect: (node: SpatialNode) => void;
  actionsRef: React.MutableRefObject<CameraActions | null>;
  motionEnabled: boolean;
};

const palette = ['#e3f33e', '#8db8ff', '#81d7c2', '#f0c575', '#bea0ff'];

export function positionFor(model: SpatialModelDefinition, node: SpatialNode, index: number): [number, number, number] {
  const count = model.nodes.length;
  if (model.layout === 'orbit' || model.layout === 'ownership') {
    const angle = -Math.PI / 2 + index * Math.PI * 2 / count;
    const radius = model.layout === 'ownership' ? count > 6 ? 2.9 : 2.05 : count > 6 ? 3.2 : 1.95;
    const verticalRadius = count > 6 ? 1.9 : 1.25;
    return [Math.cos(angle) * radius, Math.sin(angle) * verticalRadius, Math.sin(angle * 2) * (count > 6 ? .62 : .42)];
  }
  if (model.layout === 'architecture') {
    if (node.id.startsWith('record-')) {
      const recordIndex = model.nodes.filter((item) => item.id.startsWith('record-')).findIndex((item) => item.id === node.id);
      return [(recordIndex - 1.5) * 1.55 + .5, -1.82, .9];
    }
    const domainIndex = model.nodes.filter((item) => !item.id.startsWith('record-')).findIndex((item) => item.id === node.id);
    const angle = -Math.PI / 2 + domainIndex * Math.PI * 2 / 5;
    return [Math.cos(angle) * 2.2, .48 + Math.sin(angle) * 1.48, Math.sin(angle * 2) * .38];
  }
  if (model.layout === 'journey') {
    const laneNodes = model.nodes.filter((item) => item.lane === node.lane);
    const laneIndex = laneNodes.findIndex((item) => item.id === node.id);
    if (node.label === 'MATCH') return [0, .1, 1.02];
    return [(laneIndex - (laneNodes.length - 1) / 2) * 1.35, node.lane === 'learner' ? .91 : -.91, .2 + Math.sin(laneIndex * 1.4) * .22];
  }
  if (model.layout === 'automation') {
    const angle = -Math.PI / 2 + index * Math.PI * 2 / count;
    return [Math.cos(angle) * 2.45, Math.sin(angle) * 1.62, Math.sin(angle * 2) * .45];
  }
  if (model.layout === 'pipeline') return [(index - (count - 1) / 2) * 1.25 + .25, -.32 + index * .24 + Math.sin(index * 1.15) * .12, Math.cos(index * 1.1) * .28];
  const height = Math.max(.55, ((node.value ?? 30) / 88) * 2.35);
  return [(index - (count - 1) / 2) * 1.4, -1.13 + height / 2, 0];
}

export function SceneObject({ node, index, model, selected, onSelect, motionEnabled }: {
  node: SpatialNode; index: number; model: SpatialModelDefinition; selected: boolean; onSelect: () => void; motionEnabled: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const mesh = useRef<THREE.Group>(null);
  const hasAnimated = useRef(false);
  useEffect(() => {
    if (!mesh.current) return;
    if (!motionEnabled || hasAnimated.current) { mesh.current.scale.setScalar(1); return; }
    hasAnimated.current = true;
    mesh.current.scale.setScalar(.01);
    const tween = gsap.to(mesh.current.scale, { x: 1, y: 1, z: 1, duration: .7, delay: index * .045, ease: 'back.out(1.4)' });
    return () => { tween.kill(); };
  }, [index, model.layout, node.id, motionEnabled]);
  const basePosition = positionFor(model, node, index);
  const height = Math.max(.55, ((node.value ?? 30) / 88) * 2.35);
  const color = node.color ?? palette[index % palette.length];
  const shape = model.layout === 'bars'
    ? <boxGeometry args={[.76, height, .72]} />
    : model.layout === 'architecture'
      ? <boxGeometry args={node.id.startsWith('record-') ? [.88, .38, .62] : [.7, .7, .56]} />
    : model.layout === 'pipeline'
      ? <cylinderGeometry args={[.36, .48, .48, 6]} />
      : model.layout === 'automation'
        ? <octahedronGeometry args={[.37, 1]} />
        : model.layout === 'journey'
          ? <dodecahedronGeometry args={[.34, 0]} />
          : <icosahedronGeometry args={[.34, 1]} />;
  const meshPosition = model.layout === 'bars' ? [basePosition[0], -1.13, basePosition[2]] as [number, number, number] : basePosition;
  const labelY = model.layout === 'bars' ? height + .24 : .52;
  const objectOffset: [number, number, number] = model.layout === 'bars' ? [0, height / 2, 0] : [0, 0, 0];

  return <group position={meshPosition}>
    {model.layout === 'pipeline' && <mesh position={[0, -.31, 0]} receiveShadow><cylinderGeometry args={[.52, .62, .08, 6]} /><meshPhysicalMaterial color="#10274b" metalness={.68} roughness={.32} /></mesh>}
    <group ref={mesh}>
      <mesh position={objectOffset} castShadow receiveShadow onClick={(event) => { event.stopPropagation(); onSelect(); }} onPointerOver={(event) => { event.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }} onPointerOut={() => { setHovered(false); document.body.style.cursor = ''; }}>
        {shape}
        <meshPhysicalMaterial color={hovered || selected ? '#f4f6ef' : color} emissive={color} emissiveIntensity={hovered || selected ? .65 : .16} metalness={.38} roughness={.27} clearcoat={.85} />
      </mesh>
      <mesh position={objectOffset} scale={1.28}>
        <sphereGeometry args={[.34, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={hovered || selected ? .13 : .045} depthWrite={false} />
      </mesh>
    </group>
    <Html position={[0, labelY, 0]} center distanceFactor={8} sprite zIndexRange={[20, 0]}>
      <button type="button" className={`webgl-label ${hovered || selected ? 'active' : ''}`} onClick={() => onSelect()} aria-label={`Inspect ${node.label}`} title={node.detail}><span>{model.layout === 'pipeline' && node.label === 'API / WEBHOOK' ? 'API' : node.label}</span>{node.value != null && <strong className="webgl-value">{node.value}</strong>}</button>
    </Html>
  </group>;
}

export function NetworkPacket({ points, edges, motionEnabled }: { points: [number, number, number][]; edges: [number, number][]; motionEnabled: boolean }) {
  const packets = useRef<Array<THREE.Mesh | null>>([]);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    if (motionEnabled || edges.length === 0) return;
    packets.current.forEach((packet, packetIndex) => {
      if (!packet) return;
      const edge = edges[Math.min(edges.length - 1, Math.floor((packetIndex + .5) * edges.length / 3))];
      const from = edge[0] < 0 ? [0, 0, 0] as [number, number, number] : points[edge[0]];
      packet.position.lerpVectors(new THREE.Vector3(...from), new THREE.Vector3(...points[edge[1]]), .5);
    });
    invalidate();
  }, [motionEnabled, edges, points, invalidate]);
  useFrame(({ clock }) => {
    if (!motionEnabled || edges.length === 0) return;
    packets.current.forEach((packet, packetIndex) => {
      if (!packet) return;
      const step = (clock.elapsedTime * .38 + packetIndex * edges.length / 3) % edges.length;
      const edge = edges[Math.floor(step)];
      const a = edge[0] < 0 ? new THREE.Vector3(0, 0, 0) : new THREE.Vector3(...points[edge[0]]);
      const b = new THREE.Vector3(...points[edge[1]]);
      packet.position.lerpVectors(a, b, step % 1);
    });
  });
  if (!edges.length) return null;
  return <>{[0, 1, 2].map((index) => <mesh key={index} ref={(element) => { packets.current[index] = element; }}><sphereGeometry args={[index === 0 ? .065 : .045, 12, 12]} /><meshBasicMaterial color={index === 1 ? '#8db8ff' : '#e3f33e'} toneMapped={false} /></mesh>)}</>;
}

export function SceneAtmosphere({ layout, motionEnabled }: { layout: SpatialModelDefinition['layout']; motionEnabled: boolean }) {
  const field = useRef<THREE.Group>(null);
  const particles = useMemo(() => {
    const values = new Float32Array(210 * 3);
    for (let i = 0; i < 210; i++) {
      const angle = i * 2.399963;
      const radius = 2.2 + (i % 17) * .22;
      values[i * 3] = Math.cos(angle) * radius;
      values[i * 3 + 1] = ((i * 37) % 61) / 10 - 3;
      values[i * 3 + 2] = Math.sin(angle) * radius - 1.4;
    }
    return values;
  }, []);
  useFrame((_, delta) => { if (motionEnabled && field.current) field.current.rotation.y += delta * .005; });
  return <group ref={field}>
    <points>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[particles, 3]} /></bufferGeometry>
      <pointsMaterial color="#9cb9e7" size={.026} transparent opacity={.55} depthWrite={false} sizeAttenuation />
    </points>
    {(layout === 'orbit' || layout === 'ownership' || layout === 'automation') && <>
      <mesh position={[0, 0, -.48]} rotation={[.82, .18, .12]}><torusGeometry args={[2.05, .012, 8, 128]} /><meshBasicMaterial color="#4c78bd" transparent opacity={.48} /></mesh>
      <mesh position={[0, 0, -.58]} rotation={[1.13, -.32, .4]}><torusGeometry args={[2.34, .008, 6, 128]} /><meshBasicMaterial color="#e3f33e" transparent opacity={.26} /></mesh>
    </>}
    {layout === 'architecture' && <>
      <mesh position={[0, -2.13, -.15]}><cylinderGeometry args={[2.85, 3.12, .13, 64]} /><meshPhysicalMaterial color="#0a1d3b" metalness={.76} roughness={.34} /></mesh>
      <mesh position={[0, -2.045, -.15]}><torusGeometry args={[2.64, .018, 8, 128]} /><meshBasicMaterial color="#e3f33e" toneMapped={false} /></mesh>
      <mesh position={[0, -.12, -.62]} rotation={[0, 0, 0]}><torusGeometry args={[.92, .014, 8, 96]} /><meshBasicMaterial color="#8db8ff" transparent opacity={.65} /></mesh>
    </>}
    {layout === 'journey' && <mesh position={[0, .1, .72]}><torusGeometry args={[.67, .018, 8, 96]} /><meshBasicMaterial color="#e3f33e" toneMapped={false} /></mesh>}
    {layout === 'automation' && <mesh position={[0, 0, -.68]}><torusGeometry args={[.92, .026, 10, 64]} /><meshBasicMaterial color="#e3f33e" transparent opacity={.52} /></mesh>}
    {layout === 'bars' && <mesh position={[0, -1.24, -.05]}><boxGeometry args={[7.5, .055, 1.4]} /><meshPhysicalMaterial color="#0b1d3d" metalness={.52} roughness={.38} /></mesh>}
    {layout === 'pipeline' && <mesh position={[0, -.95, -.25]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[3.28, .014, 8, 128, Math.PI]} /><meshBasicMaterial color="#8db8ff" transparent opacity={.45} /></mesh>}
  </group>;
}

function ModelContents({ model, selected, onSelect, actionsRef, motionEnabled }: Props) {
  const root = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const controls = useRef<any>(null);
  const { camera } = useThree();
  const positions = useMemo(() => model.nodes.map((node, index) => positionFor(model, node, index)), [model]);
  const edges = useMemo(() => {
    if (model.layout === 'bars') return [] as [number, number][];
    if (model.layout === 'journey') {
      const learner = model.nodes.map((node, index) => ({ node, index })).filter(({ node }) => node.lane === 'learner');
      const tutor = model.nodes.map((node, index) => ({ node, index })).filter(({ node }) => node.lane === 'tutor');
      return [learner, tutor].flatMap((lane) => lane.slice(1).map((item, i) => [lane[i].index, item.index] as [number, number]));
    }
    if (model.layout === 'pipeline' || model.layout === 'automation') return model.nodes.slice(1).map((_, index) => [index, index + 1] as [number, number]);
    return model.nodes.map((_, index) => [-1, index] as [number, number]);
  }, [model]);

  useEffect(() => {
    const ctl = controls.current;
    if (!ctl) return;
    const target = ctl.target;
    const targetPosition = model.layout === 'bars' ? new THREE.Vector3(0, -.1, 0) : new THREE.Vector3(0, 0, 0);
    const cameraDistance = model.layout === 'journey' ? 7.8 : model.layout === 'architecture' ? 7.5 : model.nodes.length > 6 ? 7.8 : model.layout === 'bars' ? 7.1 : 6.8;
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(target);
    gsap.to(camera.position, { x: 0, y: model.layout === 'bars' ? .65 : .1, z: cameraDistance, duration: motionEnabled ? .85 : 0, ease: 'power3.inOut', onUpdate: () => ctl.update() });
    gsap.to(target, { x: targetPosition.x, y: targetPosition.y, z: targetPosition.z, duration: motionEnabled ? .85 : 0, ease: 'power3.inOut', onUpdate: () => ctl.update() });
    actionsRef.current = {
      reset: () => { camera.position.set(0, model.layout === 'bars' ? .65 : .1, cameraDistance); target.copy(targetPosition); ctl.update(); },
      overview: () => { camera.position.set(0, .15, cameraDistance + .6); target.copy(targetPosition); ctl.update(); },
      zoom: (amount) => { camera.position.multiplyScalar(amount); ctl.update(); },
      pan: (x, y) => { camera.position.x += x; camera.position.y += y; target.x += x; target.y += y; ctl.update(); },
    };
    return () => {
      gsap.killTweensOf(camera.position);
      gsap.killTweensOf(target);
      actionsRef.current = null;
    };
  }, [model, camera, actionsRef, motionEnabled]);

  useFrame(({ clock }, delta) => {
    if (!motionEnabled) return;
    if (root.current) root.current.rotation.y += delta * (selected ? .025 : .08);
    if (core.current && model.layout !== 'bars') core.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 1.35) * .018);
  });

  const hasCore = model.layout === 'orbit' || model.layout === 'architecture' || model.layout === 'journey' || model.layout === 'automation' || model.layout === 'ownership';
  return <>
    <ambientLight intensity={.48} />
    <hemisphereLight color="#a8c4ff" groundColor="#07142c" intensity={.42} />
    <directionalLight position={[4, 6, 5]} intensity={1.9} color="#eaf2ff" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-near={.1} shadow-camera-far={16} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-.0002} />
    <pointLight position={[-3, 1, 2]} intensity={10} distance={10} color="#2e68c8" />
    <pointLight position={[2, -1, -2]} intensity={7} distance={9} color="#e3f33e" />
    <SceneAtmosphere layout={model.layout} motionEnabled={motionEnabled} />
    {model.layout === 'bars' && <gridHelper args={[8, 16, '#385074', '#152945']} position={[0, -1.14, 0]} />}
    {model.layout !== 'bars' && <mesh position={[0, model.layout === 'architecture' ? -2.22 : -1.66, -.15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[9, 6]} /><shadowMaterial transparent opacity={.2} color="#030b1c" /></mesh>}
    <group ref={root}>
      {edges.map(([from, to], index) => {
        const start = from < 0 ? [0, 0, 0] as [number, number, number] : positions[from];
        return <Line key={`edge-${index}`} points={[start, positions[to]]} color={selected ? '#617da7' : '#9aacc4'} lineWidth={selected ? 1.2 : 1} transparent opacity={.55} dashed={model.layout === 'journey'} dashSize={.12} gapSize={.09} />;
      })}
      {model.layout !== 'bars' && <NetworkPacket points={positions} edges={edges} motionEnabled={motionEnabled} />}
      {hasCore && <group position={model.layout === 'architecture' ? [0, -.06, .15] : [0, 0, -.1]}>
        <mesh ref={core} castShadow onClick={(event) => { event.stopPropagation(); if (model.nodes[0]) onSelect(model.nodes[0]); }} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = ''; }}><icosahedronGeometry args={[model.layout === 'journey' ? .47 : .55, 2]} /><meshPhysicalMaterial color="#0a2d70" emissive="#e3f33e" emissiveIntensity={.32} metalness={.45} roughness={.24} clearcoat={1} /></mesh>
        <Html center distanceFactor={8} sprite style={{ pointerEvents: 'none' }}><span className="webgl-core-label">{model.center}</span></Html>
      </group>}
      {model.nodes.map((node, index) => <SceneObject key={node.id} node={node} index={index} model={model} selected={selected === node.id} onSelect={() => onSelect(node)} motionEnabled={motionEnabled} />)}
    </group>
    <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={.08} enablePan enableZoom minDistance={4.8} maxDistance={12} autoRotate={motionEnabled && !selected} autoRotateSpeed={.24} />
  </>;
}

export default function SpatialSceneCanvas({ model, selected, onSelect, actionsRef, motionEnabled }: Props) {
  return <Canvas className="webgl-canvas" frameloop={motionEnabled ? 'always' : 'demand'} dpr={window.innerWidth < 760 ? 1 : [1, 1.5]} camera={{ position: [0, .1, 7.1], fov: 43 }} shadows="percentage" gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'default' }} fallback={<div className="webgl-fallback">WebGL is unavailable. All CRM information remains accessible in the section below.</div>}>
    <color attach="background" args={['#07142c']} />
    <fog attach="fog" args={['#07142c', 8, 18]} />
    <ModelContents model={model} selected={selected} onSelect={onSelect} actionsRef={actionsRef} motionEnabled={motionEnabled} />
  </Canvas>;
}
