"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { VIEWS, type ViewKey } from "@/lib/views";

const MODEL = "/models/wanaka.glb";
useGLTF.setDecoderPath("/draco/");

/** Tileable-ish procedural concrete: fine grain + soft cloudiness + sparse pin-holes. */
function makeConcreteMaps() {
  const S = 512;
  const mk = () => {
    const c = document.createElement("canvas");
    c.width = c.height = S;
    return c;
  };
  const bump = mk(), rough = mk();
  const b = bump.getContext("2d")!, r = rough.getContext("2d")!;
  const bi = b.createImageData(S, S), ri = r.createImageData(S, S);
  // value noise at several octaves, wrapped so it tiles
  const oct = (n: number) => {
    const g = new Float32Array(n * n).map(() => Math.random());
    return (x: number, y: number) => {
      const fx = (x / S) * n, fy = (y / S) * n;
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const tx = fx - x0, ty = fy - y0;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const G = (i: number, j: number) => g[(((j % n) + n) % n) * n + (((i % n) + n) % n)];
      return (G(x0, y0) * (1 - sx) + G(x0 + 1, y0) * sx) * (1 - sy) + (G(x0, y0 + 1) * (1 - sx) + G(x0 + 1, y0 + 1) * sx) * sy;
    };
  };
  const o = [oct(8), oct(32), oct(128), oct(256)];
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const v = o[0](x, y) * 0.2 + o[1](x, y) * 0.25 + o[2](x, y) * 0.3 + o[3](x, y) * 0.25;
      const k = (y * S + x) * 4;
      const h = Math.max(0, Math.min(255, v * 255));
      bi.data.set([h, h, h, 255], k);
      const rr = Math.max(0, Math.min(255, 190 + (o[0](x, y) - 0.5) * 70 + (o[2](x, y) - 0.5) * 40));
      ri.data.set([0, rr, 0, 255], k);
    }
  b.putImageData(bi, 0, 0);
  r.putImageData(ri, 0, 0);
  // pin-holes
  for (let i = 0; i < 45; i++) {
    const x = Math.random() * S, y = Math.random() * S, rad = 0.8 + Math.random() * 1.6;
    b.fillStyle = "rgba(0,0,0,.85)";
    b.beginPath(); b.arc(x, y, rad, 0, 7); b.fill();
  }
  const bt = new THREE.CanvasTexture(bump), rt = new THREE.CanvasTexture(rough);
  for (const t of [bt, rt]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(10, 10);
    t.anisotropy = 8;
  }
  return { bt, rt };
}

function Basin({ hex }: { hex: string }) {
  const { scene } = useGLTF(MODEL);
  const target = useMemo(() => new THREE.Color(), []);
  const mat = useRef<THREE.MeshPhysicalMaterial>(null);
  const group = useRef<THREE.Group>(null);

  const material = useMemo(() => {
    const { bt, rt } = makeConcreteMaps();
    const m = new THREE.MeshPhysicalMaterial({
      color: "#9dbbd5", roughness: 1, roughnessMap: rt, bumpMap: bt, bumpScale: 0.12,
      metalness: 0, clearcoat: 0.04, clearcoatRoughness: 0.7, sheen: 0.25, sheenRoughness: 0.9, sheenColor: new THREE.Color("#ffffff"),
    });
    return m;
  }, []);

  useEffect(() => {
    mat.current = material;
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = mesh.receiveShadow = true;
      const src = mesh.material as THREE.MeshStandardMaterial;
      if (src.name === "Concrete") {
        mesh.material = material;
      } else {
        src.envMapIntensity = 1.4; // brass waste fittings keep their own metal material
      }
    });
  }, [scene, material]);

  useEffect(() => { target.set(hex); }, [hex, target]);
  useFrame((_, dt) => {
    mat.current?.color.lerp(target, 1 - Math.pow(0.0005, dt)); // ~0.3 s ease
  });

  // three.js + GSAP intro: the basin settles up into place on first load.
  useEffect(() => {
    const g = group.current;
    if (!g) return;
    g.scale.setScalar(0.8);
    g.position.y = -0.06;
    g.rotation.y = -0.6;
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.to(g.scale, { x: 1, y: 1, z: 1, duration: 1.4 }, 0)
      .to(g.position, { y: 0, duration: 1.4 }, 0)
      .to(g.rotation, { y: 0, duration: 1.8 }, 0);
    return () => { tl.kill(); };
  }, []);

  return (
    <group ref={group}>
      <primitive object={scene} />
    </group>
  );
}

