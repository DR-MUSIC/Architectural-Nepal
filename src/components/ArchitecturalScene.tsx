/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { CameraPreset, LightingConfig, TimeOfDay } from "../types";

interface ArchitecturalSceneProps {
  selectedId: string;
  lighting: LightingConfig;
  cameraPreset: CameraPreset;
  timeOfDay: TimeOfDay;
  laserColor?: "cyan" | "gold" | "coral";
  pulseTrigger?: number;
}

export default function ArchitecturalScene({
  selectedId,
  lighting,
  cameraPreset,
  timeOfDay,
  laserColor = "cyan",
  pulseTrigger = 0,
}: ArchitecturalSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Core energy pulse flare states
  const pulseIntensityRef = useRef(0);

  // Sound States
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const droneNodeRef = useRef<OscillatorNode | null>(null);
  const droneGainRef = useRef<GainNode | null>(null);

  // ThreeJS References
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const activeModelGroupRef = useRef<THREE.Group | null>(null);
  const particleGroupRef = useRef<THREE.Points | null>(null);
  const pointLightsRef = useRef<THREE.PointLight[]>([]);

  // Lighting References
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);

  // Interaction States
  const mouseRef = useRef({ x: 0, y: 0, isDragging: false });
  const rotationRef = useRef({ targetY: 0, targetX: 0, currentY: 0, currentX: 0 });
  const zoomRef = useRef({ current: 14, target: 14 });

  // Camera Target Positioning
  const cameraTargetsRef = useRef({
    currentPos: new THREE.Vector3(12, 10, 12),
    targetPos: new THREE.Vector3(12, 10, 12),
    currentLook: new THREE.Vector3(0, 3.5, 0),
    targetLook: new THREE.Vector3(0, 3.5, 0),
  });

  // Observe pulseTrigger to ignite energetic scale and audio flare
  useEffect(() => {
    if (pulseTrigger > 0) {
      pulseIntensityRef.current = 1.0;

      if (soundEnabled) {
        // Trigger synthetic energetic sound frequency pluck
        try {
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioContextClass) {
            const ctx = new AudioContextClass();
            const osc = ctx.createOscillator();
            const gainNode = ctx.createGain();

            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(80, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.12);
            osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.7);

            gainNode.gain.setValueAtTime(0.001, ctx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.05);
            gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

            osc.connect(gainNode);
            gainNode.connect(ctx.destination);

            osc.start();
            osc.stop(ctx.currentTime + 0.9);
          }
        } catch (e) {
          console.warn("Wave Synthesis failed: ", e);
        }
      }
    }
  }, [pulseTrigger, soundEnabled]);

  // Track the Selected Architecture to trigger sweeps
  useEffect(() => {
    // Smoothly transition camera preset angles based on architecture & preset selection
    const targets = cameraTargetsRef.current;
    
    // Default centers for specific architectures
    let centerHeight = 3.5;
    if (selectedId === "nyatapola") centerHeight = 6.0;
    if (selectedId === "boudhanath") centerHeight = 4.0;
    if (selectedId === "mayadevi") centerHeight = 1.5;
    if (selectedId === "pashupatinath") centerHeight = 3.8;
    if (selectedId === "krishnamandir") centerHeight = 3.4;
    if (selectedId === "developer") centerHeight = 2.4;

    targets.targetLook.set(0, centerHeight, 0);

    switch (cameraPreset) {
      case "front":
        targets.targetPos.set(0, centerHeight + 1.5, zoomRef.current * 0.95);
        break;
      case "detail":
        targets.targetPos.set(-zoomRef.current * 0.4, centerHeight + 4.5, zoomRef.current * 0.5);
        break;
      case "top":
        targets.targetPos.set(0.1, zoomRef.current * 1.3, 0);
        break;
      case "closeUp":
        targets.targetPos.set(-zoomRef.current * 0.4, centerHeight - 1.2, zoomRef.current * 0.45);
        break;
      case "birdsEye":
        targets.targetPos.set(zoomRef.current * 0.9, centerHeight + 6.0, zoomRef.current * 0.9);
        break;
      default:
        targets.targetPos.set(zoomRef.current, centerHeight + 3.0, zoomRef.current);
    }

    // Play a gentle singing bowl bell if sound is enabled
    if (soundEnabled) {
      playTempleChime();
    }
  }, [cameraPreset, selectedId, soundEnabled]);

  // Handle live updates to light inputs
  useEffect(() => {
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = lighting.ambientIntensity;
      ambientLightRef.current.color.set(lighting.ambientColor);
    }
    if (sunLightRef.current) {
      sunLightRef.current.intensity = lighting.sunIntensity;
      sunLightRef.current.color.set(lighting.sunColor);
      sunLightRef.current.position.set(
        lighting.sunPosition[0],
        lighting.sunPosition[1],
        lighting.sunPosition[2]
      );
    }
    if (sceneRef.current) {
      sceneRef.current.fog = new THREE.FogExp2(lighting.fogColor, lighting.fogDensity);
    }
  }, [lighting]);

  // Audio setup & Toggle Web Audio API Synthesizers
  const toggleSound = () => {
    if (!audioCtxRef.current) {
      // Initialize audio context lazily
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        audioCtxRef.current = new AudioContextClass();
      }
    }

    const ctx = audioCtxRef.current;
    if (!ctx) return;

    if (ctx.state === "suspended") {
      ctx.resume();
    }

    if (!soundEnabled) {
      // Start Serene Tibetan Drone
      try {
        const droneOsc1 = ctx.createOscillator();
        const droneOsc2 = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        // Soft meditative frequencies
        droneOsc1.type = "sine";
        droneOsc1.frequency.setValueAtTime(108, ctx.currentTime); // Sacred G-note
        
        droneOsc2.type = "sine";
        droneOsc2.frequency.setValueAtTime(162, ctx.currentTime); // D Perfect Fifth
        
        gainNode.gain.setValueAtTime(0.0, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 2); // Slow rise

        droneOsc1.connect(gainNode);
        droneOsc2.connect(gainNode);
        gainNode.connect(ctx.destination);

        droneOsc1.start();
        droneOsc2.start();

        droneNodeRef.current = droneOsc1; // hold reference to switch off
        droneGainRef.current = gainNode;
        setSoundEnabled(true);
        playTempleChime();
      } catch (err) {
        console.warn("Could not start synth drone:", err);
      }
    } else {
      // Stop Drone
      if (droneGainRef.current) {
        droneGainRef.current.gain.setValueAtTime(0.12, ctx.currentTime);
        droneGainRef.current.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
      }
      setTimeout(() => {
        try {
          droneNodeRef.current?.stop();
        } catch {}
        setSoundEnabled(false);
      }, 900);
    }
  };

  // Synthesize a Singing Bowl sound procedurally
  const playTempleChime = () => {
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state === "suspended") return;

    const fundamental = 293.66; // D4 Note - calming, spiritual atmosphere
    const frequencies = [fundamental, fundamental * 1.5, fundamental * 2.0, fundamental * 2.61, fundamental * 3.14];
    const amplitudes = [0.15, 0.08, 0.05, 0.03, 0.01];

    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      
      // Detune slightly for realistic metallic resonance
      osc.detune.setValueAtTime((Math.random() - 0.5) * 8, ctx.currentTime);

      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(amplitudes[idx], ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 4.5); // long sustain

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 5);
    });
  };

  // Core ThreeJS Engine Setup
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = null; // transparent to allow Tailwind gradient background of container

    // Add Exp Fog for atmosphere
    scene.fog = new THREE.FogExp2(lighting.fogColor, lighting.fogDensity);

    // Camera setup
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 1000);
    cameraRef.current = camera;
    camera.position.set(12, 10, 12);

    // WebGL Renderer settings
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    rendererRef.current = renderer;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Resize handler
    const updateSize = () => {
      if (!containerRef.current) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    const resizeObserver = new ResizeObserver(() => updateSize());
    resizeObserver.observe(containerRef.current);
    updateSize();

    // Constant Lights Setup
    const ambientLight = new THREE.AmbientLight(lighting.ambientColor, lighting.ambientIntensity);
    scene.add(ambientLight);
    ambientLightRef.current = ambientLight;

    const sunLight = new THREE.DirectionalLight(lighting.sunColor, lighting.sunIntensity);
    sunLight.position.set(lighting.sunPosition[0], lighting.sunPosition[1], lighting.sunPosition[2]);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1048;
    sunLight.shadow.mapSize.height = 1048;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    sunLightRef.current = sunLight;

    // Subtle Ground Ring (Mandala Foundation)
    const baseGroup = new THREE.Group();
    scene.add(baseGroup);

    const foundationGeo = new THREE.RingGeometry(0.1, 6.0, 64);
    const foundationMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
    });
    const foundation = new THREE.Mesh(foundationGeo, foundationMat);
    foundation.rotation.x = -Math.PI / 2;
    foundation.receiveShadow = true;
    baseGroup.add(foundation);

    // Decorative grid rings
    for (let r = 1; r <= 3; r++) {
      const ringGeo = new THREE.RingGeometry(r * 1.8, r * 1.81, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xeab308,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide
      });
      const decorativeRing = new THREE.Mesh(ringGeo, ringMat);
      decorativeRing.rotation.x = -Math.PI / 2;
      decorativeRing.position.y = 0.01;
      baseGroup.add(decorativeRing);
    }

    // Motion Background Particles (Floating spiritual dust / incense smoke)
    const particleCount = 280;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const phases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount * 3; i += 3) {
      // Cylinder distribution
      const radius = Math.random() * 9.0;
      const angle = Math.random() * Math.PI * 2;
      positions[i] = Math.cos(angle) * radius;
      positions[i + 1] = Math.random() * 11.0;
      positions[i + 2] = Math.sin(angle) * radius;
      phases[i / 3] = Math.random() * Math.PI * 2;
    }

    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: 0xfacc15, // Golden particles
      size: 0.09,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);
    particleGroupRef.current = particles;

    // Active Model Container
    const activeModelGroup = new THREE.Group();
    scene.add(activeModelGroup);
    activeModelGroupRef.current = activeModelGroup;

    // Animation Ticking Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const renderLoop = () => {
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // 1. Particle Motion animation (rising slowly, waving like incense mist)
      if (particleGroupRef.current) {
        const positionsArr = particleGroupRef.current.geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < particleCount; i++) {
          const idx = i * 3;
          // Rise velocity
          positionsArr[idx + 1] += 0.018; 
          // Sway with sine
          positionsArr[idx] += Math.sin(time + phases[i]) * 0.003;
          
          // Recycle particles that fly too high
          if (positionsArr[idx + 1] > 10.0) {
            positionsArr[idx + 1] = 0;
            const radius = Math.random() * 8.0;
            const angle = Math.random() * Math.PI * 2;
            positionsArr[idx] = Math.cos(angle) * radius;
            positionsArr[idx + 2] = Math.sin(angle) * radius;
          }
        }
        particleGroupRef.current.geometry.attributes.position.needsUpdate = true;
      }

      // 2. Point lights glow flickering (butter lamps/candles inside structures)
      pointLightsRef.current.forEach((light, k) => {
        const baseIntensity = lighting.pointLightStrength;
        // Natural flickering noise using multiple waves
        light.intensity = Math.max(0, baseIntensity * 0.7 + Math.sin(time * 12 + k) * 0.25 * baseIntensity + Math.cos(time * 5 + k * 1.5) * 0.1 * baseIntensity);
      });

      // 3. Smooth Camera Preset Lerps
      const targets = cameraTargetsRef.current;
      targets.currentPos.lerp(targets.targetPos, 0.045);
      targets.currentLook.lerp(targets.targetLook, 0.04);
      
      // Store current rotation logic
      rotationRef.current.currentY += (rotationRef.current.targetY - rotationRef.current.currentY) * 0.08;
      rotationRef.current.currentX += (rotationRef.current.targetX - rotationRef.current.currentX) * 0.08;

      // Update camera coordinate using lerped polar coords base + manual drag rotation offsets
      const angleY = rotationRef.current.currentY;
      const angleX = rotationRef.current.currentX;

      // Decay pulse intensity (from user button triggering)
      if (pulseIntensityRef.current > 0) {
        pulseIntensityRef.current -= delta * 1.6;
        if (pulseIntensityRef.current < 0) pulseIntensityRef.current = 0;
      }

      // Rotate model container according to manual dragging to avoid moving the camera path
      if (activeModelGroupRef.current) {
        activeModelGroupRef.current.rotation.y = angleY;
        activeModelGroupRef.current.rotation.x = angleX;

        // Traverse activeModelGroup to rotate and scale custom holographic components (for developer wireframe)
        activeModelGroupRef.current.traverse((child) => {
          if (child.userData && child.userData.isHoloRing) {
            child.rotation.z += child.userData.speed * delta;
            const pulseScale = 1.0 + pulseIntensityRef.current * 0.15;
            child.scale.set(pulseScale, pulseScale, pulseScale);
          }
          if (child.userData && child.userData.isHoloCore) {
            child.rotation.y += child.userData.speed * delta;
            child.rotation.x += child.userData.speed * 0.4 * delta;
            const pulseScale = 1.0 + pulseIntensityRef.current * 0.45;
            child.scale.set(pulseScale, pulseScale, pulseScale);
          }
        });
      }

      camera.position.copy(targets.currentPos);
      camera.lookAt(targets.currentLook);

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(renderLoop);
    };

    renderLoop();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      renderer.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      foundationGeo.dispose();
      foundationMat.dispose();
    };
  }, []);

  // Hot Swap Models (on selectedId change) with explicit material caching
  useEffect(() => {
    const activeGroup = activeModelGroupRef.current;
    if (!activeGroup) return;

    // Safe Clear old group children & materials
    while (activeGroup.children.length > 0) {
      const obj = activeGroup.children[0];
      activeGroup.remove(obj);
      // Recursively dispose geometries and materials
      obj.traverse((child: any) => {
        if (child.isMesh) {
          child.geometry?.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => m.dispose());
          } else {
            child.material?.dispose();
          }
        }
      });
    }

    pointLightsRef.current = [];

    // Helper functions to create common styled materials
    const brickMat = new THREE.MeshStandardMaterial({
      color: 0x9c4c37, // Red brick
      roughness: 0.9,
    });
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x452a1b, // Dark Newar wood
      roughness: 0.85,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd9a721, // Brass/gilded gold
      metalness: 0.85,
      roughness: 0.22,
    });
    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x64748b, // Grey slate/stone
      roughness: 0.92,
    });
    const whiteMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9, // Pristine white
      roughness: 0.8,
    });

    // ----------------------------------------------------
    // BUILD METHOD: NYATAPOLA (5-Storeyed Pagoda)
    // ----------------------------------------------------
    if (selectedId === "nyatapola") {
      const templeSubGroup = new THREE.Group();
      activeGroup.add(templeSubGroup);

      // A. Plinth (Stairs Base - 5 Stamped Stages)
      const plinthCount = 5;
      const baseHeight = 0.38;

      for (let i = 0; i < plinthCount; i++) {
        const stepSize = 8.5 - i * 1.2;
        const boxGeo = new THREE.BoxGeometry(stepSize, baseHeight, stepSize);
        // Progressively lighter brick grey slate
        const stepMat = new THREE.MeshStandardMaterial({
          color: 0x6b5c54 - i * 0x070101,
          roughness: 0.9,
        });

        const stepMesh = new THREE.Mesh(boxGeo, stepMat);
        stepMesh.position.y = baseHeight / 2 + i * baseHeight;
        stepMesh.receiveShadow = true;
        stepMesh.castShadow = true;
        templeSubGroup.add(stepMesh);

        // Draw basic stairs ascending up the front (+Z direction)
        const stairWidth = 1.0 - i * 0.08;
        const stairGeo = new THREE.BoxGeometry(stairWidth, baseHeight, 1.3);
        const stairMesh = new THREE.Mesh(stairGeo, stoneMat);
        stairMesh.position.set(0, baseHeight / 2 + i * baseHeight, stepSize / 2 + 0.3);
        templeSubGroup.add(stairMesh);

        // Plinth Guardian Statues (left & right sides of the stairs)
        const guardLeft = new THREE.Group();
        const guardRight = new THREE.Group();
        guardLeft.position.set(-stairWidth * 0.85, baseHeight + i * baseHeight, stepSize / 2 + 0.1);
        guardRight.position.set(stairWidth * 0.85, baseHeight + i * baseHeight, stepSize / 2 + 0.1);

        // Guard sculpt: Base box + cylindrical body + small head
        const gBodyGeo = new THREE.CylinderGeometry(0.12 - i * 0.015, 0.15 - i * 0.015, 0.35, 8);
        const gHeadGeo = new THREE.SphereGeometry(0.12 - i * 0.01);
        
        let guardColor = 0xd97706; // Golden/Bronze
        if (i === 0) guardColor = 0xdddddd; // Malla Wrestlers (Gray/White)
        if (i === 1) guardColor = 0x64748b; // Elephants (Slate)
        if (i === 2) guardColor = 0xfacc15; // Lions (Gold)
        if (i === 3) guardColor = 0xb45309; // Griffins (Bronze)
        if (i === 4) guardColor = 0xd97706; // Goddesses
        
        const gSculptMat = new THREE.MeshStandardMaterial({ color: guardColor, metalness: i > 1 ? 0.6 : 0.1 });

        const b1 = new THREE.Mesh(gBodyGeo, gSculptMat);
        const b2 = new THREE.Mesh(gBodyGeo, gSculptMat);
        b1.castShadow = true;
        b2.castShadow = true;
        
        const h1 = new THREE.Mesh(gHeadGeo, gSculptMat);
        h1.position.y = 0.25;
        const h2 = new THREE.Mesh(gHeadGeo, gSculptMat);
        h2.position.y = 0.25;

        guardLeft.add(b1, h1);
        guardRight.add(b2, h2);
        
        templeSubGroup.add(guardLeft);
        templeSubGroup.add(guardRight);
      }

      // Height offset after 5 flights of stairs
      const startHeight = plinthCount * baseHeight;

      // B. 5-Tiered Pagoda Structure
      const floorCount = 5;
      let currentY = startHeight;

      for (let j = 0; j < floorCount; j++) {
        const floorWidth = 3.6 - j * 0.6;
        const floorHeight = 1.0;

        // Central Temple Core Chamber
        const wallGeo = new THREE.BoxGeometry(floorWidth, floorHeight, floorWidth);
        const wallMesh = new THREE.Mesh(wallGeo, brickMat);
        wallMesh.position.y = currentY + floorHeight / 2;
        wallMesh.castShadow = true;
        wallMesh.receiveShadow = true;
        templeSubGroup.add(wallMesh);

        // Wooden lattice columns lining the balcony walk
        const pillarGeo = new THREE.CylinderGeometry(0.04, 0.04, floorHeight, 6);
        const pillarCount = 4;
        const offset = floorWidth / 2 - 0.05;

        for (let px = -1; px <= 1; px += 2) {
          for (let pz = -1; pz <= 1; pz += 2) {
            const pMesh = new THREE.Mesh(pillarGeo, woodMat);
            pMesh.position.set(px * offset, currentY + floorHeight / 2, pz * offset);
            pMesh.castShadow = true;
            templeSubGroup.add(pMesh);
          }
        }

        // butter lamps (candles) on columns
        const glowPoint = new THREE.PointLight(lighting.pointLightColor, lighting.pointLightStrength, 3.2);
        glowPoint.position.set(0, currentY + floorHeight / 2, floorWidth / 2 + 0.1);
        glowPoint.castShadow = false;
        templeSubGroup.add(glowPoint);
        pointLightsRef.current.push(glowPoint);

        // Overhanging wide pyramidal Newari Roof
        // Standard cone with 4 sides flipped/squished represents a square pagoda roof beautifully
        const roofRadius = 5.2 - j * 0.85;
        const roofHeight = 0.65;
        const roofGeo = new THREE.ConeGeometry(roofRadius, roofHeight, 4);
        
        // Custom wood shingles look with golden orange edges
        const roofTileMat = new THREE.MeshStandardMaterial({
          color: 0x3d2719,
          roughness: 0.8,
        });

        const roofMesh = new THREE.Mesh(roofGeo, roofTileMat);
        // Cone points strictly UP on +Y, 4 segments looks like perfect squarish roof when rotated 45deg
        roofMesh.rotation.y = Math.PI / 4;
        roofMesh.position.y = currentY + floorHeight + roofHeight / 2 - 0.12;
        roofMesh.castShadow = true;
        roofMesh.receiveShadow = true;
        templeSubGroup.add(roofMesh);

        // Roof Border copper lining
        const borderGeo = new THREE.BoxGeometry(roofRadius * 1.35, 0.04, roofRadius * 1.35);
        const borderMesh = new THREE.Mesh(borderGeo, goldMat);
        borderMesh.position.y = currentY + floorHeight - 0.1;
        templeSubGroup.add(borderMesh);

        currentY += floorHeight + roofHeight - 0.22;
      }

      // C. Golden Pinnacle (Gajur spire at the very summit)
      const pinnacleHeight = 0.8;
      const pinSubGroup = new THREE.Group();
      pinSubGroup.position.y = currentY + 0.08;

      const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 0.15, 12), goldMat);
      const mainBulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), goldMat);
      mainBulb.position.y = 0.2;
      
      const spirePeak = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 12), goldMat);
      spirePeak.position.y = 0.45;

      pinSubGroup.add(baseRing, mainBulb, spirePeak);
      
      // Halo light source at the top
      const spiritualHalo = new THREE.PointLight(0xfef08a, 1.8, 6);
      spiritualHalo.position.set(0, 0.4, 0);
      pinSubGroup.add(spiritualHalo);

      templeSubGroup.add(pinSubGroup);
    }

    // ----------------------------------------------------
    // BUILD METHOD: BOUDHANATH STUPA
    // ----------------------------------------------------
    else if (selectedId === "boudhanath") {
      const boudhaSubGroup = new THREE.Group();
      activeGroup.add(boudhaSubGroup);

      // A. 3-Tiered Cross Mandala Base Steps
      const stepPlinths = 3;
      const hDelta = 0.35;

      for (let s = 0; s < stepPlinths; s++) {
        // Cross shapes are modeled as two intersecting rectangular blocks rotated 90deg
        const length = 8.5 - s * 1.4;
        const width = 4.2 - s * 0.6;
        const groupCross = new THREE.Group();
        groupCross.position.y = hDelta / 2 + s * hDelta;

        const arm1 = new THREE.Mesh(new THREE.BoxGeometry(length, hDelta, width), whiteMat);
        const arm2 = new THREE.Mesh(new THREE.BoxGeometry(width, hDelta, length), whiteMat);
        arm1.castShadow = true;
        arm1.receiveShadow = true;
        arm2.castShadow = true;
        arm2.receiveShadow = true;

        groupCross.add(arm1, arm2);

        // Saffron paint arcs (yellow decorative rings mapping outer parameters)
        const saffBorder = new THREE.Mesh(new THREE.BoxGeometry(length + 0.1, 0.04, width + 0.1), goldMat);
        groupCross.add(saffBorder);

        boudhaSubGroup.add(groupCross);
      }

      const domeStartY = stepPlinths * hDelta;

      // B. Mandala Dome
      const domeRadius = 2.4;
      const domeGeo = new THREE.SphereGeometry(
        domeRadius,
        32,
        20,
        0,
        Math.PI * 2,
        0,
        Math.PI * 0.5
      );
      const domeMesh = new THREE.Mesh(domeGeo, whiteMat);
      domeMesh.position.y = domeStartY;
      domeMesh.castShadow = true;
      domeMesh.receiveShadow = true;
      boudhaSubGroup.add(domeMesh);

      // Saffron ring trim around base of hemispherical dome
      const saffRing = new THREE.Mesh(
        new THREE.CylinderGeometry(domeRadius + 0.1, domeRadius + 0.12, 0.12, 32),
        goldMat
      );
      saffRing.position.y = domeStartY + 0.06;
      boudhaSubGroup.add(saffRing);

      // C. Square Golden Tower (Harmika)
      const harmikaWidth = 1.05;
      const harmikaHeight = 0.95;
      
      // Dynamic Buddha-Eyes Texture Canvas
      const createHarmikaWithEyes = () => {
        const texture = createBoudhaHarmikaTexture();
        const harmikaGeo = new THREE.BoxGeometry(harmikaWidth, harmikaHeight, harmikaWidth);
        const harmikaMaterial = new THREE.MeshStandardMaterial({
          map: texture,
          metalness: 0.2, // details are flat draw
          roughness: 0.6
        });
        return new THREE.Mesh(harmikaGeo, harmikaMaterial);
      };

      const harmikaMesh = createHarmikaWithEyes();
      harmikaMesh.position.y = domeStartY + domeRadius + harmikaHeight / 2 - 0.15;
      harmikaMesh.castShadow = true;
      harmikaMesh.receiveShadow = true;
      boudhaSubGroup.add(harmikaMesh);

      // Butter lamp spotlights under Harmika
      for (let i = -1; i <= 1; i += 2) {
        const butterLamp = new THREE.PointLight(lighting.pointLightColor, lighting.pointLightStrength * 0.9, 2.5);
        butterLamp.position.set(i * harmikaWidth * 0.6, domeStartY + 0.5, harmikaWidth * 0.6);
        boudhaSubGroup.add(butterLamp);
        pointLightsRef.current.push(butterLamp);
      }

      // D. 13 Stepped Spire (Pyramid to Enlightenment)
      const spireStartY = domeStartY + domeRadius + harmikaHeight - 0.15;
      const stepsSpireCount = 13;
      
      for (let r = 0; r < stepsSpireCount; r++) {
        const factor = r / stepsSpireCount;
        const spireR = 0.5 - factor * 0.35;
        const spireH = 0.08;
        
        const layerGeo = new THREE.CylinderGeometry(spireR - 0.01, spireR, spireH, 16);
        const layerMesh = new THREE.Mesh(layerGeo, goldMat);
        layerMesh.position.y = spireStartY + spireH / 2 + r * spireH;
        layerMesh.castShadow = true;
        boudhaSubGroup.add(layerMesh);
      }

      // E. Golden Canopy Peak (Gajur)
      const apexY = spireStartY + stepsSpireCount * 0.08;
      const canopyBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.12, 0.15, 12), goldMat);
      canopyBase.position.y = apexY + 0.07;
      
      const peakCone = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.4, 12), goldMat);
      peakCone.position.y = apexY + 0.3;

      boudhaSubGroup.add(canopyBase, peakCone);

      // F. Hanging Strings of Cultural Prayer Flags
      const linePositions = [
        new THREE.Vector3(0, apexY + 0.1, 0), // core apex
        new THREE.Vector3(5.5, 0.1, 5.5),
        new THREE.Vector3(-5.5, 0.1, 5.5),
        new THREE.Vector3(5.5, 0.1, -5.5),
        new THREE.Vector3(-5.5, 0.1, -5.5),
      ];

      const flagColors = [0xef4444, 0x3b82f6, 0x10b981, 0xfacc15, 0xf8fafc]; // Red, Blue, Green, Yellow, White

      for (let k = 1; k < linePositions.length; k++) {
        const pStart = linePositions[0];
        const pEnd = linePositions[k];
        
        // Subdivide string line into flag entities for dynamic visual pop
        const segmentCount = 15;
        const fSize = 0.18;

        for (let idx = 1; idx < segmentCount - 1; idx++) {
          const t = idx / segmentCount;
          // Calculate catenary sag curve
          const sagY = Math.sin(t * Math.PI) * -0.55;
          const fx = pStart.x + (pEnd.x - pStart.x) * t;
          const fy = pStart.y + (pEnd.y - pStart.y) * t + sagY;
          const fz = pStart.z + (pEnd.z - pStart.z) * t;

          const flagGeo = new THREE.BoxGeometry(fSize, fSize, 0.015);
          const flagMat = new THREE.MeshBasicMaterial({
            color: flagColors[idx % flagColors.length],
            side: THREE.DoubleSide
          });
          const flagMesh = new THREE.Mesh(flagGeo, flagMat);
          flagMesh.position.set(fx, fy, fz);
          flagMesh.rotation.y = Math.atan2(pEnd.x - pStart.x, pEnd.z - pStart.z);
          flagMesh.rotation.z = Math.sin(fx + fz) * 0.18; // wave sway
          boudhaSubGroup.add(flagMesh);
        }
      }
    }

    // ----------------------------------------------------
    // BUILD METHOD: MAYADEVI TEMPLE (Lumbini Birthplace)
    // ----------------------------------------------------
    else if (selectedId === "mayadevi") {
      const lumbiniSubGroup = new THREE.Group();
      activeGroup.add(lumbiniSubGroup);

      // A. Earth Ruins Yard Base
      const dirtMap = new THREE.MeshStandardMaterial({
        color: 0x5c4033, // Ancient archaeological soil
        roughness: 0.95,
      });
      const yardGeo = new THREE.BoxGeometry(7.0, 0.25, 7.0);
      const yardMesh = new THREE.Mesh(yardGeo, dirtMap);
      yardMesh.receiveShadow = true;
      lumbiniSubGroup.add(yardMesh);

      // B. Preserved Ancient Low Brick Wall excavations
      const bHeight = 0.35;
      const brickWallGeo = new THREE.BoxGeometry(1.2, bHeight, 0.4);
      const wallGrid = [
        [-1.8, -1.2], [-1.8, 1.2], [1.8, -1.2], [1.8, 1.2],
        [0.0, -1.8], [0.0, 1.8], [-1.2, 0.0], [1.2, 0.0]
      ];

      wallGrid.forEach(([wx, wz], id) => {
        const rwMesh = new THREE.Mesh(brickWallGeo, brickMat);
        rwMesh.position.set(wx, 0.12 + bHeight / 2, wz);
        // Rotate random ones for structured visual layout
        if (id % 2 === 0) rwMesh.rotation.y = Math.PI / 2;
        rwMesh.castShadow = true;
        rwMesh.receiveShadow = true;
        lumbiniSubGroup.add(rwMesh);
      });

      // C. Center Birthplace 'Marker Stone' Relic
      const relicCoreGroup = new THREE.Group();
      relicCoreGroup.position.set(0, 0.12, 0);

      const relicGeo = new THREE.BoxGeometry(0.8, 0.2, 0.6);
      const relicMesh = new THREE.Mesh(relicGeo, stoneMat);
      relicCoreGroup.add(relicMesh);

      // Spiritual beacon pointing vertically upward
      const holyLight = new THREE.PointLight(0xfef08a, 2.2, 5.0);
      holyLight.position.set(0, 0.3, 0);
      relicCoreGroup.add(holyLight);
      pointLightsRef.current.push(holyLight);

      lumbiniSubGroup.add(relicCoreGroup);

      // D. Clean Minimalist Modern White Protective Canopy
      const canopyYHeight = 2.4;
      const canopyGroup = new THREE.Group();
      
      const pillars = [
        [-2.8, -2.8], [-2.8, 2.8], [2.8, -2.8], [2.8, 2.8]
      ];

      const pColGeo = new THREE.CylinderGeometry(0.065, 0.065, canopyYHeight, 8);
      pillars.forEach(([px, pz]) => {
        const pillarMesh = new THREE.Mesh(pColGeo, whiteMat);
        pillarMesh.position.set(px, canopyYHeight / 2 + 0.12, pz);
        pillarMesh.castShadow = true;
        canopyGroup.add(pillarMesh);
      });

      // Pure White Flat Protective Roof Slab
      const roofSlab = new THREE.Mesh(
        new THREE.BoxGeometry(6.2, 0.16, 6.2),
        whiteMat
      );
      roofSlab.position.set(0, canopyYHeight + 0.12 + 0.08, 0);
      roofSlab.castShadow = true;
      roofSlab.receiveShadow = true;
      canopyGroup.add(roofSlab);

      // Small elegant skylight vault centered inside matching real temple
      const skylight = new THREE.Mesh(
        new THREE.CylinderGeometry(0.7, 0.7, 0.2, 16),
        goldMat
      );
      skylight.position.set(0, canopyYHeight + 0.12 + 0.22, 0);
      canopyGroup.add(skylight);

      lumbiniSubGroup.add(canopyGroup);

      // E. Adjacent Iconic Ashokan Stone Pillar (249 BC)
      const pillarGroup = new THREE.Group();
      pillarGroup.position.set(-3.2, 0.12, 1.2);

      const ashokaShaftHeight = 2.8;
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.16, ashokaShaftHeight, 10),
        stoneMat
      );
      shaft.position.y = ashokaShaftHeight / 2;
      shaft.castShadow = true;
      pillarGroup.add(shaft);

      // Gilded Lion/Bell capital crowned at the summit of the shaft
      const capital = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.3, 10),
        goldMat
      );
      capital.position.y = ashokaShaftHeight + 0.15;
      
      const crestLion = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 8),
        goldMat
      );
      crestLion.position.y = ashokaShaftHeight + 0.34;

      pillarGroup.add(capital, crestLion);
      lumbiniSubGroup.add(pillarGroup);

      // F. Sacred Pushkarini Holy Pond (The tranquil reflective body)
      const pondGroup = new THREE.Group();
      pondGroup.position.set(2.4, 0.14, -2.4);

      const waterGeo = new THREE.PlaneGeometry(2.0, 2.0);
      const waterMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9, // Reflective cyan-blue
        metalness: 0.9,
        roughness: 0.11,
        transparent: true,
        opacity: 0.8
      });
      const waterReflect = new THREE.Mesh(waterGeo, waterMat);
      waterReflect.rotation.x = -Math.PI / 2;
      waterReflect.receiveShadow = true;
      pondGroup.add(waterReflect);

      // Grey stone lining border framing pool
      const poolFrame = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 0.04, 2.2),
        stoneMat
      );
      poolFrame.position.y = -0.01;
      pondGroup.add(poolFrame);

      lumbiniSubGroup.add(pondGroup);
    }
    // ----------------------------------------------------
    // BUILD METHOD: PASHUPATINATH TEMPLE (Bagmati Riverbank Pagoda)
    // ----------------------------------------------------
    else if (selectedId === "pashupatinath") {
      const pashupatiSubGroup = new THREE.Group();
      activeGroup.add(pashupatiSubGroup);

      // A. Grand Stone Plinth / Courtyard Base
      const plinthGeo = new THREE.BoxGeometry(8.0, 0.4, 8.0);
      const plinthMesh = new THREE.Mesh(plinthGeo, stoneMat);
      plinthMesh.receiveShadow = true;
      plinthMesh.castShadow = true;
      pashupatiSubGroup.add(plinthMesh);

      // B. Bagmati river block alongside the left
      const riverGroup = new THREE.Group();
      riverGroup.position.set(-6.0, -0.2, 0);
      const riverWater = new THREE.Mesh(
        new THREE.BoxGeometry(3.5, 0.3, 8.0),
        new THREE.MeshStandardMaterial({
          color: 0x1d4ed8,
          roughness: 0.1,
          metalness: 0.8,
          transparent: true,
          opacity: 0.75,
        })
      );
      riverWater.receiveShadow = true;
      riverGroup.add(riverWater);

      // Riverbanks ghat stone steps (set of 3 stone steps leading to water)
      for (let s = 0; s < 3; s++) {
        const stepMesh = new THREE.Mesh(
          new THREE.BoxGeometry(1.0, 0.2, 8.0),
          stoneMat
        );
        stepMesh.position.set(1.5 + s * 0.4, 0.1 + s * 0.15, 0);
        stepMesh.castShadow = true;
        stepMesh.receiveShadow = true;
        riverGroup.add(stepMesh);
      }
      pashupatiSubGroup.add(riverGroup);

      // C. 2-Tiered Golden Pagoda Structure
      let currentY = 0.2;
      const floorCount = 2;

      for (let f = 0; f < floorCount; f++) {
        const fSize = 3.6 - f * 1.0;
        const fHeight = 1.3;

        // Core room partition walls using wood-rimmed brick
        const coreGeo = new THREE.BoxGeometry(fSize, fHeight, fSize);
        const coreMesh = new THREE.Mesh(coreGeo, brickMat);
        coreMesh.position.y = currentY + fHeight / 2;
        coreMesh.castShadow = true;
        coreMesh.receiveShadow = true;
        pashupatiSubGroup.add(coreMesh);

        // Intricate silver entrance doors on center of 4 faces
        const silverMat = new THREE.MeshStandardMaterial({
          color: 0xd1d5db,
          metalness: 0.8,
          roughness: 0.2,
        });

        const doorW = 0.5 - f * 0.1;
        const doorH = 0.9 - f * 0.2;
        const doorGeo = new THREE.BoxGeometry(doorW, doorH, 0.05);

        // Put doors on North, South, East, West faces of the floor
        const doorN = new THREE.Mesh(doorGeo, silverMat);
        doorN.position.set(0, currentY + doorH / 2, fSize / 2 + 0.01);
        doorN.castShadow = true;

        const doorS = new THREE.Mesh(doorGeo, silverMat);
        doorS.position.set(0, currentY + doorH / 2, -fSize / 2 - 0.01);
        doorS.castShadow = true;

        const doorE = new THREE.Mesh(doorGeo, silverMat);
        doorE.position.set(fSize / 2 + 0.01, currentY + doorH / 2, 0);
        doorE.rotation.y = Math.PI / 2;
        doorE.castShadow = true;

        const doorW_mesh = new THREE.Mesh(doorGeo, silverMat);
        doorW_mesh.position.set(-fSize / 2 - 0.01, currentY + doorH / 2, 0);
        doorW_mesh.rotation.y = Math.PI / 2;
        doorW_mesh.castShadow = true;

        pashupatiSubGroup.add(doorN, doorS, doorE, doorW_mesh);

        // Wooden pillars at corners
        const pSize = 0.06;
        const pilGeo = new THREE.BoxGeometry(pSize, fHeight, pSize);
        const offsets = fSize / 2 - 0.04;
        for (let px = -1; px <= 1; px += 2) {
          for (let pz = -1; pz <= 1; pz += 2) {
            const pMesh = new THREE.Mesh(pilGeo, woodMat);
            pMesh.position.set(px * offsets, currentY + fHeight / 2, pz * offsets);
            pMesh.castShadow = true;
            pashupatiSubGroup.add(pMesh);
          }
        }

        // Beautiful Golden Pagoda Roof
        const roofR = 5.0 - f * 1.5;
        const roofH = 0.8;
        const roofGeo = new THREE.ConeGeometry(roofR, roofH, 4);
        const roofMesh = new THREE.Mesh(roofGeo, goldMat);
        roofMesh.rotation.y = Math.PI / 4;
        roofMesh.position.y = currentY + fHeight + roofH / 2 - 0.1;
        roofMesh.castShadow = true;
        roofMesh.receiveShadow = true;
        pashupatiSubGroup.add(roofMesh);

        // Decorative continuous butter lamps
        const glowPt = new THREE.PointLight(lighting.pointLightColor, lighting.pointLightStrength * 1.1, 3.5);
        glowPt.position.set(0, currentY + fHeight / 2, fSize / 2 + 0.2);
        pashupatiSubGroup.add(glowPt);
        pointLightsRef.current.push(glowPt);

        currentY += fHeight + roofH - 0.2;
      }

      // D. Golden Pinnacle Spire Assembly (Gajur at summit)
      const apexGroup = new THREE.Group();
      apexGroup.position.y = currentY + 0.1;

      const apexBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.12, 8), goldMat);
      const apexGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), goldMat);
      apexGlobe.position.y = 0.15;
      const apexSpire = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.45, 8), goldMat);
      apexSpire.position.y = 0.4;

      apexGroup.add(apexBase, apexGlobe, apexSpire);

      const divineWarmth = new THREE.PointLight(0xffdd66, 2.5, 6.0);
      divineWarmth.position.set(0, 0.4, 0);
      apexGroup.add(divineWarmth);

      pashupatiSubGroup.add(apexGroup);
    }
    // ----------------------------------------------------
    // BUILD METHOD: KRISHNA MANDIR (Patan Stone Shikhara)
    // ----------------------------------------------------
    else if (selectedId === "krishnamandir") {
      const krishnaGroup = new THREE.Group();
      activeGroup.add(krishnaGroup);

      // A. Quad Stone Platform
      const baseBox = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.35, 7.5), stoneMat);
      baseBox.receiveShadow = true;
      baseBox.castShadow = true;
      krishnaGroup.add(baseBox);

      // B. Level 1: Open Pillared Cloister
      const level1Y = 0.175;
      const lvl1Height = 1.0;
      const lvl1Core = new THREE.Mesh(new THREE.BoxGeometry(3.6, lvl1Height, 3.6), stoneMat);
      lvl1Core.position.y = level1Y + lvl1Height / 2;
      lvl1Core.castShadow = true;
      lvl1Core.receiveShadow = true;
      krishnaGroup.add(lvl1Core);

      // Colonnade of grey columns (around the core)
      const columnRadius = 0.055;
      const colHeight = lvl1Height;
      const colGeo = new THREE.CylinderGeometry(columnRadius, columnRadius, colHeight, 8);

      const colPositions1 = [
        [-2.0, -2.0], [0.0, -2.0], [2.0, -2.0],
        [-2.0, 0.0],              [2.0, 0.0],
        [-2.0, 2.0],  [0.0, 2.0],  [2.0, 2.0]
      ];

      colPositions1.forEach(([cx, cz]) => {
        const pillar = new THREE.Mesh(colGeo, stoneMat);
        pillar.position.set(cx, level1Y + colHeight / 2, cz);
        pillar.castShadow = true;
        pillar.receiveShadow = true;
        krishnaGroup.add(pillar);
      });

      // Balcony ledge roof on top of Level 1
      const ledgeHeight1 = 0.12;
      const ledge1 = new THREE.Mesh(new THREE.BoxGeometry(4.8, ledgeHeight1, 4.8), stoneMat);
      ledge1.position.y = level1Y + lvl1Height + ledgeHeight1 / 2;
      ledge1.castShadow = true;
      ledge1.receiveShadow = true;
      krishnaGroup.add(ledge1);

      // Butter lamp pointlights
      const lampL1 = new THREE.PointLight(lighting.pointLightColor, lighting.pointLightStrength * 0.9, 3.0);
      lampL1.position.set(0, level1Y + 0.5, 2.2);
      krishnaGroup.add(lampL1);
      pointLightsRef.current.push(lampL1);

      // C. Level 2: Smaller Pillared Arcade
      const level2Y = level1Y + lvl1Height + ledgeHeight1;
      const lvl2Height = 0.85;
      const lvl2Core = new THREE.Mesh(new THREE.BoxGeometry(2.5, lvl2Height, 2.5), stoneMat);
      lvl2Core.position.y = level2Y + lvl2Height / 2;
      lvl2Core.castShadow = true;
      lvl2Core.receiveShadow = true;
      krishnaGroup.add(lvl2Core);

      // Columns for Level 2
      const colGeo2 = new THREE.CylinderGeometry(0.045, 0.045, lvl2Height, 8);
      const colPositions2 = [
        [-1.4, -1.4], [0.0, -1.4], [1.4, -1.4],
        [-1.4, 0.0],              [1.4, 0.0],
        [-1.4, 1.4],  [0.0, 1.4],  [1.4, 1.4]
      ];

      colPositions2.forEach(([cx, cz]) => {
        const pillar = new THREE.Mesh(colGeo2, stoneMat);
        pillar.position.set(cx, level2Y + lvl2Height / 2, cz);
        pillar.castShadow = true;
        pillar.receiveShadow = true;
        krishnaGroup.add(pillar);
      });

      // Ledge roof for level 2
      const ledgeHeight2 = 0.1;
      const ledge2 = new THREE.Mesh(new THREE.BoxGeometry(3.5, ledgeHeight2, 3.5), stoneMat);
      ledge2.position.y = level2Y + lvl2Height + ledgeHeight2 / 2;
      ledge2.castShadow = true;
      ledge2.receiveShadow = true;
      krishnaGroup.add(ledge2);

      // D. Level 3: Shikhara Central Spire Tower
      const level3Y = level2Y + lvl2Height + ledgeHeight2;
      const shikharaBaseH = 0.35;
      const shikharaBase = new THREE.Mesh(new THREE.BoxGeometry(2.0, shikharaBaseH, 2.0), stoneMat);
      shikharaBase.position.y = level3Y + shikharaBaseH / 2;
      shikharaBase.castShadow = true;
      krishnaGroup.add(shikharaBase);

      // Step pyramid layers for Shikhara dome
      const shikharaLayers = 6;
      const startRadii = 1.0;
      const layerH = 0.22;
      let currentShikharaY = level3Y + shikharaBaseH;

      for (let sl = 0; sl < shikharaLayers; sl++) {
        const factor = sl / shikharaLayers;
        const radiusBottom = startRadii * (1.0 - factor * 0.75);
        const radiusTop = startRadii * (1.0 - (sl + 1) / shikharaLayers * 0.75);
        
        // Ribbed cylinder
        const layerGeo = new THREE.CylinderGeometry(radiusTop, radiusBottom, layerH, 12);
        const layerMesh = new THREE.Mesh(layerGeo, stoneMat);
        layerMesh.position.y = currentShikharaY + layerH / 2;
        layerMesh.castShadow = true;
        krishnaGroup.add(layerMesh);

        // Add miniature golden pinnacles (mini gajurs)
        if (sl === 0 || sl === 2) {
          const pinOffsets = radiusBottom;
          for (let pi = -1; pi <= 1; pi += 2) {
            for (let pj = -1; pj <= 1; pj += 2) {
              const miniPin = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.25, 6), goldMat);
              miniPin.position.set(pi * pinOffsets, currentShikharaY + 0.12, pj * pinOffsets);
              miniPin.castShadow = true;
              krishnaGroup.add(miniPin);
            }
          }
        }

        currentShikharaY += layerH;
      }

      // E. Golden Summit Pinnacle (Main Gajur spire)
      const apexPin = new THREE.Group();
      apexPin.position.y = currentShikharaY;

      const apexCap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.1, 8), goldMat);
      const apexSphere = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), goldMat);
      apexSphere.position.y = 0.12;
      const apexSpireCone = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.38, 8), goldMat);
      apexSpireCone.position.y = 0.32;

      apexPin.add(apexCap, apexSphere, apexSpireCone);

      const coreBeacon = new THREE.PointLight(0xffea77, 2.0, 5.0);
      coreBeacon.position.set(0, 0.3, 0);
      apexPin.add(coreBeacon);

      krishnaGroup.add(apexPin);
    }
    // ----------------------------------------------------
    // BUILD METHOD: DEVELOPER HOLOGRAPHIC CORE (Architect Ravi's System)
    // ----------------------------------------------------
    else if (selectedId === "developer") {
      const devGroup = new THREE.Group();
      activeGroup.add(devGroup);

      // Resolve color hex based on laserColor prop
      let laserColorHex = 0x06b6d4; // Default Electric Cyan
      if (laserColor === "gold") laserColorHex = 0xd9a721;
      if (laserColor === "coral") laserColorHex = 0xf43f5e;

      // Cybernetic wireframe foundation plinth
      const baseGrid = new THREE.GridHelper(8.0, 20, 0xd9a721, 0x475569);
      baseGrid.position.y = 0.05;
      devGroup.add(baseGrid);

      // Glowing core anchor base
      const anchorGeo = new THREE.CylinderGeometry(1.5, 2.0, 0.4, 8);
      const anchorMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.2,
        metalness: 0.9,
      });
      const anchor = new THREE.Mesh(anchorGeo, anchorMat);
      anchor.position.y = 0.2;
      anchor.castShadow = true;
      anchor.receiveShadow = true;
      devGroup.add(anchor);

      // Glowing neon accent cylinder under the core
      const glowRingGeo = new THREE.CylinderGeometry(1.6, 1.6, 0.1, 16);
      const glowRingMat = new THREE.MeshBasicMaterial({
        color: laserColorHex,
        transparent: true,
        opacity: 0.8,
      });
      const glowRing = new THREE.Mesh(glowRingGeo, glowRingMat);
      glowRing.position.y = 0.4;
      devGroup.add(glowRing);

      // 1. Central floating double-spherical wireframe hologram core
      const holoCoreGroup = new THREE.Group();
      holoCoreGroup.position.set(0, 2.2, 0);
      holoCoreGroup.userData = { isHoloCore: true, speed: 0.4 };

      // Outer wireframe dodecahedron
      const outerGeo = new THREE.DodecahedronGeometry(1.2, 1);
      const outerMat = new THREE.MeshBasicMaterial({
        color: 0xd9a721,
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      });
      const outerMesh = new THREE.Mesh(outerGeo, outerMat);
      holoCoreGroup.add(outerMesh);

      // Inner glowing octahedron
      const innerGeo = new THREE.OctahedronGeometry(0.7, 0);
      const innerMat = new THREE.MeshStandardMaterial({
        color: laserColorHex,
        emissive: laserColorHex,
        emissiveIntensity: 1.5,
        wireframe: true,
      });
      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      innerMesh.userData = { isHoloCore: true, speed: -0.8 }; // spins in opposite direction
      holoCoreGroup.add(innerMesh);

      devGroup.add(holoCoreGroup);

      // 2. Gyroscopic Gimbal Rings spinning multi-axis
      const ringGroup1 = new THREE.Group();
      ringGroup1.position.set(0, 2.2, 0);
      ringGroup1.rotation.x = Math.PI / 4;
      ringGroup1.userData = { isHoloRing: true, speed: 0.7 };

      const ring1 = new THREE.Mesh(
        new THREE.RingGeometry(1.8, 1.86, 32),
        new THREE.MeshBasicMaterial({ color: laserColorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.6 })
      );
      ringGroup1.add(ring1);
      devGroup.add(ringGroup1);

      const ringGroup2 = new THREE.Group();
      ringGroup2.position.set(0, 2.2, 0);
      ringGroup2.rotation.y = Math.PI / 3;
      ringGroup2.rotation.x = -Math.PI / 6;
      ringGroup2.userData = { isHoloRing: true, speed: -0.5 };

      const ring2 = new THREE.Mesh(
        new THREE.RingGeometry(2.1, 2.16, 32),
        new THREE.MeshBasicMaterial({ color: 0xd9a721, side: THREE.DoubleSide, transparent: true, opacity: 0.5 })
      );
      ringGroup2.add(ring2);
      devGroup.add(ringGroup2);

      // Stacked futuristic blueprint structural columns (columns pointing up to core)
      const columnCount = 6;
      for (let i = 0; i < columnCount; i++) {
        const angle = (i / columnCount) * Math.PI * 2;
        const rad = 2.4;
        const colX = Math.cos(angle) * rad;
        const colZ = Math.sin(angle) * rad;

        // Base wireframe block
        const colGeo = new THREE.CylinderGeometry(0.08, 0.12, 1.6, 6);
        const colMesh = new THREE.Mesh(colGeo, new THREE.MeshStandardMaterial({
          color: 0x334155,
          wireframe: true,
        }));
        colMesh.position.set(colX, 1.0, colZ);
        devGroup.add(colMesh);

        // Golden glowing node spheres at top of each column
        const nodeGeo = new THREE.SphereGeometry(0.12, 8, 8);
        const nodeMesh = new THREE.Mesh(nodeGeo, new THREE.MeshBasicMaterial({ color: 0xd9a721 }));
        nodeMesh.position.set(colX, 1.8, colZ);
        devGroup.add(nodeMesh);

        // Cyber light beams shooting down
        const beamGeo = new THREE.CylinderGeometry(0.01, 0.01, 1.6, 4);
        const beamMesh = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({
          color: laserColorHex,
          transparent: true,
          opacity: 0.3,
        }));
        beamMesh.position.set(colX, 1.0, colZ);
        devGroup.add(beamMesh);
      }

      // Dynamic light beacon at center of hologram
      const beaconLight = new THREE.PointLight(laserColorHex, 3.5, 8.0);
      beaconLight.position.set(0, 2.2, 0);
      devGroup.add(beaconLight);
      pointLightsRef.current.push(beaconLight);

      // Gold warm bottom light
      const goldGlow = new THREE.PointLight(0xd9a721, 2.0, 4.0);
      goldGlow.position.set(0, 0.6, 0);
      devGroup.add(goldGlow);
      pointLightsRef.current.push(goldGlow);
    }
  }, [selectedId, lighting, laserColor]);

  // Procedural Eye Canvas drawer for the All-Seeing Buddha eyes
  function createBoudhaHarmikaTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      // Golden yellow background
      ctx.fillStyle = "#eab308";
      ctx.fillRect(0, 0, 256, 256);

      // Draw All-seeing eyes of wisdom on four faces (simplified unified face)
      ctx.strokeStyle = "#382002";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";

      // 1. Left Eye curve
      ctx.beginPath();
      ctx.bezierCurveTo(34, 110, 64, 85, 94, 110);
      ctx.stroke();
      ctx.beginPath();
      ctx.bezierCurveTo(34, 110, 64, 125, 94, 110);
      ctx.stroke();

      // Pupil Fill
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(64, 108, 9, 0, Math.PI * 2);
      ctx.fill();

      // 2. Right Eye curve
      ctx.beginPath();
      ctx.bezierCurveTo(162, 110, 192, 85, 222, 110);
      ctx.stroke();
      ctx.beginPath();
      ctx.bezierCurveTo(162, 110, 192, 125, 222, 110);
      ctx.stroke();

      // Pupil Fill
      ctx.beginPath();
      ctx.arc(192, 108, 9, 0, Math.PI * 2);
      ctx.fill();

      // 3. Question mark nose representing 'Unity' in Newari/Sanskrit script (Ekya)
      ctx.beginPath();
      ctx.moveTo(128, 105);
      ctx.quadraticCurveTo(138, 118, 128, 134);
      ctx.quadraticCurveTo(116, 142, 122, 155);
      ctx.lineTo(128, 164);
      ctx.stroke();

      // 4. Wisdom Third Eye (Urna) in red center
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.arc(128, 80, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  }

  // Mouse drag handling to spin model manually
  const handleMouseDown = (e: React.MouseEvent) => {
    mouseRef.current.isDragging = true;
    mouseRef.current.x = e.clientX;
    mouseRef.current.y = e.clientY;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!mouseRef.current.isDragging) return;
    const deltaX = e.clientX - mouseRef.current.x;
    const deltaY = e.clientY - mouseRef.current.y;

    rotationRef.current.targetY += deltaX * 0.007;
    // Cap vertical swivel to avoid flipping model upside down
    rotationRef.current.targetX = Math.max(-Math.PI / 6, Math.min(Math.PI / 4, rotationRef.current.targetX + deltaY * 0.007));

    mouseRef.current.x = e.clientX;
    mouseRef.current.y = e.clientY;
  };

  const handleMouseUpOrLeave = () => {
    mouseRef.current.isDragging = false;
  };

  // Support responsive touches on mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      mouseRef.current.isDragging = true;
      mouseRef.current.x = e.touches[0].clientX;
      mouseRef.current.y = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!mouseRef.current.isDragging || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - mouseRef.current.x;
    const deltaY = e.touches[0].clientY - mouseRef.current.y;

    rotationRef.current.targetY += deltaX * 0.009;
    rotationRef.current.targetX = Math.max(-Math.PI / 6, Math.min(Math.PI / 4, rotationRef.current.targetX + deltaY * 0.009));

    mouseRef.current.x = e.touches[0].clientX;
    mouseRef.current.y = e.touches[0].clientY;
  };

  // ZOOM CONTROLS
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomDelta = e.deltaY * 0.005;
    zoomRef.current.current = Math.max(9, Math.min(24, zoomRef.current.current + zoomDelta));
    // Trigger recalculation of targets
    const targets = cameraTargetsRef.current;
    
    let centerHeight = 3.5;
    if (selectedId === "nyatapola") centerHeight = 6.0;
    if (selectedId === "boudhanath") centerHeight = 4.0;
    if (selectedId === "mayadevi") centerHeight = 1.5;
    if (selectedId === "pashupatinath") centerHeight = 3.8;
    if (selectedId === "krishnamandir") centerHeight = 3.4;
    if (selectedId === "developer") centerHeight = 2.4;

    switch (cameraPreset) {
      case "front":
        targets.targetPos.set(0, centerHeight + 1.5, zoomRef.current.current * 0.95);
        break;
      case "detail":
        targets.targetPos.set(-zoomRef.current.current * 0.4, centerHeight + 4.5, zoomRef.current.current * 0.5);
        break;
      case "top":
        targets.targetPos.set(0.1, zoomRef.current.current * 1.3, 0);
        break;
      case "closeUp":
        targets.targetPos.set(-zoomRef.current.current * 0.4, centerHeight - 1.2, zoomRef.current.current * 0.45);
        break;
      case "birdsEye":
        targets.targetPos.set(zoomRef.current.current * 0.9, centerHeight + 6.0, zoomRef.current.current * 0.9);
        break;
      default:
        targets.targetPos.set(zoomRef.current.current, centerHeight + 3.0, zoomRef.current.current);
    }
  };

  const handleResetOrientation = () => {
    rotationRef.current.targetY = 0;
    rotationRef.current.targetX = 0;
    // Trigger reset audio bell
    if (soundEnabled) {
      playTempleChime();
    }
  };

  return (
    <div
      ref={containerRef}
      id="3d-viewport-container"
      className="relative w-full h-full rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUpOrLeave}
      onMouseLeave={handleMouseUpOrLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleMouseUpOrLeave}
      onWheel={handleWheel}
    >
      {/* ThreeJS HTML Canvas target */}
      <canvas ref={canvasRef} id="3d-nepal-canvas" className="w-full h-full block" />

      {/* Embedded Ambient Sound controller and reset tool overlay */}
      <div className="absolute top-4 right-4 flex items-center gap-3.5 z-20">
        <button
          id="sound-synth-switch"
          onClick={toggleSound}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium backdrop-blur-md shadow-lg transition-all border ${
            soundEnabled
              ? "bg-goldaccent text-[#080808] border-goldaccent font-semibold"
              : "bg-[#0b0b0b]/70 text-white/50 border-white/10 hover:border-white/30"
          }`}
          title="Toggle procedural spiritual ambient drone synthesizer"
        >
          <span>{soundEnabled ? "🔊 Meditative sound ON" : "🔇 Meditative sound OFF"}</span>
        </button>

        <button
          id="reset-orientation-button"
          onClick={handleResetOrientation}
          className="flex items-center justify-center p-2 px-3 rounded-full bg-[#0b0b0b]/70 hover:bg-[#0b0b0b] text-white/70 hover:text-goldaccent border border-white/10 hover:border-goldaccent/40 backdrop-blur-md shadow-lg transition-all text-xs font-medium"
          title="Reset Model Spin"
        >
          🔄 Reset 3D Spin
        </button>
      </div>

      {/* Floating Instruction overlay */}
      <div className="absolute bottom-4 left-4 z-20 pointer-events-none">
        <div className="bg-[#080808]/80 backdrop-blur-sm border border-white/10 rounded-lg px-3 py-1.5 text-[10px] text-white/50 font-mono flex items-center gap-2.5">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>🎯 Drag left/right/up to swivel • Use scroll wheel to zoom</span>
        </div>
      </div>
    </div>
  );
}
