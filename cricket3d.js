// ============================================================================
// THE GAVEL HOUSE — PHASE 1: STYLIZED 3D CRICKET MATCH ENGINE (Three.js r128)
// Zero ES-module CORS issues • Arcade Broadcast 3D Stadium • 21 Deliveries •
// Adaptive AI • Pitch Wear • 4 Cameras • 3D Wagon Wheel • Impact Sub • DRS
// ============================================================================

const C3D_DELIVERIES = {
  PACE: [
    { id:'FAST',     name:'Fast Straight',  spd:142, swing:0.0,  seam:0.15, spin:0,    bounce:1.05 },
    { id:'YORKER',   name:'Searing Yorker', spd:146, swing:0.15, seam:0.05, spin:0,    bounce:0.55, forceLen:0.92 },
    { id:'BOUNCER',  name:'Sharp Bouncer',  spd:144, swing:0.0,  seam:0.10, spin:0,    bounce:1.48, forceLen:0.22 },
    { id:'OUTSWING', name:'Outswinger',     spd:138, swing:0.65, seam:0.15, spin:0,    bounce:1.00 },
    { id:'INSWING',  name:'Inswinger',      spd:139, swing:-0.65,seam:0.15, spin:0,    bounce:1.00 },
    { id:'REVERSE',  name:'Reverse Swing',  spd:145, swing:-0.85,seam:0.20, spin:0,    bounce:0.95, late:true },
    { id:'SLOWER',   name:'Slower Ball',    spd:114, swing:0.10, seam:0.10, spin:0,    bounce:0.88 },
    { id:'OFFCUT',   name:'Off-Cutter',     spd:122, swing:0.0,  seam:-0.55,spin:0,    bounce:0.92 },
    { id:'LEGCUT',   name:'Leg-Cutter',     spd:121, swing:0.0,  seam:0.55, spin:0,    bounce:0.92 },
    { id:'KNUCKLE',  name:'Knuckleball',    spd:110, swing:0.05, seam:0.15, spin:0,    bounce:0.80 },
    { id:'WOBBLE',   name:'Wobble Seam',    spd:140, swing:0.10, seam:0.60, spin:0,    bounce:1.08 }
  ],
  SPIN: [
    { id:'OFFBREAK', name:'Off-Break',      spd:88,  swing:0, seam:0, spin:-0.75, bounce:0.96 },
    { id:'LEGBREAK', name:'Leg-Break',      spd:86,  swing:0, seam:0, spin:0.82,  bounce:1.02 },
    { id:'GOOGLY',   name:'Googly',         spd:85,  swing:0, seam:0, spin:-0.80, bounce:0.98 },
    { id:'DOOSRA',   name:'Doosra',         spd:89,  swing:0, seam:0, spin:0.75,  bounce:0.95 },
    { id:'CARROM',   name:'Carrom Ball',    spd:92,  swing:0, seam:0, spin:0.70,  bounce:0.94 },
    { id:'ARMBALL',  name:'Arm Ball',       spd:96,  swing:0.25, seam:0, spin:-0.10, bounce:0.90 },
    { id:'TOPSPIN',  name:'Top-Spinner',    spd:90,  swing:0, seam:0, spin:0.05,  bounce:1.25 },
    { id:'FLIPPER',  name:'Flipper',        spd:94,  swing:0, seam:0, spin:0.10,  bounce:0.70 },
    { id:'SLIDER',   name:'Slider',         spd:95,  swing:0, seam:0, spin:0.20,  bounce:0.84 },
    { id:'CHINAMAN', name:'Chinaman',       spd:84,  swing:0, seam:0, spin:-0.85, bounce:1.00 }
  ]
};

const C3D_FIELD_PRESETS = {
  ATTACKING: [
    [-3.5, 13], [-12, 11], [-22, 6], [-24, -10], [-14, -22],
    [10, 12], [20, 4], [24, -12], [14, -22], [3, -24], [0, 38]
  ],
  BALANCED: [
    [-6, 15], [-26, 18], [-44, 4], [-38, -22], [-18, -42],
    [14, 16], [38, 12], [44, -14], [24, -38], [6, -42], [-2, 46]
  ],
  DEFENSIVE: [
    [-22, 34], [-46, 22], [-56, -4], [-48, -32], [-20, -54],
    [22, 34], [48, 20], [56, -8], [46, -34], [18, -54], [0, -56]
  ]
};

class Cricket3DScene {
  constructor(containerEl) {
    this.container = containerEl;
    this.width = Math.max(320, containerEl.clientWidth || 720);
    this.height = Math.max(260, containerEl.clientHeight || 400);
    this.camMode = 'BOWLER'; // BOWLER | BATTER | ACTION | WAGON
    this.shakeTime = 0;
    this.shakeAmp = 0;
    this.animating = false;
    this.bailsFlying = false;
    this.bailsVel = [];
    this.trailPoints = [];
    this.wagonLines = [];
    this.pitchDots = [];
    this.crackMeshes = [];
    this.fielders = [];

    if (typeof window.THREE === 'undefined') {
      this.container.innerHTML = '<div style="padding:30px;text-align:center;color:#facc15">Three.js CDN still loading... Please check internet connection.</div>';
      return;
    }

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060b18);
    this.scene.fog = new THREE.FogExp2(0x060b18, 0.0042);

