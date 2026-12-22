window.RenkFarm = window.RenkFarm || {};

window.RenkFarm.House = (() => {
  /**
   * Builds a clean extruded gable roof (no twisted cones!).
   * Width spans along X (centered), depth along Z (centered), base at y = 0, peak at y = height.
   */
  function createGableRoof(width, height, depth, roofMat, gableMat, ridgeMat) {
    const group = new THREE.Group();
    const halfD = depth / 2;
    const halfW = width / 2;
    const slopeLen = Math.hypot(halfD, height);
    const slopeAngle = Math.atan2(height, halfD);

    // Triangular gable end wall (recessed slightly inside eaves)
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-halfD + 0.35, 0);
    gableShape.lineTo(halfD - 0.35, 0);
    gableShape.lineTo(0, height - 0.08);
    gableShape.closePath();

    const gableGeo = new THREE.ExtrudeGeometry(gableShape, {
      depth: width - 0.8,
      bevelEnabled: false
    });
    gableGeo.center();
    const gableMesh = new THREE.Mesh(gableGeo, gableMat);
    gableMesh.rotation.y = Math.PI / 2;
    gableMesh.position.y = (height - 0.08) / 2;
    gableMesh.castShadow = true;
    gableMesh.receiveShadow = true;
    group.add(gableMesh);

    // Front & Back sloped roof planes
    const slabGeo = new THREE.BoxGeometry(width, 0.16, slopeLen + 0.15);

    const frontSlope = new THREE.Mesh(slabGeo, roofMat);
    frontSlope.position.set(0, height / 2, halfD / 2);
    frontSlope.rotation.x = slopeAngle;
    frontSlope.castShadow = true;
    frontSlope.receiveShadow = true;
    group.add(frontSlope);

    const backSlope = new THREE.Mesh(slabGeo, roofMat);
    backSlope.position.set(0, height / 2, -halfD / 2);
    backSlope.rotation.x = -slopeAngle;
    backSlope.castShadow = true;
    backSlope.receiveShadow = true;
    group.add(backSlope);

    // Ridge cap along the top peak
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.18, 0.28), ridgeMat);
    ridge.position.set(0, height + 0.05, 0);
    group.add(ridge);

    return group;
  }

  /**
   * Builds a front-facing triangular portico pediment roof (ridge runs along Z).
   */
  function createFrontPediment(width, height, depth, roofMat, trimMat) {
    const group = new THREE.Group();
    const halfW = width / 2;
    const slopeLen = Math.hypot(halfW, height);
    const slopeAngle = Math.atan2(height, halfW);

    // White triangular tympanum front & back
    const tri = new THREE.Shape();
    tri.moveTo(-halfW + 0.2, 0);
    tri.lineTo(halfW - 0.2, 0);
    tri.lineTo(0, height - 0.08);
    tri.closePath();

    const triGeo = new THREE.ExtrudeGeometry(tri, { depth: depth - 0.3, bevelEnabled: false });
    triGeo.center();
    const tympanum = new THREE.Mesh(triGeo, trimMat);
    tympanum.position.y = (height - 0.08) / 2;
    tympanum.castShadow = true;
    group.add(tympanum);

    // Left & Right sloped roof planes
    const slabGeo = new THREE.BoxGeometry(slopeLen + 0.25, 0.14, depth + 0.25);

    const leftSlope = new THREE.Mesh(slabGeo, roofMat);
    leftSlope.position.set(-halfW / 2, height / 2, 0);
    leftSlope.rotation.z = slopeAngle;
    leftSlope.castShadow = true;
    group.add(leftSlope);

    const rightSlope = new THREE.Mesh(slabGeo, roofMat);
    rightSlope.position.set(halfW / 2, height / 2, 0);
    rightSlope.rotation.z = -slopeAngle;
    rightSlope.castShadow = true;
    group.add(rightSlope);

    // Ridge beam
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, depth + 0.28), roofMat);
    ridge.position.set(0, height + 0.04, 0);
    group.add(ridge);

    return group;
  }

  function create(scene) {
    const { createBrickTextures, createSidingTexture, createRoofTexture, createSignTexture } =
      window.RenkFarm.Textures;

    const house = new THREE.Group();
    scene.add(house);

    const brickTextures = createBrickTextures();
    const brickMat = new THREE.MeshStandardMaterial({
      map: brickTextures.map,
      bumpMap: brickTextures.bumpMap,
      bumpScale: 0.04,
      roughness: 0.86
    });
    const sidingMat = new THREE.MeshStandardMaterial({ map: createSidingTexture(), roughness: 0.76 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xf8f6f0, roughness: 0.45 });
    const shutterMat = new THREE.MeshStandardMaterial({ color: 0x1c222b, roughness: 0.62 });
    const roofMat = new THREE.MeshStandardMaterial({ map: createRoofTexture(), roughness: 0.86 });
    const ridgeMat = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.85 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9b968e, roughness: 0.88 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x181b20, roughness: 0.4, metalness: 0.7 });

    // =========================================================
    // 1. MAIN 2-STORY CENTER-HALL COLONIAL BODY (With True Open Doorway!)
    // =========================================================
    const mainWidth = 15.6;
    const mainHeight = 7.1;
    const mainDepth = 9.4;

    // Back, Left, Right, Top, Bottom walls (no solid front plane blocking doorway!)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(mainWidth, mainHeight, 0.35), sidingMat);
    backWall.position.set(0, mainHeight / 2 + 0.42, -9.225);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    house.add(backWall);

    [-mainWidth / 2 + 0.175, mainWidth / 2 - 0.175].forEach((wx) => {
      const sideWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, mainHeight, mainDepth - 0.7),
        sidingMat
      );
      sideWall.position.set(wx, mainHeight / 2 + 0.42, -4.7);
      sideWall.castShadow = true;
      sideWall.receiveShadow = true;
      house.add(sideWall);
    });

    // Clean white Colonial corner trim boards (prevents any corner Z-fighting)
    [-mainWidth / 2 + 0.18, mainWidth / 2 - 0.18].forEach((cx) => {
      [-0.18, -9.22].forEach((cz) => {
        const cornerBoard = new THREE.Mesh(
          new THREE.BoxGeometry(0.4, mainHeight, 0.4),
          trimMat
        );
        cornerBoard.position.set(cx, mainHeight / 2 + 0.42, cz);
        cornerBoard.castShadow = true;
        house.add(cornerBoard);
      });
    });

    // Front Brick Wall split around the 2.0m x 2.55m doorway opening
    const doorOpenW = 2.0;
    const doorOpenH = 2.55;
    const sideBrickW = (mainWidth - doorOpenW) / 2;

    const frontBrickLeft = new THREE.Mesh(new THREE.BoxGeometry(sideBrickW, mainHeight, 0.35), brickMat);
    frontBrickLeft.position.set(-doorOpenW / 2 - sideBrickW / 2, mainHeight / 2 + 0.42, -0.175);
    frontBrickLeft.castShadow = true;
    frontBrickLeft.receiveShadow = true;
    house.add(frontBrickLeft);

    const frontBrickRight = new THREE.Mesh(new THREE.BoxGeometry(sideBrickW, mainHeight, 0.35), brickMat);
    frontBrickRight.position.set(doorOpenW / 2 + sideBrickW / 2, mainHeight / 2 + 0.42, -0.175);
    frontBrickRight.castShadow = true;
    frontBrickRight.receiveShadow = true;
    house.add(frontBrickRight);

    const upperBrickH = mainHeight - doorOpenH;
    const frontBrickTop = new THREE.Mesh(new THREE.BoxGeometry(doorOpenW, upperBrickH, 0.35), brickMat);
    frontBrickTop.position.set(0, 0.42 + doorOpenH + upperBrickH / 2, -0.175);
    frontBrickTop.castShadow = true;
    frontBrickTop.receiveShadow = true;
    house.add(frontBrickTop);

    // =========================================================
    // 1B. 3D INTERIOR FOYER (Visible when the double doors open!)
    // =========================================================
    const foyerGroup = new THREE.Group();
    house.add(foyerGroup);

    const hardwoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3822, roughness: 0.45 });
    const foyerWallMat = new THREE.MeshStandardMaterial({ color: 0xd8d0c0, roughness: 0.85 });
    const rugMat = new THREE.MeshStandardMaterial({ color: 0x5c181d, roughness: 0.92 });

    // Hardwood floor & red runner rug
    const foyerFloor = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 8.8), hardwoodMat);
    foyerFloor.rotation.x = -Math.PI / 2;
    foyerFloor.position.set(0, 0.54, -4.6);
    foyerFloor.receiveShadow = true;
    foyerGroup.add(foyerFloor);

    const runnerRug = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 5.2), rugMat);
    runnerRug.rotation.x = -Math.PI / 2;
    runnerRug.position.set(0, 0.55, -3.2);
    foyerGroup.add(runnerRug);

    // Interior Foyer Side Walls & Ceiling
    [-2.7, 2.7].forEach((fx) => {
      const fWall = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 3.6), foyerWallMat);
      fWall.position.set(fx, 2.3, -4.6);
      fWall.rotation.y = fx < 0 ? Math.PI / 2 : -Math.PI / 2;
      foyerGroup.add(fWall);
    });

    const foyerBackWall = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.6), foyerWallMat);
    foyerBackWall.position.set(0, 2.3, -8.9);
    foyerGroup.add(foyerBackWall);

    const foyerCeiling = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 8.8), trimMat);
    foyerCeiling.rotation.x = Math.PI / 2;
    foyerCeiling.position.set(0, 4.1, -4.6);
    foyerGroup.add(foyerCeiling);

    // Grand Interior Staircase visible straight ahead
    const stairMat = new THREE.MeshStandardMaterial({ color: 0x452614, roughness: 0.55 });
    for (let st = 0; st < 11; st++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 0.34), stairMat);
      step.position.set(0, 0.65 + st * 0.22, -4.8 - st * 0.32);
      foyerGroup.add(step);
    }

    // Hanging Brass Foyer Chandelier + Warm Interior Light
    const chandRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8), darkMetalMat);
    chandRod.position.set(0, 3.65, -2.8);
    foyerGroup.add(chandRod);

    const chandRing = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.03, 8, 20), darkMetalMat);
    chandRing.rotation.x = Math.PI / 2;
    chandRing.position.set(0, 3.2, -2.8);
    foyerGroup.add(chandRing);

    const foyerLight = new THREE.PointLight(0xffcf88, 1.4, 11, 1.4);
    foyerLight.position.set(0, 3.0, -2.8);
    foyerGroup.add(foyerLight);

    // Stone foundation + water table trim
    const foundation = new THREE.Mesh(
      new THREE.BoxGeometry(mainWidth + 0.16, 0.46, mainDepth + 0.16),
      stoneMat
    );
    foundation.position.set(0, 0.23, -4.7);
    foundation.receiveShadow = true;
    house.add(foundation);

    // Crisp white cornice & soffit fascia
    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(mainWidth + 0.75, 0.26, mainDepth + 0.75),
      trimMat
    );
    cornice.position.set(0, mainHeight + 0.48, -4.7);
    cornice.castShadow = true;
    house.add(cornice);

    // Clean Extruded Gable Roof (Zero Distortion!)
    const mainRoof = createGableRoof(mainWidth + 0.9, 3.4, mainDepth + 1.1, roofMat, sidingMat, ridgeMat);
    mainRoof.position.set(0, mainHeight + 0.56, -4.7);
    house.add(mainRoof);

    // 2 Roof Dormers on the front slope
    [-4.6, 4.6].forEach((dx) => {
      const dormer = new THREE.Group();
      const dBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.35, 1.8), sidingMat);
      dBody.position.set(0, 0.68, 0);
      dBody.castShadow = true;
      dormer.add(dBody);

      const dRoof = createFrontPediment(1.85, 0.68, 2.1, roofMat, trimMat);
      dRoof.position.set(0, 1.35, 0.08);
      dormer.add(dRoof);

      const dWinFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.0, 0.1), trimMat);
      dWinFrame.position.set(0, 0.7, 0.9);
      dormer.add(dWinFrame);

      const dGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(0.76, 0.82),
        new THREE.MeshStandardMaterial({ color: 0x2c4a68, roughness: 0.1, metalness: 0.75 })
      );
      dGlass.position.set(0, 0.7, 0.96);
      dormer.add(dGlass);

      dormer.position.set(dx, mainHeight + 1.05, -2.1);
      house.add(dormer);
    });

    // Brick Chimney on West Wall with Stone Crown & Flues
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.15, 10.6, 1.55), brickMat);
    chimney.position.set(-8.15, 5.3, -4.7);
    chimney.castShadow = true;
    house.add(chimney);

    const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.18, 1.75), stoneMat);
    chimneyCap.position.set(-8.15, 10.65, -4.7);
    house.add(chimneyCap);

    [-0.3, 0.3].forEach((fz) => {
      const flue = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.45, 10), stoneMat);
      flue.position.set(-8.15, 10.9, -4.7 + fz);
      house.add(flue);
    });

    // =========================================================
    // 2. PROPORTIONED 2-CAR GARAGE WING (Right Side)
    // =========================================================
    const gWidth = 6.8;
    const gHeight = 3.65;
    const gDepth = 7.4;

    const garageBody = new THREE.Mesh(
      new THREE.BoxGeometry(gWidth, gHeight, gDepth),
      [sidingMat, sidingMat, trimMat, trimMat, brickMat, sidingMat]
    );
    garageBody.position.set(10.6, gHeight / 2 + 0.3, -2.3);
    garageBody.castShadow = true;
    garageBody.receiveShadow = true;
    house.add(garageBody);

    const garageTrim = new THREE.Mesh(
      new THREE.BoxGeometry(gWidth + 0.55, 0.2, gDepth + 0.55),
      trimMat
    );
    garageTrim.position.set(10.6, gHeight + 0.36, -2.3);
    house.add(garageTrim);

    // Front-facing pitched gable roof over garage
    const garageRoof = createFrontPediment(gWidth + 0.8, 2.35, gDepth + 0.8, roofMat, sidingMat);
    garageRoof.position.set(10.6, gHeight + 0.44, -2.3);
    house.add(garageRoof);

    // Small decorative attic louver vent in the garage gable
    const louver = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 16), trimMat);
    louver.rotation.x = Math.PI / 2;
    louver.position.set(10.6, gHeight + 1.45, 1.56);
    house.add(louver);

    // Two Carriage-Style Garage Doors with Raised Panels & Coach Lanterns
    const garageGlassMat = new THREE.MeshStandardMaterial({
      color: 0x29435e,
      roughness: 0.12,
      metalness: 0.72
    });
    [-1.55, 1.55].forEach((gx) => {
      const doorX = 10.6 + gx;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.75, 2.48, 0.16), trimMat);
      frame.position.set(doorX, 1.5, 1.42);
      house.add(frame);

      const panel = new THREE.Mesh(new THREE.BoxGeometry(2.55, 2.34, 0.12), trimMat);
      panel.position.set(doorX, 1.46, 1.45);
      house.add(panel);

      // Horizontal panel grooves
      for (let py = 0.75; py <= 1.85; py += 0.52) {
        const groove = new THREE.Mesh(
          new THREE.BoxGeometry(2.48, 0.03, 0.02),
          new THREE.MeshStandardMaterial({ color: 0xc8c4ba })
        );
        groove.position.set(doorX, py, 1.52);
        house.add(groove);
      }

      // Top carriage windows
      for (let wx = -0.9; wx <= 0.9; wx += 0.6) {
        const gw = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.32), garageGlassMat);
        gw.position.set(doorX + wx, 2.28, 1.52);
        house.add(gw);
      }
    });

    // Garage coach lanterns
    [7.45, 10.6, 13.75].forEach((lx) => {
      const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.16), darkMetalMat);
      lantern.position.set(lx, 2.35, 1.5);
      house.add(lantern);
    });

    // =========================================================
    // 3. GRAND 2-STORY FRONT PORTICO, STEPS, RAILINGS & DOUBLE DOORS
    // =========================================================
    const porchDeck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.54, 2.65), stoneMat);
    porchDeck.position.set(0, 0.27, 1.32);
    porchDeck.receiveShadow = true;
    house.add(porchDeck);

    // 3 Stone Front Steps
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.18, 0.38), stoneMat);
      step.position.set(0, 0.45 - s * 0.17, 2.82 + s * 0.38);
      step.receiveShadow = true;
      house.add(step);
    }

    // 4 Properly Spaced Colonial Columns with Plinth Bases & Molded Capitals
    [-2.3, -1.65, 1.65, 2.3].forEach((cx) => {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.38), trimMat);
      plinth.position.set(cx, 0.68, 2.35);
      house.add(plinth);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.145, 5.95, 16), trimMat);
      shaft.position.set(cx, 3.78, 2.35);
      shaft.castShadow = true;
      house.add(shaft);

      const capital = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.4), trimMat);
      capital.position.set(cx, 6.84, 2.35);
      house.add(capital);
    });

    // Portico Entablature & Clean Triangular Gable Pediment
    const porticoHeader = new THREE.Mesh(new THREE.BoxGeometry(5.45, 0.42, 2.75), trimMat);
    porticoHeader.position.set(0, 7.12, 1.35);
    porticoHeader.castShadow = true;
    house.add(porticoHeader);

    const pediment = createFrontPediment(5.65, 1.65, 3.1, roofMat, trimMat);
    pediment.position.set(0, 7.32, 1.25);
    house.add(pediment);

    // Side Porch Railings
    [-2.3, 2.3].forEach((rx) => {
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.3), trimMat);
      railTop.position.set(rx, 1.35, 1.2);
      house.add(railTop);

      for (let bz = 0.2; bz <= 2.15; bz += 0.26) {
        const baluster = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.8, 0.04), trimMat);
        baluster.position.set(rx, 0.94, bz);
        house.add(baluster);
      }
    });

    // Grand Entrance Trim Surround + Sidelights + Overhead Transom (No solid backing!)
    const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.58, 3.25, 0.22), trimMat);
    leftTrim.position.set(-1.28, 2.16, 0.02);
    house.add(leftTrim);

    const rightTrim = new THREE.Mesh(new THREE.BoxGeometry(0.58, 3.25, 0.22), trimMat);
    rightTrim.position.set(1.28, 2.16, 0.02);
    house.add(rightTrim);

    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.72, 0.22), trimMat);
    topTrim.position.set(0, 3.42, 0.02);
    house.add(topTrim);

    // Sidelight glass panels flanking the double doors
    [-1.28, 1.28].forEach((sx) => {
      const sideGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 2.35), garageGlassMat);
      sideGlass.position.set(sx, 1.78, 0.14);
      house.add(sideGlass);
    });

    // Overhead transom window
    const transom = new THREE.Mesh(new THREE.PlaneGeometry(2.78, 0.42), garageGlassMat);
    transom.position.set(0, 3.42, 0.14);
    house.add(transom);

    // Paneled Mahogany Double Front Doors
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x3b1e14, roughness: 0.42, metalness: 0.12 });
    const doorPanelMat = new THREE.MeshStandardMaterial({ color: 0x2c150d, roughness: 0.48 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xdcb85c, roughness: 0.22, metalness: 0.88 });

    function buildDoorLeaf(isLeft) {
      const pivot = new THREE.Group();
      pivot.position.set(isLeft ? -0.98 : 0.98, 1.8, 0.14);
      const offsetX = isLeft ? 0.48 : -0.48;

      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.5, 0.09), doorMat);
      leaf.position.set(offsetX, 0, 0);
      pivot.add(leaf);

      // Decorative recessed panels
      [-0.55, 0.52].forEach((py) => {
        const inset = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.82, 0.03), doorPanelMat);
        inset.position.set(offsetX, py, 0.045);
        pivot.add(inset);
      });

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.08), brassMat);
      handle.position.set(isLeft ? 0.84 : -0.84, -0.08, 0.07);
      pivot.add(handle);

      house.add(pivot);
      return pivot;
    }

    const leftDoorPivot = buildDoorLeaf(true);
    const rightDoorPivot = buildDoorLeaf(false);

    // Entry Coach Sconces + Brass "28" Plaque
    [-1.78, 1.78].forEach((lx) => {
      const sconce = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.38, 0.18), darkMetalMat);
      sconce.position.set(lx, 2.35, 0.14);
      house.add(sconce);
    });

    const plaqueTex = createSignTexture("28", "#1c1a17", "#e8c474", 82);
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.22, 0.04),
      new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.4 })
    );
    plaque.position.set(1.78, 1.85, 0.08);
    house.add(plaque);

    // =========================================================
    // 4. PROPERLY SPACED RECESSED COLONIAL WINDOWS (Front, Back, Sides)
    // =========================================================
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x335373,
      roughness: 0.1,
      metalness: 0.78
    });

    function addColonialWindow(x, y, z, rotY = 0, w = 1.12, h = 1.72, withShutters = true) {
      const g = new THREE.Group();

      // White outer casing
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.14), trimMat);
      g.add(frame);

      // Projecting window sill & crown lintel
      const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.1, 0.22), stoneMat);
      sill.position.set(0, -h / 2 - 0.08, 0.04);
      g.add(sill);

      const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.28, 0.14, 0.18), stoneMat);
      lintel.position.set(0, h / 2 + 0.11, 0.03);
      g.add(lintel);

      // Reflective glass
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
      glass.position.z = 0.075;
      g.add(glass);

      // Crisp 6-over-6 mullions
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, h, 0.03), trimMat);
      vBar.position.z = 0.085;
      g.add(vBar);

      [-h * 0.22, 0.04, h * 0.26].forEach((hy) => {
        const hBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, 0.03), trimMat);
        hBar.position.set(0, hy, 0.085);
        g.add(hBar);
      });

      if (withShutters) {
        [-1, 1].forEach((dir) => {
          const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.32, h + 0.04, 0.06), shutterMat);
          shutter.position.set(dir * (w / 2 + 0.25), 0, 0.06);
          g.add(shutter);
        });
      }

      g.position.set(x, y, z);
      g.rotation.y = rotY;
      house.add(g);
    }

    // Front Symmetrical Windows (Spaced cleanly so shutters never collide!)
    [-5.85, -3.65, 3.65, 5.85].forEach((wx) => addColonialWindow(wx, 2.35, 0.02, 0));
    [-5.85, -3.65, 3.65, 5.85].forEach((wx) => addColonialWindow(wx, 5.35, 0.02, 0, 1.12, 1.64));

    // Grand Arched Palladian Center Window above the Front Portico (Fixed flat arch!)
    const palladian = new THREE.Group();
    const pRect = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.55, 0.14), trimMat);
    palladian.add(pRect);
    const pGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.38), glassMat);
    pGlass.position.z = 0.08;
    palladian.add(pGlass);

    // Flat semicircular arch frame lying flush against the brick wall
    const pArchFrame = new THREE.Mesh(new THREE.CircleGeometry(0.825, 24, 0, Math.PI), trimMat);
    pArchFrame.position.set(0, 0.77, 0.06);
    palladian.add(pArchFrame);

    const pArchGlass = new THREE.Mesh(new THREE.CircleGeometry(0.71, 24, 0, Math.PI), glassMat);
    pArchGlass.position.set(0, 0.77, 0.085);
    palladian.add(pArchGlass);

    // Vertical & horizontal mullions
    const pVBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.1, 0.03), trimMat);
    pVBar.position.set(0, 0.35, 0.095);
    palladian.add(pVBar);
    const pHBar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.03), trimMat);
    pHBar.position.set(0, 0.77, 0.095);
    palladian.add(pHBar);

    palladian.position.set(0, 5.1, 0.02);
    house.add(palladian);

    // Rear Windows + Sliding Patio Door
    [-5.0, 0, 5.0].forEach((wx) => addColonialWindow(wx, 5.35, -9.42, Math.PI, 1.2, 1.68, false));
    [-5.0, 4.8].forEach((wx) => addColonialWindow(wx, 2.35, -9.42, Math.PI, 1.2, 1.75, false));
    addColonialWindow(-1.2, 2.1, -9.42, Math.PI, 2.5, 2.25, false);

    // West Side Windows
    addColonialWindow(-7.82, 5.35, -2.0, -Math.PI / 2, 1.1, 1.6, false);
    addColonialWindow(-7.82, 2.35, -2.0, -Math.PI / 2, 1.1, 1.6, false);

    // =========================================================
    // 5. BACKYARD DECK WITH FULL RAILINGS
    // =========================================================
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x7c583c, roughness: 0.84 });
    const backDeck = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.24, 4.2), deckMat);
    backDeck.position.set(-1.2, 0.75, -11.5);
    backDeck.castShadow = true;
    backDeck.receiveShadow = true;
    house.add(backDeck);

    // Deck corner posts & top railings
    [-5.4, -1.2, 3.0].forEach((dx) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.65, 0.18), deckMat);
      post.position.set(dx, 0.825, -13.48);
      house.add(post);
    });
    const backRail = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.1, 0.12), deckMat);
    backRail.position.set(-1.2, 1.62, -13.48);
    house.add(backRail);

    // =========================================================
    // 6. LANDSCAPED MULCH BEDS & ORGANIC MULTI-CLUSTER SHRUBS
    // =========================================================
    const mulchMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.96 });
    [-5.1, 5.1].forEach((mx) => {
      const bed = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.1, 1.75), mulchMat);
      bed.position.set(mx, 0.05, 0.9);
      bed.receiveShadow = true;
      house.add(bed);
    });

    const shrubColors = [0x2d5a29, 0x386c31, 0x244a22, 0x427536];
    const shrubPositions = [-6.8, -5.6, -4.4, -3.3, 3.3, 4.4, 5.6, 6.8];
    shrubPositions.forEach((sx, i) => {
      const shrub = new THREE.Group();
      for (let p = 0; p < 5; p++) {
        const mat = new THREE.MeshStandardMaterial({
          color: shrubColors[(i + p) % shrubColors.length],
          roughness: 0.92
        });
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 + (p % 3) * 0.1, 1), mat);
        puff.position.set(
          (p - 2) * 0.18,
          0.26 + (p % 2) * 0.16,
          ((p * 7) % 3 - 1) * 0.14
        );
        puff.scale.set(1.1, 0.85, 1.0);
        puff.castShadow = true;
        shrub.add(puff);
      }
      shrub.position.set(sx, 0.08, 0.92);
      house.add(shrub);
    });

    return { house, leftDoorPivot, rightDoorPivot, foyerLight };
  }

  return { create };
})();
