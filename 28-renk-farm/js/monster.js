window.RenkFarm = window.RenkFarm || {};

window.RenkFarm.Monster = (() => {
  function create(scene) {
    const monster = new THREE.Group();
    monster.visible = false;
    scene.add(monster);

    const corpseSkinMat = new THREE.MeshStandardMaterial({
      color: 0xd4cbc0,
      roughness: 0.72,
      metalness: 0.05
    });
    const darkVoidMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const bloodMat = new THREE.MeshStandardMaterial({
      color: 0x6b0206,
      roughness: 0.18,
      metalness: 0.15
    });
    const hairMat = new THREE.MeshBasicMaterial({ color: 0x0a090c });

    // Gaunt elongated head
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.4, 22, 22), corpseSkinMat);
    skull.scale.set(0.82, 1.42, 0.94);
    monster.add(skull);

    // Sunken cheekbones
    [-0.22, 0.22].forEach((cx) => {
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), corpseSkinMat);
      cheek.position.set(cx, -0.02, 0.24);
      monster.add(cheek);
    });

    // Matted wild hair strands
    for (let h = 0; h < 14; h++) {
      const angle = (h / 13 - 0.5) * 2.4;
      const strand = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.75, 5), hairMat);
      strand.position.set(Math.sin(angle) * 0.36, 0.22 + Math.cos(angle) * 0.18, 0.05);
      strand.rotation.z = -angle * 0.65;
      strand.rotation.x = 0.25;
      monster.add(strand);
    }

    // Hollow black sockets + bloodshot pinprick eyes
    [-0.145, 0.145].forEach((ex) => {
      const socket = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), darkVoidMat);
      socket.scale.set(1.05, 1.32, 0.65);
      socket.position.set(ex, 0.12, 0.32);
      monster.add(socket);

      const sclera = new THREE.Mesh(
        new THREE.SphereGeometry(0.052, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffd6d6 })
      );
      sclera.position.set(ex, 0.12, 0.38);
      monster.add(sclera);

      const pupil = new THREE.Mesh(
        new THREE.SphereGeometry(0.016, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x000000 })
      );
      pupil.position.set(ex, 0.12, 0.425);
      monster.add(pupil);
    });

    // Unhinged screaming abyssal mouth
    const mouthVoid = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 18), darkVoidMat);
    mouthVoid.scale.set(0.84, 1.68, 0.65);
    mouthVoid.position.set(0, -0.28, 0.28);
    monster.add(mouthVoid);

    const jaw = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.065, 10, 18, Math.PI), corpseSkinMat);
    jaw.rotation.z = Math.PI;
    jaw.position.set(0, -0.44, 0.25);
    monster.add(jaw);

    // Crooked jagged needle teeth
    const toothMat = new THREE.MeshStandardMaterial({ color: 0xe6d9b8, roughness: 0.25 });
    for (let i = -5; i <= 5; i++) {
      const angle = i * 0.19;
      const tx = Math.sin(angle) * 0.18;
      const tz = 0.27 + Math.cos(angle) * 0.12;

      const upperTooth = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.13, 5), toothMat);
      upperTooth.rotation.x = Math.PI + (Math.random() - 0.5) * 0.25;
      upperTooth.rotation.z = (Math.random() - 0.5) * 0.25;
      upperTooth.position.set(tx, -0.05, tz);
      monster.add(upperTooth);

      const lowerTooth = new THREE.Mesh(new THREE.ConeGeometry(0.019, 0.12, 5), toothMat);
      lowerTooth.rotation.x = (Math.random() - 0.5) * 0.25;
      lowerTooth.position.set(tx * 0.94, -0.52, tz);
      monster.add(lowerTooth);
    }

    // Torn crimson blood streaks
    [-0.145, 0.145].forEach((bx) => {
      const streak = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.34, 0.04), bloodMat);
      streak.position.set(bx, -0.08, 0.35);
      monster.add(streak);
    });
    [-0.21, 0.21].forEach((mx) => {
      const tear = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.04), bloodMat);
      tear.position.set(mx, -0.3, 0.32);
      tear.rotation.z = mx > 0 ? -0.35 : 0.35;
      monster.add(tear);
    });

    // Long bony clawed hands
    [-1, 1].forEach((side) => {
      const hand = new THREE.Group();
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.6, 8), corpseSkinMat);
      forearm.rotation.x = Math.PI / 2;
      forearm.position.set(0, -0.1, -0.25);
      hand.add(forearm);

      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.24, 0.07), corpseSkinMat);
      hand.add(palm);

      for (let f = 0; f < 5; f++) {
        const finger = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.42, 6), corpseSkinMat);
        finger.position.set((f - 2) * 0.044, 0.24, 0.08);
        finger.rotation.x = 0.55;
        finger.rotation.z = (f - 2) * -0.15;
        hand.add(finger);
      }

      hand.position.set(side * 0.52, -0.16, 0.36);
      hand.rotation.z = side * 0.28;
      hand.rotation.y = side * -0.38;
      monster.add(hand);
    });

    const scareLightWhite = new THREE.PointLight(0xffffff, 0, 10, 1.0);
    const scareLightRed = new THREE.PointLight(0xff0000, 0, 10, 1.0);
    scene.add(scareLightWhite);
    scene.add(scareLightRed);

    return { monster, scareLightWhite, scareLightRed };
  }

  return { create };
})();
