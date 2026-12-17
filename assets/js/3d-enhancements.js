// ZIP 1 3D scene + interactive techstack adapted for the original Coder Fkie portfolio.
(function initHero3DScene() {
  if (typeof THREE === "undefined") return;

  const canvas = document.getElementById("hero-canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 1.56, 3.65);

  /* --- Helper: Capsule (Compatible with Three.js r128) --- */
  function createCapsule(radius, length, material) {
    const group = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 20), material);
    const topCap = new THREE.Mesh(new THREE.SphereGeometry(radius, 20, 14), material);
    const botCap = new THREE.Mesh(new THREE.SphereGeometry(radius, 20, 14), material);
    topCap.position.y = length / 2;
    botCap.position.y = -length / 2;
    group.add(cyl, topCap, botCap);
    return group;
  }

  /* --- Lighting (Matches Video's Purple Rim + Pink Monitor Glow) --- */
  const ambientLight = new THREE.AmbientLight(0xd9c8ff, 0.55);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
  keyLight.position.set(2.5, 4.5, 4);
  scene.add(keyLight);

  const purpleRimLight = new THREE.PointLight(0xa855f7, 2.8, 12);
  purpleRimLight.position.set(-2.2, 2.2, -1.8);
  scene.add(purpleRimLight);

  const violetBackLight = new THREE.PointLight(0x7c3aed, 2.2, 10);
  violetBackLight.position.set(1.8, 1.8, -2.5);
  scene.add(violetBackLight);

  /* --- Materials --- */
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd99b76, roughness: 0.58, metalness: 0.04 });
  const hoodieMat = new THREE.MeshStandardMaterial({ color: 0x22202b, roughness: 0.78, metalness: 0.08 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2b2936, roughness: 0.82 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf0eef5, roughness: 0.45 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x16141d, roughness: 0.7 });
  const capWhiteMat = new THREE.MeshStandardMaterial({ color: 0xe6e5ec, roughness: 0.55 });
  const capDarkMat = new THREE.MeshStandardMaterial({ color: 0x17151f, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x18131d, roughness: 0.8 });
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.15 });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x140d18, roughness: 0.1 });
  const teethMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const mouthDarkMat = new THREE.MeshStandardMaterial({ color: 0x2b1218, roughness: 0.8 });

  const deskTopMat = new THREE.MeshStandardMaterial({ color: 0xf4f3f8, roughness: 0.32, metalness: 0.05 });
  const metalDarkMat = new THREE.MeshStandardMaterial({ color: 0x191722, roughness: 0.4, metalness: 0.5 });
  const chairSeatMat = new THREE.MeshStandardMaterial({ color: 0xdad5e3, roughness: 0.6 });
  const keyboardMat = new THREE.MeshStandardMaterial({ color: 0x252330, roughness: 0.45 });
  const keycapMat = new THREE.MeshStandardMaterial({ color: 0xe5e0f0, roughness: 0.4, emissive: 0x3b1f5e, emissiveIntensity: 0.25 });

  /* --- Dynamic Animated Monitor Screen Canvas --- */
  const screenCanvas = document.createElement("canvas");
  screenCanvas.width = 512;
  screenCanvas.height = 320;
  const sctx = screenCanvas.getContext("2d");
  const screenTexture = new THREE.CanvasTexture(screenCanvas);

  function drawMonitorScreen(time) {
    const grad = sctx.createLinearGradient(0, 0, 512, 320);
    grad.addColorStop(0, "#ff7aa8");
    grad.addColorStop(0.55, "#e066a9");
    grad.addColorStop(1, "#a855f7");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 512, 320);

    // Subtle glass UI editor overlay
    sctx.fillStyle = "rgba(22, 10, 32, 0.28)";
    sctx.fillRect(26, 26, 460, 268);

    // Window dots
    ["#ff5f56", "#ffbd2e", "#27c93f"].forEach((c, i) => {
      sctx.fillStyle = c;
      sctx.beginPath();
      sctx.arc(48 + i * 18, 46, 5, 0, Math.PI * 2);
      sctx.fill();
    });

    // Animated typing code bars
    const scrollOffset = (time * 28) % 24;
    for (let i = 0; i < 9; i++) {
      const y = 76 + i * 22 - (scrollOffset * 0.35);
      const w = 90 + ((Math.sin(i * 1.9 + Math.floor(time * 2)) + 1) * 120);
      sctx.fillStyle = i % 3 === 0 ? "rgba(255, 255, 255, 0.85)" : "rgba(255, 224, 244, 0.55)";
      sctx.fillRect(46 + (i % 2) * 24, y, w, 8);
    }

    // Blinking cursor
    if (Math.floor(time * 3) % 2 === 0) {
      sctx.fillStyle = "#ffffff";
      sctx.fillRect(220, 240, 10, 16);
    }
    screenTexture.needsUpdate = true;
  }
  drawMonitorScreen(0);

  const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture });

  /* =========================================================
     MASTER STAGE GROUP (Holds Character + Chair + Desk)
     ========================================================= */
  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  /* --- A. CHARACTER GROUP --- */
  const characterGroup = new THREE.Group();
  stageGroup.add(characterGroup);

  // 1. Torso / Hoodie
  const torsoGroup = new THREE.Group();
  characterGroup.add(torsoGroup);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.62, 24), hoodieMat);
  chest.scale.set(1.12, 1, 0.78);
  chest.position.set(0, 0.94, -0.04);
  torsoGroup.add(chest);

  // Rounded shoulders
  const shoulderBar = createCapsule(0.145, 0.44, hoodieMat);
  shoulderBar.rotation.z = Math.PI / 2;
  shoulderBar.position.set(0, 1.18, -0.04);
  torsoGroup.add(shoulderBar);

  // Hoodie collar / neck rim
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.055, 14, 26), hoodieMat);
  collar.rotation.x = Math.PI / 2 + 0.12;
  collar.position.set(0, 1.27, -0.04);
  torsoGroup.add(collar);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.18, 18), skinMat);
  neck.position.set(0, 1.32, -0.02);
  torsoGroup.add(neck);

  // 2. Stylized Cartoon Head + Backwards Cap (Matches Video!)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.58, -0.01);
  characterGroup.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.295, 32, 26), skinMat);
  cranium.scale.set(0.95, 1.07, 0.96);
  headGroup.add(cranium);

  // Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 14), skinMat);
    ear.scale.set(0.65, 1.1, 0.75);
    ear.position.set(side * 0.28, -0.02, -0.02);
    headGroup.add(ear);
  });

  // Backwards Baseball Cap (White Crown + Black Backwards Brim)
  const capCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.308, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.52),
    capWhiteMat
  );
  capCrown.scale.set(0.97, 1.02, 1.0);
  capCrown.position.set(0, 0.045, -0.01);
  capCrown.rotation.x = -0.14;
  headGroup.add(capCrown);

  const capBand = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.022, 12, 32), capDarkMat);
  capBand.rotation.x = Math.PI / 2 - 0.14;
  capBand.position.set(0, 0.055, -0.01);
  headGroup.add(capBand);

  const capButton = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), capDarkMat);
  capButton.position.set(0, 0.36, -0.05);
  headGroup.add(capButton);

  // Backwards Brim sticking out behind the head
  const capBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.024, 24, 1, false, 0, Math.PI), capDarkMat);
  capBrim.scale.set(1.05, 1, 1.25);
  capBrim.rotation.y = Math.PI / 2;
  capBrim.rotation.z = -0.12;
  capBrim.position.set(0, 0.06, -0.26);
  headGroup.add(capBrim);

  // Dark Hair peeks on front & sides
  const hairFront = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.065, 0.12), hairMat);
  hairFront.position.set(0, 0.115, 0.22);
  headGroup.add(hairFront);

  // Expressive Eyes + Eyebrows + Blinking
  const eyesGroup = new THREE.Group();
  headGroup.add(eyesGroup);
  const eyelids = [];

  [-1, 1].forEach((side) => {
    const eyeSclera = new THREE.Mesh(new THREE.SphereGeometry(0.056, 18, 16), eyeWhiteMat);
    eyeSclera.scale.set(1.05, 1.15, 0.55);
    eyeSclera.position.set(side * 0.105, 0.02, 0.255);
    eyesGroup.add(eyeSclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 14), pupilMat);
    pupil.scale.set(1, 1, 0.5);
    pupil.position.set(side * 0.105, 0.02, 0.28);
    eyesGroup.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.01, 10, 10), eyeWhiteMat);
    glint.position.set(side * 0.115, 0.035, 0.292);
    eyesGroup.add(glint);

    // Eyelid for natural blinking
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.02, 0.06), skinMat);
    lid.position.set(side * 0.105, 0.085, 0.27);
    eyesGroup.add(lid);
    eyelids.push(lid);

    // Thick Cartoon Eyebrow
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.032, 0.038), hairMat);
    brow.position.set(side * 0.108, 0.105, 0.268);
    brow.rotation.z = side * -0.07;
    headGroup.add(brow);
  });

  // Nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.044, 16, 14), skinMat);
  nose.scale.set(0.95, 1.15, 1.15);
  nose.position.set(0, -0.045, 0.295);
  headGroup.add(nose);

  // Signature Big Grinning Smile (Matches Video!)
  const mouthBacking = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.082, 0.04), mouthDarkMat);
  mouthBacking.position.set(0, -0.145, 0.255);
  headGroup.add(mouthBacking);

  const smileTeeth = createCapsule(0.034, 0.145, teethMat);
  smileTeeth.rotation.z = Math.PI / 2;
  smileTeeth.scale.set(1, 1, 0.55);
  smileTeeth.position.set(0, -0.145, 0.275);
  headGroup.add(smileTeeth);

  // 3. Articulated Left & Right Arms (Relaxed in Hero -> Typing on Keyboard in What I Do)
  function createArm(side) {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.34, 1.16, -0.04);

    const upperArm = createCapsule(0.082, 0.27, hoodieMat);
    upperArm.position.set(0, -0.15, 0);
    shoulderPivot.add(upperArm);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.30, 0);
    shoulderPivot.add(elbowPivot);

    const forearm = createCapsule(0.072, 0.25, hoodieMat);
    forearm.position.set(0, -0.14, 0);
    elbowPivot.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), skinMat);
    hand.scale.set(1.05, 0.72, 1.25);
    hand.position.set(0, -0.29, 0.02);
    elbowPivot.add(hand);

    return { shoulderPivot, elbowPivot, hand };
  }

  const leftArm = createArm(-1);
  const rightArm = createArm(1);
  characterGroup.add(leftArm.shoulderPivot, rightArm.shoulderPivot);

  // 4. Seated Lower Body (Hips, Bent Legs, Sneakers)
  const lowerBodyGroup = new THREE.Group();
  characterGroup.add(lowerBodyGroup);

  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.34), pantsMat);
  pelvis.position.set(0, 0.58, -0.02);
  lowerBodyGroup.add(pelvis);

  [-1, 1].forEach((side) => {
    // Thigh extending forward on chair seat
    const thigh = createCapsule(0.095, 0.34, pantsMat);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(side * 0.135, 0.57, 0.20);
    lowerBodyGroup.add(thigh);

    // Calf going straight down to floor
    const calf = createCapsule(0.08, 0.38, pantsMat);
    calf.position.set(side * 0.135, 0.31, 0.38);
    lowerBodyGroup.add(calf);

    // Sneaker resting on floor
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.095, 0.26), shoeMat);
    shoe.position.set(side * 0.135, 0.065, 0.45);
    lowerBodyGroup.add(shoe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.028, 0.275), soleMat);
    sole.position.set(side * 0.135, 0.015, 0.45);
    lowerBodyGroup.add(sole);
  });

  /* --- B. WORKSPACE GROUP (Chair + White Desk + Glowing Pink Monitor + Keyboard) --- */
  const workspaceGroup = new THREE.Group();
  stageGroup.add(workspaceGroup);

  // 1. Modern Studio Chair
  const chairGroup = new THREE.Group();
  workspaceGroup.add(chairGroup);

  const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.075, 0.54), chairSeatMat);
  seatCushion.position.set(0, 0.46, -0.03);
  chairGroup.add(seatCushion);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 0.07), chairSeatMat);
  backrest.position.set(0, 0.80, -0.31);
  backrest.rotation.x = -0.14;
  chairGroup.add(backrest);

  // 4 Chair Legs
  [
    [-0.24, -0.25],
    [0.24, -0.25],
    [-0.24, 0.20],
    [0.24, 0.20],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.46, 12), metalDarkMat);
    leg.position.set(lx, 0.23, lz);
    chairGroup.add(leg);
  });

  // 2. White Minimalist Desk with Slim Black Legs
  const deskGroup = new THREE.Group();
  workspaceGroup.add(deskGroup);

  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.055, 0.84), deskTopMat);
  deskTop.position.set(0.06, 0.835, 0.86);
  deskGroup.add(deskTop);

  // Side Metal Frame Legs
  [-0.68, 0.80].forEach((fx) => {
    const legFront = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.81, 0.04), metalDarkMat);
    legFront.position.set(fx, 0.405, 1.24);
    const legBack = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.81, 0.04), metalDarkMat);
    legBack.position.set(fx, 0.405, 0.48);
    const barBottom = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.78), metalDarkMat);
    barBottom.position.set(fx, 0.02, 0.86);
    deskGroup.add(legFront, legBack, barBottom);
  });

  // 3. Mechanical Keyboard + Keycaps + Mouse
  const keyboardBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.026, 0.20), keyboardMat);
  keyboardBase.position.set(0.0, 0.875, 0.64);
  deskGroup.add(keyboardBase);

  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 10; col++) {
      const key = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.014, 0.038), keycapMat);
      key.position.set(-0.21 + col * 0.047, 0.892, 0.585 + row * 0.052);
      deskGroup.add(key);
    }
  }

  const mousePad = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.008, 0.22), metalDarkMat);
  mousePad.position.set(0.45, 0.866, 0.65);
  deskGroup.add(mousePad);

  const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 12), capWhiteMat);
  mouse.scale.set(0.95, 0.55, 1.45);
  mouse.position.set(0.45, 0.885, 0.65);
  deskGroup.add(mouse);

  // 4. Tall Stylized Glowing Cup / Tumbler (Right side of desk, like video!)
  const cupMat = new THREE.MeshStandardMaterial({
    color: 0xffd6e7,
    roughness: 0.25,
    emissive: 0xff5e9c,
    emissiveIntensity: 0.22,
  });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.048, 0.20, 20), cupMat);
  cup.position.set(0.62, 0.96, 0.82);
  deskGroup.add(cup);

  // 5. Glowing Pink-Purple Widescreen Monitor (Angled so viewer & developer both see the glow!)
  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(0.08, 0.86, 1.05);
  monitorGroup.rotation.y = Math.PI - 0.38; // Faces character + angles glowing screen into camera view!
  deskGroup.add(monitorGroup);

  const monitorBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.20), metalDarkMat);
  monitorBase.position.set(0, 0.01, 0);
  monitorGroup.add(monitorBase);

  const monitorNeck = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.04), metalDarkMat);
  monitorNeck.position.set(0, 0.13, -0.04);
  monitorGroup.add(monitorNeck);

  const monitorBezel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.56, 0.036), metalDarkMat);
  monitorBezel.position.set(0, 0.44, 0);
  monitorGroup.add(monitorBezel);

  const monitorScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.91, 0.51), screenMat);
  monitorScreen.position.set(0, 0.44, 0.021);
  monitorGroup.add(monitorScreen);

  // Dedicated Pink-Coral Monitor Glow Light illuminating character's face & white desk
  const monitorGlowLight = new THREE.PointLight(0xff6b9d, 2.2, 5.5);
  monitorGlowLight.position.set(0, 0.44, 0.35);
  monitorGroup.add(monitorGlowLight);

  // Subtle floor underglow shadow disc
  const floorGlow = new THREE.Mesh(
    new THREE.CircleGeometry(1.55, 36),
    new THREE.MeshBasicMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.16 })
  );
  floorGlow.rotation.x = -Math.PI / 2;
  floorGlow.position.set(0.05, 0.005, 0.55);
  workspaceGroup.add(floorGlow);

  /* =========================================================
     SCROLL CHOREOGRAPHY: HERO -> ABOUT -> WHAT I DO (SEATED)
     ========================================================= */
  const heroEl = document.getElementById("home");
  const aboutEl = document.getElementById("about");
  const whatEl = document.getElementById("what-i-do");

  let targetMouseX = 0;
  let targetMouseY = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;

  window.addEventListener("mousemove", (e) => {
    targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
    targetMouseY = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function smoothstep(v) {
    const t = clamp01(v);
    return t * t * (3 - 2 * t);
  }

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Update animated pink-purple monitor code screen
    drawMonitorScreen(t);

    smoothMouseX += (targetMouseX - smoothMouseX) * 0.08;
    smoothMouseY += (targetMouseY - smoothMouseY) * 0.08;

    // Measure scroll progress across Sections 1 -> 2 -> 3
    const scrollY = window.scrollY;
    const h1 = heroEl.offsetHeight || window.innerHeight;
    const h2 = aboutEl.offsetHeight || window.innerHeight;

    const pAbout = smoothstep(scrollY / h1);
    const pDesk = smoothstep((scrollY - h1 * 0.85) / (h2 * 0.95));

    // Smooth Camera Interpolation:
    // Hero (0): Close-up bust centered
    // About (1): Slight pull back, character on left
    // What I Do (2): Wide 3/4 view showing full seated character typing at computer desk!
    const camX = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(0.0, 0.45, pAbout),
      0.55,
      pDesk
    );
    const camY = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(1.56, 1.50, pAbout),
      1.38,
      pDesk
    );
    const camZ = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(2.45, 2.95, pAbout),
      4.55,
      pDesk
    );
    camera.position.set(camX, camY, camZ);

    const lookX = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(0.0, 0.35, pAbout),
      0.42,
      pDesk
    );
    const lookY = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(1.48, 1.42, pAbout),
      0.92,
      pDesk
    );
    camera.lookAt(lookX, lookY, 0.25 * pDesk);

    // Stage Rotation & Position:
    // Rotates to ~58 degrees in "What I Do" so guy sits left-center facing right toward the pink monitor!
    stageGroup.position.x = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(0.0, -0.25, pAbout),
      -0.78,
      pDesk
    );
    stageGroup.position.y = Math.sin(t * 1.8) * 0.012 * (1 - pDesk * 0.7);
    stageGroup.rotation.y = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(0.0, 0.32, pAbout),
      1.02,
      pDesk
    );

    // Reveal Chair, Desk, Monitor, Keyboard & Seated Lower Body cleanly during transition to What I Do
    const deskReveal = smoothstep((pDesk - 0.08) / 0.72);
    workspaceGroup.visible = deskReveal > 0.01;
    workspaceGroup.scale.setScalar(Math.max(0.001, deskReveal));
    lowerBodyGroup.visible = deskReveal > 0.01;
    lowerBodyGroup.scale.setScalar(Math.max(0.001, deskReveal));
    monitorGlowLight.intensity = 2.4 * deskReveal;

    // Articulated Arms: Relaxed in Hero/About -> Actively Typing on Keyboard in What I Do!
    const typeL = Math.sin(t * 14.5) * 0.08 * pDesk;
    const typeR = Math.cos(t * 15.2) * 0.08 * pDesk;

    // Shoulder forward raise toward desk
    leftArm.shoulderPivot.rotation.x = THREE.MathUtils.lerp(0.08, -0.58, pDesk) + typeL * 0.35;
    leftArm.shoulderPivot.rotation.z = THREE.MathUtils.lerp(0.14, 0.06, pDesk);
    leftArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(-0.18, -1.05, pDesk) + typeL;
    leftArm.elbowPivot.rotation.z = THREE.MathUtils.lerp(0.0, -0.28, pDesk);

    rightArm.shoulderPivot.rotation.x = THREE.MathUtils.lerp(0.08, -0.58, pDesk) + typeR * 0.35;
    rightArm.shoulderPivot.rotation.z = THREE.MathUtils.lerp(-0.14, -0.06, pDesk);
    rightArm.elbowPivot.rotation.x = THREE.MathUtils.lerp(-0.18, -1.05, pDesk) + typeR;
    rightArm.elbowPivot.rotation.z = THREE.MathUtils.lerp(0.0, 0.28, pDesk);

    // Head Tracking (Follows mouse in Hero/About, looks at glowing screen + subtle mouse glance while typing!)
    const mouseYaw = smoothMouseX * 0.42 * (1 - pDesk * 0.65);
    const mousePitch = -smoothMouseY * 0.24 * (1 - pDesk * 0.5);
    const screenFocusPitch = 0.08 * pDesk + Math.sin(t * 2.4) * 0.03 * pDesk;

    headGroup.rotation.y = mouseYaw - 0.08 * pDesk;
    headGroup.rotation.x = mousePitch + screenFocusPitch;

    // Natural Eye Blinking
    const blinkCycle = t % 4.2;
    const blinkClose = blinkCycle > 4.02 ? Math.sin(((blinkCycle - 4.02) / 0.18) * Math.PI) : 0;
    eyelids.forEach((lid) => {
      lid.scale.y = 1 + blinkClose * 5.2;
      lid.position.y = 0.085 - blinkClose * 0.055;
    });

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();


