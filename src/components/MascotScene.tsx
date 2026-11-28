'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three-stdlib';
import { MascotMood } from '@/types/medication';

interface MascotSceneProps {
  mood?: MascotMood;
  isSpeaking?: boolean;
  className?: string;
  cameraDistance?: number;
}

export default function MascotScene({
  mood = 'neutral',
  isSpeaking = false,
  className = '',
  cameraDistance = 4.2,
}: MascotSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  // References for animation loop
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const shadowPlaneRef = useRef<THREE.Mesh | null>(null);
  const ringRef = useRef<THREE.Mesh | null>(null);

  // Pointer position for eye / head tracking
  const pointerTarget = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const width = container.clientWidth || 300;
    const height = container.clientHeight || 300;

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.2, cameraDistance);

    // 3. Renderer with antialiasing and transparency
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Soft Studio Lighting for Light Theme
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.8);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(2.5, 4, 3.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.001;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.8);
    fillLight.position.set(-3, 1.5, 2);
    scene.add(fillLight);

    const backLight = new THREE.DirectionalLight(0xf1f5f9, 0.6);
    backLight.position.set(0, 3, -3);
    scene.add(backLight);

    // 5. Subtle Soft Floor Shadow Disc
    const shadowGeo = new THREE.CircleGeometry(0.85, 32);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.18,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.15;
    scene.add(shadowPlane);
    shadowPlaneRef.current = shadowPlane;

    // Subtle Pedestal Ring
    const ringGeo = new THREE.RingGeometry(0.75, 0.85, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x0284c7,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.25,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -1.14;
    scene.add(ring);
    ringRef.current = ring;

    // 6. Load GLTF Mascot Model (from public/models/mascot.glb)
    const loader = new GLTFLoader();
    loader.load(
      '/models/mascot.glb',
      (gltf) => {
        const root = gltf.scene;
        modelRef.current = root;

        // Auto-center and normalize size
        const box = new THREE.Box3().setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 2.0 / (maxDim || 1);
        root.scale.set(scale, scale, scale);
        root.position.x = -center.x * scale;
        root.position.y = -center.y * scale - 0.1;
        root.position.z = -center.z * scale;

        root.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
          }
        });

        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(root);
          mixerRef.current = mixer;
          const action = mixer.clipAction(gltf.animations[0]);
          action.play();
        }

        scene.add(root);
        setLoading(false);
      },
      undefined,
      (err) => {
        console.warn('Fallback to procedural Dr. Pilly mascot:', err);
        const proceduralGroup = buildProceduralDrPilly();
        modelRef.current = proceduralGroup;
        scene.add(proceduralGroup);
        setLoading(false);
      }
    );

    // 7. Mouse/Touch Move listener
    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      const rect = container.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      const x = ((clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((clientY - rect.top) / rect.height) * 2 - 1);
      pointerTarget.current = { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
    };

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('touchmove', handlePointerMove);

    const handleResize = () => {
      if (!container || !rendererRef.current) return;
      const w = container.clientWidth || 300;
      const h = container.clientHeight || 300;
      camera.aspect = w / h;
      camera.updateProjectionMatrix;
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // 8. Animation Loop
    const clock = new THREE.Clock();
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      if (mixerRef.current) {
        mixerRef.current.update(delta);
      }

      if (modelRef.current) {
        const floatOffset = Math.sin(time * 2.2) * 0.06;
        modelRef.current.position.y = floatOffset - 0.05;

        const targetRotY = pointerTarget.current.x * 0.45;
        const targetRotX = -pointerTarget.current.y * 0.25;
        modelRef.current.rotation.y += (targetRotY - modelRef.current.rotation.y) * 0.08;
        modelRef.current.rotation.x += (targetRotX - modelRef.current.rotation.x) * 0.08;

        modelRef.current.rotation.z = Math.sin(time * 1.5) * 0.02;
      }

      // Shadow breathing
      if (shadowPlaneRef.current) {
        const s = 1.0 - Math.sin(time * 2.2) * 0.08;
        shadowPlaneRef.current.scale.set(s, s, 1);
      }

      // Ring pulse when speaking
      if (ringRef.current) {
        const rScale = isSpeaking ? 1.0 + Math.sin(time * 6) * 0.1 : 1.0;
        ringRef.current.scale.set(rScale, rScale, 1);
        (ringRef.current.material as THREE.MeshBasicMaterial).opacity = isSpeaking ? 0.45 : 0.2;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [cameraDistance]);

  // Adjust ring color by mood
  useEffect(() => {
    if (!ringRef.current) return;
    const ringMat = ringRef.current.material as THREE.MeshBasicMaterial;

    if (mood === 'warning') {
      ringMat.color.setHex(0xe11d48); // Rose red
    } else if (mood === 'happy' || mood === 'celebrating') {
      ringMat.color.setHex(0x059669); // Emerald green
    } else {
      ringMat.color.setHex(0x0284c7); // Sky blue
    }
  }, [mood]);

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="size-8 border-2 border-slate-300 border-t-sky-600 rounded-full animate-spin" />
        </div>
      )}
      <div ref={containerRef} className="w-full h-full min-h-[260px]" />
    </div>
  );
}

// Procedural Doctor Capsule Mascot builder
function buildProceduralDrPilly(): THREE.Group {
  const group = new THREE.Group();

  const pillGeo = new THREE.CapsuleGeometry(0.55, 0.9, 32, 32);
  const pillMat = new THREE.MeshPhysicalMaterial({
    color: 0x0284c7,
    metalness: 0.05,
    roughness: 0.2,
    clearcoat: 0.5,
  });
  const pillBody = new THREE.Mesh(pillGeo, pillMat);
  pillBody.castShadow = true;
  group.add(pillBody);

  const coatGeo = new THREE.CylinderGeometry(0.58, 0.62, 0.75, 32);
  const coatMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.4,
  });
  const coat = new THREE.Mesh(coatGeo, coatMat);
  coat.position.y = -0.32;
  coat.castShadow = true;
  group.add(coat);

  const stethCurve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(-0.4, 0.15, 0.25),
    new THREE.Vector3(-0.3, -0.4, 0.5),
    new THREE.Vector3(0.3, -0.4, 0.5),
    new THREE.Vector3(0.4, 0.15, 0.25)
  );
  const stethGeo = new THREE.TubeGeometry(stethCurve, 24, 0.035, 8, false);
  const stethMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 });
  const stethoscope = new THREE.Mesh(stethGeo, stethMat);
  group.add(stethoscope);

  const chestPieceGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.04, 16);
  const chestPieceMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 });
  const chestPiece = new THREE.Mesh(chestPieceGeo, chestPieceMat);
  chestPiece.rotation.x = Math.PI / 2;
  chestPiece.position.set(0, -0.38, 0.58);
  group.add(chestPiece);

  const eyeGeo = new THREE.SphereGeometry(0.1, 16, 16);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.scale.set(1, 1.4, 0.4);
  leftEye.position.set(-0.2, 0.35, 0.5);
  group.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.scale.set(1, 1.4, 0.4);
  rightEye.position.set(0.2, 0.35, 0.5);
  group.add(rightEye);

  const shineGeo = new THREE.SphereGeometry(0.03, 8, 8);
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const leftShine = new THREE.Mesh(shineGeo, shineMat);
  leftShine.position.set(-0.17, 0.39, 0.54);
  group.add(leftShine);

  const rightShine = new THREE.Mesh(shineGeo, shineMat);
  rightShine.position.set(0.23, 0.39, 0.54);
  group.add(rightShine);

  return group;
}
