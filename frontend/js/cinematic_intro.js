/**
 * FALCON EYE — ULTRA-REALISTIC PHOTOREALISTIC CINEMATIC 3D EAGLE OPENING ANIMATION
 * 
 * Choreography:
 * SCENE 1 (0–4s): Dark Navy Sky & Clouds, Majestic Bald Eagle Enters from Top-Right Corner,
 *                 Flies Diagonally to Center with Natural Powerful Wing Flaps & Feather Movement.
 * SCENE 2 (4–6s): Eagle Suspended in Center, Body Facing Camera, Head Rotates Straight at Viewer,
 *                 Piercing Golden Eyes, Wide Spread Wings, Wind Effects, Camera Push-In.
 * SCENE 3 (4–9s / Hold 7s): Extreme Macro Eye Zoom into Right Golden Eye, Highly Detailed Iris,
 *                 Black Pupil & Reflections, Fills Entire Screen, Held for 7 Full Seconds.
 * SCENE 4 (9–12s+): Light Flare inside Iris, Morphs into Deep Navy Cyber Environment,
 *                 FALCON EYE Metallic Title Reveal, Radar Rings, Blue Light Streaks.
 * SCENE 5 (12–15s+): Seamless Transition Fading into Existing Falcon Eye Dashboard.
 * 
 * Sound Design (8 Layers):
 * 1. Deep Atmospheric Wind & Storm Ambience
 * 2. Realistic Eagle Wing-Flap Air Displacements
 * 3. Natural Feather Movement, Wind Rush & Authentic Eagle Calls
 * 4. Face Turn Soft Cinematic Whoosh
 * 5. Deep Rising Sub-Bass Riser & Heartbeat Pulses
 * 6. Eye Reveal Powerful Cinematic Impact Sound
 * 7. Logo Reveal Premium Electronic Metallic Shimmer
 * 8. Website Transition Smooth Fading Sound
 */

