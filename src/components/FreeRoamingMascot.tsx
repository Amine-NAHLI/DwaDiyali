'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three-stdlib';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Sparkles, Mic } from 'lucide-react';
import { MascotMood, SupportedLanguage } from '@/types/medication';
import { audioManager } from '@/lib/audio';

export type MascotScreenPosition = 'center' | 'left' | 'right' | 'top-right' | 'bottom-right' | 'floating-side';

interface FreeRoamingMascotProps {
  visible?: boolean;
  position?: MascotScreenPosition;
  mood?: MascotMood;
  speechText?: string | null;
  language?: SupportedLanguage;
  autoSpeak?: boolean;
  embedded?: boolean;
  showBubble?: boolean;
  className?: string;
}

export default function FreeRoamingMascot({
  visible = true,
  position = 'center',
  mood = 'happy',
  speechText = null,
  language = 'darija',
  autoSpeak = true,
  embedded = false,
  showBubble = true,
  className = '',
}: FreeRoamingMascotProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);

  // Three.js internal references
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const shadowMeshRef = useRef<THREE.Mesh | null>(null);

  // Position interpolation
  const currentPos = useRef(new THREE.Vector3(0, 0, 0));
  const targetPos = useRef(new THREE.Vector3(0, 0, 0));
  const pointerPos = useRef({ x: 0, y: 0 });

  // Map screen position to 3D coordinate targets dynamically using camera FOV and screen aspect
  const getCoordinatesForPosition = (pos: MascotScreenPosition, width: number, height: number): THREE.Vector3 => {
    const isMobile = width < 768;
    const isTablet = width >= 768 && width < 1024;
    const aspect = width / (height || 1);
    // Camera fov is 40 deg, distance is 5.0
    const vHalfHeight = Math.tan(THREE.MathUtils.degToRad(20)) * 5.0; // ~1.82
    const vHalfWidth = vHalfHeight * aspect;

    switch (pos) {
      case 'center':
        return new THREE.Vector3(0, isMobile ? 0.3 : 0.05, 0);

      case 'left':
        if (isMobile) {
          return new THREE.Vector3(0, 1.1, 0);
        }
        if (isTablet) {
          return new THREE.Vector3(Math.max(-vHalfWidth + 0.7, -1.7), 0.15, 0);
        }
        // Desktop: place firmly in the left column space
        return new THREE.Vector3(Math.max(-vHalfWidth * 0.62, -vHalfWidth + 0.8), 0.1, 0);

      case 'right':
        if (isMobile) {
          // On mobile, keep above content
          return new THREE.Vector3(0, 1.1, 0);
        }
        if (isTablet) {
          return new THREE.Vector3(Math.min(vHalfWidth - 0.7, 1.7), 0.15, 0);
        }
        // Desktop: place firmly in the right column space (no overlap with left cards)
        return new THREE.Vector3(Math.min(vHalfWidth * 0.62, vHalfWidth - 0.8), 0.1, 0);

      case 'floating-side':
        if (isMobile) {
          return new THREE.Vector3(0.7, 1.1, 0);
        }
        return new THREE.Vector3(Math.min(vHalfWidth * 0.68, vHalfWidth - 0.75), 0.05, 0);

      case 'top-right':
        return new THREE.Vector3(
          Math.min(vHalfWidth - 0.65, 1.8),
          Math.min(vHalfHeight - 0.6, 1.0),
          -0.2
        );

      case 'bottom-right':
        return new THREE.Vector3(
          Math.min(vHalfWidth - 0.65, 1.8),
          Math.max(-vHalfHeight + 0.7, -0.9),
          0
        );

      default:
        return new THREE.Vector3(0, 0, 0);
    }
  };

  // Subscribe to audioManager global state for Dr. Pilly's mouth/body animation
  useEffect(() => {
    return audioManager.subscribeState((speaking) => {
      setIsSpeaking(speaking);
    });
  }, []);

  // When speechText changes and autoSpeak is true, play the speech cleanly
  useEffect(() => {
    if (!visible || !speechText || isMuted || !autoSpeak) return;

    audioManager.speak(speechText, language, 1.0);
  }, [speechText, language, isMuted, visible, autoSpeak]);

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      if (speechText) {
        audioManager.speak(speechText, language);
      }
    } else {
      setIsMuted(true);
      audioManager.stop();
    }
  };

  // Setup Three.js full transparent canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.0);
    cameraRef.current = camera;

    // 3. Renderer with full transparency
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    // 4. Soft Studio Lighting (Daylight clinical medical look)
    const ambientLight = new THREE.AmbientLight(0xffffff, 2.2);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(4, 6, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 1.0);
    fillLight.position.set(-4, 2, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.8);
    rimLight.position.set(0, -3, -3);
    scene.add(rimLight);

    // 5. Subtle Floating Soft Shadow beneath mascot
    const shadowGeo = new THREE.CircleGeometry(0.55, 32);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0.15,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -0.95;
    scene.add(shadowMesh);
    shadowMeshRef.current = shadowMesh;

    // 6. Load GLTF Mascot Model (public/models/mascot.glb)
    const loader = new GLTFLoader();
    loader.load(
      '/models/mascot.glb',
      (gltf) => {
        const root = gltf.scene;

        // Create an anchor group as the pivot root to keep centering persistent
        const anchorGroup = new THREE.Group();

        const box = new THREE.Box3().setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;

        // Adapted human-friendly companion scale (not towering over text/cards)
        const scale = 1.15 / maxDim;
        root.scale.set(scale, scale, scale);

        // Center root exactly inside anchorGroup so (0,0,0) is Dr. Pilly's geometric center
        root.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
        anchorGroup.add(root);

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

        scene.add(anchorGroup);
        modelRef.current = anchorGroup;
        setModelLoaded(true);
      },
      undefined,
      (err) => {
        console.warn('Fallback procedural mascot in free roaming mode:', err);
        const proc = buildProceduralDrPilly();
        modelRef.current = proc;
        scene.add(proc);
        setModelLoaded(true);
      }
    );

    // 7. Mouse/Touch Move listener for gaze
    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      const x = (clientX / window.innerWidth) * 2 - 1;
      const y = -(clientY / window.innerHeight) * 2 + 1;
      pointerPos.current = { x, y };
    };

    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('touchmove', handlePointerMove);

    // 8. Resize Handler
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // 9. Free-Roaming Flight & Hover Animation Loop
    const clock = new THREE.Clock();
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      if (mixerRef.current) {
        mixerRef.current.update(delta);
      }

      // Smoothly travel to target position (flight lerp)
      currentPos.current.lerp(targetPos.current, 0.045);

      if (modelRef.current) {
        // Natural multi-frequency organic roaming (completely flexible, not fixed in one spot)
        const roamX = Math.sin(time * 0.9) * 0.22 + Math.cos(time * 0.45) * 0.14;
        const roamY = Math.cos(time * 0.8) * 0.18 + Math.sin(time * 0.35) * 0.10;

        // Gentle cursor attraction / follow (floats flexibly with mouse pointer across the screen)
        const cursorFollowX = pointerPos.current.x * 0.45;
        const cursorFollowY = pointerPos.current.y * 0.35;

        modelRef.current.position.x = currentPos.current.x + roamX + cursorFollowX;
        modelRef.current.position.y = currentPos.current.y + roamY + cursorFollowY;
        modelRef.current.position.z = currentPos.current.z + Math.sin(time * 0.5) * 0.08;

        // Smooth bank / roll into movement direction
        const deltaX = cursorFollowX + roamX;
        const targetRoll = -deltaX * 0.35;
        modelRef.current.rotation.z += (targetRoll - modelRef.current.rotation.z) * 0.07;

        // Gaze / head orientation towards pointer
        const targetRotY = pointerPos.current.x * 0.42;
        const targetRotX = -pointerPos.current.y * 0.22;
        modelRef.current.rotation.y += (targetRotY - modelRef.current.rotation.y) * 0.07;
        modelRef.current.rotation.x += (targetRotX - modelRef.current.rotation.x) * 0.07;

        // Gentle head bob when speaking
        if (isSpeaking) {
          modelRef.current.position.y += Math.sin(time * 12) * 0.025;
        }

        // Shadow follows beneath mascot
        if (shadowMeshRef.current) {
          shadowMeshRef.current.position.x = modelRef.current.position.x;
          shadowMeshRef.current.position.y = modelRef.current.position.y - 0.65;
          shadowMeshRef.current.position.z = modelRef.current.position.z;

          const shadowScale = 0.85 - roamY * 0.3;
          shadowMeshRef.current.scale.set(shadowScale, shadowScale, 1);
        }

        // Track 2D head position in real time so speech bubble emerges from and moves with Dr. Pilly's head
        if (container && camera) {
          const head3D = new THREE.Vector3(
            modelRef.current.position.x,
            modelRef.current.position.y + 0.65,
            modelRef.current.position.z
          );
          head3D.project(camera);

          const w = container.clientWidth || window.innerWidth;
          const h = container.clientHeight || window.innerHeight;
          const px = ((head3D.x + 1) / 2) * w;
          const py = ((-head3D.y + 1) / 2) * h;

          if (bubbleRef.current) {
            bubbleRef.current.style.left = `${px}px`;
            bubbleRef.current.style.top = `${py}px`;
          }
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      renderer.dispose();
    };
  }, []);

  // Update target coordinates whenever position, embedded or visibility changes
  useEffect(() => {
    if (!containerRef.current) return;
    const w = containerRef.current.clientWidth || window.innerWidth;
    const h = containerRef.current.clientHeight || window.innerHeight;

    if (!visible) {
      // Offscreen right or bottom
      targetPos.current.set(4.5, -2, 0);
    } else if (embedded) {
      targetPos.current.set(0, 0, 0);
    } else {
      targetPos.current = getCoordinatesForPosition(position, w, h);
    }
  }, [position, visible, embedded]);

  return (
    <div
      ref={containerRef}
      className={`${
        embedded
          ? 'relative w-full h-[260px] sm:h-[290px] pointer-events-auto'
          : 'fixed inset-0 pointer-events-none z-30 overflow-hidden'
      } ${className}`}
    >
      {/* 3D WebGL Canvas spanning the screen or container */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Dynamic Head-Attached Speech Bubble: ONLY appears when Dr. Pilly is speaking and showBubble is true */}
      <AnimatePresence>
        {visible && showBubble && isSpeaking && speechText && (
          <motion.div
            ref={bubbleRef}
            initial={{ opacity: 0, scale: 0.35, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.45, y: 10 }}
            transition={{ type: 'spring', damping: 22, stiffness: 300 }}
            className="pointer-events-auto absolute z-40 -translate-x-1/2 -translate-y-[108%] w-[290px] sm:w-[330px]"
            style={{
              left: '50%',
              top: '25%',
              filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.10))',
            }}
          >
            <div className="relative bg-white rounded-2xl p-4 sm:p-4.5 border border-slate-200/90 shadow-sm text-slate-800">
              {/* Comic pointer tail emerging directly from Dr. Pilly's head */}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-b border-r border-slate-200/90 transform rotate-45" />

              {/* Header row */}
              <div className="flex items-center justify-between gap-2 mb-2 relative z-10">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-blue-600 animate-pulse" />
                  <span className="text-xs font-bold text-slate-900">Dr. Pilly</span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                    {language.toUpperCase()}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      if (speechText) {
                        audioManager.speak(speechText, language);
                      }
                    }}
                    className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-semibold transition-colors flex items-center gap-1 shadow-2xs cursor-pointer"
                    title={
                      language === 'en'
                        ? 'Listen again to Dr. Pilly'
                        : language === 'ar'
                        ? 'إعادة الاستماع للدكتور بيلي'
                        : language === 'darija'
                        ? 'عاود سمع للدكتور بيلي'
                        : 'Réécouter Dr. Pilly'
                    }
                  >
                    <Volume2 className="size-3" />
                    <span>
                      {language === 'en'
                        ? 'Listen again'
                        : language === 'ar'
                        ? 'إعادة الاستماع'
                        : language === 'darija'
                        ? 'عاود سمع'
                        : 'Réécouter'}
                    </span>
                  </button>

                  <button
                    onClick={toggleMute}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                    title={isMuted ? 'Activer la voix' : 'Couper la voix'}
                  >
                    {isMuted ? (
                      <VolumeX className="size-3.5 text-rose-600" />
                    ) : (
                      <Volume2 className="size-3.5 text-slate-500" />
                    )}
                  </button>
                </div>
              </div>

              {/* Text & Circular mic button */}
              <div className="flex items-end justify-between gap-3 mt-1.5 relative z-10">
                <p className="text-xs sm:text-sm font-medium text-slate-800 leading-relaxed text-pretty flex-1">
                  "{speechText}"
                </p>
                <div className="size-8 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Mic className="size-3.5" />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Procedural mascot fallback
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

  return group;
}