    this.camera = new THREE.PerspectiveCamera(48, this.width / this.height, 0.1, 400);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);

    this.buildLights();
    this.buildStadium();
    this.buildPitchAndStumps();
    this.buildPlayers();
    this.buildBallAndTrail();
    this.setCameraMode('BOWLER');

    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
    this.startLoop();
  }

  resize() {
    if (!this.renderer || !this.container) return;
    const w = Math.max(300, this.container.clientWidth || 720);
    const h = Math.max(240, this.container.clientHeight || 400);
    this.width = w; this.height = h;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  buildLights() {
    const amb = new THREE.AmbientLight(0xdbeafe, 0.72);
    this.scene.add(amb);
    const dir = new THREE.DirectionalLight(0xfffbeb, 0.95);
    dir.position.set(28, 52, 24);
    dir.castShadow = true;
    this.scene.add(dir);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.45);
    rim.position.set(-30, 35, -30);
    this.scene.add(rim);
  }

  buildStadium() {
    // Lush green outfield with mowed rings
    const turfGeo = new THREE.CircleGeometry(72, 64);
    const turfMat = new THREE.MeshLambertMaterial({ color: 0x15803d });
    const turf = new THREE.Mesh(turfGeo, turfMat);
    turf.rotation.x = -Math.PI / 2;
    turf.receiveShadow = true;
    this.scene.add(turf);

    // Alternating mowed grass rings
    [52, 34, 18].forEach((r, idx) => {
      const ringGeo = new THREE.RingGeometry(r - 6, r, 48);
      const ringMat = new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0x16a34a : 0x14532d, side: THREE.DoubleSide, transparent: true, opacity: 0.35 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.01;
      this.scene.add(ring);
    });

    // 30-yard inner circle (dashed white ring)
    const innerGeo = new THREE.RingGeometry(27.8, 28.2, 64);
    const innerMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.7 });
    const inner = new THREE.Mesh(innerGeo, innerMat);
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.02;
    this.scene.add(inner);

    // Boundary rope (glowing white/cyan torus)
    const ropeGeo = new THREE.TorusGeometry(62, 0.32, 8, 72);
    const ropeMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const rope = new THREE.Mesh(ropeGeo, ropeMat);
    rope.rotation.x = Math.PI / 2;
    rope.position.y = 0.28;
    this.scene.add(rope);

    // 3-Tier Stylized Stadium Bowl
    const tierColors = [0x1e293b, 0x0f172a, 0x1e293b];
    tierColors.forEach((col, i) => {
      const rIn = 66 + i * 6;
      const rOut = rIn + 5.5;
      const h = 6 + i * 5.5;
      const standGeo = new THREE.CylinderGeometry(rOut, rIn, 5.5, 40, 1, true);
      const standMat = new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide });
      const stand = new THREE.Mesh(standGeo, standMat);
      stand.position.y = h - 2.5;
      this.scene.add(stand);
    });

    // Glowing Advertising Perimeter Board
    const advGeo = new THREE.CylinderGeometry(65.5, 65.5, 1.8, 48, 1, true);
    const advMat = new THREE.MeshBasicMaterial({ color: 0x0284c7, side: THREE.DoubleSide });
    const adv = new THREE.Mesh(advGeo, advMat);
    adv.position.y = 0.9;
    this.scene.add(adv);

    // 4 Towering Floodlights with Glowing Light Banks
    const angles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
    angles.forEach(a => {
      const x = Math.cos(a) * 76, z = Math.sin(a) * 76;
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.6, 1.1, 44, 8),
        new THREE.MeshLambertMaterial({ color: 0x475569 })
      );
      pole.position.set(x, 22, z);
      this.scene.add(pole);

      const bank = new THREE.Mesh(
        new THREE.BoxGeometry(8, 4.5, 1.2),
        new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
      );
      bank.position.set(x, 44, z);
      bank.lookAt(0, 0, 0);
      this.scene.add(bank);
    });
  }

  buildPitchAndStumps() {
    // 22-yard pitch strip (Z: -11 to +11; Batter at Z = +10, Bowler at Z = -10)
    const pitchGeo = new THREE.PlaneGeometry(3.4, 22.5);
    this.pitchMat = new THREE.MeshLambertMaterial({ color: 0xd6b888 });
    const pitch = new THREE.Mesh(pitchGeo, this.pitchMat);
    pitch.rotation.x = -Math.PI / 2;
    pitch.position.y = 0.03;
    pitch.receiveShadow = true;
    this.scene.add(pitch);

    // Crease lines
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [8.8, 10.0, -8.8, -10.0].forEach(z => {
      const crease = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.09), lineMat);
      crease.rotation.x = -Math.PI / 2;
      crease.position.set(0, 0.04, z);
      this.scene.add(crease);
    });

    // Stumps & Bails at Batter End (Z = +10.0) and Bowler End (Z = -10.0)
    const stumpMat = new THREE.MeshLambertMaterial({ color: 0xfde047 });
    const bailMat = new THREE.MeshLambertMaterial({ color: 0xef4444 });
    this.batterStumps = [];
    this.batterBails = [];
    [-0.14, 0, 0.14].forEach(x => {
      const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 8), stumpMat);
      s1.position.set(x, 0.38, 10.0);
      this.scene.add(s1);
      this.batterStumps.push(s1);

      const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 8), stumpMat);
      s2.position.set(x, 0.38, -10.0);
      this.scene.add(s2);
    });
    [-0.07, 0.07].forEach(x => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.03), bailMat);
      b.position.set(x, 0.77, 10.0);
      this.scene.add(b);
      this.batterBails.push(b);
    });
  }

  createStylizedPlayer(jerseyColor, hasBat=false, hasHelmet=false) {
    const g = new THREE.Group();
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xd89b6c });
    const kitMat = new THREE.MeshLambertMaterial({ color: jerseyColor });
    const padMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });

    // Legs
    [-0.16, 0.16].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.85, 8), hasBat ? padMat : kitMat);
      leg.position.set(lx, 0.42, 0);
      g.add(leg);
    });
    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 0.32), kitMat);
    torso.position.y = 1.18;
    g.add(torso);
    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), skinMat);
    head.position.y = 1.74;
    g.add(head);
    if (hasHelmet) {
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), kitMat);
      helm.position.y = 1.78;
      g.add(helm);
    }
    if (hasBat) {
      const batPivot = new THREE.Group();
      batPivot.position.set(0.32, 1.05, 0.12);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.06), new THREE.MeshLambertMaterial({ color: 0xf59e0b }));
      blade.position.y = -0.35;
      batPivot.add(blade);
      g.add(batPivot);
      g.userData.batPivot = batPivot;
    }
    return g;
  }

  buildPlayers() {
    this.batterMesh = this.createStylizedPlayer(0xf97316, true, true);
    this.batterMesh.position.set(-0.35, 0, 9.2);
    this.batterMesh.rotation.y = Math.PI;
    this.scene.add(this.batterMesh);

    this.nonStrikerMesh = this.createStylizedPlayer(0xf97316, true, true);
    this.nonStrikerMesh.position.set(1.2, 0, -8.5);
    this.scene.add(this.nonStrikerMesh);

    this.bowlerMesh = this.createStylizedPlayer(0x3b82f6, false, false);
    this.bowlerMesh.position.set(0.55, 0, -14.5);
    this.scene.add(this.bowlerMesh);

    this.keeperMesh = this.createStylizedPlayer(0x3b82f6, false, true);
    this.keeperMesh.position.set(0.0, 0, 13.5);
    this.keeperMesh.rotation.y = Math.PI;
    this.scene.add(this.keeperMesh);

    // 11 Dynamic Fielders
    for (let i = 0; i < 11; i++) {
      const f = this.createStylizedPlayer(0x3b82f6, false, false);
      this.scene.add(f);
      this.fielders.push(f);
    }
    this.applyFieldPreset('BALANCED');
  }

  setTeamColors(batHex, bowlHex) {
    const batCol = new THREE.Color(batHex || '#f97316');
    const bowlCol = new THREE.Color(bowlHex || '#3b82f6');
    const paint = (mesh, col) => {
      mesh.children.forEach((ch, idx) => { if (idx === 2) ch.material.color.copy(col); });
    };
    if (this.batterMesh) paint(this.batterMesh, batCol);
    if (this.nonStrikerMesh) paint(this.nonStrikerMesh, batCol);
    if (this.bowlerMesh) paint(this.bowlerMesh, bowlCol);
    if (this.keeperMesh) paint(this.keeperMesh, bowlCol);
    this.fielders.forEach(f => paint(f, bowlCol));
  }

  applyFieldPreset(presetKey) {
    const coords = C3D_FIELD_PRESETS[presetKey] || C3D_FIELD_PRESETS.BALANCED;
    this.fielders.forEach((f, i) => {
      const [x, z] = coords[i % coords.length];
      f.position.set(x, 0, z);
      f.lookAt(0, 0, 9.2);
    });
  }

  updatePitchWear(pitchType, wearPct) {
    // Visually darken pitch & add cracks as overs progress
    const baseColors = { FLAT: 0xd6b888, GREEN: 0x9db878, DRY: 0xc99c62 };
    const col = new THREE.Color(baseColors[pitchType] || 0xd6b888);
    col.multiplyScalar(1 - wearPct * 0.22);
    if (this.pitchMat) this.pitchMat.color.copy(col);

    const targetCracks = Math.floor(wearPct * 14);
    while (this.crackMeshes.length < targetCracks) {
      const cGeo = new THREE.PlaneGeometry(0.06, 0.5 + Math.random() * 1.1);
      const cMat = new THREE.MeshBasicMaterial({ color: 0x3b2f2f, transparent: true, opacity: 0.65 });
      const cm = new THREE.Mesh(cGeo, cMat);
      cm.rotation.x = -Math.PI / 2;
      cm.rotation.z = (Math.random() - 0.5) * 0.7;
      cm.position.set((Math.random() - 0.5) * 2.1, 0.045, (Math.random() - 0.5) * 14);
      this.scene.add(cm);
      this.crackMeshes.push(cm);
    }
  }

  buildBallAndTrail() {
    this.ballMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    this.ballMesh.position.set(0.55, 1.8, -10);
    this.scene.add(this.ballMesh);

    const trailGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(40 * 3);
    trailGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.trailLine = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 }));
    this.scene.add(this.trailLine);
  }

  resetBails() {
    this.bailsFlying = false;
    this.batterBails.forEach((b, i) => {
      b.position.set(i === 0 ? -0.07 : 0.07, 0.77, 10.0);
      b.rotation.set(0, 0, 0);
    });
  }

  triggerFlyingBails() {
    this.bailsFlying = true;
    this.bailsVel = [
      new THREE.Vector3(-1.4, 3.8, 3.5),
      new THREE.Vector3(1.6, 4.2, 4.0)
    ];
    this.triggerShake(0.45, 0.35);
  }

  triggerShake(duration=0.35, amp=0.22) {
    this.shakeTime = duration;
    this.shakeAmp = amp;
  }

  addWagonArc(endX, endZ, runs) {
    const color = runs === 6 ? 0xfacc15 : runs === 4 ? 0x38bdf8 : 0x34d399;
    const midY = runs === 6 ? 18 : runs === 4 ? 4.5 : 1.5;
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.8, 9.2),
      new THREE.Vector3(endX * 0.5, midY, 9.2 + (endZ - 9.2) * 0.5),
      new THREE.Vector3(endX, 0.25, endZ)
    );
    const pts = curve.getPoints(24);
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.88 }));
    line.visible = (this.camMode === 'WAGON');
    this.scene.add(line);
    this.wagonLines.push(line);
    if (this.wagonLines.length > 35) {
      const old = this.wagonLines.shift();
      this.scene.remove(old);
    }
  }

  addPitchBounceDot(x, z, isWkt) {
    const dot = new THREE.Mesh(
      new THREE.CircleGeometry(0.16, 12),
      new THREE.MeshBasicMaterial({ color: isWkt ? 0xf43f5e : 0xfacc15, side: THREE.DoubleSide })
    );
    dot.rotation.x = -Math.PI / 2;
    dot.position.set(x, 0.055, z);
    dot.visible = (this.camMode === 'WAGON');
    this.scene.add(dot);
    this.pitchDots.push(dot);
    if (this.pitchDots.length > 35) {
      const old = this.pitchDots.shift();
      this.scene.remove(old);
    }
  }

  setCameraMode(mode) {
    this.camMode = mode;
    const showWagon = (mode === 'WAGON');
    this.wagonLines.forEach(l => l.visible = showWagon);
    this.pitchDots.forEach(d => d.visible = showWagon);

    if (mode === 'BOWLER') {
      this.camera.position.set(0, 5.2, -21.5);
      this.camera.lookAt(0, 1.1, 8.5);
    } else if (mode === 'BATTER') {
      this.camera.position.set(-0.2, 2.3, 13.8);
      this.camera.lookAt(0, 1.1, -9.0);
    } else if (mode === 'ACTION') {
      this.camera.position.set(9.5, 6.2, 16.5);
      this.camera.lookAt(0, 1.2, 4.0);
    } else if (mode === 'WAGON') {
      this.camera.position.set(0, 74, 38);
      this.camera.lookAt(0, 0, 2);
    }
  }

  animateDelivery(params, onComplete) {
    // params: { targetX, bounceZ, swing, seam, spin, bounce, shotAngleRad, shotDist, runs, isBowled, isCaught }
    this.resetBails();
    this.trailPoints = [];
    this.activeDelivery = {
      ...params,
      phase: 'RUNUP', // RUNUP -> FLIGHT -> POST_BAT
      t: 0,
      onComplete
    };
  }

  updateTrail(pos) {
    this.trailPoints.push(pos.clone());
    if (this.trailPoints.length > 36) this.trailPoints.shift();
    const attr = this.trailLine.geometry.attributes.position;
    for (let i = 0; i < 40; i++) {
      const p = this.trailPoints[Math.min(i, this.trailPoints.length - 1)] || pos;
      attr.setXYZ(i, p.x, p.y, p.z);
    }
    attr.needsUpdate = true;
  }

  startLoop() {
    if (this.animating) return;
    this.animating = true;
    const clock = new THREE.Clock();
    const tick = () => {
      if (!this.animating) return;
      requestAnimationFrame(tick);
      const dt = Math.min(0.05, clock.getDelta());

      // Update flying bails
      if (this.bailsFlying) {
        this.batterBails.forEach((b, i) => {
          const v = this.bailsVel[i];
          if (b.position.y > 0.05) {
            b.position.addScaledVector(v, dt);
            v.y -= 9.8 * dt;
            b.rotation.x += 9 * dt;
            b.rotation.z += 7 * dt;
          }
        });
      }

      // Update active delivery animation
      const d = this.activeDelivery;
      if (d) {
        d.t += dt;
        if (d.phase === 'RUNUP') {
          const prog = Math.min(1, d.t / 0.48);
          this.bowlerMesh.position.z = -15.0 + prog * 5.0;
          this.ballMesh.position.set(0.45, 1.85, this.bowlerMesh.position.z + 0.3);
          if (prog >= 1) {
            d.phase = 'FLIGHT';
            d.t = 0;
          }
        } else if (d.phase === 'FLIGHT') {
          const dur = d.isSpin ? 0.72 : 0.48;
          const p = Math.min(1, d.t / dur);
          const startZ = -9.6, endZ = 9.5;
          const z = startZ + (endZ - startZ) * p;
          const bounceP = Math.max(0.25, Math.min(0.88, (d.bounceZ - startZ) / (endZ - startZ)));

          let x = 0.45 * (1 - p) + d.targetX * p + Math.sin(p * Math.PI) * (d.swing || 0) * 0.9;
          let y;
          if (p < bounceP) {
            const lp = p / bounceP;
            y = 1.95 * (1 - lp * lp) + 0.12;
          } else {
            const ap = (p - bounceP) / Math.max(0.05, 1 - bounceP);
            x += ap * ((d.spin || 0) * 1.15 + (d.seam || 0) * 0.75);
            y = 0.12 + Math.sin(ap * Math.PI * 0.85) * 1.05 * (d.bounce || 1.0);
          }

          this.ballMesh.position.set(x, Math.max(0.11, y), z);
          this.updateTrail(this.ballMesh.position);

          // Swing bat right before arrival
          if (p > 0.72 && this.batterMesh.userData.batPivot) {
            this.batterMesh.userData.batPivot.rotation.x = -1.35 * ((p - 0.72) / 0.28);
          }

          if (p >= 1) {
            this.addPitchBounceDot(d.targetX, d.bounceZ, d.isBowled || d.isCaught);
            if (d.isBowled) {
              this.triggerFlyingBails();
              d.phase = 'DONE';
              d.t = 0;
            } else if (d.runs > 0 || d.isCaught) {
              d.phase = 'POST_BAT';
              d.t = 0;
              d.startPos = this.ballMesh.position.clone();
              const dist = d.isCaught ? 30 : d.shotDist;
              d.endX = Math.sin(d.shotAngleRad) * dist;
              d.endZ = 9.2 - Math.cos(d.shotAngleRad) * dist;
              d.peakY = d.runs === 6 ? 19 : d.isCaught ? 13 : d.runs === 4 ? 4.2 : 1.2;
              if (d.runs >= 4) this.triggerShake(0.32, d.runs === 6 ? 0.35 : 0.2);
              this.addWagonArc(d.endX, d.endZ, d.runs);
            } else {
              d.phase = 'DONE';
              d.t = 0;
            }
          }
        } else if (d.phase === 'POST_BAT') {
          const dur = d.runs === 6 ? 0.95 : 0.72;
          const p = Math.min(1, d.t / dur);
          const x = d.startPos.x + (d.endX - d.startPos.x) * p;
          const z = d.startPos.z + (d.endZ - d.startPos.z) * p;
          const y = 0.25 + Math.sin(p * Math.PI) * d.peakY;
          this.ballMesh.position.set(x, Math.max(0.12, y), z);
          this.updateTrail(this.ballMesh.position);

          if (this.camMode === 'ACTION') {
            this.camera.lookAt(this.ballMesh.position);
          }
          if (p >= 1) {
            d.phase = 'DONE';
            d.t = 0;
          }
        } else if (d.phase === 'DONE') {
          if (d.t > 0.35) {
            if (this.batterMesh.userData.batPivot) this.batterMesh.userData.batPivot.rotation.x = 0;
            const cb = d.onComplete;
            this.activeDelivery = null;
            if (cb) cb();
          }
        }
      }

      // Camera shake effect
      if (this.shakeTime > 0) {
        this.shakeTime -= dt;
        this.camera.position.x += (Math.random() - 0.5) * this.shakeAmp;
        this.camera.position.y += (Math.random() - 0.5) * this.shakeAmp;
        if (this.shakeTime <= 0) this.setCameraMode(this.camMode);
      }

      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }
}