(function () {
  'use strict';

  // Core State
  let scene, camera, renderer, animationFrameId;
  let eagleRoot, torso, headNeckGroup, lowerBeak, leftWing, rightWing, tailGroup;
  let leftPrimaries = [], rightPrimaries = [];
  let clouds = [], hyperspaceParticles, windParticles;
  let audioContext = null;
  let masterGain = null;
  let sounds = {};
  let isAnimationRunning = false;
  let introTimeline = null;
  let heartbeatInterval = null;

  // Dynamic Asset Resolver
  function getAssetBase() {
    if (window.location.pathname.includes('/frontend/') || window.location.pathname.endsWith('/frontend')) {
      return './assets/';
    }
    return './frontend/assets/';
  }

  const BASE = getAssetBase();
  const CONFIG = {
    audio: {
      eagleCall: BASE + 'audio/bald_eagle_call.mp3',
      eagleShort: BASE + 'audio/eagle_screech_short.mp3',
      wingFlap: BASE + 'audio/wing_flap.wav',
      windAmbience: BASE + 'audio/wind_ambience.wav',
      cinematicImpact: BASE + 'audio/cinematic_impact.wav'
    },
    images: {
      flight: BASE + 'images/eagle_flight.jpg',
      closeup: BASE + 'images/eagle_closeup.jpg',
      pupilVortex: BASE + 'images/eagle_pupil_vortex.jpg'
    }
  };

  /**
   * Sound Engine — Web Audio API Synthesizer + HTML5 Audio Elements
   */
  const SoundEngine = {
    init: function () {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          audioContext = new AudioCtx();
          masterGain = audioContext.createGain();
          masterGain.gain.setValueAtTime(1.0, audioContext.currentTime);

          // Dynamics Compressor for cinematic master clarity
          const compressor = audioContext.createDynamicsCompressor();
          compressor.threshold.setValueAtTime(-18, audioContext.currentTime);
          compressor.knee.setValueAtTime(24, audioContext.currentTime);
          compressor.ratio.setValueAtTime(6, audioContext.currentTime);
          compressor.attack.setValueAtTime(0.003, audioContext.currentTime);
          compressor.release.setValueAtTime(0.25, audioContext.currentTime);

          masterGain.connect(compressor);
          compressor.connect(audioContext.destination);
        }
      } catch (e) {
        console.warn('[FalconEye Intro] Web Audio Context creation failed:', e);
      }

      // Preload Audio Elements
      for (const [key, url] of Object.entries(CONFIG.audio)) {
        const audio = new Audio();
        audio.src = url;
        audio.preload = 'auto';
        sounds[key] = audio;
      }
    },

    resumeContext: function () {
      if (audioContext && audioContext.state === 'suspended') {
        audioContext.resume().catch(e => console.warn(e));
      }
    },

    playAudioFile: function (key, volume = 1.0, loop = false) {
      if (!sounds[key]) return;
      try {
        const audio = sounds[key];
        audio.volume = Math.max(0, Math.min(1, volume));
        audio.loop = loop;
        audio.currentTime = 0;
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            console.warn(`[FalconEye Intro] Audio playback prevented for ${key}:`, err);
          });
        }
      } catch (e) {
        console.warn(`[FalconEye Intro] Error playing sound ${key}:`, e);
      }
    },

    stopAudioFile: function (key) {
      if (sounds[key]) {
        try {
          sounds[key].pause();
          sounds[key].currentTime = 0;
        } catch (e) {}
      }
    },

    // 1. Deep Atmospheric Wind & Storm Ambience
    playAtmosphericWind: function () {
      this.playAudioFile('windAmbience', 0.65, true);
      if (!audioContext) return;
      try {
        const bufferSize = 2 * audioContext.sampleRate;
        const noiseBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          output[i] = (b0 + b1 + b2) * 0.04;
        }
        const whiteNoise = audioContext.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(160, audioContext.currentTime);

        const windGain = audioContext.createGain();
        windGain.gain.setValueAtTime(0.18, audioContext.currentTime);

        whiteNoise.connect(filter);
        filter.connect(windGain);
        windGain.connect(masterGain);
        whiteNoise.start(0);
      } catch (e) {}
    },

    // 2. Realistic Eagle Wing-Flap Air Displacements
    playWingFlapBurst: function (strength = 1.0) {
      this.playAudioFile('wingFlap', 0.45 * strength);
      if (!audioContext) return;
      try {
        const now = audioContext.currentTime;
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const filter = audioContext.createBiquadFilter();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(95, now);
        osc.frequency.exponentialRampToValueAtTime(32, now + 0.22);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(140, now);

        gain.gain.setValueAtTime(0.28 * strength, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);

        osc.start(now);
        osc.stop(now + 0.28);
      } catch (e) {}
    },

    // 3. Authentic Bald Eagle Vocalization
    playEagleCall: function () {
      this.playAudioFile('eagleCall', 1.0);
    },

    // 4. Face Turn Soft Cinematic Whoosh
    playFaceWhoosh: function () {
      if (!audioContext) return;
      try {
        const now = audioContext.currentTime;
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const filter = audioContext.createBiquadFilter();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.4);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.9);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(280, now);
        filter.Q.setValueAtTime(3.0, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);

        osc.start(now);
        osc.stop(now + 0.95);
      } catch (e) {}
    },

    // 5. Deep Rising Sub-Bass Riser
    playSubBassRiser: function (duration = 2.5) {
      if (!audioContext) return;
      try {
        const now = audioContext.currentTime;
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(42, now);
        osc.frequency.exponentialRampToValueAtTime(145, now + duration);

        gain.gain.setValueAtTime(0.05, now);
        gain.gain.linearRampToValueAtTime(0.38, now + duration * 0.85);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(now);
        osc.stop(now + duration + 0.05);
      } catch (e) {}
    },

    // 5b. Heartbeat Bass Pulse (55 BPM double-thump)
    startHeartbeat: function () {
      if (heartbeatInterval) clearInterval(heartbeatInterval);
      const playThump = (freq, vol, decay) => {
        if (!audioContext) return;
        try {
          const now = audioContext.currentTime;
          const osc = audioContext.createOscillator();
          const gain = audioContext.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(28, now + decay);
          gain.gain.setValueAtTime(vol, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + decay);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now);
          osc.stop(now + decay);
        } catch (e) {}
      };

      heartbeatInterval = setInterval(() => {
        if (!isAnimationRunning) {
          clearInterval(heartbeatInterval);
          return;
        }
        playThump(52, 0.32, 0.18);
        setTimeout(() => {
          playThump(46, 0.22, 0.22);
        }, 180);
      }, 1080);
    },

    stopHeartbeat: function () {
      if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = null;
      }
    },

    // 6. Eye Reveal Powerful Cinematic Impact Sound
    playCinematicImpact: function () {
      this.playAudioFile('cinematicImpact', 1.0);
      if (!audioContext) return;
      try {
        const now = audioContext.currentTime;
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(85, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.8);

        gain.gain.setValueAtTime(0.45, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(now);
        osc.stop(now + 1.25);
      } catch (e) {}
    },

    // 7. Logo Reveal Premium Electronic Metallic Shimmer
    playLogoShimmer: function () {
      if (!audioContext) return;
      try {
        const now = audioContext.currentTime;
        [880, 1320, 1760, 2640].forEach((freq, idx) => {
          const osc = audioContext.createOscillator();
          const gain = audioContext.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.04);
          gain.gain.setValueAtTime(0.001, now + idx * 0.04);
          gain.gain.linearRampToValueAtTime(0.08 / (idx + 1), now + idx * 0.04 + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.04 + 1.4);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(now + idx * 0.04);
          osc.stop(now + idx * 0.04 + 1.5);
        });
      } catch (e) {}
    },

    // 8. Website Transition Smooth Fading Sound
    fadeAll: function (duration = 1.4) {
      this.stopHeartbeat();
      if (sounds.windAmbience) {
        const audio = sounds.windAmbience;
        const startVol = audio.volume;
        const startTime = performance.now();
        const step = () => {
          const elapsed = (performance.now() - startTime) / 1000;
          if (elapsed < duration) {
            audio.volume = Math.max(0, startVol * (1 - elapsed / duration));
            requestAnimationFrame(step);
          } else {
            audio.volume = 0;
            audio.pause();
          }
        };
        step();
      }

      if (masterGain && audioContext) {
        try {
          masterGain.gain.setValueAtTime(masterGain.gain.value, audioContext.currentTime);
          masterGain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
        } catch (e) {}
      }
    }
  };

  /**
   * Procedural Plumage Texture Generator
   */
  function createPlumageTexture(isWhite = false) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    if (isWhite) {
      // Natural bald eagle white crown plumage
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 1024, 1024);

      // Fine barbule striations with subtle silver shadow
      for (let i = 0; i < 900; i++) {
        const y = Math.random() * 1024;
        const len = 40 + Math.random() * 120;
        const x = Math.random() * 1024;
        ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(226, 232, 240, 0.5)' : 'rgba(203, 213, 225, 0.4)';
        ctx.lineWidth = 1 + Math.random() * 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + len, y + (Math.random() - 0.5) * 8);
        ctx.stroke();
      }
    } else {
      // Realistic dark-brown raptor flight feathers
      const grad = ctx.createLinearGradient(0, 0, 1024, 1024);
      grad.addColorStop(0, '#1A120A');
      grad.addColorStop(0.3, '#2A1C12');
      grad.addColorStop(0.7, '#1F140D');
      grad.addColorStop(1, '#110B07');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 1024);

      // Distinct quill barbs
      for (let i = 0; i < 1400; i++) {
        const y = Math.random() * 1024;
        const len = 35 + Math.random() * 110;
        const x = Math.random() * 1024;
        ctx.strokeStyle = Math.random() > 0.4 ? 'rgba(78, 52, 34, 0.45)' : 'rgba(10, 7, 4, 0.65)';
        ctx.lineWidth = 1 + Math.random() * 2.0;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + len, y + (Math.random() - 0.5) * 10);
        ctx.stroke();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }

  /**
   * Build the 3D Eagle Character Model
   */
  function buildEagleModel() {
    eagleRoot = new THREE.Group();

    const brownPlumage = createPlumageTexture(false);
    const whitePlumage = createPlumageTexture(true);

    // Raptor Materials with wildlife sheen
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0x2A1B10,
      map: brownPlumage,
      roughness: 0.72,
      metalness: 0.04
    });

    const headMaterial = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      map: whitePlumage,
      roughness: 0.52,
      metalness: 0.02
    });

    const beakMaterial = new THREE.MeshStandardMaterial({
      color: 0xF59E0B, // Authentic golden raptor yellow
      roughness: 0.28,
      metalness: 0.12
    });

    const eyeOuterMaterial = new THREE.MeshStandardMaterial({
      color: 0xFBBF24, // Fierce golden amber iris
      roughness: 0.08,
      metalness: 0.25
    });

    const pupilMaterial = new THREE.MeshBasicMaterial({
      color: 0x02050B // Deep black pupil
    });

    // 1. Aerodynamic Muscular Torso
    const bodyGeo = new THREE.CylinderGeometry(0.72, 0.38, 2.7, 18, 10);
    bodyGeo.scale(1.22, 1.0, 0.82);
    bodyGeo.rotateX(Math.PI / 2);
    torso = new THREE.Mesh(bodyGeo, bodyMaterial);
    torso.position.set(0, 0, 0);
    eagleRoot.add(torso);

    // Keel / Deep Muscular Chest
    const chestGeo = new THREE.SphereGeometry(0.88, 18, 18);
    chestGeo.scale(1.15, 0.92, 1.35);
    const chest = new THREE.Mesh(chestGeo, bodyMaterial);
    chest.position.set(0, -0.16, 0.52);
    torso.add(chest);

    // 2. White Feathered Tail Fans
    tailGroup = new THREE.Group();
    tailGroup.position.set(0, 0.12, -1.35);
    for (let i = -4; i <= 4; i++) {
      const featherGeo = new THREE.BoxGeometry(0.24, 0.025, 1.35);
      featherGeo.translate(0, 0, -0.68);
      const feather = new THREE.Mesh(featherGeo, headMaterial);
      feather.rotation.y = (i * 0.07);
      feather.rotation.z = (i * 0.035);
      tailGroup.add(feather);
    }
    torso.add(tailGroup);

    // 3. Articulated White Feathered Head & Neck
    headNeckGroup = new THREE.Group();
    headNeckGroup.position.set(0, 0.28, 1.25);

    // Neck with plumage gradient
    const neckGeo = new THREE.CylinderGeometry(0.52, 0.68, 0.95, 16);
    neckGeo.rotateX(Math.PI / 3);
    const neck = new THREE.Mesh(neckGeo, headMaterial);
    neck.position.set(0, 0.26, 0.32);
    headNeckGroup.add(neck);

    // Head
    const headGeo = new THREE.SphereGeometry(0.54, 18, 18);
    headGeo.scale(1.02, 1.08, 1.28);
    const head = new THREE.Mesh(headGeo, headMaterial);
    head.position.set(0, 0.68, 0.72);
    headNeckGroup.add(head);

    // Fierce Raptor Brow Ridge
    const browGeo = new THREE.BoxGeometry(0.82, 0.15, 0.42);
    const brow = new THREE.Mesh(browGeo, headMaterial);
    brow.position.set(0, 0.84, 0.88);
    headNeckGroup.add(brow);

    // Piercing Golden Eyes (Right & Left)
    // idx 0 = left eye (-0.33), idx 1 = right eye (+0.33)
    [-0.33, 0.33].forEach((xPos, idx) => {
      const eyePivot = new THREE.Group();
      eyePivot.position.set(xPos, 0.75, 0.98);

      const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 14), eyeOuterMaterial);
      sclera.scale.set(0.65, 1.0, 1.0);
      eyePivot.add(sclera);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 12), pupilMaterial);
      pupil.position.set(xPos > 0 ? 0.052 : -0.052, 0.01, 0.075);
      eyePivot.add(pupil);

      // Specular Corneal Highlight
      const highlight = new THREE.Mesh(
        new THREE.SphereGeometry(0.026, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xFFFFFF })
      );
      highlight.position.set(xPos > 0 ? 0.062 : -0.062, 0.045, 0.095);
      eyePivot.add(highlight);

      headNeckGroup.add(eyePivot);
    });

    // 4. Yellow Hooked Beak & Articulated Lower Mandible
    const upperBeakGeo = new THREE.ConeGeometry(0.21, 0.74, 12);
    upperBeakGeo.rotateX(Math.PI / 1.7);
    const upperBeak = new THREE.Mesh(upperBeakGeo, beakMaterial);
    upperBeak.position.set(0, 0.65, 1.4);
    upperBeak.scale.set(1.12, 1.32, 1.02);
    headNeckGroup.add(upperBeak);

    lowerBeak = new THREE.Group();
    lowerBeak.position.set(0, 0.5, 1.2);
    const lowerBeakGeo = new THREE.ConeGeometry(0.17, 0.58, 10);
    lowerBeakGeo.rotateX(Math.PI / 1.85);
    const lowerMesh = new THREE.Mesh(lowerBeakGeo, beakMaterial);
    lowerMesh.position.set(0, 0, 0.24);
    lowerBeak.add(lowerMesh);
    headNeckGroup.add(lowerBeak);

    torso.add(headNeckGroup);

    // 5. Dual Extremely Long, Wide Wings (Left & Right)
    function buildWing(isLeft) {
      const wingSide = isLeft ? 1 : -1;
      const wingRoot = new THREE.Group();
      wingRoot.position.set(wingSide * 0.68, 0.22, 0.22);

      // Inner Wing (Humerus bone & secondaries)
      const innerGeo = new THREE.BoxGeometry(2.1, 0.08, 1.05);
      innerGeo.translate(wingSide * 1.05, 0, -0.22);
      const innerMesh = new THREE.Mesh(innerGeo, bodyMaterial);
      wingRoot.add(innerMesh);

      // Outer Wing (Wrist joint & primary flight feathers)
      const outerWing = new THREE.Group();
      outerWing.position.set(wingSide * 2.1, 0, -0.22);

      const outerGeo = new THREE.BoxGeometry(2.3, 0.06, 0.95);
      outerGeo.translate(wingSide * 1.15, 0, -0.18);
      const outerMesh = new THREE.Mesh(outerGeo, bodyMaterial);
      outerWing.add(outerMesh);

      // Layered Individual Long Primary Flight Feathers
      const primaryFeathers = [];
      for (let i = 0; i < 9; i++) {
        const pGeo = new THREE.BoxGeometry(0.26, 0.02, 1.6 + (i * 0.14));
        pGeo.translate(wingSide * (0.35 + i * 0.26), 0, -0.75 - (i * 0.09));
        const pMesh = new THREE.Mesh(pGeo, bodyMaterial);
        pMesh.rotation.y = wingSide * (0.12 + i * 0.038);
        outerWing.add(pMesh);
        primaryFeathers.push(pMesh);
      }

      wingRoot.add(outerWing);
      wingRoot.userData = { outerWing, primaryFeathers, side: wingSide };
      return wingRoot;
    }

    leftWing = buildWing(true);
    rightWing = buildWing(false);
    leftPrimaries = leftWing.userData.primaryFeathers;
    rightPrimaries = rightWing.userData.primaryFeathers;

    torso.add(leftWing);
    torso.add(rightWing);

    // Overall eagle scale
    eagleRoot.scale.set(1.45, 1.45, 1.45);
    scene.add(eagleRoot);
  }

  /**
   * Sky Environment, Volumetric Clouds & Atmospheric Particles
   */
  function buildSkyEnvironment() {
    // 1. Drifting Volumetric Cloud Planes
    const cloudGeo = new THREE.PlaneGeometry(42, 22);
    const cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = 512;
    cloudCanvas.height = 512;
    const ctx = cloudCanvas.getContext('2d');
    const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 240);
    grad.addColorStop(0, 'rgba(12, 28, 52, 0.88)');
    grad.addColorStop(0.45, 'rgba(8, 18, 36, 0.55)');
    grad.addColorStop(1, 'rgba(3, 7, 14, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const cloudTex = new THREE.CanvasTexture(cloudCanvas);
    const cloudMat = new THREE.MeshBasicMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    });

    for (let i = 0; i < 10; i++) {
      const cloud = new THREE.Mesh(cloudGeo, cloudMat);
      cloud.position.set(
        (Math.random() - 0.5) * 75,
        -6 + Math.random() * 24,
        -18 - Math.random() * 35
      );
      cloud.scale.set(1 + Math.random() * 0.8, 1 + Math.random() * 0.8, 1);
      scene.add(cloud);
      clouds.push(cloud);
    }

    // 2. Atmospheric Wind Stream Motes
    const particleCount = 450;
    const partGeo = new THREE.BufferGeometry();
    const partPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      partPos[i] = (Math.random() - 0.5) * 110;
      partPos[i + 1] = (Math.random() - 0.5) * 70;
      partPos[i + 2] = -50 - Math.random() * 50;
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
    const partMat = new THREE.PointsMaterial({
      color: 0x93C5FD,
      size: 0.38,
      transparent: true,
      opacity: 0.75
    });
    windParticles = new THREE.Points(partGeo, partMat);
    scene.add(windParticles);

    // 3. Digital Cyber Hyperspace Particles
    const tunnelCount = 1400;
    const tunnelGeo = new THREE.BufferGeometry();
    const tunnelPos = new Float32Array(tunnelCount * 3);
    const tunnelColors = new Float32Array(tunnelCount * 3);

    for (let i = 0; i < tunnelCount; i++) {
      const idx = i * 3;
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.4 + Math.random() * 8.5;
      tunnelPos[idx] = Math.cos(angle) * radius;
      tunnelPos[idx + 1] = Math.sin(angle) * radius;
      tunnelPos[idx + 2] = -Math.random() * 90;

      // Electric Cyan to Deep Marine
      tunnelColors[idx] = 0.0;
      tunnelColors[idx + 1] = 0.85 + Math.random() * 0.15;
      tunnelColors[idx + 2] = 1.0;
    }

    tunnelGeo.setAttribute('position', new THREE.BufferAttribute(tunnelPos, 3));
    tunnelGeo.setAttribute('color', new THREE.BufferAttribute(tunnelColors, 3));

    const tunnelMat = new THREE.PointsMaterial({
      size: 0.48,
      vertexColors: true,
      transparent: true,
      opacity: 0
    });

    hyperspaceParticles = new THREE.Points(tunnelGeo, tunnelMat);
    hyperspaceParticles.position.set(0, 0, 0);
    scene.add(hyperspaceParticles);
  }

  /**
   * Three.js Scene, Camera, Lighting
   */
  function initThree() {
    const canvas = document.getElementById('intro-webgl-canvas');
    if (!canvas) return;

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030712, 0.016);

    camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 15);

    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;

    // Cinematic Lighting
    const ambientLight = new THREE.AmbientLight(0x08172E, 1.5);
    scene.add(ambientLight);

    const keyMoonLight = new THREE.DirectionalLight(0xE0F2FE, 2.6);
    keyMoonLight.position.set(20, 24, 18);
    scene.add(keyMoonLight);

    const cyberRimLight = new THREE.DirectionalLight(0x00D9FF, 2.9);
    cyberRimLight.position.set(-18, -10, -14);
    scene.add(cyberRimLight);

    const underWarmBounce = new THREE.DirectionalLight(0x3B2012, 0.75);
    underWarmBounce.position.set(0, -16, 0);
    scene.add(underWarmBounce);

    buildSkyEnvironment();
    buildEagleModel();

    window.addEventListener('resize', onWindowResize);
  }

  function onWindowResize() {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  /**
   * Kinematics State & Physics
   */
  const FlightState = {
    flapSpeed: 4.6,       // Natural wingbeats per second
    flapAmplitude: 0.58,  // Wing angular amplitude
    isHovering: false,
    beakOpen: 0.0,
    bankingAngle: 0.0,
    headLookCamera: 0.0,
    headTiltRightEye: 0.0
  };

  function updateEagleKinematics(time) {
    if (!leftWing || !rightWing) return;

    // 1. Natural Sinusoidal Wingbeat & Feather Aerodynamics
    if (!FlightState.isHovering) {
      const wingAngle = Math.sin(time * FlightState.flapSpeed) * FlightState.flapAmplitude;

      leftWing.rotation.z = wingAngle * 0.88;
      rightWing.rotation.z = -wingAngle * 0.88;

      // Secondary joint lag (wrist flexion)
      leftWing.userData.outerWing.rotation.z = Math.sin(time * FlightState.flapSpeed - 0.42) * 0.48;
      rightWing.userData.outerWing.rotation.z = -Math.sin(time * FlightState.flapSpeed - 0.42) * 0.48;

      // Individual primary flight feather flex
      leftPrimaries.forEach((p, idx) => {
        p.rotation.x = Math.sin(time * FlightState.flapSpeed + idx * 0.09) * 0.22;
      });
      rightPrimaries.forEach((p, idx) => {
        p.rotation.x = Math.sin(time * FlightState.flapSpeed + idx * 0.09) * 0.22;
      });

      // Torso bob & tail aerodynamic pitch
      torso.position.y = Math.sin(time * FlightState.flapSpeed) * 0.19;
      torso.rotation.x = Math.cos(time * FlightState.flapSpeed) * 0.055;
      tailGroup.rotation.x = -Math.sin(time * FlightState.flapSpeed) * 0.14;
    } else {
      // Hover Glide Mode — Wings extended in wide majestic dihedral
      const gentleHover = Math.sin(time * 2.0) * 0.11;
      leftWing.rotation.z = 0.24 + gentleHover;
      rightWing.rotation.z = -0.24 - gentleHover;
      leftWing.userData.outerWing.rotation.z = 0.09 + gentleHover * 0.45;
      rightWing.userData.outerWing.rotation.z = -0.09 - gentleHover * 0.45;

      // Subtle feather flutter in wind
      leftPrimaries.forEach((p, idx) => {
        p.rotation.x = Math.sin(time * 6.5 + idx * 0.2) * 0.04;
      });
      rightPrimaries.forEach((p, idx) => {
        p.rotation.x = Math.sin(time * 6.5 + idx * 0.2) * 0.04;
      });

      torso.position.y = Math.sin(time * 1.6) * 0.09;
      tailGroup.rotation.x = 0.16 + Math.sin(time * 1.6) * 0.06;
    }

    // 2. Beak Articulation
    if (lowerBeak) {
      lowerBeak.rotation.x = FlightState.beakOpen;
    }

    // 3. Head & Eye Tracking
    if (headNeckGroup) {
      headNeckGroup.rotation.y = (FlightState.headLookCamera * 0.44) + (FlightState.headTiltRightEye * -0.28);
      headNeckGroup.rotation.x = FlightState.headLookCamera * 0.14;
      headNeckGroup.rotation.z = FlightState.headTiltRightEye * 0.12;
    }

    // 4. Moving Volumetric Clouds
    clouds.forEach((cloud, i) => {
      cloud.position.x += (0.018 + (i % 3) * 0.009);
      if (cloud.position.x > 45) cloud.position.x = -45;
    });

    // 5. Hyperspace Cyber Vortex Flow
    if (hyperspaceParticles && hyperspaceParticles.material.opacity > 0) {
      const positions = hyperspaceParticles.geometry.attributes.position.array;
      for (let i = 2; i < positions.length; i += 3) {
        positions[i] += 2.0;
        if (positions[i] > 12) positions[i] = -80;
      }
      hyperspaceParticles.geometry.attributes.position.needsUpdate = true;
      hyperspaceParticles.rotation.z += 0.016;
    }
  }

  function renderLoop() {
    if (!isAnimationRunning) return;
    const time = performance.now() * 0.001;

    updateEagleKinematics(time);
    renderer.render(scene, camera);
    animationFrameId = requestAnimationFrame(renderLoop);
  }

  /**
   * Main GSAP Cinematic Animation Timeline
   * Precision Choreography matching the 5 Master Prompt Scenes
   */
  function startCinematicTimeline() {
    introTimeline = gsap.timeline();

    // Initial Eagle Positioning: TOP-RIGHT CORNER of the screen
    eagleRoot.position.set(26, 15, -42);
    eagleRoot.rotation.set(0.2, -0.7, 0.45); // Aerodynamic banking into turn
    eagleRoot.scale.set(0.28, 0.28, 0.28);

    // Initial Audio Atmosphere
    SoundEngine.playAtmosphericWind();

    // Synchronized Wing Flap Audio Interval during Scene 1 flight approach
    let flapCounter = 0;
    const flapInterval = setInterval(() => {
      if (!FlightState.isHovering && isAnimationRunning) {
        SoundEngine.playWingFlapBurst(Math.min(1.0, 0.5 + flapCounter * 0.08));
        flapCounter++;
      } else {
        clearInterval(flapInterval);
      }
    }, 440);

    // =========================================================================
    // SCENE 1 – EAGLE ENTERS FROM THE RIGHT CORNER (0–4 SECONDS)
    // =========================================================================
    // Eagle flies diagonally from top-right corner to exact center
    introTimeline.to(eagleRoot.position, {
      x: 0,
      y: 0.35,
      z: 0.4,
      duration: 3.9,
      ease: 'power2.out'
    }, 0);

    // Smooth camera tracking shot following flight
    introTimeline.to(camera.position, {
      x: 0,
      y: 0.2,
      z: 14,
      duration: 3.9,
      ease: 'power2.out'
    }, 0);

    introTimeline.to(eagleRoot.scale, {
      x: 1.4,
      y: 1.4,
      z: 1.4,
      duration: 3.9,
      ease: 'power1.out'
    }, 0);

    // Natural banking roll easing out at center
    introTimeline.to(eagleRoot.rotation, {
      x: 0.04,
      y: -0.12,
      z: 0.03,
      duration: 3.9,
      ease: 'power2.out'
    }, 0);

    // =========================================================================
    // SCENE 2 – EAGLE LOOKS DIRECTLY AT THE VIEWER (4–6 SECONDS)
    // =========================================================================
    // Reaches center and transitions to wide hover glide at 3.9s
    introTimeline.call(() => {
      FlightState.isHovering = true;
    }, null, 3.9);

    // Eagle turns head directly towards camera, locking eyes
    introTimeline.call(() => {
      SoundEngine.playFaceWhoosh();
      SoundEngine.playEagleCall();
    }, null, 4.1);

    introTimeline.to(FlightState, {
      headLookCamera: 1.0,
      duration: 1.2,
      ease: 'power2.out'
    }, 4.1);

    // Synchronized beak articulation with eagle call
    introTimeline.to(FlightState, {
      beakOpen: 0.42,
      duration: 0.26,
      ease: 'power2.out'
    }, 4.15);

    introTimeline.to(FlightState, {
      beakOpen: 0.16,
      duration: 0.32,
      yoyo: true,
      repeat: 3,
      ease: 'sine.inOut'
    }, 4.45);

    introTimeline.to(FlightState, {
      beakOpen: 0.0,
      duration: 0.4,
      ease: 'power2.in'
    }, 5.6);

    // Body straightens facing directly to camera
    introTimeline.to(eagleRoot.rotation, {
      x: 0.0,
      y: 0.0,
      z: 0.0,
      duration: 1.6,
      ease: 'sine.inOut'
    }, 4.0);

    // Camera slowly pushes towards eagle's face
    introTimeline.to(camera.position, {
      x: 0,
      y: 0.72,
      z: 6.8,
      duration: 2.0,
      ease: 'sine.inOut'
    }, 4.0);

    // =========================================================================
    // SCENE 3 – EXTREME EYE ZOOM (4–9 SECONDS & HOLD 7 SECONDS)
    // =========================================================================
    // Head slightly turns to reveal right golden eye clearly
    introTimeline.to(FlightState, {
      headTiltRightEye: 1.0,
      duration: 0.8,
      ease: 'power2.out'
    }, 5.8);

    // Deep rising cinematic sub-bass sound
    introTimeline.call(() => {
      SoundEngine.playSubBassRiser(2.6);
    }, null, 5.9);

    // Smooth cinematic zoom straight into the right eye
    introTimeline.to(camera.position, {
      x: 0.33,
      y: 1.02,
      z: 1.65,
      duration: 2.2,
      ease: 'power3.in'
    }, 6.0);

    // Extreme Macro Eye Container Cross-fade
    // Seamlessly transitions into the ultra-detailed golden iris macro
    introTimeline.to('#intro-macro-eye', {
      opacity: 1,
      duration: 0.8,
      ease: 'power2.inOut'
    }, 7.6);

    // Hyperspace cyber particles activate behind pupil
    introTimeline.to(hyperspaceParticles.material, {
      opacity: 0.95,
      duration: 1.4,
      ease: 'power2.in'
    }, 7.2);

    // Start heartbeat bass pulse during the 7-second macro eye hold
    introTimeline.call(() => {
      SoundEngine.startHeartbeat();
    }, null, 7.8);

    // Macro Eye Breathing & Micro-Saccade Subtleties (Held for 7 seconds: 7.8s to 14.8s)
    introTimeline.to('#intro-macro-eye', {
      scale: 1.05,
      duration: 3.5,
      yoyo: true,
      repeat: 1,
      ease: 'sine.inOut'
    }, 7.8);

    // =========================================================================
    // SCENE 4 – FALCON EYE TITLE REVEAL (14.8s – 17.5s)
    // =========================================================================
    // Inside the golden iris, cinematic light flare reflection ignites
    introTimeline.call(() => {
      SoundEngine.stopHeartbeat();
      SoundEngine.playCinematicImpact();
      SoundEngine.playLogoShimmer();
    }, null, 14.8);

    // Electric cyan flash & anamorphic light sweep
    introTimeline.to('#intro-warp-flash', {
      opacity: 0.9,
      duration: 0.35,
      ease: 'power4.in'
    }, 14.8);

    introTimeline.to('#intro-warp-flash', {
      opacity: 0.0,
      duration: 0.75,
      ease: 'power2.out'
    }, 15.15);

    // Golden iris transforms into deep navy digital environment
    introTimeline.to('#intro-macro-eye', {
      opacity: 0.15,
      duration: 0.9,
      ease: 'power2.out'
    }, 14.9);

    // Activate digital radar rings
    introTimeline.to('.digital-radar-system', {
      opacity: 1,
      duration: 0.8,
      ease: 'power2.out'
    }, 15.0);

    // Anamorphic Blue Light Streaks sweep
    introTimeline.to('.light-streak', {
      opacity: 0.85,
      duration: 0.4,
      ease: 'power2.in'
    }, 15.1);

    introTimeline.to('.light-streak', {
      opacity: 0.0,
      duration: 0.8,
      ease: 'power2.out'
    }, 15.5);

    // Reveal FALCON EYE Title Overlay
    introTimeline.call(() => {
      const titleOverlay = document.getElementById('intro-title-overlay');
      if (titleOverlay) titleOverlay.classList.add('title-active');
    }, null, 15.2);

    // Light sweep across metallic title typography
    introTimeline.to('.title-light-sweep', {
      opacity: 1,
      duration: 0.45,
      ease: 'power2.in'
    }, 15.3);

    introTimeline.to('.title-light-sweep', {
      opacity: 0,
      duration: 0.9,
      ease: 'power2.out'
    }, 15.75);

    // =========================================================================
    // SCENE 5 – OPEN THE EXISTING WEBSITE (17.5s – 19.2s)
    // =========================================================================
    // Hold FALCON EYE title for 1.8 seconds, then smooth fade into existing homepage
    introTimeline.to('#falcon-cinematic-intro', {
      opacity: 0,
      duration: 1.5,
      ease: 'power3.inOut',
      onComplete: finishIntro
    }, 17.5);
  }

  /**
   * Finalize Intro & Cleanly Reveal Existing Homepage
   */
  function finishIntro() {
    isAnimationRunning = false;
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
    }

    // Smoothly fade out ambient sound
    SoundEngine.fadeAll(1.4);

    const introEl = document.getElementById('falcon-cinematic-intro');
    if (introEl) {
      introEl.classList.add('intro-hidden');
      setTimeout(() => {
        if (introEl.parentNode) {
          introEl.parentNode.removeChild(introEl);
        }
      }, 1500);
    }

    // Refresh Leaflet GIS and Command maps so they render sharply
    setTimeout(() => {
      if (window.commandMap && typeof window.commandMap.invalidateSize === 'function') {
        window.commandMap.invalidateSize();
      }
      if (window.gisMap && typeof window.gisMap.invalidateSize === 'function') {
        window.gisMap.invalidateSize();
      }
    }, 400);

    console.log('[FalconEye] Ultra-realistic cinematic 3D eagle opening sequence completed.');
  }

  /**
   * Launch Experience — Triggered on Button, Click Anywhere, Enter, or Space
   */
  window.launchFalconEyeExperience = function () {
    if (isAnimationRunning) return;

    const gateway = document.getElementById('intro-gateway');
    if (gateway) {
      gateway.classList.add('gateway-dismissed');
    }

    // Unlock browser Web Audio context
    SoundEngine.resumeContext();

    isAnimationRunning = true;
    renderLoop();
    startCinematicTimeline();
  };

  /**
   * Auto-Initialize on DOM Ready
   */
  document.addEventListener('DOMContentLoaded', function () {
    SoundEngine.init();
    initThree();

    // Setup Macro Eye Background Image
    const macroEye = document.getElementById('intro-macro-eye');
    if (macroEye) {
      macroEye.style.backgroundImage = `url("${CONFIG.images.closeup}")`;
    }

    // Launch button handler
    const enterBtn = document.getElementById('enter-falcon-btn');
    if (enterBtn) {
      enterBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        window.launchFalconEyeExperience();
      });
    }

    // Clicking anywhere on gateway also launches
    const gateway = document.getElementById('intro-gateway');
    if (gateway) {
      gateway.addEventListener('click', function () {
        window.launchFalconEyeExperience();
      });
    }

    // Keyboard Launch: Enter or Space
    window.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && !isAnimationRunning) {
        const gw = document.getElementById('intro-gateway');
        if (gw && !gw.classList.contains('gateway-dismissed')) {
          e.preventDefault();
          window.launchFalconEyeExperience();
        }
      }
    });
  });

})();

