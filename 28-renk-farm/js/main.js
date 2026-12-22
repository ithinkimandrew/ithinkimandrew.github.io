(() => {
  const EDIT_DURATION = 21.0;
  const SCARE_DURATION = 2.6;

  // DOM References
  const container = document.getElementById("canvas-container");
  const fxLayer = document.getElementById("fx-layer");
  const letterboxTop = document.getElementById("letterbox-top");
  const letterboxBottom = document.getElementById("letterbox-bottom");
  const memeOverlay = document.getElementById("meme-overlay");
  const soundPrompt = document.getElementById("sound-prompt");
  const cutFlash = document.getElementById("cut-flash");
  const scareVignette = document.getElementById("scare-vignette");
  const omarJumpscare = document.getElementById("omar-jumpscare");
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

  // 3D Floating Downward Guide Arrow above the Front Door
  const doorArrow = new THREE.Group();
  const arrowMat = new THREE.MeshBasicMaterial({ color: 0xffdf4d });
  const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.55, 12), arrowMat);
  arrowShaft.position.y = 0.42;
  doorArrow.add(arrowShaft);
  const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.45, 12), arrowMat);
  arrowHead.rotation.x = Math.PI;
  doorArrow.add(arrowHead);
  doorArrow.position.set(0, 4.1, 1.55);
  doorArrow.visible = false;
  scene.add(doorArrow);

  // =========================================================
  // PROCEDURAL FLYING MEME IMAGES & TEXT CHAOS
  // =========================================================
  const chaosImages = [
    "assets/Photos-1-001/20241004_200744.jpg",
    "assets/Photos-1-001/20250325_223308.jpg",
    "assets/Photos-1-001/20260605_184021.jpg",
    "assets/Photos-1-001/20260606_014728.jpg",
    "assets/Photos-1-001/20260607_135817.jpg",
    "assets/Photos-1-001/20260607_140531.jpg",
    "assets/Photos-1-001/IMG_20241023_220012_843.jpg",
    "assets/Photos-1-001/IMG_20241024_204741_741.jpg",
    "assets/Photos-1-001/IMG_20250325_110240_468.jpg",
    "assets/Photos-1-001/IMG_20251226_153133_280.jpg",
    "assets/Photos-1-001/IMG_20251226_153136_236.jpg",
    "assets/Photos-1-001/IMG_20251226_153141_222.jpg",
    "assets/Photos-1-001/IMG_20251226_153158_939.jpg",
    "assets/Photos-1-001/IMG_20260208_145417_008.jpg",
    "assets/Photos-1-001/IMG_20260215_135815_861.jpg",
    "assets/Photos-1-001/IMG_20260525_213912_240.jpg",
    "assets/Photos-1-001/IMG_20260531_134930_685.jpg",
    "assets/Photos-1-001/IMG_20260604_105234_267.jpg",
    "assets/Photos-1-001/IMG_20260621_230050_814.jpg",
    "assets/Photos-1-001/IMG_20260731_173101_008.jpg",
    "assets/Photos-1-001/IMG_20261113_161621_717.jpg"
  ];

  // Preload all Photos-1-001 images so they fly smoothly on beat cuts
  chaosImages.forEach((src) => {
    const img = new Image();
    img.src = src;
  });

  const chaosPhrases = [
    "MIDDLE CLASS??",
    "$1.56M CRIB",
    "28 RENK FARM",
    "OMAR HOUSE",
    "4 BED 3.5 BATH",
    "BRICK MANSION",
    "NO WAY BRO",
    "NJ SUBURBS",
    "HUMBLE HOME",
    "3,856 SQ FT"
  ];

  const chaosColors = ["#ffffff", "#ffeb3b", "#00e5ff", "#ff4081", "#76ff03"];

  function spawnFlyingChaos(count = 3) {
    for (let i = 0; i < count; i++) {
      const isImg = Math.random() < 0.52;
      const el = document.createElement(isImg ? "img" : "div");
      el.className = `fly-item ${isImg ? "fly-img" : "fly-text"}`;

      if (isImg) {
        el.src = chaosImages[Math.floor(Math.random() * chaosImages.length)];
        el.style.width = `${120 + Math.random() * 110}px`;
      } else {
        el.textContent = chaosPhrases[Math.floor(Math.random() * chaosPhrases.length)];
        el.style.fontSize = `${24 + Math.random() * 28}px`;
        el.style.color = chaosColors[Math.floor(Math.random() * chaosColors.length)];
      }

      const fromLeft = Math.random() < 0.5;
      const startX = fromLeft ? -18 : 108;
      const endX = fromLeft ? 112 : -22;
      const startY = 12 + Math.random() * 72;
      const endY = 10 + Math.random() * 76;
      const rot0 = (Math.random() - 0.5) * 45;
      const rot1 = rot0 + (Math.random() - 0.5) * 260;
      const scale0 = 0.75 + Math.random() * 0.5;
      const scale1 = 0.95 + Math.random() * 0.7;
      const dur = 2200 + Math.random() * 1400;

      el.style.left = "0";
      el.style.top = "0";
      fxLayer.appendChild(el);

      const anim = el.animate(
        [
          {
            transform: `translate(${startX}vw, ${startY}vh) rotate(${rot0}deg) scale(${scale0})`,
            opacity: 0.95
          },
          {
            transform: `translate(${endX}vw, ${endY}vh) rotate(${rot1}deg) scale(${scale1})`,
            opacity: 0.9
          }
        ],
        { duration: dur, easing: "linear", fill: "forwards" }
      );
      anim.onfinish = () => el.remove();
    }
  }

  // =========================================================
  // 21-SECOND VIOLENT BEAT-SYNCED EDIT MONTAGE (22 Exaggerated Cuts)
  // =========================================================
  const montageShots = [
    { start: 0.00, end: 0.95, flash: 0.85, rollStart: -0.32, rollEnd: 0.14, fovStart: 76, fovEnd: 38, camStart: [7.0, 0.8, 25.0], camEnd: [0.5, 2.2, 13.5], lookStart: [2.4, 1.4, 17.5], lookEnd: [0, 4.2, 0.0] },
    { start: 0.95, end: 1.90, flash: 0.70, rollStart: 0.28, rollEnd: -0.18, fovStart: 36, fovEnd: 68, camStart: [-8.5, 1.4, 8.5], camEnd: [7.5, 5.8, 7.2], lookStart: [0, 3.5, 0.2], lookEnd: [0, 4.8, 0.0] },
    { start: 1.90, end: 2.85, flash: 0.75, rollStart: -0.25, rollEnd: 0.22, fovStart: 66, fovEnd: 34, camStart: [16.5, 1.1, 14.0], camEnd: [10.6, 2.2, 4.2], lookStart: [10.6, 2.0, 1.2], lookEnd: [10.6, 2.2, 1.2] },
    { start: 2.85, end: 3.80, flash: 0.65, rollStart: 0.24, rollEnd: -0.12, fovStart: 42, fovEnd: 66, camStart: [0, 6.2, 12.0], camEnd: [0, 5.2, 4.5], lookStart: [0, 5.2, 0.0], lookEnd: [0, 5.2, 0.0] },
    { start: 3.80, end: 4.75, flash: 0.75, rollStart: -0.30, rollEnd: 0.10, fovStart: 68, fovEnd: 40, camStart: [-14.0, 1.4, 3.0], camEnd: [-11.5, 8.2, -3.5], lookStart: [-8.0, 5.5, -4.7], lookEnd: [-8.0, 8.5, -4.7] },
    { start: 4.75, end: 5.70, flash: 0.65, rollStart: 0.22, rollEnd: -0.22, fovStart: 40, fovEnd: 70, camStart: [-10.0, 2.0, -18.5], camEnd: [9.0, 4.2, -16.5], lookStart: [-1.0, 2.5, -9.5], lookEnd: [0, 3.5, -9.0] },
    { start: 5.70, end: 6.65, flash: 0.80, rollStart: -0.26, rollEnd: 0.16, fovStart: 72, fovEnd: 44, camStart: [14.0, 16.5, -8.0], camEnd: [-12.0, 14.0, 10.0], lookStart: [0, 5.0, -4.0], lookEnd: [0, 3.8, -2.0] },
    { start: 6.65, end: 7.60, flash: 0.70, rollStart: 0.30, rollEnd: -0.05, fovStart: 35, fovEnd: 62, camStart: [3.8, 1.8, 6.5], camEnd: [0.4, 2.0, 2.8], lookStart: [0.8, 1.9, 0.1], lookEnd: [0.0, 1.9, 0.1] },
    { start: 7.60, end: 8.55, flash: 0.75, rollStart: -0.20, rollEnd: 0.25, fovStart: 64, fovEnd: 38, camStart: [-5.5, 0.9, 5.8], camEnd: [5.5, 3.2, 5.2], lookStart: [0, 4.5, 1.5], lookEnd: [0, 3.8, 1.5] },
    { start: 8.55, end: 9.50, flash: 0.80, rollStart: 0.26, rollEnd: -0.16, fovStart: 74, fovEnd: 42, camStart: [0, 3.5, 28.0], camEnd: [0, 4.5, 15.0], lookStart: [0, 4.0, -2.0], lookEnd: [0, 3.5, -1.0] },
    { start: 9.50, end: 10.45, flash: 0.70, rollStart: -0.28, rollEnd: 0.18, fovStart: 44, fovEnd: 68, camStart: [18.0, 5.5, 12.0], camEnd: [12.0, 8.5, -12.0], lookStart: [5.0, 3.2, -3.0], lookEnd: [0, 3.8, -4.5] },
    { start: 10.45, end: 11.40, flash: 0.75, rollStart: 0.24, rollEnd: -0.24, fovStart: 68, fovEnd: 36, camStart: [-16.0, 6.5, -12.0], camEnd: [-8.0, 2.2, 14.0], lookStart: [0, 3.8, -4.0], lookEnd: [0, 3.2, 0.0] },
    { start: 11.40, end: 12.35, flash: 0.85, rollStart: -0.34, rollEnd: 0.08, fovStart: 34, fovEnd: 66, camStart: [-2.0, 9.8, 3.5], camEnd: [2.2, 8.2, 6.5], lookStart: [0, 7.2, 0.5], lookEnd: [0, 5.0, 0.2] },
    { start: 12.35, end: 13.30, flash: 0.70, rollStart: 0.28, rollEnd: -0.14, fovStart: 70, fovEnd: 40, camStart: [11.5, 1.1, 16.5], camEnd: [7.5, 2.6, 5.5], lookStart: [10.6, 2.0, 1.2], lookEnd: [8.0, 3.0, 0.0] },
    { start: 13.30, end: 14.25, flash: 0.75, rollStart: -0.22, rollEnd: 0.26, fovStart: 42, fovEnd: 68, camStart: [0, 1.2, 19.0], camEnd: [0, 6.4, 8.5], lookStart: [0, 3.0, 0.0], lookEnd: [0, 4.5, 0.0] },
    { start: 14.25, end: 15.20, flash: 0.80, rollStart: 0.30, rollEnd: -0.18, fovStart: 72, fovEnd: 38, camStart: [9.0, 2.5, -18.0], camEnd: [-9.0, 3.8, -17.0], lookStart: [0, 3.0, -9.0], lookEnd: [-1.0, 3.2, -9.0] },
    { start: 15.20, end: 16.15, flash: 0.75, rollStart: -0.26, rollEnd: 0.20, fovStart: 40, fovEnd: 68, camStart: [-15.0, 11.0, 10.0], camEnd: [15.0, 12.0, 9.0], lookStart: [0, 4.0, -3.0], lookEnd: [0, 3.8, -2.0] },
    { start: 16.15, end: 17.10, flash: 0.80, rollStart: 0.24, rollEnd: -0.10, fovStart: 66, fovEnd: 34, camStart: [-3.5, 2.0, 4.8], camEnd: [0.0, 2.1, 3.2], lookStart: [0, 2.0, 0.1], lookEnd: [0, 2.0, 0.1] },
    { start: 17.10, end: 18.05, flash: 0.75, rollStart: -0.28, rollEnd: 0.14, fovStart: 38, fovEnd: 70, camStart: [5.0, 0.9, 22.0], camEnd: [-4.5, 3.8, 17.5], lookStart: [2.4, 1.3, 18.2], lookEnd: [0, 3.6, -1.0] },
    { start: 18.05, end: 19.00, flash: 0.80, rollStart: 0.22, rollEnd: -0.18, fovStart: 72, fovEnd: 46, camStart: [-8.0, 8.5, 20.0], camEnd: [6.0, 6.0, 18.5], lookStart: [0, 3.4, 0.5], lookEnd: [0, 2.8, 0.5] },
    { start: 19.00, end: 19.95, flash: 0.70, rollStart: -0.18, rollEnd: 0.08, fovStart: 48, fovEnd: 64, camStart: [6.0, 6.0, 18.5], camEnd: [-2.5, 3.0, 17.2], lookStart: [0, 2.8, 0.5], lookEnd: [0, 2.0, 0.2] },
    { start: 19.95, end: 21.00, flash: 0.65, rollStart: 0.08, rollEnd: 0.0, fovStart: 64, fovEnd: 60, camStart: [-2.5, 3.0, 17.2], camEnd: [0.0, 1.68, 16.5], lookStart: [0, 2.0, 0.2], lookEnd: [0, 1.68, 0.0] }
  ];

  // =========================================================
  // STATE & 1ST-PERSON CONTROLS (WASD + Mouse Look)
  // =========================================================
  let phase = "wait"; // "wait" | "edit" | "walk" | "scare" | "done"
  let startTime = 0;
  let scareStartTime = 0;
  let lastShotIndex = -1;
  let lastFrameTime = performance.now() / 1000;

  // Player state for Phase 2 ("walk")
  const player = {
    x: 0.0,
    z: 16.5,
    yaw: 0.0,    // 0 = looking along -Z (toward front door)
    pitch: 0.0,
    walkCycle: 0.0,
    lastStepHalf: -1,
    hasMoved: false
  };

  const keys = {};
  let isDragging = false;
  let prevMouseX = 0;
  let prevMouseY = 0;

  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (phase === "wait") beginExperience();
  });
  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  // Pointer Lock + Drag-Look support for 1st-person camera
  renderer.domElement.addEventListener("mousedown", (e) => {
    if (phase !== "walk") return;
    isDragging = true;
    prevMouseX = e.clientX;
    prevMouseY = e.clientY;
    if (document.pointerLockElement !== renderer.domElement && renderer.domElement.requestPointerLock) {
      renderer.domElement.requestPointerLock();
    }
  });

  window.addEventListener("mouseup", () => {
    isDragging = false;
  });

  window.addEventListener("mousemove", (e) => {
    if (phase !== "walk") return;
    const sensitivity = 0.0024;
    if (document.pointerLockElement === renderer.domElement) {
      player.yaw -= e.movementX * sensitivity;
      player.pitch = THREE.MathUtils.clamp(player.pitch - e.movementY * sensitivity, -1.15, 1.15);
    } else if (isDragging) {
      const dx = e.clientX - prevMouseX;
      const dy = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
      player.yaw -= dx * sensitivity * 1.4;
      player.pitch = THREE.MathUtils.clamp(player.pitch - dy * sensitivity * 1.4, -1.15, 1.15);
    }
  });

  // Touch look support
  renderer.domElement.addEventListener("touchstart", (e) => {
    if (phase === "wait") {
      beginExperience();
      return;
    }
    if (phase === "walk" && e.touches.length === 1) {
      prevMouseX = e.touches[0].clientX;
      prevMouseY = e.touches[0].clientY;
    }
  }, { passive: true });

  renderer.domElement.addEventListener("touchmove", (e) => {
    if (phase !== "walk" || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - prevMouseX;
    const dy = e.touches[0].clientY - prevMouseY;
    prevMouseX = e.touches[0].clientX;
    prevMouseY = e.touches[0].clientY;
    player.yaw -= dx * 0.004;
    player.pitch = THREE.MathUtils.clamp(player.pitch - dy * 0.004, -1.15, 1.15);
  }, { passive: true });

  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function beginExperience() {
    if (phase !== "wait") return;
    Audio.startSong();
    phase = "edit";
    soundPrompt.classList.add("hidden");
    startTime = performance.now() / 1000;
  }

  soundPrompt.addEventListener("click", beginExperience, { once: true });

  const lookTarget = new THREE.Vector3();

  // =========================================================
  // MAIN RENDER & ANIMATION LOOP
  // =========================================================
  function animate() {
    requestAnimationFrame(animate);
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, now - lastFrameTime);
    lastFrameTime = now;

    // Gentle morning breeze & clouds
    env.swayTrees.forEach((t) => {
      t.group.rotation.z = Math.sin(now * 1.1 + t.phase) * 0.015;
    });
    env.clouds.forEach((c, idx) => {
      c.position.x += 0.008 * (1 + (idx % 2) * 0.4);
      if (c.position.x > 65) c.position.x = -65;
    });

    if (phase === "wait") {
      camera.position.set(5.5, 1.1, 24.5);
      camera.lookAt(2.4, 1.4, 17.5);
      renderer.render(scene, camera);
      return;
    }

    // -------------------------------------------------------
    // PHASE 1: 21-SECOND BEAT-SYNCED EDIT MONTAGE
    // -------------------------------------------------------
    if (phase === "edit") {
      const t = Audio.getSongTime(now - startTime);

      if (t >= EDIT_DURATION) {
        // Transition to Interactive 1st-Person Walk!
        phase = "walk";
        fxLayer.innerHTML = "";
        container.style.filter = "none";
        letterboxTop.classList.add("open");
        letterboxBottom.classList.add("open");
        doorArrow.visible = true;
        Audio.fadeSongTo(0.15, 1.8);

        player.x = 0.0;
        player.z = 16.5;
        player.yaw = 0.0;
        player.pitch = 0.0;
        camera.fov = 60;
        camera.updateProjectionMatrix();
        return;
      }

      let shotIdx = 0;
      for (let i = 0; i < montageShots.length; i++) {
        if (t >= montageShots[i].start && t < montageShots[i].end) {
          shotIdx = i;
          break;
        }
      }
      const shot = montageShots[shotIdx];
      const localP = THREE.MathUtils.clamp((t - shot.start) / (shot.end - shot.start), 0, 1);
      const ramp = easeOutExpo(Math.min(1, localP * 1.12));

      // Trigger beat-cut flash + spawn flying text & images
      if (shotIdx !== lastShotIndex) {
        lastShotIndex = shotIdx;
        spawnFlyingChaos(shotIdx % 3 === 0 ? 4 : 2);
        if (shot.flash > 0) {
          cutFlash.style.opacity = String(shot.flash);
          setTimeout(() => {
            cutFlash.style.opacity = "0";
          }, 70);
        }
      }

      // Live audio beat energy drives exaggerated FOV snap-zooms, shake & color punch
      const beat = Audio.getBeatEnergy(t);
      const baseFov = THREE.MathUtils.lerp(shot.fovStart, shot.fovEnd, ramp);
      camera.fov = baseFov - beat * 11.5;
      camera.updateProjectionMatrix();

      const beatShake = beat * 0.24;
      camera.position.set(
        THREE.MathUtils.lerp(shot.camStart[0], shot.camEnd[0], ramp) + (Math.random() - 0.5) * beatShake,
        THREE.MathUtils.lerp(shot.camStart[1], shot.camEnd[1], ramp) + (Math.random() - 0.5) * beatShake,
        THREE.MathUtils.lerp(shot.camStart[2], shot.camEnd[2], ramp)
      );
      lookTarget.set(
        THREE.MathUtils.lerp(shot.lookStart[0], shot.lookEnd[0], ramp),
        THREE.MathUtils.lerp(shot.lookStart[1], shot.lookEnd[1], ramp),
        THREE.MathUtils.lerp(shot.lookStart[2], shot.lookEnd[2], ramp)
      );
      camera.lookAt(lookTarget);

      // Exaggerated Dutch-angle roll transition + beat kick tilt
      const roll = THREE.MathUtils.lerp(shot.rollStart, shot.rollEnd, ramp);
      camera.rotation.z += roll + beat * 0.08 * (shotIdx % 2 === 0 ? 1 : -1);

      // Violent edit color grade & occasional invert flash on peak bass hits
      const invert = beat > 0.88 && shotIdx % 4 === 0 ? "invert(1) " : "";
      container.style.filter = `${invert}contrast(${(1.12 + beat * 0.45).toFixed(2)}) saturate(${(1.18 + beat * 0.65).toFixed(2)})`;
    }

    // -------------------------------------------------------
    // PHASE 2: INTERACTIVE 1ST-PERSON WALK & LOOK AROUND
    // -------------------------------------------------------
    else if (phase === "walk") {
      // Arrow-key look fallback
      if (keys["ArrowLeft"]) player.yaw += 1.9 * dt;
      if (keys["ArrowRight"]) player.yaw -= 1.9 * dt;

      let moveForward = 0;
      let moveRight = 0;
      if (keys["KeyW"] || keys["ArrowUp"]) moveForward += 1;
      if (keys["KeyS"] || keys["ArrowDown"]) moveForward -= 1;
      if (keys["KeyD"]) moveRight += 1;
      if (keys["KeyA"]) moveRight -= 1;

      const isMoving = moveForward !== 0 || moveRight !== 0;
      if (isMoving) {
        const len = Math.hypot(moveForward, moveRight);
        moveForward /= len;
        moveRight /= len;

        const speed = 3.4;
        const forwardX = -Math.sin(player.yaw);
        const forwardZ = -Math.cos(player.yaw);
        const rightX = Math.cos(player.yaw);
        const rightZ = -Math.sin(player.yaw);

        const nextX = player.x + (forwardX * moveForward + rightX * moveRight) * speed * dt;
        const nextZ = player.z + (forwardZ * moveForward + rightZ * moveRight) * speed * dt;

        // Keep player within front yard & walkway/porch bounds
        player.x = THREE.MathUtils.clamp(nextX, -13.5, 13.5);
        // Prevent walking through house front wall outside the porch opening
        const minZ = Math.abs(player.x) < 2.0 ? 1.45 : 3.2;
        player.z = THREE.MathUtils.clamp(nextZ, minZ, 22.0);

        player.walkCycle += dt * 7.8;
        const stepHalf = Math.floor(player.walkCycle / Math.PI);
        if (stepHalf > player.lastStepHalf) {
          player.lastStepHalf = stepHalf;
          Audio.playFootstep();
        }
      }

      // Smooth porch step elevation (z from 3.45 -> 2.35 while centered on steps)
      let groundY = 0;
      if (Math.abs(player.x) < 2.3 && player.z < 3.45) {
        groundY = THREE.MathUtils.clamp((3.45 - player.z) / 1.15, 0, 1) * 0.54;
      }

      const bobY = isMoving ? Math.abs(Math.sin(player.walkCycle)) * 0.065 : 0;
      camera.position.set(player.x, 1.68 + groundY + bobY, player.z);
      camera.rotation.order = "YXZ";
      camera.rotation.y = player.yaw;
      camera.rotation.x = player.pitch;
      camera.rotation.z = isMoving ? Math.cos(player.walkCycle) * 0.01 : 0;

      // Animate floating 3D arrow above the front door
      doorArrow.position.y = 4.1 + Math.sin(now * 3.6) * 0.22;
      doorArrow.rotation.y = now * 1.8;

      // Fade meme text smoothly as the user walks closer to the door
      const memeAlpha = THREE.MathUtils.clamp((player.z - 4.8) / 8.5, 0, 1);
      memeOverlay.style.opacity = String(memeAlpha);

      // Double doors creak open into the 3D interior foyer as user steps onto the porch
      if (player.z < 3.4 && Math.abs(player.x) < 2.2) {
        const openP = THREE.MathUtils.clamp((3.4 - player.z) / 1.55, 0, 1);
        leftDoorPivot.rotation.y = openP * 0.9;
        rightDoorPivot.rotation.y = -openP * 0.9;
      }

      // Trigger MASSIVE JUMPSCARE when user reaches the front door!
      if (player.z <= 1.85 && Math.abs(player.x) < 1.8) {
        phase = "scare";
        scareStartTime = now;
        if (document.pointerLockElement && document.exitPointerLock) {
          document.exitPointerLock();
        }
        doorArrow.visible = false;
        memeOverlay.classList.add("hidden");
        Audio.stopSong();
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
    }

    // -------------------------------------------------------
    // PHASE 3: MASSIVE JUMPSCARE
    // -------------------------------------------------------
    else if (phase === "scare") {
      const s = now - scareStartTime;
      if (s >= SCARE_DURATION) {
        phase = "done";
        container.style.filter = "none";
        omarJumpscare.style.opacity = "0";
        scareFlash.style.opacity = "0";
        scareVignette.style.opacity = "0";
        blackout.style.opacity = "1";
        scareLightWhite.intensity = 0;
        scareLightRed.intensity = 0;
        monster.visible = false;
        return;
      }

      // Display Omar Jumpscare image for 0.5s after 0.3s of the jumpscare (0.3s -> 0.8s)
      if (s >= 0.3 && s <= 0.8) {
        omarJumpscare.style.opacity = "1";
        const jx = (Math.random() - 0.5) * 32;
        const jy = (Math.random() - 0.5) * 32;
        const jScale = 1.04 + Math.random() * 0.14;
        omarJumpscare.style.transform = `translate(${jx}px, ${jy}px) scale(${jScale})`;
      } else {
        omarJumpscare.style.opacity = "0";
      }

      const slam = Math.min(1, s / 0.08);
      leftDoorPivot.rotation.y = 0.9 + slam * 0.95;
      rightDoorPivot.rotation.y = -0.9 - slam * 0.95;

      const shakeAmp = Math.max(0.05, 0.28 * (1 - s / SCARE_DURATION));
      const sx = (Math.random() - 0.5) * shakeAmp;
      const sy = (Math.random() - 0.5) * shakeAmp;
      const baseZ = 1.65;

      camera.rotation.order = "XYZ";
      camera.position.set(sx, 2.22 + sy, baseZ);
      camera.fov = 56 + Math.sin(s * 55) * 14 + Math.min(28, s * 280);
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

    renderer.render(scene, camera);
  }

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  animate();
})();