// ============================================================================
// 3D MATCH CONTROLLER (BATTING/BOWLING CONTROLS, ADAPTIVE AI, IMPACT & DRS)
// ============================================================================
let c3dScene = null;
let c3dMatch = null;
let c3dMeterRaf = null;
let c3dMeterVal = 0;
let c3dMeterDir = 1;

function init3DMatchCenterUI() {
  const s1 = document.getElementById('c3dTeam1Sel');
  const s2 = document.getElementById('c3dTeam2Sel');
  if (s1 && s2 && !s1.options.length && typeof TEAMS_META !== 'undefined') {
    TEAMS_META.forEach((t, i) => {
      s1.add(new Option(`${t.id} — ${t.name}`, t.id, i === 4, i === 4));
      s2.add(new Option(`${t.id} — ${t.name}`, t.id, i === 1, i === 1));
    });
  }
  const wrap = document.getElementById('c3dCanvasWrap');
  if (wrap && !c3dScene && typeof window.THREE !== 'undefined') {
    c3dScene = new Cricket3DScene(wrap);
  } else if (c3dScene) {
    c3dScene.resize();
  }
}

function launch3DSeasonFixture(t1Id, t2Id, overs=5, label='3D Season Match', commitToSeason=true) {
  switchView('match3d');
  setTimeout(() => {
    init3DMatchCenterUI();
    const s1 = document.getElementById('c3dTeam1Sel');
    const s2 = document.getElementById('c3dTeam2Sel');
    const ovSel = document.getElementById('c3dOversSel');
    if (s1) s1.value = t1Id;
    if (s2) s2.value = t2Id;
    if (ovSel) ovSel.value = String(overs);
    start3DMatch(label, commitToSeason);
  }, 120);
}

