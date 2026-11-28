'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface Interactive3DPillProps {
  colorA?: number; // Primary capsule/tablet color
  colorB?: number; // Secondary color
  shape?: 'capsule' | 'tablet' | 'effervescent';
  label?: string;
  dosage?: string;
  className?: string;
}

export default function Interactive3DPill({
  colorA = 0x0284c7, // Sky blue
  colorB = 0xffffff, // White
  shape = 'capsule',
  label = 'RACIPER',
  dosage = '20 mg',
  className = '',
}: Interactive3DPillProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let animationFrameId: number;
    let width = container.clientWidth || 220;
    let height = container.clientHeight || 200;

    // 1. Scene
    const scene = new THREE.Scene();

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
    camera.position.set(0, 0, 4.2);

    // 3. Renderer with transparency and high physical rendering quality
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    // 4. Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.8);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
    rimLight.position.set(-4, -2, -3);
    scene.add(rimLight);

    // 5. 3D Pill Geometry & Mesh
    const pillGroup = new THREE.Group();
    scene.add(pillGroup);

    // Create Pill Capsule or Tablet
    if (shape === 'tablet' || shape === 'effervescent') {
      // Cylinder flat tablet with rounded edges
      const tabletGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.35, 48);
      const tabletMat = new THREE.MeshPhysicalMaterial({
        color: colorA,
        roughness: 0.25,
        metalness: 0.05,
        clearcoat: 0.6,
        clearcoatRoughness: 0.15,
      });
      const tabletMesh = new THREE.Mesh(tabletGeo, tabletMat);
      tabletMesh.rotation.x = Math.PI / 3;
      pillGroup.add(tabletMesh);

      // Score line across tablet
      const lineGeo = new THREE.BoxGeometry(1.6, 0.02, 0.06);
      const lineMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 });
      const lineMesh = new THREE.Mesh(lineGeo, lineMat);
      lineMesh.position.y = 0.18;
      tabletMesh.add(lineMesh);
    } else {
      // Bi-color Gastro-Resistant Capsule
      // Top Half
      const topGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.55, 36);
      const topSphereGeo = new THREE.SphereGeometry(0.48, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2);
      
      const matA = new THREE.MeshPhysicalMaterial({
        color: colorA,
        roughness: 0.15,
        metalness: 0.05,
        clearcoat: 0.8,
        clearcoatRoughness: 0.1,
        transmission: 0.15, // Subtle translucent gel look
      });

      const matB = new THREE.MeshPhysicalMaterial({
        color: colorB,
        roughness: 0.18,
        metalness: 0.02,
        clearcoat: 0.7,
        clearcoatRoughness: 0.15,
      });

      const topCyl = new THREE.Mesh(topGeo, matA);
      topCyl.position.y = 0.275;

      const topDome = new THREE.Mesh(topSphereGeo, matA);
      topDome.position.y = 0.55;

      // Bottom Half
      const bottomCyl = new THREE.Mesh(topGeo, matB);
      bottomCyl.position.y = -0.275;

      const bottomDome = new THREE.Mesh(topSphereGeo, matB);
      bottomDome.rotation.x = Math.PI;
      bottomDome.position.y = -0.55;

      // Join ring band
      const ringGeo = new THREE.TorusGeometry(0.485, 0.025, 16, 36);
      const ringMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.3, roughness: 0.2 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;

      pillGroup.add(topCyl, topDome, bottomCyl, bottomDome, ring);
    }

    // Default rotation angle for beauty shot
    pillGroup.rotation.z = Math.PI / 6;
    pillGroup.rotation.y = Math.PI / 5;

    // 6. Interactive Drag & Spin Controls
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let targetRotationX = pillGroup.rotation.x;
    let targetRotationY = pillGroup.rotation.y;
    let autoRotateSpeed = 0.008;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      setIsInteracting(true);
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
      setTimeout(() => setIsInteracting(false), 800);
    };

    // Touch Support for Mobile
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        setIsInteracting(true);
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
      setTimeout(() => setIsInteracting(false), 800);
    };

    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);

    // 7. Animation Loop with smooth floating
    let clock = new THREE.Clock();
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth interpolation to target rotation
      pillGroup.rotation.x += (targetRotationX - pillGroup.rotation.x) * 0.1;
      pillGroup.rotation.y += (targetRotationY - pillGroup.rotation.y) * 0.1;

      // Auto-rotation when not user-dragging
      if (!isDragging) {
        targetRotationY += autoRotateSpeed;
        // Subtle vertical floating breath
        pillGroup.position.y = Math.sin(elapsedTime * 1.8) * 0.07;
      }

      renderer.render(scene, camera);
    };

    animate();

    // Resize observer
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      width = container.clientWidth || 220;
      height = container.clientHeight || 200;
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

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative rounded-3xl overflow-hidden flex flex-col items-center justify-center select-none cursor-grab active:cursor-grabbing ${className}`}
    >
      {/* 3D Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Floating 3D Interaction Hint Badge */}
      <div className="absolute bottom-2 inset-x-2 flex items-center justify-between pointer-events-none px-2">
        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold bg-white/80 backdrop-blur-xs px-2 py-0.5 rounded-full border border-slate-200/60 shadow-2xs">
          3D • Tournez à 360°
        </span>
        <span className="text-[10px] font-bold text-blue-600 bg-blue-50/90 backdrop-blur-xs px-2 py-0.5 rounded-full border border-blue-200/60 shadow-2xs">
          {dosage}
        </span>
      </div>
    </div>
  );
}
