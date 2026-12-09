import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { ArtifactShape } from '../data/portfolio';

interface ArtifactInspectorProps {
  shape: ArtifactShape;
  accentColor: number;
  wireframe: boolean;
}

export function ArtifactInspector({ shape, accentColor, wireframe }: ArtifactInspectorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const wireframeRef = useRef(wireframe);
  const [fallback, setFallback] = useState(false);

  wireframeRef.current = wireframe;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFallback(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    );
    camera.position.set(0, 0, 4.6);

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(3, 4, 4);
    scene.add(keyLight);

    const accentLight = new THREE.PointLight(accentColor, 14, 15);
    accentLight.position.set(-3, -2, 3);
    scene.add(accentLight);

    const root = new THREE.Group();
    scene.add(root);

    const primaryMat = new THREE.MeshStandardMaterial({
      color: 0x161d2e,
      emissive: accentColor,
      emissiveIntensity: 0.25,
      metalness: 0.85,
      roughness: 0.2,
      wireframe,
    });

    const accentMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.4,
      metalness: 0.75,
      roughness: 0.18,
      wireframe,
    });

    const geometries: THREE.BufferGeometry[] = [];

    if (shape === 'torus-knot') {
      const geo = new THREE.TorusKnotGeometry(0.95, 0.28, 160, 28, 2, 3);
      geometries.push(geo);
      root.add(new THREE.Mesh(geo, primaryMat));
      const ringGeo = new THREE.TorusGeometry(1.55, 0.025, 16, 100);
      geometries.push(ringGeo);
      const ring = new THREE.Mesh(ringGeo, accentMat);
      ring.rotation.x = Math.PI * 0.4;
      root.add(ring);
    } else if (shape === 'icosahedron') {
      const outerGeo = new THREE.IcosahedronGeometry(1.22, 1);
      const innerGeo = new THREE.OctahedronGeometry(0.68, 0);
      geometries.push(outerGeo, innerGeo);
      const outer = new THREE.Mesh(outerGeo, primaryMat);
      const inner = new THREE.Mesh(innerGeo, accentMat);
      root.add(outer, inner);
    } else if (shape === 'orbital-prism') {
      const coreGeo = new THREE.OctahedronGeometry(0.82, 0);
      geometries.push(coreGeo);
      root.add(new THREE.Mesh(coreGeo, accentMat));
      for (let i = 0; i < 3; i++) {
        const rGeo = new THREE.TorusGeometry(1.18 + i * 0.22, 0.03, 14, 96);
        geometries.push(rGeo);
        const rMesh = new THREE.Mesh(rGeo, primaryMat);
        rMesh.rotation.x = i * 0.85;
        rMesh.rotation.y = i * 0.55;
        root.add(rMesh);
      }
    } else {
      // helix-lattice
      const sphereGeo = new THREE.SphereGeometry(0.11, 16, 16);
      geometries.push(sphereGeo);
      for (let i = 0; i < 18; i++) {
        const t = (i / 17) * Math.PI * 3.2 - Math.PI * 1.6;
        const y = (i / 17 - 0.5) * 2.2;
        const n1 = new THREE.Mesh(sphereGeo, accentMat);
        n1.position.set(Math.cos(t) * 0.78, y, Math.sin(t) * 0.78);
        const n2 = new THREE.Mesh(sphereGeo, primaryMat);
        n2.position.set(Math.cos(t + Math.PI) * 0.78, y, Math.sin(t + Math.PI) * 0.78);
        root.add(n1, n2);
      }
    }

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let rotX = 0.2;
    let rotY = 0.3;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.012;
      rotX += (e.clientY - lastY) * 0.012;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    const el = renderer.domElement;
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(container.clientHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.elapsedTime;
      primaryMat.wireframe = wireframeRef.current;
      accentMat.wireframe = wireframeRef.current;

      if (!dragging) {
        rotY += 0.006;
      }
      root.rotation.y = rotY;
      root.rotation.x = rotX + Math.sin(t * 0.9) * 0.08;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      geometries.forEach((g) => g.dispose());
      primaryMat.dispose();
      accentMat.dispose();
      renderer.dispose();
      if (el.parentNode === container) {
        container.removeChild(el);
      }
    };
  }, [shape, accentColor]);

  if (fallback) {
    return (
      <div
        style={{
          height: '260px',
          display: 'grid',
          placeItems: 'center',
          color: 'var(--text-secondary)',
          fontSize: '0.85rem',
        }}
      >
        Interactive 3D preview unavailable in software-only mode.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      title="Drag to inspect 3D artifact"
      style={{
        width: '100%',
        height: '270px',
        cursor: 'grab',
        borderRadius: '16px',
        background:
          'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.06), rgba(5,7,12,0.92))',
        border: '1px solid var(--border-subtle)',
        overflow: 'hidden',
      }}
    />
  );
}