function start3DMatch(customLabel='', commitToSeason=false) {
  init3DMatchCenterUI();
  const id1 = document.getElementById('c3dTeam1Sel')?.value || 'SRH';
  const id2 = document.getElementById('c3dTeam2Sel')?.value || 'MI';
  if (id1 === id2) { showToast('Pick two different teams!'); return; }

  const maxOvers = parseInt(document.getElementById('c3dOversSel')?.value || '5', 10);
  const pitchType = document.getElementById('c3dPitchSel')?.value || 'FLAT';
  const playRole = document.getElementById('c3dRoleSel')?.value || 'BOTH'; // BOTH | BAT | BOWL

  const t1 = state.teams.find(x => x.id === id1) || state.teams[0];
  const t2 = state.teams.find(x => x.id === id2) || state.teams[1];
  const xii1 = (t1.squad.length >= 11) ? computePlayingXII(t1) : { xi: state.players.slice(0, 11), impact: state.players[11] };
  const xii2 = (t2.squad.length >= 11) ? computePlayingXII(t2) : { xi: state.players.slice(12, 23), impact: state.players[23] };

  c3dMatch = {
    label: customLabel || `${t1.id} vs ${t2.id} (${maxOvers} Ov 3D)`,
    commitToSeason,
    t1, t2, xii1, xii2,
    maxOvers, maxBalls: maxOvers * 6,
    pitchType, playRole,
    inn: 1,
    runs: 0, wkts: 0, balls: 0,
    inn1Score: 0, inn1Wkts: 0, target: null,
    strikerIdx: 0, nonStrikerIdx: 1, nextBatIdx: 2,
    bowlerIdx: 0,
    batStats: {}, bowlStats: {},
    thisOver: [],
    recentDeliveries: [], // Adaptive AI memory!
    shotAngleDeg: 0, // -180 to 180 (0 = straight)
    shotMode: 'POWER', // PUSH | POWER | UNORTHODOX
    deliveryId: 'FAST',
    pitchTargetX: 0.1, // -0.9 to +0.9
    pitchTargetZ: 4.5, // -2 to +8.5
    fieldPreset: 'BALANCED',
    drsLeft: 2,
    lastWktDRS: null,
    impactUsed: false,
    busy: false,
    finished: false
  };

  if (c3dScene) {
    c3dScene.setTeamColors(t1.color, t2.color);
    c3dScene.updatePitchWear(pitchType, 0.05);
    c3dScene.applyFieldPreset('BALANCED');
  }
  c3dStartMeterLoop();
  c3dRenderControls();
  c3dUpdateHUD();
  sfxCrowdRoar(0.9);
  showToast(`🏟️ 3D Match Live: ${t1.id} vs ${t2.id}!`);
}

