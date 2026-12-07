"use client";
import React, { useEffect, useRef } from "react";
import * as THREE from "three";

const PARTICLE_COUNT = 2000;

function createParticlePositions(): Float32Array {
  const pos = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 10;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 10;
  }
  return pos;
}

export default function Scene() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      // Gracefully keep CSS gradient backdrop if WebGL is unavailable
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog("#090d16", 8, 22);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 10);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambientLight);

    // NeuralGrid group
    const group = new THREE.Group();
    scene.add(group);

    // 1. Wireframe cube
    const boxGeometry = new THREE.BoxGeometry(3.8, 3.8, 3.8);
    const boxMaterial = new THREE.MeshBasicMaterial({
      color: "#38bdf8",
      wireframe: true,
      transparent: true,
      opacity: 0.055,
    });
    const boxMesh = new THREE.Mesh(boxGeometry, boxMaterial);
    group.add(boxMesh);

    // 2. 2,000 additive particles
    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(createParticlePositions(), 3),
    );
    const pointsMaterial = new THREE.PointsMaterial({
      color: "#7dd3fc",
      size: 0.032,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(pointsGeometry, pointsMaterial);
    group.add(points);

    // 3. Soft center core sphere + subtle point light
    const coreGeometry = new THREE.SphereGeometry(0.09, 16, 16);
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: "#38bdf8",
      transparent: true,
      opacity: 0.4,
    });
    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    const coreLight = new THREE.PointLight("#38bdf8", 1.4, 5);
    coreMesh.add(coreLight);
    group.add(coreMesh);

    // Mouse parallax target (-1 to +1)
    const mouse = { x: 0, y: 0 };
    const handleMouseMove = (event: MouseEvent) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const handleResize = () => {
      const nextWidth = container.clientWidth || window.innerWidth;
      const nextHeight = container.clientHeight || window.innerHeight;
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(nextWidth, nextHeight);
    };
    window.addEventListener("resize", handleResize);

    // Canonical Three.js r183+ Timer (replaces deprecated THREE.Clock)
    const timer = new THREE.Timer();
    timer.connect(document);

    let animationFrameId = 0;
    const animate = (timestamp?: number) => {
      animationFrameId = window.requestAnimationFrame(animate);
      timer.update(timestamp);

      const delta = Math.min(timer.getDelta(), 0.1);
      const elapsed = timer.getElapsed();
      const damp = 1 - Math.exp(-3 * delta);

      const targetRotX = -mouse.y * 0.6;
      const targetRotY = mouse.x * 0.6;
      const targetPosX = mouse.x * 1.2;
      const targetPosY = mouse.y * 1.2;

      group.rotation.x = THREE.MathUtils.lerp(
        group.rotation.x,
        targetRotX,
        damp,
      );
      group.rotation.y = THREE.MathUtils.lerp(
        group.rotation.y,
        targetRotY,
        damp,
      );
      group.position.x = THREE.MathUtils.lerp(
        group.position.x,
        targetPosX,
        damp,
      );
      group.position.y = THREE.MathUtils.lerp(
        group.position.y,
        targetPosY,
        damp,
      );

      points.rotation.y = elapsed * 0.05;
      boxMesh.rotation.y = elapsed * 0.1;
      boxMesh.rotation.z = Math.sin(elapsed * 0.5) * 0.1;

      renderer.render(scene, camera);
    };

    animationFrameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);

      timer.dispose();
      boxGeometry.dispose();
      boxMaterial.dispose();
      pointsGeometry.dispose();
      pointsMaterial.dispose();
      coreGeometry.dispose();
      coreMaterial.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="fixed inset-0 -z-10 h-full w-full bg-[#090d16] bg-linear-to-br from-[#090d16] via-[#0b1220] to-[#0f172a]"
    />
  );
}