(function initTechstack3D() {
  if (typeof THREE === "undefined") return;

  const canvas = document.getElementById("techstack-canvas");
  const wrap = canvas.parentElement;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, wrap.clientWidth / wrap.clientHeight, 0.1, 60);
  camera.position.set(0, 0, 12.5);

  scene.add(new THREE.AmbientLight(0xffffff, 0.72));
  const dir1 = new THREE.DirectionalLight(0xffffff, 0.95);
  dir1.position.set(5, 8, 7);
  scene.add(dir1);

  const rim = new THREE.PointLight(0xb87cff, 1.8, 25);
  rim.position.set(-6, -4, 5);
  scene.add(rim);

  const stackItems = [
    { label: "HTML5", bg: "#e44d26", fg: "#ffffff" },
    { label: "CSS3", bg: "#264de4", fg: "#ffffff" },
    { label: "JS", bg: "#f7df1e", fg: "#111111" },
    { label: "PHP", bg: "#777bb4", fg: "#ffffff" },
    { label: "JAVA", bg: "#e76f00", fg: "#ffffff" },
    { label: "C++", bg: "#00599c", fg: "#ffffff" },
    { label: "SQL", bg: "#6c47ff", fg: "#ffffff" },
    { label: "MYSQL", bg: "#00758f", fg: "#ffffff" },
  ];

  function createSphereTexture(item) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");

    // Glossy ceramic white base
    ctx.fillStyle = "#f4f3f8";
    ctx.fillRect(0, 0, 256, 256);

    // Centered badge logo
    ctx.fillStyle = item.bg;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(72, 72, 112, 112, 22) : ctx.fillRect(72, 72, 112, 112);
    ctx.fill();

    ctx.fillStyle = item.fg;
    ctx.font = "bold 36px Space Grotesk, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(item.label, 128, 130);

    return new THREE.CanvasTexture(c);
  }

  const balls = [];
  const sphereGeo = new THREE.SphereGeometry(1, 32, 24);

  stackItems.forEach((item) => {
    const radius = 0.62 + Math.random() * 0.36;
    const mat = new THREE.MeshStandardMaterial({
      map: createSphereTexture(item),
      roughness: 0.22,
      metalness: 0.08,
    });
    const mesh = new THREE.Mesh(sphereGeo, mat);
    mesh.scale.setScalar(radius);
    mesh.position.set(
      (Math.random() - 0.5) * 9,
      (Math.random() - 0.5) * 4.5,
      (Math.random() - 0.5) * 3
    );
    scene.add(mesh);

    balls.push({
      mesh,
      radius,
      vel: new THREE.Vector3((Math.random() - 0.5) * 0.04, (Math.random() - 0.5) * 0.04, 0),
    });
  });

  // Mouse Collider in 3D space
  const mouse3D = new THREE.Vector3(999, 999, 0);
  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    mouse3D.set(nx * 6.5, ny * 3.8, 0.5);
  });

  canvas.addEventListener("mouseleave", () => mouse3D.set(999, 999, 0));

  // Click to Burst Radial Impulse
  canvas.addEventListener("click", () => {
    balls.forEach((b) => {
      const dir = b.mesh.position.clone().normalize().add(
        new THREE.Vector3((Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.4)
      );
      b.vel.add(dir.multiplyScalar(0.32));
    });
  });

  function stepPhysics() {
    requestAnimationFrame(stepPhysics);

    for (let i = 0; i < balls.length; i++) {
      const a = balls[i];

      // Gentle central attraction
      a.vel.x += -a.mesh.position.x * 0.0022;
      a.vel.y += -a.mesh.position.y * 0.0028;
      a.vel.z += -a.mesh.position.z * 0.003;

      // Cursor force-field push
      const diffM = a.mesh.position.clone().sub(mouse3D);
      const distM = diffM.length();
      if (distM < a.radius + 1.65 && distM > 0.001) {
        const push = (a.radius + 1.65 - distM) * 0.055;
        a.vel.add(diffM.normalize().multiplyScalar(push));
      }

      // Elastic Sphere-to-Sphere collisions
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j];
        const delta = b.mesh.position.clone().sub(a.mesh.position);
        const dist = delta.length();
        const minDist = a.radius + b.radius + 0.06;
        if (dist < minDist && dist > 0.0001) {
          const normal = delta.divideScalar(dist);
          const overlap = (minDist - dist) * 0.5;
          a.mesh.position.addScaledVector(normal, -overlap);
          b.mesh.position.addScaledVector(normal, overlap);

          const relVel = b.vel.clone().sub(a.vel);
          const sepVel = relVel.dot(normal);
          if (sepVel < 0) {
            const impulse = normal.multiplyScalar(-sepVel * 0.65);
            a.vel.sub(impulse);
            b.vel.add(impulse);
          }
        }
      }

      a.vel.multiplyScalar(0.955);
      a.mesh.position.add(a.vel);
      a.mesh.rotation.y += a.vel.x * 0.25 + 0.004;
      a.mesh.rotation.x -= a.vel.y * 0.25;
    }

    renderer.render(scene, camera);
  }
  stepPhysics();

  window.addEventListener("resize", () => {
    camera.aspect = wrap.clientWidth / wrap.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  });
})();


(function initTimelineBeam() {
  const wrapper = document.getElementById("timeline-wrapper");
  const beam = document.getElementById("timeline-beam");
  if (!wrapper || !beam) return;
  function updateBeam() {
    const rect = wrapper.getBoundingClientRect();
    const trigger = window.innerHeight * 0.65;
    const progress = Math.max(0, Math.min(1, (trigger - rect.top) / rect.height));
    beam.style.height = (progress * 100).toFixed(2) + "%";
  }
  window.addEventListener("scroll", updateBeam, { passive: true });
  window.addEventListener("resize", updateBeam);
  updateBeam();
})();
