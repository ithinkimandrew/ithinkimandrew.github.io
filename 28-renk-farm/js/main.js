(() => {
  const EDIT_DURATION = 21.0;
  const SCARE_DURATION = 2.6;

  // DOM References
  const container = document.getElementById("canvas-container");
  const fxLayer = document.getElementById("fx-layer");
  const photoStage = document.getElementById("photo-stage");
  const letterboxTop = document.getElementById("letterbox-top");
  const letterboxBottom = document.getElementById("letterbox-bottom");
  const memeOverlay = document.getElementById("meme-overlay");
  const memeTopEl = memeOverlay.querySelector(".meme-top");
  const memeBottomEl = memeOverlay.querySelector(".meme-bottom");
  const soundPrompt = document.getElementById("sound-prompt");
  const pwForm = document.getElementById("pw-form");
  const pwInput = document.getElementById("pw-input");
  const pwError = document.getElementById("pw-error");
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

  // Procedural Santa Clause stickers for the Christmas Jumpscare swarm
  function makeSantaSticker(emoji, label) {
    const c = document.createElement("canvas");
    c.width = 220;
    c.height = 220;
    const ctx = c.getContext("2d");
    ctx.font = "130px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emoji, 110, 96);
    if (label) {
      ctx.font = "900 28px Impact, sans-serif";
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 6;
      ctx.strokeText(label, 110, 186);
      ctx.fillStyle = "#ff1744";
      ctx.fillText(label, 110, 186);
    }
    return c.toDataURL();
  }

  const santaImages = [
    makeSantaSticker("🎅", "HO HO HO"),
    makeSantaSticker("🎅", "MERRY XMAS"),
    makeSantaSticker("🎅", ""),
    makeSantaSticker("🛷", "")
  ];

  let lastSantaBurst = 0;

  function spawnSantaSwarm(count = 10) {
    for (let i = 0; i < count; i++) {
      const el = document.createElement("img");
      el.className = "fly-item";
      el.src = santaImages[Math.floor(Math.random() * santaImages.length)];
      el.style.width = `${110 + Math.random() * 150}px`;
      el.style.left = "0";
      el.style.top = "0";
      el.style.zIndex = "26";
      fxLayer.appendChild(el);

      const angle = Math.random() * Math.PI * 2;
      const startX = 50 + Math.cos(angle) * -75;
      const startY = 50 + Math.sin(angle) * -75;
      const endX = 50 + Math.cos(angle) * 85;
      const endY = 50 + Math.sin(angle) * 85;
      const rot0 = (Math.random() - 0.5) * 90;
      const rot1 = rot0 + (Math.random() - 0.5) * 720;

      const anim = el.animate(
        [
          { transform: `translate(${startX}vw, ${startY}vh) rotate(${rot0}deg) scale(0.4)`, opacity: 1 },
          { transform: `translate(${endX}vw, ${endY}vh) rotate(${rot1}deg) scale(1.6)`, opacity: 0.95 }
        ],
        { duration: 650 + Math.random() * 450, easing: "linear", fill: "forwards" }
      );
      anim.onfinish = () => el.remove();
    }
  }
  function drawRedCircle(ctx, cx, cy, rx, ry, rot = -0.08) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = "#ff1744";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(3, -2, rx * 1.04, ry * 0.94, 0.06, 0.2, Math.PI * 2 + 0.1);
    ctx.stroke();
    ctx.restore();
  }

  function drawRedArrow(ctx, x1, y1, x2, y2) {
    ctx.save();
    ctx.strokeStyle = "#ff1744";
    ctx.fillStyle = "#ff1744";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 16 * Math.cos(ang - 0.45), y2 - 16 * Math.sin(ang - 0.45));
    ctx.lineTo(x2 - 16 * Math.cos(ang + 0.45), y2 - 16 * Math.sin(ang + 0.45));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function initGraphCanvas(title, subtitle) {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 400;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0e131d";
    ctx.fillRect(0, 0, 640, 400);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 634, 394);
    ctx.fillStyle = "#ffeb3b";
    ctx.font = "900 28px Impact, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(title, 28, 46);
    ctx.fillStyle = "#9db4d4";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(subtitle, 28, 72);
    return { c, ctx };
  }

  function makeBarGraphDataUrl(title, subtitle, bars, footer) {
    const { c, ctx } = initGraphCanvas(title, subtitle);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1.5;
    for (let y = 110; y <= 310; y += 50) {
      ctx.beginPath();
      ctx.moveTo(28, y);
      ctx.lineTo(612, y);
      ctx.stroke();
    }

    const maxH = 190, baseY = 310, colW = 140, gap = 45, startX = 72;
    bars.forEach((bar, i) => {
      const bx = startX + i * (colW + gap);
      const bh = bar.pct * maxH;
      ctx.fillStyle = bar.color;
      ctx.fillRect(bx, baseY - bh, colW, bh);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 22px Impact, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(bar.val, bx + colW / 2, baseY - bh - 10);
      ctx.fillStyle = "#dce6f5";
      ctx.font = "bold 15px sans-serif";
      ctx.fillText(bar.label, bx + colW / 2, baseY + 24);
    });

    ctx.fillStyle = "#ff4d5a";
    ctx.font = "900 18px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(footer, 320, 374);

    const bar3X = startX + 2 * (colW + gap) + colW / 2;
    drawRedCircle(ctx, bar3X, baseY - bars[2].pct * maxH - 18, 56, 26, -0.07);
    drawRedCircle(ctx, startX + colW / 2, baseY + 20, 62, 20, 0.06);
    drawRedArrow(ctx, bar3X - 115, 130, bar3X - 50, 110);
    return c.toDataURL();
  }

  function makeLineGraphDataUrl(title, subtitle, seriesA, seriesB, labels, footer) {
    const { c, ctx } = initGraphCanvas(title, subtitle);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1.5;
    for (let y = 110; y <= 300; y += 47) {
      ctx.beginPath();
      ctx.moveTo(50, y);
      ctx.lineTo(590, y);
      ctx.stroke();
    }

    const drawSeries = (pts, color, label) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      pts.forEach((v, i) => {
        const px = 70 + (i / (pts.length - 1)) * 500;
        const py = 300 - v * 185;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      pts.forEach((v, i) => {
        const px = 70 + (i / (pts.length - 1)) * 500;
        const py = 300 - v * 185;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fill();
      });

      const lastX = 570;
      const lastY = 300 - pts[pts.length - 1] * 185;
      ctx.fillStyle = color;
      ctx.font = "900 16px sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(label, lastX - 12, lastY - 12);
    };

    drawSeries(seriesA.pts, seriesA.color, seriesA.label);
    drawSeries(seriesB.pts, seriesB.color, seriesB.label);

    ctx.fillStyle = "#dce6f5";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    labels.forEach((lb, i) => {
      const px = 70 + (i / (labels.length - 1)) * 500;
      ctx.fillText(lb, px, 326);
    });

    ctx.fillStyle = "#ff4d5a";
    ctx.font = "900 18px sans-serif";
    ctx.fillText(footer, 320, 374);

    drawRedCircle(ctx, 565, 300 - seriesB.pts[seriesB.pts.length - 1] * 185, 42, 32, -0.1);
    drawRedCircle(ctx, 210, 323, 52, 18, 0.04);
    drawRedArrow(ctx, 430, 150, 525, 122);
    return c.toDataURL();
  }

  function makePieGraphDataUrl(title, subtitle, slices, footer) {
    const { c, ctx } = initGraphCanvas(title, subtitle);
    const cx = 210, cy = 225, r = 108;
    let angle = -Math.PI / 2;
    slices.forEach((sl) => {
      const span = sl.pct * Math.PI * 2;
      ctx.fillStyle = sl.color;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle, angle + span);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#0e131d";
      ctx.lineWidth = 3;
      ctx.stroke();
      angle += span;
    });

    // Legend
    slices.forEach((sl, i) => {
      const ly = 150 + i * 54;
      ctx.fillStyle = sl.color;
      ctx.fillRect(365, ly, 22, 22);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 17px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`${sl.label} (${Math.round(sl.pct * 100)}%)`, 398, ly + 17);
    });

    ctx.fillStyle = "#ff4d5a";
    ctx.font = "900 18px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(footer, 320, 374);

    drawRedCircle(ctx, 490, 162, 125, 24, -0.04);
    drawRedCircle(ctx, cx + 40, cy - 35, 55, 45, 0.12);
    drawRedArrow(ctx, 355, 290, 265, 240);
    return c.toDataURL();
  }

  function makeScatterGraphDataUrl(title, subtitle, dots, footer) {
    const { c, ctx } = initGraphCanvas(title, subtitle);
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(70, 105);
    ctx.lineTo(70, 315);
    ctx.lineTo(590, 315);
    ctx.stroke();

    dots.forEach((d) => {
      const dx = 85 + d.x * 485;
      const dy = 305 - d.y * 185;
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(dx, dy, d.r, 0, Math.PI * 2);
      ctx.fill();
      if (d.label) {
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 16px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(d.label, dx, dy - d.r - 8);
      }
    });

    ctx.fillStyle = "#9db4d4";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SQUARE FOOTAGE / LUXURY INDEX  →", 330, 340);

    ctx.fillStyle = "#ff4d5a";
    ctx.font = "900 18px sans-serif";
    ctx.fillText(footer, 320, 374);

    const omarDot = dots[dots.length - 1];
    const ox = 85 + omarDot.x * 485;
    const oy = 305 - omarDot.y * 185;
    drawRedCircle(ctx, ox, oy, 48, 38, -0.06);
    drawRedCircle(ctx, 180, 275, 65, 35, 0.08);
    drawRedArrow(ctx, ox - 110, oy + 50, ox - 32, oy + 12);
    return c.toDataURL();
  }

  // 7 Completely Unique Graphs (Each Appears Only Once!)
  const statGraphs = [
    // 1. Vertical Bar Chart: Annual Income Needed
    makeBarGraphDataUrl(
      "ANNUAL INCOME NEEDED TO AFFORD",
      "28 Renk Farm Dr vs. Actual Middle Class",
      [
        { label: "US Median", val: "$80K", pct: 0.21, color: "#4caf50" },
        { label: "NJ Median", val: "$101K", pct: 0.27, color: "#29b6f6" },
        { label: "Omar House", val: "$390K+", pct: 1.0, color: "#ff2a3c" }
      ],
      "VERDICT: 4.9x MEDIAN INCOME • NOT MIDDLE CLASS"
    ),
    // 2. Line Graph: Mortgage Payment vs. Middle Class Paycheck
    makeLineGraphDataUrl(
      "MONTHLY MORTGAGE VS. AVERAGE WAGE",
      "2018 – 2026 Trend (Est. $9,800/mo @ 20% Down)",
      { label: "Avg Middle Class Budget", color: "#4caf50", pts: [0.18, 0.20, 0.22, 0.23, 0.24] },
      { label: "28 Renk Farm Mortgage", color: "#ff2a3c", pts: [0.42, 0.55, 0.72, 0.88, 1.0] },
      ["2018", "2020", "2022", "2024", "2026"],
      "THE LINES ARE NOT EVEN IN THE SAME STRATOSPHERE"
    ),
    // 3. Pie Chart: % of US Households That Can Afford This
    makePieGraphDataUrl(
      "US HOUSEHOLDS THAT CAN AFFORD $1.56M",
      "Based on Standard 28% Debt-to-Income Rule",
      [
        { label: "Top 3% Earners", pct: 0.03, color: "#ffeb3b" },
        { label: "Actual Middle Class (Can't)", pct: 0.97, color: "#29b6f6" }
      ],
      "97% OF AMERICA LOCKED OUT OF THE FRONT DOOR"
    ),
    // 4. Vertical Bar Chart: Home Price Comparison
    makeBarGraphDataUrl(
      "HOME PRICE COMPARISON",
      "Sold Aug 17, 2026 • South Brunswick, NJ",
      [
        { label: "US Avg Home", val: "$420K", pct: 0.27, color: "#4caf50" },
        { label: "NJ Avg Home", val: "$540K", pct: 0.35, color: "#29b6f6" },
        { label: "28 Renk Farm", val: "$1.56M", pct: 1.0, color: "#ffab00" }
      ],
      "3.7x THE AVERAGE AMERICAN HOUSE"
    ),
    // 5. Scatter Plot: Price vs Square Footage Outlier
    makeScatterGraphDataUrl(
      "NEIGHBORHOOD PRICE VS. SIZE OUTLIER",
      "Middlesex County Residential Listings",
      [
        { x: 0.15, y: 0.20, r: 9, color: "#4caf50" },
        { x: 0.22, y: 0.26, r: 10, color: "#4caf50", label: "Middle Class" },
        { x: 0.31, y: 0.28, r: 8, color: "#29b6f6" },
        { x: 0.42, y: 0.38, r: 11, color: "#29b6f6" },
        { x: 0.50, y: 0.44, r: 9, color: "#29b6f6" },
        { x: 0.90, y: 0.94, r: 22, color: "#ff1744", label: "OMAR ($1.56M)" }
      ],
      "STATISTICALLY A MANSION • NO AI USED IN THIS"
    ),
    // 6. Line Graph: Property Tax & Upkeep Spike
    makeLineGraphDataUrl(
      "NJ PROPERTY TAX & UTILITY CURVE",
      "Estimated Annual Ownership Cost ($28K+/yr Taxes)",
      { label: "Regular Starter Home", color: "#29b6f6", pts: [0.15, 0.17, 0.19, 0.21, 0.22] },
      { label: "28 Renk Farm Dr", color: "#ffab00", pts: [0.48, 0.62, 0.74, 0.86, 0.98] },
      ["Yr 1", "Yr 2", "Yr 3", "Yr 4", "Yr 5"],
      "PROPERTY TAX ALONE = A BRAND NEW CAR EVERY YEAR"
    ),
    // 7. Vertical Bar Chart: Square Footage & Specs
    makeBarGraphDataUrl(
      "SQUARE FOOTAGE & SPECS",
      "4 Bedrooms • 3.5 Baths • 2-Car Garage",
      [
        { label: "US Avg", val: "2,100 sf", pct: 0.54, color: "#29b6f6" },
        { label: "Middle Class", val: "2,250 sf", pct: 0.58, color: "#4caf50" },
        { label: "28 Renk Farm", val: "3,856 sf", pct: 1.0, color: "#e040fb" }
      ],
      "SOURCE: REAL ESTATE MATH • NO AI USED IN THIS"
    )
  ];

  const chaosPhrases = [
    "NO AI USED IN THIS",
    "NO AI USED IN THIS (100% REAL)",
    "$1,560,000",
    "3,856 SQ FT",
    "4 BED • 3.5 BATH",
    "28 RENK FARM DR",
    "SOUTH BRUNSWICK, NJ",
    "MIDDLE CLASS??"
  ];

  const mlgMemePairs = [
    ['When the omar house is "Middle class"', "Bottom text"],
    ["28 RENK FARM DR • NJ 08852", '3,856 SQ FT OF "MIDDLE CLASS"'],
    ["SOLD FOR $1,560,000", "SOUTH BRUNSWICK TWP"],
    ["4 BEDROOMS • 3.5 BATHS", "NO AI USED IN THIS"],
    ["2-STORY BRICK COLONIAL", "MOM GET THE CAMERA"],
    ["AUG 17, 2026 • $1.56M", "100% HUMBLE CRIB"],
    ["2-CAR CARRIAGE GARAGE", "NO AI USED IN THIS"],
    ['When the omar house is "Middle class"', "Bottom text"],
    ["28 RENK FARM DR", "3,856 SQ FT"],
    ['When the omar house is "Middle class"', "Bottom text"]
  ];

  function spawnHitmarker() {
    const hm = document.createElement("div");
    hm.className = "mlg-hitmarker";
    hm.textContent = "✖";
    hm.style.left = "50%";
    hm.style.top = "50%";
    fxLayer.appendChild(hm);
    const anim = hm.animate(
      [
        { transform: "translate(-50%, -50%) scale(0.6)", opacity: 0.9 },
        { transform: "translate(-50%, -50%) scale(1.25)", opacity: 0 }
      ],
      { duration: 220, easing: "ease-out", fill: "forwards" }
    );
    anim.onfinish = () => hm.remove();
  }

  function updateMlgMemeText(shotIdx) {
    const pair = mlgMemePairs[shotIdx % mlgMemePairs.length];
    memeTopEl.textContent = pair[0];
    memeBottomEl.textContent = pair[1];

    const tilt = shotIdx % 2 === 0 ? 2.5 : -2.5;
    memeTopEl.style.color = "#ffffff";
    memeBottomEl.style.color = shotIdx % 3 === 0 ? "#ffeb3b" : "#ffffff";
    memeTopEl.style.transform = `rotate(${tilt}deg) scale(1.06)`;
    memeBottomEl.style.transform = `rotate(${-tilt}deg) scale(1.06)`;
  }

  function spawnFlyingChaos(shotIdx) {
    // 1. Alternate prominently between stat graphs (odd shots) and Photos-1-001 (even shots)
    photoStage.innerHTML = "";
    const imgEl = document.createElement("img");
    imgEl.className = "fly-img";
    const isGraph = shotIdx % 2 === 1;
    imgEl.src = isGraph
      ? statGraphs[Math.floor(shotIdx / 2) % statGraphs.length]
      : chaosImages[Math.floor(shotIdx / 2) % chaosImages.length];
    if (isGraph) {
      imgEl.style.width = "min(560px, 78vw)";
      imgEl.style.maxHeight = "58vh";
      imgEl.style.objectFit = "contain";
      imgEl.style.border = "4px solid #ffeb3b";
      imgEl.style.boxShadow = "0 0 36px rgba(255, 23, 68, 0.55), 0 18px 42px rgba(0, 0, 0, 0.85)";
    }
    photoStage.appendChild(imgEl);

    const fromLeft = shotIdx % 2 === 0;
    const enterX = fromLeft ? "-55vw" : "55vw";
    const exitX = fromLeft ? "55vw" : "-55vw";
    const tilt = fromLeft ? -2.5 : 2.5;

    const imgAnim = imgEl.animate(
      [
        {
          transform: `translateX(${enterX}) scale(0.65) rotate(${tilt * 3}deg)`,
          opacity: 0,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)"
        },
        {
          transform: `translateX(0px) scale(1.0) rotate(${tilt}deg)`,
          opacity: 1,
          offset: 0.16,
          easing: "linear"
        },
        {
          transform: `translateX(0px) scale(1.05) rotate(${-tilt * 0.5}deg)`,
          opacity: 1,
          offset: 0.84,
          easing: "cubic-bezier(0.7, 0, 0.84, 0)"
        },
        {
          transform: `translateX(${exitX}) scale(0.7) rotate(${-tilt * 3}deg)`,
          opacity: 0
        }
      ],
      { duration: 1380, fill: "forwards" }
    );
    imgAnim.onfinish = () => imgEl.remove();

    // 2. Multiple readable flying strings at once (top/bottom/diagonal lanes + "NO AI USED IN THIS")
    const stringCount = shotIdx % 2 === 0 ? 3 : 2;
    const laneYs = [20, 74, 34];
    for (let i = 0; i < stringCount; i++) {
      const txtEl = document.createElement("div");
      txtEl.className = "fly-item fly-text";
      const isNoAi = i === 1 && shotIdx % 2 === 0;
      txtEl.textContent = isNoAi
        ? "NO AI USED IN THIS"
        : chaosPhrases[(shotIdx * 2 + i) % chaosPhrases.length];
      txtEl.style.fontSize = `${26 + (i % 2) * 8}px`;
      txtEl.style.color = isNoAi ? "#ffeb3b" : i === 2 ? "#00e5ff" : "#ffffff";
      txtEl.style.left = "0";
      txtEl.style.top = "0";
      fxLayer.appendChild(txtEl);

      const dirLeft = (shotIdx + i) % 2 === 0;
      const tStartX = dirLeft ? -26 : 106;
      const tEndX = dirLeft ? 108 : -28;
      const tY = laneYs[i] + (Math.random() - 0.5) * 8;
      const tYEnd = tY + (Math.random() - 0.5) * 14;

      const txtAnim = txtEl.animate(
        [
          { transform: `translate(${tStartX}vw, ${tY}vh) rotate(${dirLeft ? -6 : 6}deg)`, opacity: 0.96 },
          { transform: `translate(${tEndX}vw, ${tYEnd}vh) rotate(${dirLeft ? 8 : -8}deg)`, opacity: 0.9 }
        ],
        { duration: 1550 + i * 220, easing: "linear", fill: "forwards" }
      );
      txtAnim.onfinish = () => txtEl.remove();
    }
  }

  // =========================================================
  // 21-SECOND SNAPPY BEAT-SYNCED EDIT MONTAGE (14 Shots @ 1.5s each)
  // =========================================================
  const montageShots = [
    { start: 0.0,  end: 1.5,  flash: 0.48, rollStart: -0.07, rollEnd: 0.0,  fovStart: 64, fovEnd: 46, camStart: [5.2, 1.2, 23.8],  camEnd: [0.8, 2.2, 16.0],  lookStart: [2.4, 1.4, 17.5], lookEnd: [0, 3.8, -1.0] },
    { start: 1.5,  end: 3.0,  flash: 0.38, rollStart: 0.07,  rollEnd: -0.04, fovStart: 50, fovEnd: 42, camStart: [-7.0, 2.8, 9.5],  camEnd: [6.5, 4.8, 8.6],   lookStart: [0, 3.8, 0.2],    lookEnd: [0, 4.5, 0.0] },
    { start: 3.0,  end: 4.5,  flash: 0.38, rollStart: -0.06, rollEnd: 0.03, fovStart: 58, fovEnd: 44, camStart: [15.5, 1.4, 15.0], camEnd: [10.4, 2.4, 5.0],  lookStart: [10.6, 2.1, 1.2], lookEnd: [9.4, 2.6, -1.0] },
    { start: 4.5,  end: 6.0,  flash: 0.40, rollStart: 0.06,  rollEnd: 0.0,  fovStart: 48, fovEnd: 38, camStart: [0, 5.8, 12.2],    camEnd: [0, 5.2, 5.4],     lookStart: [0, 5.2, 0.0],    lookEnd: [0, 5.2, 0.0] },
    { start: 6.0,  end: 7.5,  flash: 0.38, rollStart: -0.06, rollEnd: 0.02, fovStart: 56, fovEnd: 46, camStart: [-13.8, 1.6, 3.5], camEnd: [-11.8, 7.6, -4.0], lookStart: [-7.8, 4.5, -4.7], lookEnd: [-7.8, 7.8, -4.7] },
    { start: 7.5,  end: 9.0,  flash: 0.42, rollStart: 0.05,  rollEnd: -0.05, fovStart: 54, fovEnd: 48, camStart: [-9.5, 2.4, -18.5], camEnd: [8.8, 3.8, -17.2], lookStart: [-1.0, 2.8, -9.5], lookEnd: [0.0, 3.4, -9.0] },
    { start: 9.0,  end: 10.5, flash: 0.42, rollStart: -0.06, rollEnd: 0.04, fovStart: 60, fovEnd: 48, camStart: [15.5, 14.0, -9.0], camEnd: [-12.0, 12.5, 11.0], lookStart: [0, 4.5, -4.0],  lookEnd: [0, 3.5, -2.0] },
    { start: 10.5, end: 12.0, flash: 0.40, rollStart: 0.06,  rollEnd: 0.0,  fovStart: 46, fovEnd: 36, camStart: [3.4, 2.1, 6.2],   camEnd: [0.5, 2.0, 3.0],   lookStart: [0.6, 1.9, 0.1],  lookEnd: [0.0, 1.9, 0.1] },
    { start: 12.0, end: 13.5, flash: 0.45, rollStart: -0.05, rollEnd: 0.05, fovStart: 58, fovEnd: 44, camStart: [-5.2, 1.2, 5.8],  camEnd: [5.2, 3.0, 5.2],   lookStart: [0, 4.4, 1.4],    lookEnd: [0, 3.8, 1.4] },
    { start: 13.5, end: 15.0, flash: 0.45, rollStart: 0.0,   rollEnd: 0.0,  fovStart: 58, fovEnd: 44, camStart: [0, 4.2, 26.8],    camEnd: [0, 3.4, 17.5],    lookStart: [0, 3.8, -2.0],   lookEnd: [0, 3.4, -1.0] },
    { start: 15.0, end: 16.5, flash: 0.38, rollStart: -0.05, rollEnd: 0.04, fovStart: 52, fovEnd: 46, camStart: [16.5, 6.0, 10.0], camEnd: [12.0, 8.2, -10.0], lookStart: [4.0, 3.4, -3.0], lookEnd: [0, 3.6, -4.5] },
    { start: 16.5, end: 18.0, flash: 0.38, rollStart: 0.05,  rollEnd: -0.04, fovStart: 52, fovEnd: 46, camStart: [-7.8, 6.8, 13.0], camEnd: [6.8, 5.6, 13.2],  lookStart: [0, 5.2, -1.0],   lookEnd: [0, 3.8, 0.0] },
    { start: 18.0, end: 19.5, flash: 0.40, rollStart: -0.04, rollEnd: 0.02, fovStart: 54, fovEnd: 58, camStart: [-4.5, 5.2, 19.5], camEnd: [2.2, 3.6, 17.8],  lookStart: [0, 3.0, 0.5],    lookEnd: [0, 2.2, 0.4] },
    { start: 19.5, end: 21.0, flash: 0.35, rollStart: 0.02,  rollEnd: 0.0,  fovStart: 58, fovEnd: 60, camStart: [2.2, 3.6, 17.8],  camEnd: [0.0, 1.68, 16.5], lookStart: [0, 2.2, 0.4],    lookEnd: [0, 1.68, 0.0] }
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

  pwForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (pwInput.value === "imomarbutgay") {
      pwError.textContent = "";
      beginExperience();
    } else {
      pwError.textContent = "wrong password";
      pwInput.value = "";
      pwInput.focus();
    }
  });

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
        photoStage.innerHTML = "";
        container.style.filter = "none";
        memeTopEl.textContent = "walk towards the house";
        memeBottomEl.textContent = "Bottom text";
        memeTopEl.style.color = "#ffffff";
        memeBottomEl.style.color = "#ffffff";
        memeTopEl.style.transform = "none";
        memeBottomEl.style.transform = "none";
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

      // Trigger clean beat-cut flash + occasional hitmarker + meme caption change + 1 photo & 1 caption
      if (shotIdx !== lastShotIndex) {
        lastShotIndex = shotIdx;
        spawnFlyingChaos(shotIdx);
        updateMlgMemeText(shotIdx);
        if (shotIdx % 2 === 1) spawnHitmarker();
        if (shot.flash > 0) {
          cutFlash.style.opacity = String(shot.flash);
          setTimeout(() => {
            cutFlash.style.opacity = "0";
          }, 65);
        }
      }

      // Clean beat-synced FOV zoom pump & subtle punch (no messy rainbow spam)
      const beat = Audio.getBeatEnergy(t);
      const baseFov = THREE.MathUtils.lerp(shot.fovStart, shot.fovEnd, ramp);
      camera.fov = THREE.MathUtils.clamp(baseFov - beat * 6.5, 32, 72);
      camera.updateProjectionMatrix();

      const beatShake = beat * 0.08;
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

      // Subtle cinematic tilt + beat kick
      const roll = THREE.MathUtils.lerp(shot.rollStart, shot.rollEnd, ramp);
      camera.rotation.z += roll + beat * 0.03 * (shotIdx % 2 === 0 ? 1 : -1);

      // Crisp punchy contrast/saturation pop on bass kicks
      container.style.filter = `contrast(${(1.06 + beat * 0.18).toFixed(2)}) saturate(${(1.1 + beat * 0.24).toFixed(2)})`;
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
        Audio.playHoHoHoChristmas();
        spawnSantaSwarm(16);
        lastSantaBurst = now;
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
      if (now - lastSantaBurst > 0.18) {
        lastSantaBurst = now;
        spawnSantaSwarm(8);
      }
      if (s >= SCARE_DURATION) {
        phase = "done";
        fxLayer.innerHTML = "";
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
