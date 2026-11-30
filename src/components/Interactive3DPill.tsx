'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  RotateCcw,
  Sparkles,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Info,
  ShieldCheck,
  CheckCircle2,
  Sliders,
} from 'lucide-react';

interface Interactive3DPillProps {
  colorA?: number; // Primary capsule/tablet color
  colorB?: number; // Secondary color
  shape?: 'capsule' | 'tablet' | 'effervescent';
  label?: string;
  dosage?: string;
  medicationId?: string;
  frameless?: boolean;
  className?: string;
  turnHint?: string;
}

export type PillViewMode = 'exterior' | 'cutaway' | 'aura';

export default function Interactive3DPill({
  colorA = 0x0284c7, // Sky blue
  colorB = 0xffffff, // White
  shape = 'capsule',
  label = 'RACIPER',
  dosage = '20 mg',
  medicationId = 'raciper-20mg',
  frameless = false,
  className = '',
  turnHint,
}: Interactive3DPillProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Studio UI States
  const [viewMode, setViewMode] = useState<PillViewMode>('exterior');
  const [activeHotspot, setActiveHotspot] = useState<number | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(4.2);
  const [isRotating, setIsRotating] = useState(true);

  // References to communicate with Three.js animation loop
  const modeRef = useRef<PillViewMode>('exterior');
  modeRef.current = viewMode;

  const zoomRef = useRef<number>(4.2);
  zoomRef.current = zoomLevel;

  const isRotatingRef = useRef<boolean>(true);
  isRotatingRef.current = isRotating;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let animationFrameId: number;
    let width = container.clientWidth || 340;
    let height = container.clientHeight || 320;

    // 1. Scene
    const scene = new THREE.Scene();

    // 2. Camera with responsive FOV
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 0, zoomRef.current);

    // 3. Renderer with physical lighting and anti-aliasing
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    // 4. Studio Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.9);
    scene.add(ambientLight);

    const mainKeyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    mainKeyLight.position.set(4, 5, 4);
    scene.add(mainKeyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 1.4);
    fillLight.position.set(-4, -2, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 2.0);
    rimLight.position.set(0, 4, -4);
    scene.add(rimLight);

    // Subtle soft ground reflection plane
    const shadowGeo = new THREE.PlaneGeometry(3.5, 3.5);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.08,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -1.25;
    scene.add(shadowMesh);

    // 5. Root 3D Pill Group
    const pillGroup = new THREE.Group();
    scene.add(pillGroup);

    // Groups for cutaway shell separation
    const topCapGroup = new THREE.Group();
    const bottomCapGroup = new THREE.Group();
    const innerGranulesGroup = new THREE.Group();
    const protectiveAuraGroup = new THREE.Group();
    const particlesGroup = new THREE.Group();

    pillGroup.add(topCapGroup);
    pillGroup.add(bottomCapGroup);
    pillGroup.add(innerGranulesGroup);
    pillGroup.add(protectiveAuraGroup);
    scene.add(particlesGroup);

    // Materials
    const matA = new THREE.MeshPhysicalMaterial({
      color: colorA,
      roughness: 0.16,
      metalness: 0.04,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
      transmission: 0.15,
      transparent: true,
      opacity: 1.0,
    });

    const matB = new THREE.MeshPhysicalMaterial({
      color: colorB,
      roughness: 0.18,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 1.0,
    });

    // Mesh construction
    if (shape === 'tablet' || shape === 'effervescent') {
      // Cylindrical round tablet with beveled edges
      const tabletGeo = new THREE.CylinderGeometry(0.9, 0.9, 0.42, 54);
      const tabletMesh = new THREE.Mesh(tabletGeo, matA);
      tabletMesh.rotation.x = Math.PI / 3;
      topCapGroup.add(tabletMesh);

      // Score line across tablet face
      const lineGeo = new THREE.BoxGeometry(1.68, 0.025, 0.06);
      const lineMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4 });
      const lineMesh = new THREE.Mesh(lineGeo, lineMat);
      lineMesh.position.y = 0.215;
      tabletMesh.add(lineMesh);

      // Inner Matrix crystals for cutaway
      const crystalCount = 35;
      const crystalGeo = new THREE.DodecahedronGeometry(0.065, 0);
      const crystalMat = new THREE.MeshPhysicalMaterial({
        color: 0xfef08a,
        roughness: 0.1,
        transmission: 0.4,
      });

      for (let i = 0; i < crystalCount; i++) {
        const crystal = new THREE.Mesh(crystalGeo, crystalMat);
        const radius = Math.random() * 0.7;
        const angle = Math.random() * Math.PI * 2;
        crystal.position.set(
          Math.cos(angle) * radius,
          (Math.random() - 0.5) * 0.25,
          Math.sin(angle) * radius
        );
        crystal.rotation.set(Math.random(), Math.random(), Math.random());
        innerGranulesGroup.add(crystal);
      }
    } else {
      // Bi-color Capsule
      // Top Half Shell
      const topCylGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.55, 40);
      const topDomeGeo = new THREE.SphereGeometry(0.5, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);

      const topCyl = new THREE.Mesh(topCylGeo, matA);
      topCyl.position.y = 0.275;
      const topDome = new THREE.Mesh(topDomeGeo, matA);
      topDome.position.y = 0.55;
      topCapGroup.add(topCyl, topDome);

      // Bottom Half Shell
      const bottomCyl = new THREE.Mesh(topCylGeo, matB);
      bottomCyl.position.y = -0.275;
      const bottomDome = new THREE.Mesh(topDomeGeo, matB);
      bottomDome.rotation.x = Math.PI;
      bottomDome.position.y = -0.55;
      bottomCapGroup.add(bottomCyl, bottomDome);

      // Join Ring
      const ringGeo = new THREE.TorusGeometry(0.505, 0.025, 16, 40);
      const ringMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.3, roughness: 0.2 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      bottomCapGroup.add(ring);

      // 45 Multi-colored Micro-Granules (Enteric Pellets) inside the capsule
      const pelletCount = 48;
      const pelletGeo = new THREE.SphereGeometry(0.052, 14, 14);
      const pelletMatA = new THREE.MeshPhysicalMaterial({
        color: 0xf59e0b, // Golden Esomeprazole granules
        roughness: 0.15,
        clearcoat: 0.6,
      });
      const pelletMatB = new THREE.MeshPhysicalMaterial({
        color: 0xffffff, // Buffer excipient granules
        roughness: 0.2,
        clearcoat: 0.5,
      });

      for (let i = 0; i < pelletCount; i++) {
        const mat = i % 3 === 0 ? pelletMatB : pelletMatA;
        const pellet = new THREE.Mesh(pelletGeo, mat);
        // Cluster in cylindrical capsule bounds
        const theta = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * 0.38;
        const y = (Math.random() - 0.5) * 0.95;
        pellet.position.set(r * Math.cos(theta), y, r * Math.sin(theta));
        innerGranulesGroup.add(pellet);
      }
    }

    // 6. Protective Enteric Shield Aura (Spherical / Capsule Forcefield)
    const auraGeo = new THREE.CapsuleGeometry(0.64, 0.85, 20, 32);
    const auraMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.85,
      transparent: true,
      opacity: 0.28,
      wireframe: true,
    });
    const auraMesh = new THREE.Mesh(auraGeo, auraMat);
    protectiveAuraGroup.add(auraMesh);
    protectiveAuraGroup.visible = false;

    // 7. Ambient Effervescent Particles (Floating Micro-Bubbles)
    const bubbleCount = 42;
    const bubbleGeo = new THREE.SphereGeometry(0.038, 12, 12);
    const bubbleMat = new THREE.MeshPhysicalMaterial({
      color: shape === 'effervescent' ? 0xfef08a : 0xbae6fd,
      roughness: 0.1,
      transmission: 0.8,
      transparent: true,
      opacity: 0.65,
    });

    const bubbles: Array<{ mesh: THREE.Mesh; speed: number; seed: number }> = [];
    for (let i = 0; i < bubbleCount; i++) {
      const bMesh = new THREE.Mesh(bubbleGeo, bubbleMat);
      bMesh.position.set(
        (Math.random() - 0.5) * 2.8,
        (Math.random() - 0.5) * 2.5,
        (Math.random() - 0.5) * 1.8
      );
      particlesGroup.add(bMesh);
      bubbles.push({
        mesh: bMesh,
        speed: 0.008 + Math.random() * 0.014,
        seed: Math.random() * 10,
      });
    }

    // Default angle for beauty shot
    pillGroup.rotation.z = Math.PI / 6.5;
    pillGroup.rotation.y = Math.PI / 4.5;

    // 8. Drag and Rotation Controls
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let targetRotationX = pillGroup.rotation.x;
    let targetRotationY = pillGroup.rotation.y;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      targetRotationY += deltaX * 0.015;
      targetRotationX += deltaY * 0.015;
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    // Touch Support
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        prevMouseX = e.touches[0].clientX;
        prevMouseY = e.touches[0].clientY;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - prevMouseX;
      const deltaY = e.touches[0].clientY - prevMouseY;
      prevMouseX = e.touches[0].clientX;
      prevMouseY = e.touches[0].clientY;

      targetRotationY += deltaX * 0.018;
      targetRotationX += deltaY * 0.018;
    };

    const onTouchEnd = () => {
      isDragging = false;
    };

    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);

    // 9. Render & Animation Loop
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Camera Smooth Zoom Interpolation
      camera.position.z += (zoomRef.current - camera.position.z) * 0.08;

      // Pill Rotation Smoothing
      pillGroup.rotation.x += (targetRotationX - pillGroup.rotation.x) * 0.1;
      pillGroup.rotation.y += (targetRotationY - pillGroup.rotation.y) * 0.1;

      if (isRotatingRef.current && !isDragging) {
        targetRotationY += 0.007;
        pillGroup.position.y = Math.sin(elapsedTime * 1.6) * 0.06;
      }

      // Cutaway Transition Interpolation
      const currentMode = modeRef.current;
      const isCutaway = currentMode === 'cutaway';
      const isAura = currentMode === 'aura';

      // Explode shells for cutaway view
      const targetSeparation = isCutaway ? 0.38 : 0.0;
      topCapGroup.position.y += (targetSeparation - topCapGroup.position.y) * 0.08;
      bottomCapGroup.position.y += (-targetSeparation - bottomCapGroup.position.y) * 0.08;

      // Adjust opacity of shells when cutaway
      const targetOpacity = isCutaway ? 0.32 : 1.0;
      matA.opacity += (targetOpacity - matA.opacity) * 0.08;
      matB.opacity += (targetOpacity - matB.opacity) * 0.08;

      // Inner granules visibility & subtle float
      innerGranulesGroup.visible = true;
      if (isCutaway) {
        innerGranulesGroup.rotation.y += 0.01;
      }

      // Aura forcefield visibility & pulsation
      protectiveAuraGroup.visible = isAura;
      if (isAura) {
        const pulse = 1.0 + Math.sin(elapsedTime * 3.5) * 0.05;
        protectiveAuraGroup.scale.set(pulse, pulse, pulse);
        auraMesh.rotation.y += 0.015;
      }

      // Ambient bubbles rising animation
      bubbles.forEach((b) => {
        b.mesh.position.y += b.speed;
        b.mesh.position.x += Math.sin(elapsedTime * 1.5 + b.seed) * 0.003;
        if (b.mesh.position.y > 1.8) {
          b.mesh.position.y = -1.6;
          b.mesh.position.x = (Math.random() - 0.5) * 2.8;
        }
      });

      renderer.render(scene, camera);
    };

    animate();

    // 10. Resize Observer
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      width = container.clientWidth || 340;
      height = container.clientHeight || 320;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      renderer.dispose();
    };
  }, [colorA, colorB, shape]);

  // Hotspots info dictionary
  const hotspots = [
    {
      id: 1,
      x: '28%',
      y: '32%',
      title: 'Pellicule Gastro-Résistante',
      desc: 'Enveloppe acido-protectrice : résiste au pH acide de l\'estomac (< 2) pour libérer les granules intacts dans l\'intestin.',
    },
    {
      id: 2,
      x: '68%',
      y: '50%',
      title: 'Micro-Granules Actifs',
      desc: 'Formulation encapsulée garantissant une biodisponibilité maximale de 20 mg de substance active.',
    },
    {
      id: 3,
      x: '46%',
      y: '78%',
      title: 'Règle d\'Intégrité Galénique',
      desc: 'Ne jamais croquer ni écraser : la destruction de la pellicule annulerait la protection contre l\'acide.',
    },
  ];

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[320px] sm:h-[420px] overflow-hidden flex flex-col items-center justify-center select-none ${
        frameless
          ? 'bg-transparent border-0 shadow-none'
          : 'rounded-3xl bg-radial from-white via-slate-50/70 to-slate-100/50 border border-slate-200/90 shadow-[0_12px_40px_rgba(0,0,0,0.06)] backdrop-blur-md'
      } ${className}`}
    >
      {/* 3D WebGL Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block cursor-grab active:cursor-grabbing" />

      {/* Bottom Floating Control Bar */}
      <div className="absolute bottom-3 inset-x-3 flex items-center justify-between pointer-events-none z-10">
        {/* Interaction Hint */}
        <div className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-slate-200/60 shadow-2xs text-[11px] text-slate-600 font-medium">
          {turnHint || 'Glisser pour tourner à 360°'}
        </div>

        {/* Zoom & Auto-Rotate Controls */}
        <div className="flex items-center gap-1 pointer-events-auto">
          <button
            onClick={() => setZoomLevel((z) => Math.max(3.2, z - 0.4))}
            className="p-1.5 rounded-xl bg-white/90 hover:bg-white text-slate-700 border border-slate-200 shadow-2xs transition-colors cursor-pointer"
            title="Zoom avant"
          >
            <ZoomIn className="size-3.5" />
          </button>

          <button
            onClick={() => setZoomLevel((z) => Math.min(5.6, z + 0.4))}
            className="p-1.5 rounded-xl bg-white/90 hover:bg-white text-slate-700 border border-slate-200 shadow-2xs transition-colors cursor-pointer"
            title="Zoom arrière"
          >
            <ZoomOut className="size-3.5" />
          </button>

          <button
            onClick={() => setIsRotating((r) => !r)}
            className={`p-1.5 rounded-xl border shadow-2xs transition-colors cursor-pointer ${
              isRotating
                ? 'bg-blue-50 text-blue-600 border-blue-200'
                : 'bg-white/90 text-slate-700 border-slate-200'
            }`}
            title={isRotating ? 'Arrêter la rotation' : 'Activer la rotation'}
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