function c3dIsUserBatting() {
  if (!c3dMatch) return true;
  if (c3dMatch.playRole === 'BAT') return c3dMatch.inn === 1;
  if (c3dMatch.playRole === 'BOWL') return c3dMatch.inn === 2;
  return c3dMatch.inn === 1; // In BOTH: user bats Inn 1, bowls Inn 2!
}

function c3dSetCamera(mode) {
  if (c3dScene) c3dScene.setCameraMode(mode);
  document.querySelectorAll('#c3dCamBar .chip').forEach(b => b.classList.toggle('active', b.dataset.cam === mode));
}

function c3dSetField(preset) {
  if (!c3dMatch) return;
  c3dMatch.fieldPreset = preset;
  if (c3dScene) c3dScene.applyFieldPreset(preset);
  document.querySelectorAll('#c3dFieldBar .chip').forEach(b => b.classList.toggle('active', b.dataset.fld === preset));
  showToast(`🛡️ Field set to ${preset}`);
}

function c3dSetShotMode(mode) {
  if (!c3dMatch) return;
  c3dMatch.shotMode = mode;
  document.querySelectorAll('#c3dShotModeBar .chip').forEach(b => b.classList.toggle('active', b.dataset.sm === mode));
}

function c3dSetShotAngle(deg) {
  if (!c3dMatch) return;
  c3dMatch.shotAngleDeg = parseInt(deg, 10) || 0;
  const lbl = document.getElementById('c3dAngleLbl');
  if (lbl) lbl.textContent = `${c3dMatch.shotAngleDeg}°`;
}

function c3dSelectDelivery(id) {
  if (!c3dMatch) return;
  c3dMatch.deliveryId = id;
  document.querySelectorAll('#c3dDelivBar .chip').forEach(b => b.classList.toggle('active', b.dataset.del === id));
}

