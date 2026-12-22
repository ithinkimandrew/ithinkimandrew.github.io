(() => {
  const MONTAGE_DURATION = 15.0;
  const WALK_DURATION = 8.0;
  const SCARE_START = MONTAGE_DURATION + WALK_DURATION; // 23.0s
  const SCARE_DURATION = 2.6;

  // DOM References
  const container = document.getElementById("canvas-container");
  const memeOverlay = document.getElementById("meme-overlay");
  const soundPrompt = document.getElementById("sound-prompt");
  const cutFlash = document.getElementById("cut-flash");
  const scareVignette = document.getElementById("scare-vignette");
  const scareFlash = document.getElementById("scare-flash");
  const blackout = document.getElementById("blackout");

  // Scene & Renderer
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.04, 180);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  container.appendChild(renderer.domElement);

  // Build World Modules
  const env = window.RenkFarm.Environment.create(scene);
  const { leftDoorPivot, rightDoorPivot, foyerLight } = window.RenkFarm.House.create(scene);
  const { monster, scareLightWhite, scareLightRed } = window.RenkFarm.Monster.create(scene);
  const Audio = window.RenkFarm.Audio;

  // 15-Second Edit Montage Shots (Purposeful Real-Estate / Meme Edit Angles)
  const montageShots = [
    {
      // 1. Low-angle hero push-in from the street past the "28" mailbox
      start: 0.0,
      end: 2.5,
      camStart: [4.2, 1.35, 22.8],
      camEnd: [0.8, 2.2, 16.5],
      lookStart: [2.2, 1.5, 16.0],
      lookEnd: [0, 3.8, -1.5]
    },
    {
      // 2. Sweeping close-up arc across the 2-story columned portico & Palladian window
      start: 2.5,
      end: 5.0,
      camStart: [-5.8, 3.2, 8.2],
      camEnd: [5.4, 5.2, 7.6],
      lookStart: [0, 3.6, 0.5],
      lookEnd: [0, 4.4, 0.2]
    },
    {
      // 3. Low-angle speed-glide up the driveway toward the 2-car carriage garage
      start: 5.0,
      end: 7.5,
      camStart: [13.5, 1.4, 15.8],
      camEnd: [9.2, 3.0, 5.8],
      lookStart: [10.6, 2.1, 1.2],
      lookEnd: [8.8, 2.8, -1.2]
    },
    {
      // 4. West chimney & backyard raised deck reveal
      start: 7.5,
      end: 10.2,
      camStart: [-13.0, 2.2, 3.5],
      camEnd: [-6.5, 3.4, -18.5],
      lookStart: [-6.5, 4.2, -4.5],
      lookEnd: [-1.0, 2.8, -9.5]
    },
    {
      // 5. High aerial drone pull-over showcasing the entire estate & dormers
      start: 10.2,
      end: 12.8,
      camStart: [16.5, 12.0, -11.0],
      camEnd: [-11.5, 11.2, 14.5],
      lookStart: [0, 3.6, -4.2],
      lookEnd: [0, 3.0, -2.0]
    },
    {
      // 6. Dramatic speed-ramp drop down onto the front walkway
      start: 12.8,
      end: 15.0,
      camStart: [0.0, 7.5, 22.0],
      camEnd: [0.0, 1.68, 16.5],
      lookStart: [0, 4.0, 0.0],
      lookEnd: [0, 1.9, 0.0]
    }
  ];

  // Animation State & Sound-First Auto-Start
  let started = false;
  let startTime = 0;
  let lastShotIndex = -1;
  let lastStepIndex = -1;
  let lastBirdTime = 0;
  let scareTriggered = false;
  let endShown = false;

  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function beginExperience() {
    if (started) return;
    started = true;
    soundPrompt.classList.add("hidden");
    startTime = performance.now() / 1000;
  }

  Audio.init().then((running) => {
    if (running) {
      beginExperience();
    } else {
      soundPrompt.classList.remove("hidden");
      const unlock = () => {
        Audio.init().then(() => beginExperience());
      };
      soundPrompt.addEventListener("click", unlock, { once: true });
      window.addEventListener("keydown", unlock, { once: true });
      window.addEventListener("touchstart", unlock, { once: true, passive: true });
    }
  });

  const lookTarget = new THREE.Vector3();

  function animate() {
    requestAnimationFrame(animate);
    const now = performance.now() / 1000;

    if (!started) {
      // Render opening frame behind the sound prompt
      camera.position.set(4.2, 1.35, 22.8);
      camera.lookAt(2.2, 1.5, 16.0);
      renderer.render(scene, camera);
      return;
    }

    const elapsed = now - startTime;

    // Gentle morning breeze & clouds
    env.swayTrees.forEach((t) => {
      t.group.rotation.z = Math.sin(now * 1.1 + t.phase) * 0.015;
    });
    env.clouds.forEach((c, idx) => {
      c.position.x += 0.008 * (1 + (idx % 2) * 0.4);
      if (c.position.x > 65) c.position.x = -65;
    });

    if (elapsed < SCARE_START - 1.5 && now - lastBirdTime > 2.8) {
      lastBirdTime = now;
      Audio.playMorningBirdChirp();
    }

    // PHASE 1: 15-SECOND EDIT MONTAGE (0.0s -> 15.0s)
    if (elapsed < MONTAGE_DURATION) {
      let shotIdx = 0;
      for (let i = 0; i < montageShots.length; i++) {
        if (elapsed >= montageShots[i].start && elapsed < montageShots[i].end) {
          shotIdx = i;
          break;
        }
      }
      const shot = montageShots[shotIdx];
      const localP = (elapsed - shot.start) / (shot.end - shot.start);
      const ramp = easeOutExpo(Math.min(1, localP * 1.08));

      if (shotIdx !== lastShotIndex) {
        lastShotIndex = shotIdx;
        Audio.playMontageCutSFX(shotIdx === 3 || shotIdx === 5);

        cutFlash.style.opacity = "0.65";
        setTimeout(() => {
          cutFlash.style.opacity = "0";
        }, 75);
      }

      camera.position.set(
        THREE.MathUtils.lerp(shot.camStart[0], shot.camEnd[0], ramp),
        THREE.MathUtils.lerp(shot.camStart[1], shot.camEnd[1], ramp),
        THREE.MathUtils.lerp(shot.camStart[2], shot.camEnd[2], ramp)
      );
      lookTarget.set(
        THREE.MathUtils.lerp(shot.lookStart[0], shot.lookEnd[0], ramp),
        THREE.MathUtils.lerp(shot.lookStart[1], shot.lookEnd[1], ramp),
        THREE.MathUtils.lerp(shot.lookStart[2], shot.lookEnd[2], ramp)
      );
      camera.lookAt(lookTarget);
    }

    // PHASE 2: 8-SECOND 1ST-PERSON WALK TO DOOR (15.0s -> 23.0s)
    else if (elapsed < SCARE_START) {
      const walkElapsed = elapsed - MONTAGE_DURATION;
      const p = walkElapsed / WALK_DURATION;

      const z = THREE.MathUtils.lerp(16.5, 1.55, p);

      let groundY = 0;
      if (z < 3.45) {
        const stepProgress = THREE.MathUtils.clamp((3.45 - z) / 1.15, 0, 1);
        groundY = stepProgress * 0.52;
      }

      const totalSteps = 14;
      const stepPhase = p * totalSteps * Math.PI;
      const bobFade = p > 0.9 ? THREE.MathUtils.clamp((1 - p) / 0.1, 0, 1) : 1;
      const bobY = Math.abs(Math.sin(stepPhase)) * 0.085 * bobFade;
      const swayX = Math.cos(stepPhase) * 0.045 * bobFade;

      const stepIndex = Math.floor(p * totalSteps);
      if (stepIndex > lastStepIndex && p < 0.93) {
        lastStepIndex = stepIndex;
        Audio.playFootstep();
      }

      camera.position.set(swayX, 1.68 + groundY + bobY, z);
      lookTarget.set(swayX * 0.3, 1.68 + groundY + 0.1 - p * 0.06, -0.2);
      camera.lookAt(lookTarget);
      camera.rotation.z += Math.cos(stepPhase) * 0.012 * bobFade;

      // Fade meme text smoothly as we get closer to the front door
      const memeAlpha = 1 - THREE.MathUtils.clamp((p - 0.25) / 0.55, 0, 1);
      memeOverlay.style.opacity = String(memeAlpha);

      // Doors start swinging open into the 3D interior foyer over the final 0.8s
      if (walkElapsed > 7.2) {
        const openP = THREE.MathUtils.clamp((walkElapsed - 7.2) / 0.8, 0, 1);
        leftDoorPivot.rotation.y = openP * 0.85;
        rightDoorPivot.rotation.y = -openP * 0.85;
      }
    }

    // PHASE 3: MASSIVE JUMPSCARE (23.0s -> 25.6s)
    else if (elapsed < SCARE_START + SCARE_DURATION) {
      const s = elapsed - SCARE_START;

      if (!scareTriggered) {
        scareTriggered = true;
        memeOverlay.classList.add("hidden");
        Audio.playExtremeJumpscare();
        monster.visible = true;

        scene.background.setHex(0x040002);
        scene.fog.color.setHex(0x050002);
        scene.fog.density = 0.06;
        env.skyDome.visible = false;
        env.sunLight.intensity = 0.05;
        env.hemiLight.intensity = 0.05;
        foyerLight.intensity = 0.2;
      }

      const slam = Math.min(1, s / 0.08);
      leftDoorPivot.rotation.y = 0.85 + slam * 0.95;
      rightDoorPivot.rotation.y = -0.85 - slam * 0.95;

      const shakeAmp = Math.max(0.05, 0.28 * (1 - s / SCARE_DURATION));
      const sx = (Math.random() - 0.5) * shakeAmp;
      const sy = (Math.random() - 0.5) * shakeAmp;
      const baseZ = 1.55;

      camera.position.set(sx, 2.2 + sy, baseZ);
      camera.fov = 54 + Math.sin(s * 55) * 14 + Math.min(28, s * 280);
      camera.updateProjectionMatrix();
      camera.lookAt(0, 2.15, 0.2);
      camera.rotation.z += (Math.random() - 0.5) * 0.36;

      const lunge = Math.min(1, s / 0.09);
      const mz = THREE.MathUtils.lerp(-0.5, baseZ - 0.68, lunge);
      monster.position.set(
        (Math.random() - 0.5) * 0.14,
        2.16 + (Math.random() - 0.5) * 0.12,
        mz
      );
      monster.scale.setScalar(THREE.MathUtils.lerp(0.6, 1.58, lunge));
      monster.rotation.z = Math.sin(s * 75) * 0.22;
      monster.rotation.y = Math.cos(s * 60) * 0.16;

      const strobe = Math.floor(s * 38) % 2 === 0;
      const invertFrame = Math.floor(s * 24) % 5 === 0 && s < 1.1;

      scareLightWhite.position.set(0, 2.25, baseZ - 0.12);
      scareLightRed.position.set(0, 2.0, baseZ - 0.18);
      scareLightWhite.intensity = strobe ? 14.0 : 0.2;
      scareLightRed.intensity = strobe ? 3.0 : 16.0;

      scareVignette.style.opacity = "1";
      scareFlash.style.opacity = s < 0.2 ? (strobe ? "0.8" : "0.35") : strobe ? "0.18" : "0";
      container.style.filter = invertFrame
        ? "invert(1) contrast(260%)"
        : "contrast(165%) saturate(145%)";
    }

    // PHASE 4: BLACKOUT
    else {
      if (!endShown) {
        endShown = true;
        container.style.filter = "none";
        scareFlash.style.opacity = "0";
        scareVignette.style.opacity = "0";
        blackout.style.opacity = "1";
        scareLightWhite.intensity = 0;
        scareLightRed.intensity = 0;
        monster.visible = false;
      }
    }

    renderer.render(scene, camera);
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  animate();
})();
