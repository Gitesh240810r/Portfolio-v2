import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export type ThemeMode = 'dark' | 'light';

interface SceneCanvasProps {
  themeMode: ThemeMode;
  hoverAccentColor: number | null;
}

const STAR_COUNT = 720;
const Z_FAR = -65;
const Z_NEAR = 8;

export function SceneCanvas({ themeMode, hoverAccentColor }: SceneCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const paletteRef = useRef({
    isLight: themeMode === 'light',
    head: new THREE.Color(themeMode === 'light' ? 0x0f172a : 0xffffff),
    tail: new THREE.Color(themeMode === 'light' ? 0x2563eb : 0x3b82f6),
    hoverBoost: false,
  });

  useEffect(() => {
    const isLight = themeMode === 'light';
    paletteRef.current.isLight = isLight;
    paletteRef.current.head.setHex(isLight ? 0x1e293b : 0xf8fafc);

    if (hoverAccentColor !== null) {
      paletteRef.current.tail.setHex(hoverAccentColor);
      paletteRef.current.hoverBoost = true;
    } else {
      paletteRef.current.tail.setHex(isLight ? 0x2563eb : 0x60a5fa);
      paletteRef.current.hoverBoost = false;
    }
  }, [themeMode, hoverAccentColor]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      62,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      120
    );
    camera.position.set(0, 0, 10);

    // Star Wars hyperspace streak data
    const positions = new Float32Array(STAR_COUNT * 2 * 3);
    const colors = new Float32Array(STAR_COUNT * 2 * 3);
    const starX = new Float32Array(STAR_COUNT);
    const starY = new Float32Array(STAR_COUNT);
    const starZ = new Float32Array(STAR_COUNT);
    const starSpeed = new Float32Array(STAR_COUNT);

    for (let i = 0; i < STAR_COUNT; i++) {
      // Radial tunnel distribution keeping direct center calm & legible
      const angle = Math.random() * Math.PI * 2;
      const radius = 2.0 + Math.pow(Math.random(), 0.72) * 19.5;
      starX[i] = Math.cos(angle) * radius;
      starY[i] = Math.sin(angle) * radius * 0.72;
      starZ[i] = Z_FAR + Math.random() * (Z_NEAR - Z_FAR);
      starSpeed[i] = 0.65 + Math.random() * 0.85;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: themeMode === 'light' ? 0.42 : 0.78,
    });

    const warpLines = new THREE.LineSegments(geometry, material);
    scene.add(warpLines);

    // Subtle secondary ambient deep-space dust dots for layered 3D parallax
    const dustCount = 240;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 42;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 28;
      dustPos[i * 3 + 2] = Z_FAR + Math.random() * 60;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.08,
      color: paletteRef.current.tail,
      transparent: true,
      opacity: themeMode === 'light' ? 0.25 : 0.4,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    const handlePointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleScroll = () => {
      const y = window.scrollY;
      const dy = Math.abs(y - lastScrollY);
      lastScrollY = y;
      scrollVelocity = Math.min(2.8, scrollVelocity + dy * 0.015);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const currentHead = paletteRef.current.head.clone();
    const currentTail = paletteRef.current.tail.clone();
    const fadeTail = new THREE.Color();

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const motionFactor = prefersReducedMotion ? 0.12 : 1.0;

      const lerpSpeed = Math.min(1, delta * 4.5);
      currentHead.lerp(paletteRef.current.head, lerpSpeed);
      currentTail.lerp(paletteRef.current.tail, lerpSpeed);

      const targetLineOpacity = paletteRef.current.isLight ? 0.42 : 0.78;
      material.opacity += (targetLineOpacity - material.opacity) * lerpSpeed;
      dustMat.color.copy(currentTail);
      dustMat.opacity = paletteRef.current.isLight ? 0.24 : 0.42;

      scrollVelocity = Math.max(0, scrollVelocity - delta * 2.4);
      const hoverWarp = paletteRef.current.hoverBoost ? 0.65 : 0;
      const warpIntensity = (1.0 + scrollVelocity * 1.9 + hoverWarp) * motionFactor;

      const baseSpeed = 14.5 * warpIntensity;
      const streakLength = (1.1 + scrollVelocity * 2.6 + hoverWarp * 1.4) * motionFactor;

      const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
      const colAttr = geometry.getAttribute('color') as THREE.BufferAttribute;
      const posArr = posAttr.array as Float32Array;
      const colArr = colAttr.array as Float32Array;

      for (let i = 0; i < STAR_COUNT; i++) {
        starZ[i] += baseSpeed * starSpeed[i] * delta;
        if (starZ[i] > Z_NEAR) {
          starZ[i] = Z_FAR + Math.random() * 6;
          const angle = Math.random() * Math.PI * 2;
          const radius = 2.0 + Math.pow(Math.random(), 0.72) * 19.5;
          starX[i] = Math.cos(angle) * radius;
          starY[i] = Math.sin(angle) * radius * 0.72;
        }

        const zHead = starZ[i];
        const zTail = zHead - streakLength * starSpeed[i];

        const idx = i * 6;
        posArr[idx] = starX[i];
        posArr[idx + 1] = starY[i];
        posArr[idx + 2] = zHead;

        posArr[idx + 3] = starX[i];
        posArr[idx + 4] = starY[i];
        posArr[idx + 5] = zTail;

        // Distance fade near far horizon
        const depthAlpha = Math.min(1, Math.max(0.08, (zHead - Z_FAR) / 28));
        fadeTail.copy(currentTail).multiplyScalar(depthAlpha * 0.65);

        colArr[idx] = currentHead.r * depthAlpha;
        colArr[idx + 1] = currentHead.g * depthAlpha;
        colArr[idx + 2] = currentHead.b * depthAlpha;

        colArr[idx + 3] = fadeTail.r;
        colArr[idx + 4] = fadeTail.g;
        colArr[idx + 5] = fadeTail.b;
      }

      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;

      pointer.x += (pointer.targetX - pointer.x) * 0.055;
      pointer.y += (pointer.targetY - pointer.y) * 0.055;

      // Subtle starship banking & pointer parallax
      camera.position.x += (pointer.x * 0.9 - camera.position.x) * 0.04;
      camera.position.y += (pointer.y * 0.55 - camera.position.y) * 0.04;
      camera.rotation.z = -pointer.x * 0.03;
      camera.lookAt(pointer.x * 0.3, pointer.y * 0.2, -25);

      dustPoints.rotation.z += delta * 0.015 * motionFactor;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      geometry.dispose();
      material.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          background: themeMode === 'light' ? '#f4f3ef' : '#05070e',
        }}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
