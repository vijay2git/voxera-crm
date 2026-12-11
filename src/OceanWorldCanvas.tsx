import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { spatialModels, type SpatialModelDefinition, type SpatialNode } from './model-data';
import { positionFor, SceneAtmosphere, SceneObject, type CameraActions } from './SpatialSceneCanvas';

const route: [number, number, number][] = [
  [0, 0, -1], [9, 0, -3], [18, 1, 0], [27, 0, -2], [36, 1, 1], [45, 2, -1], [54, 2, 2],
];
const colors = ['#e3f33e', '#8db8ff', '#81d7c2', '#f0c575', '#bea0ff'];

function CurrentRibbon({ points }: { points: [number, number, number][] }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))), [points]);
  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 180, .07, 8, false), [curve]);
  const glowGeometry = useMemo(() => new THREE.TubeGeometry(curve, 180, .13, 8, false), [curve]);
  const pulse = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => { if (pulse.current) pulse.current.position.copy(curve.getPoint((clock.elapsedTime * .055) % 1)); });
  return <group>
    <mesh geometry={glowGeometry}><meshBasicMaterial color="#2c85a9" transparent opacity={.075} /></mesh>
    <mesh geometry={geometry}><meshPhysicalMaterial color="#55b4c8" emissive="#1b7993" emissiveIntensity={.5} roughness={.22} metalness={.24} transparent opacity={.7} /></mesh>
    <mesh ref={pulse}><sphereGeometry args={[.2, 16, 12]} /><meshBasicMaterial color="#e3f33e" toneMapped={false} /></mesh>
  </group>;
}