function c3dPickPitchSpot(ev) {
  if (!c3dMatch) return;
  const rect = ev.currentTarget.getBoundingClientRect();
  const rx = (ev.clientX - rect.left) / rect.width;  // 0..1
  const ry = (ev.clientY - rect.top) / rect.height;  // 0..1 (top=short, bottom=yorker)
  c3dMatch.pitchTargetX = +((rx - 0.5) * 1.8).toFixed(2);
  c3dMatch.pitchTargetZ = +(-2.0 + ry * 10.5).toFixed(2);
  const marker = document.getElementById('c3dPitchMarker');
  if (marker) { marker.style.left = `${rx * 100}%`; marker.style.top = `${ry * 100}%`; }
}

function c3dStartMeterLoop() {
  if (c3dMeterRaf) cancelAnimationFrame(c3dMeterRaf);
  const step = () => {
    c3dMeterRaf = requestAnimationFrame(step);
    if (!c3dMatch || c3dMatch.busy || c3dMatch.finished) return;
    c3dMeterVal += c3dMeterDir * 2.4;
    if (c3dMeterVal >= 100) { c3dMeterVal = 100; c3dMeterDir = -1; }
    if (c3dMeterVal <= 0) { c3dMeterVal = 0; c3dMeterDir = 1; }
    const needle = document.getElementById('c3dMeterNeedle');
    if (needle) needle.style.left = `${c3dMeterVal}%`;
  };
  step();
}

function c3dPlayBall() {
  if (!c3dMatch || c3dMatch.busy || c3dMatch.finished) return;
  c3dMatch.busy = true;
  const m = c3dMatch;
  const userBat = c3dIsUserBatting();
  const batXI = m.inn === 1 ? m.xii1.xi : m.xii2.xi;
  const bowlXI = m.inn === 1 ? m.xii2.xi : m.xii1.xi;
  const striker = batXI[m.strikerIdx] || batXI[0];
  const bowlers = bowlXI.filter(p => p.role === 'BW' || p.role === 'AR');
  const bowler = (bowlers.length ? bowlers : bowlXI)[m.bowlerIdx % Math.max(1, bowlers.length || bowlXI.length)];
  const isSpinBowler = isSpinner(bowler);

  // Pick delivery
  const pool = isSpinBowler ? C3D_DELIVERIES.SPIN : C3D_DELIVERIES.PACE;
  const deliv = userBat
    ? pool[Math.floor(Math.random() * pool.length)]
    : (pool.find(d => d.id === m.deliveryId) || pool[0]);

  const wearPct = Math.min(1, m.balls / Math.max(12, m.maxBalls));
  if (c3dScene) c3dScene.updatePitchWear(m.pitchType, wearPct);

  // Adaptive AI Check (when user is bowling!)
  const sig = `${deliv.id}_${Math.round(m.pitchTargetZ / 3)}`;
  const repeated = m.recentDeliveries.slice(-3).filter(s => s === sig).length;
  m.recentDeliveries.push(sig);
  if (m.recentDeliveries.length > 6) m.recentDeliveries.shift();
  const aiReadBonus = (!userBat && repeated >= 1) ? 18 : 0;

  // Meter accuracy (42..58 = Perfect Green Zone!)
  const distFromCenter = Math.abs(c3dMeterVal - 50);
  const timingQuality = distFromCenter <= 9 ? 'PERFECT' : distFromCenter <= 22 ? 'GOOD' : 'POOR';

  // Pitch physics modifiers
  const spinMult = (m.pitchType === 'DRY' ? 1.45 : 1.0) + wearPct * 0.45;
  const swingMult = (m.pitchType === 'GREEN' ? 1.35 : 1.0) * (deliv.late && wearPct > 0.5 ? 1.4 : 1.0);

  let runs = 0, isWkt = false, isBowled = false, isCaught = false, isLBW = false;
  const batSkill = (striker.bat || striker.ovr || 80);
  const bowlSkill = (bowler.bowl || bowler.ovr || 80);
  const skillEdge = (batSkill - bowlSkill) * 0.35;

  if (userBat) {
    const modeRisk = m.shotMode === 'UNORTHODOX' ? 14 : m.shotMode === 'POWER' ? 8 : 2;
    const roll = Math.random() * 100 + skillEdge;
    if (timingQuality === 'PERFECT') {
      runs = m.shotMode === 'PUSH' ? (roll > 55 ? 4 : 2) : (roll > 38 ? 6 : 4);
    } else if (timingQuality === 'GOOD') {
      if (roll < modeRisk) { isWkt = true; isCaught = true; }
      else runs = m.shotMode === 'PUSH' ? (roll > 65 ? 2 : 1) : (roll > 72 ? 4 : 2);
    } else {
      if (roll < 28 + modeRisk) {
        isWkt = true;
        if (Math.random() < 0.45) isBowled = true;
        else if (Math.random() < 0.5) isLBW = true;
        else isCaught = true;
      } else runs = Math.random() < 0.5 ? 0 : 1;
    }
  } else {
    // User Bowling vs Adaptive AI Batter
    const fieldMod = m.fieldPreset === 'ATTACKING' ? 6 : m.fieldPreset === 'DEFENSIVE' ? -6 : 0;
    const roll = Math.random() * 100 + skillEdge + aiReadBonus + (timingQuality === 'POOR' ? 16 : timingQuality === 'PERFECT' ? -14 : 0);
    if (roll < 16 + fieldMod) {
      isWkt = true;
      if (Math.random() < 0.45) isBowled = true;
      else if (Math.random() < 0.4) isLBW = true;
      else isCaught = true;
    } else if (roll < 42) runs = 0;
    else if (roll < 64) runs = 1;
    else if (roll < 76) runs = 2;
    else if (roll < 90) runs = 4;
    else runs = 6;
  }

  const shotAngleRad = (userBat ? m.shotAngleDeg : (Math.random() * 300 - 150)) * Math.PI / 180;
  const shotDist = runs === 6 ? 70 : runs === 4 ? 63 : runs === 2 ? 36 : runs === 1 ? 24 : 8;
  const bounceZ = deliv.forceLen ? (-2 + deliv.forceLen * 10.5) : m.pitchTargetZ;

  const animParams = {
    targetX: m.pitchTargetX,
    bounceZ,
    swing: (deliv.swing || 0) * swingMult,
    seam: deliv.seam || 0,
    spin: (deliv.spin || 0) * spinMult,
    bounce: deliv.bounce || 1.0,
    isSpin: isSpinBowler,
    shotAngleRad,
    shotDist,
    runs,
    isBowled,
    isCaught
  };

  const finishBall = () => {
    m.balls++;
    m.lastWktDRS = null;
    if (isWkt) {
      m.wkts++;
      m.thisOver.push('W');
      m.lastWktDRS = { type: isBowled ? 'BOWLED' : isLBW ? 'LBW' : 'CAUGHT', batter: striker.name, bowler: bowler.name, overturn: (isLBW && Math.random() < 0.45) };
      sfxUnsold();
      c3dLog(`💥 <b>OUT (${m.lastWktDRS.type})!</b> ${striker.name} dismissed by ${bowler.name} (${deliv.name})!${aiReadBonus ? '' : ''}`);
      if (m.wkts < 10 && m.nextBatIdx < batXI.length) m.strikerIdx = m.nextBatIdx++;
    } else {
      m.runs += runs;
      m.thisOver.push(String(runs));
      if (runs === 6) sfxHijack();
      else if (runs === 4) sfxPaddle();
      else beep(520, 0.05, 'triangle', 0.07);
      const readTag = aiReadBonus ? ' <span style="color:#f43f5e">[⚠️ AI READ VARIATION!]</span>' : '';
      c3dLog(`${runs===6?'🚀 <b>SIX!</b>':runs===4?'🔥 <b>FOUR!</b>':runs===0?'• Dot':`${runs} run(s)`} — ${striker.name} off ${bowler.name} (${deliv.name}, ${timingQuality})${readTag}`);
      if (runs % 2 === 1) [m.strikerIdx, m.nonStrikerIdx] = [m.nonStrikerIdx, m.strikerIdx];
    }

    if (m.balls % 6 === 0) {
      m.thisOver = [];
      m.bowlerIdx++;
      [m.strikerIdx, m.nonStrikerIdx] = [m.nonStrikerIdx, m.strikerIdx];
    }

    // Check Innings / Match End
    const chased = (m.inn === 2 && m.runs >= m.target);
    if (chased || m.wkts >= 10 || m.balls >= m.maxBalls) {
      if (m.inn === 1) {
        m.inn1Score = m.runs;
        m.inn1Wkts = m.wkts;
        m.target = m.runs + 1;
        m.inn = 2;
        m.runs = 0; m.wkts = 0; m.balls = 0;
        m.strikerIdx = 0; m.nonStrikerIdx = 1; m.nextBatIdx = 2; m.bowlerIdx = 0;
        m.thisOver = []; m.recentDeliveries = [];
        if (c3dScene) c3dScene.setTeamColors(m.t2.color, m.t1.color);
        c3dLog(`🏏 <b>INNINGS BREAK!</b> ${m.t2.id} need <b>${m.target}</b> runs in ${m.maxOvers} overs!`);
        showToast(`🏏 Innings Break! Target: ${m.target}`);
      } else {
        m.finished = true;
        const winT = m.runs >= m.target ? m.t2 : m.t1;
        const margin = m.runs >= m.target ? `${10 - m.wkts} wickets` : `${m.inn1Score - m.runs} runs`;
        c3dLog(`🏆 <b>FULL TIME!</b> ${winT.name} won by <b>${margin}</b>!`);
        fireConfetti(winT.color);
        sfxCrowdRoar(1.6);
        showToast(`🏆 ${winT.id} WON BY ${margin}!`);
      }
    }

    m.busy = false;
    c3dRenderControls();
    c3dUpdateHUD();
  };

  if (c3dScene) c3dScene.animateDelivery(animParams, finishBall);
  else finishBall();
}

