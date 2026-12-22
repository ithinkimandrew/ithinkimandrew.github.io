window.RenkFarm = window.RenkFarm || {};

window.RenkFarm.Environment = (() => {
  function create(scene) {
    const {
      createGrassTexture,
      createAsphaltTexture,
      createPaverTexture,
      createSkyDomeTexture,
      createSignTexture
    } = window.RenkFarm.Textures;

    // Morning Sky Dome + Soft Atmospheric Fog
    scene.background = new THREE.Color(0x95c8f2);
    scene.fog = new THREE.FogExp2(0xcde2f5, 0.0075);

    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(140, 24, 16),
      new THREE.MeshBasicMaterial({ map: createSkyDomeTexture(), side: THREE.BackSide, fog: false })
    );
    scene.add(skyDome);

    // Morning Sun & Sky Fill
    const hemiLight = new THREE.HemisphereLight(0xc2e4ff, 0x4c6838, 0.98);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff1d4, 1.85);
    sunLight.position.set(30, 24, 26);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 100;
    sunLight.shadow.camera.left = -34;
    sunLight.shadow.camera.right = 34;
    sunLight.shadow.camera.top = 34;
    sunLight.shadow.camera.bottom = -34;
    sunLight.shadow.bias = -0.0004;
    scene.add(sunLight);

    // Soft layered morning clouds
    const clouds = [];
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 });
    for (let i = 0; i < 8; i++) {
      const cg = new THREE.Group();
      for (let b = 0; b < 5; b++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.2 + (b % 3) * 0.9, 10, 10), cloudMat);
        puff.scale.set(2.1, 0.45, 1.2);
        puff.position.set((b - 2) * 2.2, (b % 2) * 0.5, ((b * 3) % 2 - 0.5) * 1.1);
        cg.add(puff);
      }
      cg.position.set(-55 + i * 16, 32 + (i % 3) * 4, -44 - (i % 2) * 16);
      scene.add(cg);
      clouds.push(cg);
    }

    // Textured Green Lawn
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 180),
      new THREE.MeshStandardMaterial({ map: createGrassTexture(), roughness: 0.95 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Textured Asphalt Street (Renk Farm Dr)
    const asphaltMat = new THREE.MeshStandardMaterial({ map: createAsphaltTexture(), roughness: 0.9 });
    const street = new THREE.Mesh(new THREE.PlaneGeometry(180, 9.2), asphaltMat);
    street.rotation.x = -Math.PI / 2;
    street.position.set(0, 0.02, 23.6);
    street.receiveShadow = true;
    scene.add(street);

    [-0.14, 0.14].forEach((oz) => {
      const line = new THREE.Mesh(
        new THREE.PlaneGeometry(180, 0.1),
        new THREE.MeshBasicMaterial({ color: 0xe3b842 })
      );
      line.rotation.x = -Math.PI / 2;
      line.position.set(0, 0.025, 23.6 + oz);
      scene.add(line);
    });

    // Curb & Concrete Sidewalk
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(180, 0.16, 0.35),
      new THREE.MeshStandardMaterial({ color: 0xb6b9be, roughness: 0.9 })
    );
    curb.position.set(0, 0.08, 18.9);
    curb.receiveShadow = true;
    scene.add(curb);

    const sidewalk = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 1.8),
      new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: 0.92 })
    );
    sidewalk.rotation.x = -Math.PI / 2;
    sidewalk.position.set(0, 0.03, 17.5);
    sidewalk.receiveShadow = true;
    scene.add(sidewalk);

    // Asphalt Driveway leading to Garage
    const driveway = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 17.5), asphaltMat);
    driveway.rotation.x = -Math.PI / 2;
    driveway.position.set(10.6, 0.035, 10.2);
    driveway.receiveShadow = true;
    scene.add(driveway);

    // Front Paver Walkway
    const walkway = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 14.2),
      new THREE.MeshStandardMaterial({ map: createPaverTexture(), roughness: 0.84 })
    );
    walkway.rotation.x = -Math.PI / 2;
    walkway.position.set(0, 0.04, 10.0);
    walkway.receiveShadow = true;
    scene.add(walkway);

    const borderMat = new THREE.MeshStandardMaterial({ color: 0x6f685f, roughness: 0.9 });
    [-1.22, 1.22].forEach((bx) => {
      const border = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 14.2), borderMat);
      border.position.set(bx, 0.04, 10.0);
      border.receiveShadow = true;
      scene.add(border);
    });

    // Mailbox "28"
    const mailboxGroup = new THREE.Group();
    const mbPost = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 1.25, 0.14),
      new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.5 })
    );
    mbPost.position.y = 0.625;
    mbPost.castShadow = true;
    mailboxGroup.add(mbPost);

    const mbBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.26, 0.56),
      new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.45, metalness: 0.4 })
    );
    mbBox.position.set(0, 1.32, 0.08);
    mbBox.castShadow = true;
    mailboxGroup.add(mbBox);

    const mbNumTex = createSignTexture("28", "#1b1e24", "#e8c474", 84);
    const mbPlateL = new THREE.Mesh(
      new THREE.PlaneGeometry(0.28, 0.14),
      new THREE.MeshBasicMaterial({ map: mbNumTex })
    );
    mbPlateL.position.set(-0.145, 1.32, 0.1);
    mbPlateL.rotation.y = -Math.PI / 2;
    mailboxGroup.add(mbPlateL);

    mailboxGroup.position.set(2.4, 0, 18.2);
    scene.add(mailboxGroup);

    // Street Sign: RENK FARM DR
    const signGroup = new THREE.Group();
    const signPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 3.1, 10),
      new THREE.MeshStandardMaterial({ color: 0x454c56, metalness: 0.7, roughness: 0.4 })
    );
    signPole.position.y = 1.55;
    signGroup.add(signPole);

    const streetSignTex = createSignTexture("RENK FARM DR", "#175e36", "#ffffff", 48);
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.34, 0.05),
      new THREE.MeshStandardMaterial({ map: streetSignTex, roughness: 0.4 })
    );
    signBoard.position.set(0, 3.0, 0);
    signGroup.add(signBoard);
    signGroup.position.set(-10.5, 0, 18.4);
    scene.add(signGroup);

    // Multi-cluster Organic Trees
    const swayTrees = [];
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x523b2a, roughness: 0.96 });
    const leafPalette = [0x35692e, 0x427a37, 0x2a5725, 0x4c823d];
    const pinePalette = [0x1f4a2e, 0x275736, 0x193d25];

    function addTree(x, z, scale = 1.0, isPine = false) {
      const tg = new THREE.Group();
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14 * scale, 0.28 * scale, 2.8 * scale, 8),
        barkMat
      );
      trunk.position.y = 1.4 * scale;
      trunk.castShadow = true;
      tg.add(trunk);

      if (isPine) {
        for (let i = 0; i < 4; i++) {
          const mat = new THREE.MeshStandardMaterial({
            color: pinePalette[i % pinePalette.length],
            roughness: 0.92
          });
          const cone = new THREE.Mesh(
            new THREE.ConeGeometry((1.75 - i * 0.32) * scale, 2.1 * scale, 9),
            mat
          );
          cone.position.y = (2.3 + i * 1.15) * scale;
          cone.rotation.y = i * 0.6;
          cone.castShadow = true;
          tg.add(cone);
        }
      } else {
        // Lush multi-cluster deciduous canopy
        const offsets = [
          [0, 3.9, 0, 1.35],
          [-0.95, 3.3, 0.45, 1.05],
          [0.95, 3.4, -0.35, 1.1],
          [0.35, 3.2, 0.9, 0.98],
          [-0.45, 3.5, -0.85, 1.02],
          [0.2, 4.5, 0.15, 0.95]
        ];
        offsets.forEach(([ox, oy, oz, r], idx) => {
          const mat = new THREE.MeshStandardMaterial({
            color: leafPalette[idx % leafPalette.length],
            roughness: 0.9
          });
          const cluster = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), mat);
          cluster.position.set(ox * scale, oy * scale, oz * scale);
          cluster.scale.set(1.1, 0.92, 1.05);
          cluster.castShadow = true;
          tg.add(cluster);
        });
      }

      tg.position.set(x, 0, z);
      scene.add(tg);
      swayTrees.push({ group: tg, phase: Math.random() * Math.PI * 2 });
    }

    // Foreground & yard trees
    addTree(-12.5, 5.5, 1.25, false);
    addTree(-15.5, -2.5, 1.45, true);
    addTree(-10.5, 12.8, 1.0, false);
    addTree(17.5, 4.5, 1.3, true);
    addTree(18.5, -4.5, 1.45, false);
    addTree(-12.5, -15.5, 1.4, true);
    addTree(11.5, -16.5, 1.4, false);

    // Distant neighborhood treeline along horizon (back & sides)
    for (let angle = -0.35; angle <= Math.PI + 0.35; angle += 0.24) {
      const dist = 48 + (Math.abs(Math.sin(angle * 7)) * 12);
      const tx = Math.cos(angle) * dist;
      const tz = -Math.sin(angle) * dist;
      addTree(tx, tz, 1.6 + (Math.abs(Math.cos(angle * 5)) * 0.7), Math.round(angle * 10) % 2 === 0);
    }

    return { hemiLight, sunLight, skyDome, clouds, swayTrees };
  }

  return { create };
})();