function WorldArchitecture({ model, center, active }: { model: SpatialModelDefinition; center: [number, number, number]; active: boolean }) {
  const { layout } = model;
  return <group position={center}>
    <mesh position={[0, -2.55, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <cylinderGeometry args={[4.2, 4.55, .42, 64]} />
      <meshPhysicalMaterial color="#09253b" roughness={.62} metalness={.28} />
    </mesh>
    <mesh position={[0, -2.32, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <torusGeometry args={[3.93, .035, 8, 96]} />
      <meshBasicMaterial color="#e3f33e" transparent opacity={active ? .85 : .28} toneMapped={false} />
    </mesh>
    {layout === 'orbit' && <>
      <mesh position={[0, 0, -1.5]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[3.3, .1, 12, 96]} /><meshPhysicalMaterial color="#318294" roughness={.38} metalness={.3} /></mesh>
      {[[-2.85, 0, -1.5], [2.85, 0, -1.5]].map((point, index) => <mesh key={index} position={point as [number, number, number]} castShadow><cylinderGeometry args={[.18, .28, 3.1, 12]} /><meshPhysicalMaterial color="#16445b" emissive="#1f5b70" emissiveIntensity={.3} /></mesh>)}
      <mesh position={[0, .05, -1.5]}><torusGeometry args={[1.05, .13, 12, 64]} /><meshPhysicalMaterial color="#e3f33e" emissive="#b2c52c" emissiveIntensity={.36} metalness={.5} /></mesh>
    </>}
    {layout === 'architecture' && <>
      <mesh position={[0, -1.45, -.5]} castShadow receiveShadow><cylinderGeometry args={[2.55, 2.9, 1.4, 8]} /><meshPhysicalMaterial color="#183852" roughness={.35} metalness={.52} /></mesh>
      <mesh position={[0, -.7, -.5]}><torusGeometry args={[2.38, .055, 8, 64]} /><meshBasicMaterial color="#e3f33e" toneMapped={false} /></mesh>
      <mesh position={[0, .2, -.7]}><icosahedronGeometry args={[.72, 1]} /><meshPhysicalMaterial color="#b2d7df" metalness={.28} roughness={.22} emissive="#197a94" emissiveIntensity={.65} /></mesh>
      {[-1.8, -.9, .9, 1.8].map((x, index) => <mesh key={index} position={[x, -1.2, 1]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[.42, .055, 8, 32]} /><meshPhysicalMaterial color={colors[index]} emissive={colors[index]} emissiveIntensity={.35} /></mesh>)}
    </>}
    {layout === 'journey' && <>
      {[-.9, .9].map((y, index) => <group key={index} position={[0, y, .4]}>
        <mesh><boxGeometry args={[6.6, .09, .18]} /><meshPhysicalMaterial color={index ? '#83d2c0' : '#e3f33e'} emissive={index ? '#337f75' : '#8e9b19'} emissiveIntensity={.5} /></mesh>
        {[-2.8, -1.4, 0, 1.4, 2.8].map((x, j) => <mesh key={j} position={[x, .02, 0]}><torusGeometry args={[.18, .035, 8, 24]} /><meshBasicMaterial color={index ? '#83d2c0' : '#e3f33e'} /></mesh>)}
      </group>)}
      <mesh position={[0, 0, -.1]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[.52, .08, 10, 48]} /><meshPhysicalMaterial color="#cde5e1" emissive="#7ad4c0" emissiveIntensity={.55} /></mesh>
    </>}
    {layout === 'automation' && <>
      <mesh position={[0, 0, -.4]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[2.55, .18, 14, 80]} /><meshPhysicalMaterial color="#25475a" emissive="#17536a" emissiveIntensity={.55} metalness={.6} /></mesh>
      <mesh position={[0, 0, -.5]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.7, .045, 10, 64]} /><meshBasicMaterial color="#e3f33e" transparent opacity={.8} toneMapped={false} /></mesh>
      {[0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2; return <mesh key={i} position={[Math.cos(a) * 2.55, Math.sin(a) * 2.55, -.4]} rotation={[0, 0, a]}><cylinderGeometry args={[.13, .13, 1.45, 10]} /><meshPhysicalMaterial color="#477c8a" metalness={.5} roughness={.26} /></mesh>; })}
      <mesh position={[0, 0, .4]}><cylinderGeometry args={[.55, .65, 1.25, 8]} /><meshPhysicalMaterial color="#d1e1d4" emissive="#e3f33e" emissiveIntensity={.48} metalness={.5} /></mesh>
    </>}
    {layout === 'bars' && <>
      <mesh position={[0, -1.65, -.2]}><boxGeometry args={[7.25, .08, 2.1]} /><meshPhysicalMaterial color="#133752" metalness={.55} roughness={.28} /></mesh>
    </>}
    {layout === 'pipeline' && <>
      <mesh position={[0, -1.7, -.35]} rotation={[0, 0, -.12]}><boxGeometry args={[7, .12, .65]} /><meshPhysicalMaterial color="#163950" metalness={.5} /></mesh>
      {model.nodes.map((_, index) => <group key={index} position={[(index - 2) * 1.25, -1.05 + index * .3, -.35]}>
        <mesh castShadow><cylinderGeometry args={[.58, .7, .18, 6]} /><meshPhysicalMaterial color="#28596a" metalness={.56} roughness={.32} /></mesh>
        <mesh position={[0, .22, 0]}><torusGeometry args={[.36, .035, 8, 32]} /><meshBasicMaterial color={index === 2 ? '#e3f33e' : '#8db8ff'} toneMapped={false} /></mesh>
      </group>)}
      <mesh position={[0, .2, -.35]}><octahedronGeometry args={[.34, 0]} /><meshPhysicalMaterial color="#e3f33e" emissive="#e3f33e" emissiveIntensity={.75} /></mesh>
    </>}
    {layout === 'ownership' && <>
      <mesh position={[0, .05, -.5]}><cylinderGeometry args={[.68, .9, 1.2, 8]} /><meshPhysicalMaterial color="#315667" emissive="#20708a" emissiveIntensity={.5} metalness={.5} /></mesh>
      <mesh position={[0, .7, -.5]}><torusGeometry args={[2.35, .1, 10, 64]} /><meshPhysicalMaterial color="#91c7c4" emissive="#3b8da0" emissiveIntensity={.45} /></mesh>
      <mesh position={[0, .85, -.5]}><torusGeometry args={[2.55, .026, 8, 80]} /><meshBasicMaterial color="#e3f33e" toneMapped={false} /></mesh>
      {[[-2.4, 1.1, -.5], [0, -.7, -.5], [2.4, 1.1, -.5]].map((point, index) => <mesh key={index} position={point as [number, number, number]}><cylinderGeometry args={[.1, .14, 2.1, 9]} /><meshPhysicalMaterial color={colors[index]} emissive={colors[index]} emissiveIntensity={.22} /></mesh>)}
    </>}
  </group>;
}

function OceanNode({ model, node, index, center, active, selected, onSelect }: { model: SpatialModelDefinition; node: SpatialNode; index: number; center: [number, number, number]; active: boolean; selected: boolean; onSelect: () => void }) {
  const base = positionFor(model, node, index);
  const height = Math.max(.55, ((node.value ?? 30) / 88) * 2.35);
  const geometry = model.layout === 'bars' ? <boxGeometry args={[.76, height, .72]} />
    : model.layout === 'pipeline' ? <cylinderGeometry args={[.36, .48, .48, 6]} />
    : model.layout === 'journey' ? <dodecahedronGeometry args={[.34, 0]} />
    : model.layout === 'automation' ? <octahedronGeometry args={[.37, 1]} />
    : <icosahedronGeometry args={[.34, 1]} />;
  const place: [number, number, number] = model.layout === 'bars' ? [base[0], -1.13, base[2]] : base;
  return <group position={[center[0] + place[0], center[1] + place[1], center[2] + place[2]]}>
    {active
      ? <group position={[-place[0], -place[1], -place[2]]}><SceneObject model={model} node={node} index={index} selected={selected} onSelect={onSelect} motionEnabled /></group>
      : <mesh position={model.layout === 'bars' ? [0, height / 2, 0] : [0, 0, 0]} castShadow>
          {geometry}<meshPhysicalMaterial color={node.color ?? colors[index % colors.length]} emissive={node.color ?? colors[index % colors.length]} emissiveIntensity={.21} metalness={.42} roughness={.28} />
        </mesh>}
  </group>;
}

function OceanRoute({ active, entered, motionEnabled, models, selected, onSelect, actionsRef }: {
  active: number; entered: boolean; motionEnabled: boolean; models: SpatialModelDefinition[]; selected: string | null;
  onSelect: (scene: number, node: SpatialNode) => void; actionsRef: React.MutableRefObject<CameraActions | null>;
}) {
  const controls = useRef<any>(null);
  const { camera } = useThree();
  const viewIndex = entered ? active : -1;
  useEffect(() => {
    const ctl = controls.current;
    if (!ctl) return;
    const to = viewIndex < 0 ? new THREE.Vector3(-7, .15, -1) : new THREE.Vector3(...route[viewIndex]);
    const from = viewIndex < 0 ? new THREE.Vector3(-7, 2, 9) : to.clone().add(new THREE.Vector3(0, 2.2, 9.8));
    gsap.killTweensOf(camera.position); gsap.killTweensOf(ctl.target);
    gsap.to(camera.position, { x: from.x, y: from.y, z: from.z, duration: motionEnabled ? .95 : 0, ease: 'power3.inOut', onUpdate: () => ctl.update() });
    gsap.to(ctl.target, { x: to.x, y: to.y, z: to.z, duration: motionEnabled ? .95 : 0, ease: 'power3.inOut', onUpdate: () => ctl.update() });
    actionsRef.current = {
      reset: () => { camera.position.copy(from); ctl.target.copy(to); ctl.update(); },
      overview: () => { camera.position.set(26, 18, 86); ctl.target.set(26, 0, -1); ctl.update(); },
      zoom: (amount) => { camera.position.lerp(ctl.target, 1 - amount); ctl.update(); },
      pan: (x, y) => { camera.position.x += x; camera.position.y += y; ctl.target.x += x; ctl.target.y += y; ctl.update(); },
    };
    return () => { gsap.killTweensOf(camera.position); gsap.killTweensOf(ctl.target); actionsRef.current = null; };
  }, [viewIndex, camera, motionEnabled, actionsRef]);
  useEffect(() => {
    if (!selected) return;
    const node = models[active]?.nodes.find((item) => item.id === selected);
    const ctl = controls.current;
    if (!node || !ctl) return;
    const index = models[active].nodes.indexOf(node);
    const local = positionFor(models[active], node, index);
    const target = new THREE.Vector3(route[active][0] + local[0], route[active][1] + local[1], route[active][2] + local[2]);
    gsap.to(camera.position, { x: target.x, y: target.y + 1.2, z: target.z + 5.8, duration: motionEnabled ? .8 : 0, ease: 'power3.inOut', onUpdate: () => ctl.update() });
    gsap.to(ctl.target, { x: target.x, y: target.y, z: target.z, duration: motionEnabled ? .8 : 0, ease: 'power3.inOut', onUpdate: () => ctl.update() });
  }, [selected, active, camera, models, motionEnabled]);
  return <>
    <ambientLight intensity={.58} />
    <hemisphereLight color="#a8d8e8" groundColor="#061321" intensity={.72} />
    <directionalLight position={[20, 20, 14]} intensity={2.4} color="#d7efff" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-near={.1} shadow-camera-far={100} shadow-camera-left={-24} shadow-camera-right={80} shadow-camera-top={24} shadow-camera-bottom={-24} shadow-bias={-.00015} />
    <pointLight position={[18, 9, -2]} intensity={36} distance={85} color="#18759e" />
    <pointLight position={[40, 8, 8]} intensity={20} distance={42} color="#e3f33e" />
    <mesh position={[24, -4, -1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[100, 42]} /><meshPhysicalMaterial color="#08273a" roughness={.72} metalness={.12} /></mesh>
    <CurrentRibbon points={[[-9, 0, -1], ...route, [61, 2, 3]]} />
    <group position={[-7, 0, -1]}>
      <mesh position={[0, 2.3, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[3.15, .27, 16, 96]} /><meshPhysicalMaterial color="#397d89" emissive="#145e70" emissiveIntensity={.42} roughness={.28} metalness={.5} /></mesh>
      <mesh position={[0, 2.3, .08]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[2.65, .045, 8, 96]} /><meshBasicMaterial color="#e3f33e" toneMapped={false} /></mesh>
      {[-3.1, 3.1].map((x, i) => <mesh key={i} position={[x, .25, 0]} castShadow><cylinderGeometry args={[.34, .54, 4.7, 10]} /><meshPhysicalMaterial color="#234d5c" metalness={.5} roughness={.35} /></mesh>)}
    </group>
    {models.map((model, scene) => {
      const center = route[scene];
      const activeScene = entered && scene === active;
      const edges = scene === 4 ? [] : model.nodes.slice(1).map((_, index) => [index, index + 1] as [number, number]);
      const positions = model.nodes.map((node, index) => positionFor(model, node, index));
      return <group key={scene}>
        <WorldArchitecture model={model} center={center} active={activeScene} />
        {model.nodes.map((node, index) => <OceanNode key={node.id} model={model} node={node} index={index} center={center} active={activeScene} selected={selected === node.id} onSelect={() => onSelect(scene, node)} />)}
        {edges.slice(0, Math.min(edges.length, 10)).map(([a, b], i) => <Line key={i} points={[[center[0] + positions[a][0], center[1] + positions[a][1], center[2] + positions[a][2]], [center[0] + positions[b][0], center[1] + positions[b][1], center[2] + positions[b][2]]]} color={activeScene ? '#93bec6' : '#3a6875'} lineWidth={activeScene ? 1.3 : .8} transparent opacity={activeScene ? .58 : .25} />)}
        <group position={center}><SceneAtmosphere layout={model.layout} motionEnabled={motionEnabled} /></group>
      </group>;
    })}
    <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={.08} enablePan enableZoom={false} />
  </>;
}

export default function OceanWorldCanvas({ active, entered, selected, models, motionEnabled, onSelect, actionsRef }: {
  active: number; entered: boolean; selected: string | null; models?: SpatialModelDefinition[]; motionEnabled: boolean;
  onSelect: (scene: number, node: SpatialNode) => void; actionsRef: React.MutableRefObject<CameraActions | null>;
}) {
  const allModels = models ?? spatialModels;
  return <Canvas className="webgl-canvas ocean-webgl" frameloop={motionEnabled ? 'always' : 'demand'} dpr={window.innerWidth < 760 ? 1 : [1, 1.5]} camera={{ position: [-7, 2, 9], fov: 47 }} shadows gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'default' }} fallback={<div className="webgl-fallback">WebGL is unavailable. All CRM information remains accessible below.</div>}>
    <color attach="background" args={['#061a2b']} />
    <fog attach="fog" args={['#061a2b', 17, 78]} />
    <OceanRoute active={active} entered={entered} motionEnabled={motionEnabled} models={allModels} selected={selected} onSelect={onSelect} actionsRef={actionsRef} />
  </Canvas>;
}