function c3dTriggerDRS() {
  if (!c3dMatch || !c3dMatch.lastWktDRS || c3dMatch.drsLeft <= 0) {
    showToast('No reviewable dismissal or 0 DRS reviews left!');
    return;
  }
  c3dMatch.drsLeft--;
  const drs = c3dMatch.lastWktDRS;
  c3dMatch.lastWktDRS = null;
  if (drs.overturn) {
    c3dMatch.wkts = Math.max(0, c3dMatch.wkts - 1);
    c3dLog(`📺 <b>DRS BALL-TRACKING:</b> Pitching: In-Line • Impact: Outside • Wickets: MISSING! <b style="color:#34d399">DECISION OVERTURNED — NOT OUT!</b>`);
    sfxTrade();
    showToast('📺 DRS: NOT OUT! Decision Overturned!');
  } else {
    c3dLog(`📺 <b>DRS BALL-TRACKING:</b> Pitching: In-Line • Impact: In-Line • Wickets: HITTING! <b style="color:#f43f5e">OUT STANDS!</b>`);
    sfxUnsold();
    showToast('📺 DRS: Three Reds — OUT Stands!');
  }
  c3dUpdateHUD();
}

function c3dUseImpactPlayer() {
  if (!c3dMatch || c3dMatch.impactUsed) { showToast('Impact Player already used!'); return; }
  const imp = c3dMatch.inn === 1 ? c3dMatch.xii1.impact : c3dMatch.xii2.impact;
  if (!imp) { showToast('No Impact Sub available.'); return; }
  c3dMatch.impactUsed = true;
  const xi = c3dMatch.inn === 1 ? c3dMatch.xii1.xi : c3dMatch.xii2.xi;
  xi[xi.length - 1] = imp;
  c3dLog(`⚡ <b>IMPACT PLAYER ACTIVATED:</b> ${imp.name} (${roleLabel(imp.role)}, OVR ${imp.ovr}) enters the 3D match!`);
  sfxTrade();
  showToast(`⚡ Impact Sub ${imp.name} Activated!`);
  c3dUpdateHUD();
}

function c3dLog(html) {
  const el = document.getElementById('c3dCommFeed');
  if (!el) return;
  el.innerHTML = `<div class="msg">${html}</div>` + el.innerHTML;
}

