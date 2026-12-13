import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createAssetModel } from '../three/modelBuilders';

export default function ThreeAssetViewer({
  item,
  renderMode = 'tactical',
  autoRotate = true,
  height = 380
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !item) return undefined;

    const width = el.clientWidth || 520;
    const h = height;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(
      renderMode === 'nvg' ? 0x0b2619 : renderMode === 'hologram' ? 0xf0f7f3 : 0xf6faf7
    );

    const camera = new THREE.PerspectiveCamera(42, width / h, 0.1, 120);
    let radius = 8.4;
    let theta = 0.72;
    let phi = 1.06;

    const updateCamera = () => {
      camera.position.set(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi) + 0.9,
        radius * Math.sin(phi) * Math.sin(theta)
      );
      camera.lookAt(0, 0.95, 0);
    };
    updateCamera();

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    el.replaceChildren(renderer.domElement);

    // Clean Studio Hangar Lighting (Green & White CAD look)
    scene.add(new THREE.AmbientLight(0xffffff, renderMode === 'nvg' ? 0.9 : 1.05));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(8, 12, 7);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x146c43, 0.75);
    rimLight.position.set(-9, 6, -8);
    scene.add(rimLight);

    // Hangar floor grid + platform ring
    const gridColor = renderMode === 'nvg' ? 0x22c55e : 0x0f4c31;
    const subGridColor = renderMode === 'nvg' ? 0x14532d : 0xd0e2d8;
    const grid = new THREE.GridHelper(18, 22, gridColor, subGridColor);
    scene.add(grid);

    const ringGeo = new THREE.RingGeometry(2.7, 2.86, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: renderMode === 'nvg' ? 0x4ade80 : 0x0f4c31,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.4
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.015;
    scene.add(ring);

    // Build 3D Model
    const built = createAssetModel(item, renderMode);
    scene.add(built.group);

    // Interactive Drag-to-Orbit & Scroll-to-Zoom
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      theta -= dx * 0.01;
      phi = Math.max(0.32, Math.min(1.48, phi - dy * 0.008));
      updateCamera();
    };
    const onUp = () => { dragging = false; };
    const onWheel = (e) => {
      e.preventDefault();
      radius = Math.max(4.2, Math.min(15, radius + e.deltaY * 0.005));
      updateCamera();
    };

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      const nw = el.clientWidth || width;
      camera.aspect = nw / h;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      animId = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      if (autoRotate && !dragging) {
        theta += 0.0055;
        updateCamera();
      }
      if (built.animate) built.animate(t);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [item, renderMode, autoRotate, height]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height,
        borderRadius: 10,
        overflow: 'hidden',
        border: '1px solid var(--border-bright)'
      }}
    />
  );
}
