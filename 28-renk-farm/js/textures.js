window.RenkFarm = window.RenkFarm || {};

window.RenkFarm.Textures = (() => {
  function createBrickTextures() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");

    const b = document.createElement("canvas");
    b.width = 512;
    b.height = 512;
    const bctx = b.getContext("2d");

    // Mortar base
    ctx.fillStyle = "#c4beb5";
    ctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = "#303030";
    bctx.fillRect(0, 0, 512, 512);

    const rows = 24;
    const cols = 8;
    const bh = 512 / rows;
    const bw = 512 / cols;
    const palette = ["#8f4637", "#7d3a2d", "#9e5140", "#6f3328", "#884334", "#964b3b", "#773a2f"];

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (bw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const x = col * bw + offset;
        const y = r * bh;
        ctx.fillStyle = palette[(r * 11 + col * 5 + 100) % palette.length];
        ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);

        // Subtle brick surface variation
        ctx.fillStyle = (r + col) % 2 === 0 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)";
        ctx.fillRect(x + 2, y + 2, bw - 4, (bh - 4) * 0.45);

        bctx.fillStyle = "#d8d8d8";
        bctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
      }
    }

    const map = new THREE.CanvasTexture(c);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(4, 2.2);

    const bumpMap = new THREE.CanvasTexture(b);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(4, 2.2);

    return { map, bumpMap };
  }

  function createSidingTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#f0ede4";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 16) {
      const grad = ctx.createLinearGradient(0, y, 0, y + 16);
      grad.addColorStop(0, "#d8d4ca");
      grad.addColorStop(0.15, "#f4f1e8");
      grad.addColorStop(1, "#e7e3d8");
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, 256, 16);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 3);
    return tex;
  }

  function createRoofTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#232830";
    ctx.fillRect(0, 0, 512, 512);

    const rows = 20;
    const rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * 24;
      for (let x = -48; x < 512; x += 48) {
        const v = 36 + ((r * 13 + x * 7) % 18);
        ctx.fillStyle = `rgb(${v},${v + 4},${v + 9})`;
        ctx.fillRect(x + off + 1, r * rh + 1, 46, rh - 2);
      }
      // Shadow line under each shingle course
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(0, (r + 1) * rh - 3, 512, 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 4);
    return tex;
  }

  function createGrassTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#4c7a38";
    ctx.fillRect(0, 0, 512, 512);

    // Subtle lawn mowing stripes
    for (let x = 0; x < 512; x += 64) {
      ctx.fillStyle = (x / 64) % 2 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.035)";
      ctx.fillRect(x, 0, 64, 512);
    }

    // Organic grass grain
    for (let i = 0; i < 6500; i++) {
      const gx = Math.random() * 512;
      const gy = Math.random() * 512;
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(95,142,64,0.28)" : "rgba(38,68,28,0.25)";
      ctx.fillRect(gx, gy, 2, 3);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(22, 22);
    return tex;
  }

  function createAsphaltTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#3f434b";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4500; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const s = 45 + Math.floor(Math.random() * 35);
      ctx.fillStyle = `rgb(${s},${s + 2},${s + 5})`;
      ctx.fillRect(x, y, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    return tex;
  }

  function createPaverTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#6e6860";
    ctx.fillRect(0, 0, 256, 256);
    const colors = ["#a59c90", "#968e83", "#b2a99c", "#8c847a"];
    for (let y = 0; y < 256; y += 32) {
      const off = ((y / 32) % 2) * 16;
      for (let x = -32; x < 256; x += 32) {
        ctx.fillStyle = colors[((x + y) / 32 + 16) % colors.length];
        ctx.fillRect(x + off + 2, y + 2, 28, 28);
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 10);
    return tex;
  }

  function createSkyDomeTexture() {
    const c = document.createElement("canvas");
    c.width = 32;
    c.height = 512;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, "#3b7dd8");   // Zenith morning blue
    grad.addColorStop(0.35, "#78b4eb");  // Mid sky
    grad.addColorStop(0.52, "#d8e9f8");  // Soft horizon haze
    grad.addColorStop(0.58, "#f5e6cc");  // Warm golden morning horizon
    grad.addColorStop(1.0, "#8eb07c");   // Below horizon
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 512);
    return new THREE.CanvasTexture(c);
  }

  function createSignTexture(text, bg = "#1c4a2e", fg = "#ffffff", fontSize = 54) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.fillStyle = fg;
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 66);
    return new THREE.CanvasTexture(c);
  }

  return {
    createBrickTextures,
    createSidingTexture,
    createRoofTexture,
    createGrassTexture,
    createAsphaltTexture,
    createPaverTexture,
    createSkyDomeTexture,
    createSignTexture
  };
})();