function c3dRenderControls() {
  const box = document.getElementById('c3dControlsArea');
  if (!box || !c3dMatch) return;
  const userBat = c3dIsUserBatting();
  const bowlXI = c3dMatch.inn === 1 ? c3dMatch.xii2.xi : c3dMatch.xii1.xi;
  const bowlers = bowlXI.filter(p => p.role === 'BW' || p.role === 'AR');
  const bowler = (bowlers.length ? bowlers : bowlXI)[c3dMatch.bowlerIdx % Math.max(1, bowlers.length || bowlXI.length)];
  const isSpin = isSpinner(bowler);
  const delivs = isSpin ? C3D_DELIVERIES.SPIN : C3D_DELIVERIES.PACE;
  if (!delivs.some(d => d.id === c3dMatch.deliveryId)) c3dMatch.deliveryId = delivs[0].id;

  if (userBat) {
    box.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center">
        <div>
          <div style="font-size:10px;font-weight:800;color:var(--gold);margin-bottom:4px">🏏 SHOT DIRECTION (<span id="c3dAngleLbl">${c3dMatch.shotAngleDeg}°</span>)</div>
          <input type="range" min="-160" max="160" value="${c3dMatch.shotAngleDeg}" style="width:100%" oninput="c3dSetShotAngle(this.value)" />
          <div style="display:flex;justify-content:space-between;font-size:9px;color:var(--muted)"><span>Leg/Fine</span><span>Straight</span><span>Off/Cover</span></div>
        </div>
        <div>
          <div style="font-size:10px;font-weight:800;color:#38bdf8;margin-bottom:4px">⚡ SHOT TYPE</div>
          <div class="filter-bar" id="c3dShotModeBar" style="margin:0">
            <button class="chip ${c3dMatch.shotMode==='PUSH'?'active':''}" data-sm="PUSH" onclick="c3dSetShotMode('PUSH')">Gap Push</button>
            <button class="chip ${c3dMatch.shotMode==='POWER'?'active':''}" data-sm="POWER" onclick="c3dSetShotMode('POWER')">Lofted Power</button>
            <button class="chip ${c3dMatch.shotMode==='UNORTHODOX'?'active':''}" data-sm="UNORTHODOX" onclick="c3dSetShotMode('UNORTHODOX')">Scoop/Ramp</button>
          </div>
        </div>
      </div>
      <div style="margin-top:8px">
        <div style="font-size:10px;font-weight:800;color:#34d399;margin-bottom:3px">🎯 TIMING METER (TAP SWING IN GREEN ZONE!)</div>
        <div class="c3d-meter-track"><div class="c3d-meter-green"></div><div class="c3d-meter-needle" id="c3dMeterNeedle"></div></div>
      </div>
      <button class="btn btn-gold" style="width:100%;margin-top:8px;padding:12px;font-size:14px" onclick="c3dPlayBall()">🏏 SWING BAT (SPACE)</button>`;
  } else {
    box.innerHTML = `
      <div style="display:grid;grid-template-columns:1.4fr 1fr;gap:8px">
        <div>
          <div style="font-size:10px;font-weight:800;color:var(--gold);margin-bottom:4px">🎯 ${isSpin?'SPIN':'PACE'} DELIVERIES (${bowler.name})</div>
          <div class="filter-bar" id="c3dDelivBar" style="margin:0;max-height:76px;overflow-y:auto">
            ${delivs.map(d => `<button class="chip ${c3dMatch.deliveryId===d.id?'active':''}" data-del="${d.id}" onclick="c3dSelectDelivery('${d.id}')">${d.name}</button>`).join('')}
          </div>
        </div>
        <div>
          <div style="font-size:10px;font-weight:800;color:#38bdf8;margin-bottom:4px">📍 PITCH TARGET (TAP SPOT)</div>
          <div class="c3d-pitch-pad" onclick="c3dPickPitchSpot(event)">
            <div class="c3d-pitch-marker" id="c3dPitchMarker" style="left:55%;top:62%"></div>
          </div>
        </div>
      </div>
      <div style="margin-top:8px">
        <div style="font-size:10px;font-weight:800;color:#34d399;margin-bottom:3px">⚡ PACE / RELEASE METER (TAP BOWL IN GREEN!)</div>
        <div class="c3d-meter-track"><div class="c3d-meter-green"></div><div class="c3d-meter-needle" id="c3dMeterNeedle"></div></div>
      </div>
      <button class="btn btn-blue" style="width:100%;margin-top:8px;padding:12px;font-size:14px" onclick="c3dPlayBall()">🎯 BOWL DELIVERY (SPACE)</button>`;
  }
}

function c3dUpdateHUD() {
  const m = c3dMatch;
  if (!m) return;
  const batT = m.inn === 1 ? m.t1 : m.t2;
  const bowlT = m.inn === 1 ? m.t2 : m.t1;
  const batXI = m.inn === 1 ? m.xii1.xi : m.xii2.xi;
  const striker = batXI[m.strikerIdx] || batXI[0];
  const ovStr = `${Math.floor(m.balls / 6)}.${m.balls % 6}`;
  const wearPct = Math.round(Math.min(100, (m.balls / Math.max(12, m.maxBalls)) * 100));

  const sb = document.getElementById('c3dScorebug');
  if (sb) {
    sb.innerHTML = `
      <span style="color:${batT.color};font-weight:800">${batT.id} ${m.runs}/${m.wkts}</span>
      <span>(${ovStr}/${m.maxOvers} ov)</span>
      ${m.target ? `<span style="color:#facc15">Need ${Math.max(0, m.target - m.runs)}</span>` : `<span>1st Inn</span>`}
      <span>🏏 ${striker.name}</span>
      <span style="color:#38bdf8">Pitch Wear: ${wearPct}%</span>
      <span>DRS: ${m.drsLeft}</span>`;
  }
  const drsBtn = document.getElementById('btnC3dDrs');
  if (drsBtn) drsBtn.disabled = !m.lastWktDRS || m.drsLeft <= 0;
}

document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && document.getElementById('view-match3d')?.classList.contains('active')) {
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
      e.preventDefault();
      c3dPlayBall();
    }
  }
});