/** GSAP-driven camera rig: eases position, target and fov between preset views. */
function Rig({ view }: { view: ViewKey }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const controls = useThree((s) => s.controls) as unknown as
    { target: THREE.Vector3; update: () => void; enabled: boolean } | null;
  const first = useRef(true);

  useEffect(() => {
    if (!controls) return;
    const v = VIEWS[view];
    const isIntro = first.current;
    const proxy = {
      x: camera.position.x, y: camera.position.y, z: camera.position.z,
      tx: controls.target.x, ty: controls.target.y, tz: controls.target.z,
      fov: camera.fov,
    };
    controls.enabled = false;
    const tween = gsap.to(proxy, {
      x: v.position[0], y: v.position[1], z: v.position[2],
      tx: v.target[0], ty: v.target[1], tz: v.target[2],
      fov: v.fov,
      duration: isIntro ? 1.9 : 1.1,
      ease: isIntro ? "power2.inOut" : "power3.inOut",
      onUpdate: () => {
        camera.position.set(proxy.x, proxy.y, proxy.z);
        controls!.target.set(proxy.tx, proxy.ty, proxy.tz);
        camera.fov = proxy.fov;
        camera.updateProjectionMatrix();
        controls!.update();
      },
      onComplete: () => { controls!.enabled = true; },
    });
    first.current = false;
    return () => { tween.kill(); };
  }, [view, camera, controls]);

  return null;
}

export default function Scene({ hex, view, autoRotate }: { hex: string; view: ViewKey; autoRotate: boolean }) {
  return (
    <Canvas
      shadows="variance"
      dpr={[1, 2]}
      camera={{ position: [0.8, 0.72, 0.85], fov: 45, near: 0.05, far: 10 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
    >
      <Suspense fallback={null}>
        <Basin hex={hex} />
        <Environment resolution={256} environmentIntensity={0.9}>
          <Lightformer form="rect" intensity={2.2} position={[-2.5, 3, 2]} scale={[5, 3, 1]} target={[0, 0, 0]} color="#fff4e6" />
          <Lightformer form="rect" intensity={1.0} position={[3, 1.5, 1]} scale={[3, 4, 1]} target={[0, 0, 0]} color="#dfe8ff" />
          <Lightformer form="ring" intensity={1.2} position={[0, 4, 0]} scale={4} target={[0, 0, 0]} color="#ffffff" />
          <Lightformer form="rect" intensity={0.6} position={[0, 0.5, -4]} scale={[8, 3, 1]} target={[0, 0, 0]} color="#f2e9de" />
        </Environment>
        <directionalLight castShadow position={[-0.9, 1.6, 0.9]} intensity={0.7} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.002} shadow-radius={8} shadow-blurSamples={20}>
          <orthographicCamera attach="shadow-camera" args={[-0.35, 0.35, 0.35, -0.35, 0.1, 4]} />
        </directionalLight>
        <ContactShadows position={[0, -0.001, 0]} opacity={0.35} scale={1.4} blur={2.8} far={0.4} resolution={1024} />
      </Suspense>
      <Rig view={view} />
      <OrbitControls makeDefault target={[0, 0.03, 0]} enablePan={false} minDistance={0.3} maxDistance={1.4} minPolarAngle={0.2} maxPolarAngle={Math.PI / 2.05} enableDamping autoRotate={autoRotate} autoRotateSpeed={0.9} />
    </Canvas>
  );
}
