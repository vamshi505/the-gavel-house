// ============================================================================
// THE GAVEL HOUSE — PHASE 1: STYLIZED 3D CRICKET MATCH ENGINE (Three.js r128)
// Full-Screen Broadcast 3D Arena • Over-the-Shoulder TV Cam • Batter Eye &
// Ball-Tracking Cams • 21 Deliveries • Adaptive AI • Sim Ball/Over/Crunch
// ============================================================================

const C3D_ALL_DELIVERIES = [
  { id:'YORKER',   cat:'PACE', name:'Yorker',      spd:146, swing:0.12, seam:0.05, spin:0,     bounce:0.52, targetLen:'FULL' },
  { id:'BOUNCER',  cat:'PACE', name:'Bouncer',     spd:144, swing:0.0,  seam:0.10, spin:0,     bounce:1.48, targetLen:'SHORT' },
  { id:'OUTSWING', cat:'PACE', name:'Outswinger',  spd:139, swing:0.72, seam:0.15, spin:0,     bounce:1.00, targetLen:'GOOD' },
  { id:'INSWING',  cat:'PACE', name:'Inswinger',   spd:140, swing:-0.72,seam:0.15, spin:0,     bounce:1.00, targetLen:'FULL' },
  { id:'SLOWER',   cat:'PACE', name:'Slower Ball', spd:113, swing:0.08, seam:0.12, spin:0,     bounce:0.86, targetLen:'GOOD' },
  { id:'OFFSPIN',  cat:'SPIN', name:'Off-Spin',    spd:88,  swing:0,    seam:0,    spin:-0.78, bounce:0.96, targetLen:'GOOD' },
  { id:'LEGSPIN',  cat:'SPIN', name:'Leg-Spin',    spd:86,  swing:0,    seam:0,    spin:0.84,  bounce:1.04, targetLen:'GOOD' },
  { id:'KNUCKLE',  cat:'PACE', name:'Knuckleball', spd:110, swing:0.05, seam:0.18, spin:0,     bounce:0.78, targetLen:'GOOD' },
  { id:'REVERSE',  cat:'PACE', name:'Reverse Swg', spd:145, swing:-0.90,seam:0.22, spin:0,     bounce:0.94, targetLen:'FULL', late:true },
  { id:'GOOGLY',   cat:'SPIN', name:'Googly',      spd:85,  swing:0,    seam:0,    spin:-0.82, bounce:0.98, targetLen:'FULL' },
  { id:'DOOSRA',   cat:'SPIN', name:'Doosra',      spd:89,  swing:0,    seam:0,    spin:0.76,  bounce:0.95, targetLen:'GOOD' },
  { id:'CARROM',   cat:'SPIN', name:'Carrom Ball', spd:92,  swing:0,    seam:0,    spin:0.72,  bounce:0.94, targetLen:'GOOD' }
];

const C3D_FIELD_PRESETS = {
  ATTACKING: [
    [-3.2, 12.5], [-11, 10.5], [-21, 5.5], [-23, -10], [-13, -21],
    [9.5, 11.5], [19, 4], [23, -11], [13, -21], [3, -23], [0, 36]
  ],
  BALANCED: [
    [-6, 15], [-25, 17], [-42, 4], [-36, -21], [-17, -40],
    [14, 15], [36, 11], [42, -13], [23, -36], [6, -40], [-2, 45]
  ],
  DEFENSIVE: [
    [-22, 34], [-46, 22], [-56, -4], [-48, -32], [-20, -54],
    [22, 34], [48, 20], [56, -8], [46, -34], [18, -54], [0, -56]
  ]
};

class Cricket3DScene {
  constructor(containerEl) {
    this.container = containerEl;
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
      this.container.innerHTML = '<div style="padding:40px;text-align:center;color:#facc15;font-family:monospace">Three.js CDN loading... Please ensure internet connection is active.</div>';
      return;
    }

    const w = Math.max(320, containerEl.clientWidth || window.innerWidth);
    const h = Math.max(260, containerEl.clientHeight || window.innerHeight);
    this.width = w;
    this.height = h;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060b18);
    this.scene.fog = new THREE.FogExp2(0x060b18, 0.0036);

    // FOV 42 gives crisp broadcast framing without fisheye distortion
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 420);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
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
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(containerEl);
    }
    this.startLoop();
  }

  resize() {
    if (!this.renderer || !this.container) return;
    const w = Math.max(320, this.container.clientWidth || window.innerWidth);
    const h = Math.max(240, this.container.clientHeight || window.innerHeight);
    if (w === this.width && h === this.height) return;
    this.width = w;
    this.height = h;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  buildLights() {
    const amb = new THREE.AmbientLight(0xe0f2fe, 0.78);
    this.scene.add(amb);
    const dir = new THREE.DirectionalLight(0xfffbeb, 0.95);
    dir.position.set(24, 48, 18);
    dir.castShadow = true;
    this.scene.add(dir);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.45);
    rim.position.set(-28, 32, -26);
    this.scene.add(rim);
  }

  buildStadium() {
    // Lush green turf
    const turf = new THREE.Mesh(
      new THREE.CircleGeometry(72, 64),
      new THREE.MeshLambertMaterial({ color: 0x15803d })
    );
    turf.rotation.x = -Math.PI / 2;
    turf.receiveShadow = true;
    this.scene.add(turf);

    // Mowed grass stripes & rings
    [54, 38, 22].forEach((r, idx) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(r - 7, r, 56),
        new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0x16a34a : 0x14532d, side: THREE.DoubleSide, transparent: true, opacity: 0.34 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.01;
      this.scene.add(ring);
    });

    // 30-yard inner circle
    const inner = new THREE.Mesh(
      new THREE.RingGeometry(27.8, 28.25, 64),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.02;
    this.scene.add(inner);

    // Boundary rope
    const rope = new THREE.Mesh(
      new THREE.TorusGeometry(62, 0.36, 10, 72),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    rope.rotation.x = Math.PI / 2;
    rope.position.y = 0.32;
    this.scene.add(rope);

    // 3-Tier Stylized Stadium Stands
    [0x1e293b, 0x0f172a, 0x1e293b].forEach((col, i) => {
      const rIn = 66 + i * 6;
      const rOut = rIn + 5.5;
      const h = 6 + i * 5.5;
      const stand = new THREE.Mesh(
        new THREE.CylinderGeometry(rOut, rIn, 5.5, 44, 1, true),
        new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide })
      );
      stand.position.y = h - 2.5;
      this.scene.add(stand);
    });

    // LED Perimeter Board
    const adv = new THREE.Mesh(
      new THREE.CylinderGeometry(65.4, 65.4, 1.9, 52, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x0284c7, side: THREE.DoubleSide })
    );
    adv.position.y = 0.95;
    this.scene.add(adv);

    // 4 Towering Floodlight Pylons
    [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75].forEach(a => {
      const x = Math.cos(a) * 75, z = Math.sin(a) * 75;
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 1.15, 44, 8),
        new THREE.MeshLambertMaterial({ color: 0x475569 })
      );
      pole.position.set(x, 22, z);
      this.scene.add(pole);

      const bank = new THREE.Mesh(
        new THREE.BoxGeometry(8.5, 4.6, 1.2),
        new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
      );
      bank.position.set(x, 44, z);
      bank.lookAt(0, 0, 0);
      this.scene.add(bank);
    });
  }

  buildPitchAndStumps() {
    // 22-yard pitch strip (Batter at Z = +9.4, Bowler releases at Z = -9.6)
    this.pitchMat = new THREE.MeshLambertMaterial({ color: 0xd9bc8c });
    const pitch = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 22.8), this.pitchMat);
    pitch.rotation.x = -Math.PI / 2;
    pitch.position.y = 0.03;
    pitch.receiveShadow = true;
    this.scene.add(pitch);

    // Crisp White Crease Markings (Popping & Bowling Creases)
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [8.7, 10.0, -8.7, -10.0].forEach(z => {
      const crease = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.11), lineMat);
      crease.rotation.x = -Math.PI / 2;
      crease.position.set(0, 0.04, z);
      this.scene.add(crease);
    });
    // Return creases
    [-1.32, 1.32].forEach(x => {
      [9.35, -9.35].forEach(z => {
        const ret = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 1.4), lineMat);
        ret.rotation.x = -Math.PI / 2;
        ret.position.set(x, 0.04, z);
        this.scene.add(ret);
      });
    });

    // Stumps & Bails at Batter End (Z = +10.0) and Bowler End (Z = -10.0)
    const stumpMat = new THREE.MeshLambertMaterial({ color: 0xfde047 });
    const bailMat = new THREE.MeshLambertMaterial({ color: 0xef4444 });
    this.batterStumps = [];
    this.batterBails = [];
    [-0.15, 0, 0.15].forEach(x => {
      const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.82, 8), stumpMat);
      s1.position.set(x, 0.41, 10.0);
      this.scene.add(s1);
      this.batterStumps.push(s1);

      const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.82, 8), stumpMat);
      s2.position.set(x, 0.41, -10.0);
      this.scene.add(s2);
    });
    [-0.075, 0.075].forEach(x => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.035, 0.035), bailMat);
      b.position.set(x, 0.84, 10.0);
      this.scene.add(b);
      this.batterBails.push(b);
    });
  }

  createStylizedPlayer(jerseyColor, opts={}) {
    const { hasBat=false, hasHelmet=false, isKeeper=false, isBowler=false } = opts;
    const g = new THREE.Group();
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xd89b6c });
    const kitMat = new THREE.MeshLambertMaterial({ color: jerseyColor });
    const padMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });

    // Legs (with batting/keeping pads if applicable)
    [-0.17, 0.17].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.10, 0.90, 8), (hasBat || isKeeper) ? padMat : kitMat);
      leg.position.set(lx, 0.45, 0);
      g.add(leg);
    });
    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.78, 0.34), kitMat);
    torso.position.y = 1.26;
    g.add(torso);
    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), skinMat);
    head.position.y = 1.86;
    g.add(head);

    if (hasHelmet) {
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), kitMat);
      helm.position.y = 1.90;
      g.add(helm);
    }

    if (hasBat) {
      const batPivot = new THREE.Group();
      batPivot.position.set(0.35, 1.15, 0.14);
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.94, 0.07),
        new THREE.MeshLambertMaterial({ color: 0xf59e0b })
      );
      blade.position.y = -0.38;
      batPivot.add(blade);
      g.add(batPivot);
      g.userData.batPivot = batPivot;
    }

    if (isBowler) {
      const armPivot = new THREE.Group();
      armPivot.position.set(0.38, 1.56, 0);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.72, 8), kitMat);
      arm.position.y = -0.30;
      armPivot.add(arm);
      g.add(armPivot);
      g.userData.armPivot = armPivot;
    }

    if (isKeeper) {
      g.scale.y = 0.84; // Crouching keeper stance
    }

    g.scale.multiplyScalar(1.08);
    return g;
  }

  buildPlayers() {
    this.batterMesh = this.createStylizedPlayer(0xf97316, { hasBat:true, hasHelmet:true });
    this.batterMesh.position.set(-0.36, 0, 9.2);
    this.batterMesh.rotation.y = Math.PI;
    this.scene.add(this.batterMesh);

    this.nonStrikerMesh = this.createStylizedPlayer(0xf97316, { hasBat:true, hasHelmet:true });
    this.nonStrikerMesh.position.set(1.25, 0, -8.4);
    this.scene.add(this.nonStrikerMesh);

    this.bowlerMesh = this.createStylizedPlayer(0x3b82f6, { isBowler:true });
    this.bowlerMesh.position.set(0.52, 0, -14.2);
    this.scene.add(this.bowlerMesh);

    this.keeperMesh = this.createStylizedPlayer(0x3b82f6, { hasHelmet:true, isKeeper:true });
    this.keeperMesh.position.set(0.0, 0, 12.8);
    this.keeperMesh.rotation.y = Math.PI;
    this.scene.add(this.keeperMesh);

    for (let i = 0; i < 11; i++) {
      const f = this.createStylizedPlayer(0x3b82f6);
      this.scene.add(f);
      this.fielders.push(f);
    }
    this.applyFieldPreset('BALANCED');
  }

  setTeamColors(batHex, bowlHex) {
    const batCol = new THREE.Color(batHex || '#f97316');
    const bowlCol = new THREE.Color(bowlHex || '#3b82f6');
    const paint = (mesh, col, paintLegs=false) => {
      if (!mesh) return;
      mesh.children.forEach((ch, idx) => {
        if (idx === 2 || (paintLegs && (idx === 0 || idx === 1))) {
          if (ch.material) ch.material.color.copy(col);
        }
      });
    };
    paint(this.batterMesh, batCol, false);
    paint(this.nonStrikerMesh, batCol, false);
    paint(this.bowlerMesh, bowlCol, true);
    paint(this.keeperMesh, bowlCol, false);
    this.fielders.forEach(f => paint(f, bowlCol, true));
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
    const baseColors = { FLAT: 0xd9bc8c, GREEN: 0x9ab878, DRY: 0xc99c62 };
    const col = new THREE.Color(baseColors[pitchType] || 0xd9bc8c);
    col.multiplyScalar(1 - wearPct * 0.22);
    if (this.pitchMat) this.pitchMat.color.copy(col);

    const targetCracks = Math.floor(wearPct * 14);
    while (this.crackMeshes.length < targetCracks) {
      const cm = new THREE.Mesh(
        new THREE.PlaneGeometry(0.07, 0.55 + Math.random() * 1.1),
        new THREE.MeshBasicMaterial({ color: 0x3b2f2f, transparent: true, opacity: 0.65 })
      );
      cm.rotation.x = -Math.PI / 2;
      cm.rotation.z = (Math.random() - 0.5) * 0.7;
      cm.position.set((Math.random() - 0.5) * 2.2, 0.045, (Math.random() - 0.5) * 14);
      this.scene.add(cm);
      this.crackMeshes.push(cm);
    }
  }

  buildBallAndTrail() {
    this.ballMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 14, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    this.ballMesh.position.set(0.52, 1.9, -9.8);
    this.scene.add(this.ballMesh);

    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(40 * 3), 3));
    this.trailLine = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 }));
    this.scene.add(this.trailLine);
  }

  resetBails() {
    this.bailsFlying = false;
    this.batterBails.forEach((b, i) => {
      b.position.set(i === 0 ? -0.075 : 0.075, 0.84, 10.0);
      b.rotation.set(0, 0, 0);
    });
  }

  triggerFlyingBails() {
    this.bailsFlying = true;
    this.bailsVel = [
      new THREE.Vector3(-1.5, 4.0, 3.6),
      new THREE.Vector3(1.7, 4.4, 4.1)
    ];
    this.triggerShake(0.45, 0.34);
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
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(24));
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 }));
    line.visible = (this.camMode === 'WAGON');
    this.scene.add(line);
    this.wagonLines.push(line);
    if (this.wagonLines.length > 35) this.scene.remove(this.wagonLines.shift());
  }

  addPitchBounceDot(x, z, isWkt) {
    const dot = new THREE.Mesh(
      new THREE.CircleGeometry(0.17, 12),
      new THREE.MeshBasicMaterial({ color: isWkt ? 0xf43f5e : 0xfacc15, side: THREE.DoubleSide })
    );
    dot.rotation.x = -Math.PI / 2;
    dot.position.set(x, 0.055, z);
    dot.visible = (this.camMode === 'WAGON');
    this.scene.add(dot);
    this.pitchDots.push(dot);
    if (this.pitchDots.length > 35) this.scene.remove(this.pitchDots.shift());
  }

  setCameraMode(mode) {
    this.camMode = mode;
    const showWagon = (mode === 'WAGON');
    this.wagonLines.forEach(l => l.visible = showWagon);
    this.pitchDots.forEach(d => d.visible = showWagon);

    if (mode === 'BOWLER') {
      // Proper TV Broadcast Bowler-End / Over-the-Shoulder Camera
      this.camera.position.set(0.75, 3.55, -15.4);
      this.camera.lookAt(0, 1.05, 8.6);
    } else if (mode === 'BATTER') {
      // Batter Eye Over-the-Shoulder Cam
      this.camera.position.set(-0.22, 1.95, 11.4);
      this.camera.lookAt(0, 1.15, -9.5);
    } else if (mode === 'ACTION') {
      // Ball-Tracking Broadcast Cam
      this.camera.position.set(7.5, 4.8, 15.2);
      this.camera.lookAt(0, 1.1, 4.0);
    } else if (mode === 'WAGON') {
      this.camera.position.set(0, 72, 36);
      this.camera.lookAt(0, 0, 2);
    }
  }

  animateDelivery(params, onComplete) {
    this.resetBails();
    this.trailPoints = [];
    this.activeDelivery = {
      ...params,
      phase: 'RUNUP',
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

      const d = this.activeDelivery;
      if (d) {
        d.t += dt;
        if (d.phase === 'RUNUP') {
          const prog = Math.min(1, d.t / 0.45);
          this.bowlerMesh.position.z = -14.2 + prog * 4.4;
          if (this.bowlerMesh.userData.armPivot) {
            this.bowlerMesh.userData.armPivot.rotation.x = -prog * Math.PI * 2;
          }
          this.ballMesh.position.set(0.45, 1.95, this.bowlerMesh.position.z + 0.35);
          if (prog >= 1) {
            if (this.bowlerMesh.userData.armPivot) this.bowlerMesh.userData.armPivot.rotation.x = 0;
            d.phase = 'FLIGHT';
            d.t = 0;
          }
        } else if (d.phase === 'FLIGHT') {
          const dur = d.isSpin ? 0.68 : 0.46;
          const p = Math.min(1, d.t / dur);
          const startZ = -9.6, endZ = 9.4;
          const z = startZ + (endZ - startZ) * p;
          const bounceP = Math.max(0.25, Math.min(0.88, (d.bounceZ - startZ) / (endZ - startZ)));

          let x = 0.45 * (1 - p) + d.targetX * p + Math.sin(p * Math.PI) * (d.swing || 0) * 0.95;
          let y;
          if (p < bounceP) {
            const lp = p / bounceP;
            y = 1.98 * (1 - lp * lp) + 0.12;
          } else {
            const ap = (p - bounceP) / Math.max(0.05, 1 - bounceP);
            x += ap * ((d.spin || 0) * 1.15 + (d.seam || 0) * 0.78);
            y = 0.12 + Math.sin(ap * Math.PI * 0.85) * 1.08 * (d.bounce || 1.0);
          }

          this.ballMesh.position.set(x, Math.max(0.12, y), z);
          this.updateTrail(this.ballMesh.position);

          if (this.camMode === 'ACTION') {
            this.camera.lookAt(this.ballMesh.position);
          }

          // Animated Batter Swing
          if (p > 0.70 && this.batterMesh.userData.batPivot) {
            this.batterMesh.userData.batPivot.rotation.x = -1.45 * ((p - 0.70) / 0.30);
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
              if (d.runs >= 4) this.triggerShake(0.32, d.runs === 6 ? 0.35 : 0.20);
              this.addWagonArc(d.endX, d.endZ, d.runs);
            } else {
              d.phase = 'DONE';
              d.t = 0;
            }
          }
        } else if (d.phase === 'POST_BAT') {
          const dur = d.runs === 6 ? 0.92 : 0.68;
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
          if (d.t > 0.30) {
            if (this.batterMesh.userData.batPivot) this.batterMesh.userData.batPivot.rotation.x = 0;
            const cb = d.onComplete;
            this.activeDelivery = null;
            if (cb) cb();
          }
        }
      }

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
// FULL-SCREEN 3D MATCH CONTROLLER (SEASON INTEGRATION + OVERLAID BROADCAST HUD)
// ============================================================================
let c3dScene = null;
let c3dMatch = null;
let c3dMeterRaf = null;
let c3dMeterVal = 50;
let c3dMeterDir = 1;

function populate3DTeamSelectors() {
  const s1 = document.getElementById('c3dTeam1Sel');
  const s2 = document.getElementById('c3dTeam2Sel');
  if (!s1 || !s2 || typeof TEAMS_META === 'undefined') return;
  if (s1.options.length === 0) {
    TEAMS_META.forEach((t, i) => {
      s1.add(new Option(`${t.id} — ${t.name}`, t.id, i === 4, i === 4));
      s2.add(new Option(`${t.id} — ${t.name}`, t.id, i === 1, i === 1));
    });
  }
}

function init3DMatchCenterUI() {
  populate3DTeamSelectors();
}

function detect3DPitchFromVenue(venueStr='') {
  const v = venueStr.toLowerCase();
  if (v.includes('chepauk') || v.includes('ekana') || v.includes('jaipur') || v.includes('spin')) return 'DRY';
  if (v.includes('mullanpur') || v.includes('wankhede') || v.includes('ahmedabad') || v.includes('pace')) return 'GREEN';
  return 'FLAT';
}

function launch3DSeasonFixture(t1Id, t2Id, overs=5, label='3D Season Match', commitToSeason=true, fixtureIdx=null, tossInfo=null) {
  populate3DTeamSelectors();
  const s1 = document.getElementById('c3dTeam1Sel');
  const s2 = document.getElementById('c3dTeam2Sel');
  const ovSel = document.getElementById('c3dOversSel');
  const pSel = document.getElementById('c3dPitchSel');
  const rSel = document.getElementById('c3dRoleSel');

  let batFirstId = t1Id, bowlFirstId = t2Id;
  if (tossInfo && tossInfo.batFirstId) {
    batFirstId = tossInfo.batFirstId;
    bowlFirstId = (batFirstId === t1Id) ? t2Id : t1Id;
  }

  const homeTeam = state.teams.find(x => x.id === t1Id);
  const autoPitch = detect3DPitchFromVenue(homeTeam ? homeTeam.home : '');

  if (s1) s1.value = batFirstId;
  if (s2) s2.value = bowlFirstId;
  if (ovSel) ovSel.value = String(overs);
  if (pSel) pSel.value = autoPitch;
  if (rSel && state.humanTeamId) {
    // If user is GM of bowlFirstId, let user Bowl 1st & Bat 2nd!
    rSel.value = (state.humanTeamId === bowlFirstId) ? 'BOWL_FIRST' : 'BOTH';
  }

  start3DMatch(label, commitToSeason, fixtureIdx);
}

function open3DArenaFullscreen() {
  const fs = document.getElementById('c3dArenaFullscreen');
  if (!fs) return;
  fs.classList.add('open');
  const wrap = document.getElementById('c3dFsCanvasWrap');
  requestAnimationFrame(() => {
    if (wrap && !c3dScene && typeof window.THREE !== 'undefined') {
      c3dScene = new Cricket3DScene(wrap);
    } else if (c3dScene) {
      c3dScene.resize();
    }
    if (c3dScene && c3dMatch) {
      c3dScene.setTeamColors(c3dMatch.t1.color, c3dMatch.t2.color);
      c3dScene.updatePitchWear(c3dMatch.pitchType, 0.05);
      c3dScene.applyFieldPreset(c3dMatch.fieldPreset || 'BALANCED');
      c3dScene.setCameraMode('BOWLER');
    }
  });
}

function exit3DArenaFullscreen() {
  const fs = document.getElementById('c3dArenaFullscreen');
  if (fs) fs.classList.remove('open');
  if (c3dMatch && c3dMatch.commitToSeason) {
    if (!c3dMatch.finished && !c3dMatch.committed) {
      if (confirm('Finish & save this 3D match result to the Season Points Table before exiting?')) {
        c3dSimToEnd();
      }
    }
    switchView('season');
    renderSeason();
  }
}

function start3DMatch(customLabel='', commitToSeason=false, fixtureIdx=null) {
  populate3DTeamSelectors();
  const id1 = document.getElementById('c3dTeam1Sel')?.value || 'SRH';
  const id2 = document.getElementById('c3dTeam2Sel')?.value || 'MI';
  if (id1 === id2) { showToast('Pick two different teams!'); return; }

  const maxOvers = parseInt(document.getElementById('c3dOversSel')?.value || '5', 10);
  const pitchType = document.getElementById('c3dPitchSel')?.value || 'FLAT';
  const playRole = document.getElementById('c3dRoleSel')?.value || 'BOTH';

  const t1 = state.teams.find(x => x.id === id1) || state.teams[0];
  const t2 = state.teams.find(x => x.id === id2) || state.teams[1];
  const xii1 = (t1.squad.length >= 11) ? computePlayingXII(t1, t1.home) : { xi: state.players.slice(0, 11), impact: state.players[11] };
  const xii2 = (t2.squad.length >= 11) ? computePlayingXII(t2, t1.home) : { xi: state.players.slice(12, 23), impact: state.players[23] };

  const makeBatCard = (xi) => xi.map((p, idx) => ({
    id: p.id, name: p.name, role: p.role, ovr: p.ovr || 78, bat: p.bat || p.ovr || 78, sr: p.sr || 138,
    r: 0, b: 0, f4: 0, s6: 0, out: false, batted: idx < 2
  }));
  const makeBowlCard = (xi) => {
    const bw = xi.filter(p => p.role === 'BW' || p.role === 'AR');
    return (bw.length >= 4 ? bw : xi).slice(0, 6).map(p => ({
      id: p.id, name: p.name, ovr: p.ovr || 78, bowl: p.bowl || p.ovr || 78, isSpin: isSpinner(p),
      ov: 0, balls: 0, r: 0, w: 0
    }));
  };

  c3dMatch = {
    label: customLabel || `${t1.id} vs ${t2.id} (${maxOvers} Ov 3D)`,
    commitToSeason,
    fixtureIdx,
    t1, t2, xii1, xii2,
    maxOvers, maxBalls: maxOvers * 6,
    pitchType, playRole,
    inn: 1,
    runs: 0, wkts: 0, balls: 0,
    inn1Score: 0, inn1Wkts: 0, inn1Balls: 0, target: null,
    strikerIdx: 0, nonStrikerIdx: 1, nextBatIdx: 2,
    bowlerIdx: 0,
    batCard1: makeBatCard(xii1.xi),
    bowlCard1: makeBowlCard(xii2.xi),
    batCard2: makeBatCard(xii2.xi),
    bowlCard2: makeBowlCard(xii1.xi),
    thisOver: [],
    recentDeliveries: [],
    shotAngleDeg: 0,      // -55 (Off-Side), 0 (Straight), +55 (Leg-Side)
    shotDirLabel: 'STRAIGHT',
    shotMode: 'LOFT',     // GROUND | LOFT | SCOOP
    deliveryId: 'YORKER',
    pitchLen: 'FULL',     // FULL | GOOD | SHORT
    pitchTargetX: 0.08,
    pitchTargetZ: 7.4,
    fieldPreset: 'BALANCED',
    drsLeft: 2,
    lastWktDRS: null,
    impactUsed: false,
    busy: false,
    finished: false,
    committed: false
  };

  open3DArenaFullscreen();
  c3dStartMeterLoop();
  c3dRenderControls();
  c3dUpdateHUD();
  c3dSetBanner(`🏟️ ${t1.id} vs ${t2.id} • ${maxOvers} Overs • ${pitchType} Pitch`, false);
  sfxCrowdRoar(0.85);
}

function c3dIsUserBatting() {
  if (!c3dMatch) return true;
  if (c3dMatch.playRole === 'BAT') return c3dMatch.inn === 1;
  if (c3dMatch.playRole === 'BOWL') return c3dMatch.inn === 2;
  if (c3dMatch.playRole === 'BOWL_FIRST') return c3dMatch.inn === 2;
  return c3dMatch.inn === 1; // BOTH: User bats 1st, bowls 2nd
}

function c3dCycleCamera() {
  if (!c3dScene) return;
  const order = ['BOWLER', 'BATTER', 'ACTION', 'WAGON'];
  const next = order[(order.indexOf(c3dScene.camMode) + 1) % order.length];
  c3dSetCamera(next);
}

function c3dSetCamera(mode) {
  if (c3dScene) c3dScene.setCameraMode(mode);
  const names = { BOWLER:'🎥 Bowler Cam', BATTER:'👁️ Batter Eye', ACTION:'🎬 Ball-Track', WAGON:'📊 Wagon Wheel' };
  const btn = document.getElementById('btnC3dCamCycle');
  if (btn) btn.textContent = names[mode] || '🎥 Camera';
  document.querySelectorAll('#c3dCamPills .chip').forEach(b => b.classList.toggle('active', b.dataset.cam === mode));
}

function c3dCycleField() {
  if (!c3dMatch) return;
  const order = ['BALANCED', 'ATTACKING', 'DEFENSIVE'];
  const next = order[(order.indexOf(c3dMatch.fieldPreset) + 1) % order.length];
  c3dMatch.fieldPreset = next;
  if (c3dScene) c3dScene.applyFieldPreset(next);
  const btn = document.getElementById('btnC3dFieldCycle');
  if (btn) btn.textContent = next === 'ATTACKING' ? '⚔️ Attack' : next === 'DEFENSIVE' ? '🛡️ Death Def' : '⚖️ Balanced';
  showToast(`🛡️ Field: ${next}`);
}

function c3dSetShotDir(dir) {
  if (!c3dMatch) return;
  c3dMatch.shotDirLabel = dir;
  c3dMatch.shotAngleDeg = dir === 'OFF' ? 52 : dir === 'LEG' ? -52 : 0;
  document.querySelectorAll('#c3dDirRow .chip').forEach(b => b.classList.toggle('active', b.dataset.dir === dir));
}

function c3dSetShotMode(mode) {
  if (!c3dMatch) return;
  c3dMatch.shotMode = mode;
  document.querySelectorAll('#c3dShotRow .chip').forEach(b => b.classList.toggle('active', b.dataset.sm === mode));
}

function c3dSelectDelivery(id) {
  if (!c3dMatch) return;
  c3dMatch.deliveryId = id;
  const dObj = C3D_ALL_DELIVERIES.find(d => d.id === id);
  if (dObj && dObj.targetLen) c3dSetPitchLen(dObj.targetLen, true);
  document.querySelectorAll('#c3dDelivRow .chip').forEach(b => b.classList.toggle('active', b.dataset.del === id));
}

function c3dSetPitchLen(len, silent=false) {
  if (!c3dMatch) return;
  c3dMatch.pitchLen = len;
  c3dMatch.pitchTargetZ = len === 'FULL' ? 7.6 : len === 'SHORT' ? 0.4 : 4.2;
  c3dMatch.pitchTargetX = len === 'FULL' ? 0.05 : 0.14;
  if (!silent) {
    document.querySelectorAll('#c3dLenRow .chip').forEach(b => b.classList.toggle('active', b.dataset.len === len));
  } else {
    document.querySelectorAll('#c3dLenRow .chip').forEach(b => b.classList.toggle('active', b.dataset.len === len));
  }
}

function c3dStartMeterLoop() {
  if (c3dMeterRaf) cancelAnimationFrame(c3dMeterRaf);
  const step = () => {
    c3dMeterRaf = requestAnimationFrame(step);
    if (!c3dMatch || c3dMatch.busy || c3dMatch.finished) return;
    c3dMeterVal += c3dMeterDir * 2.2;
    if (c3dMeterVal >= 100) { c3dMeterVal = 100; c3dMeterDir = -1; }
    if (c3dMeterVal <= 0) { c3dMeterVal = 0; c3dMeterDir = 1; }
    const needle = document.getElementById('c3dMeterNeedle');
    if (needle) needle.style.left = `${c3dMeterVal}%`;
  };
  step();
}

function c3dSetBanner(html, isHot=false) {
  const el = document.getElementById('c3dEventBanner');
  if (!el) return;
  el.innerHTML = html;
  el.style.borderColor = isHot ? '#facc15' : '#38bdf8';
  el.style.color = isHot ? '#fde047' : '#e0f2fe';
}

function c3dResolveBallCore(silent=false) {
  const m = c3dMatch;
  const userBat = c3dIsUserBatting();
  const batCard = m.inn === 1 ? m.batCard1 : m.batCard2;
  const bowlCard = m.inn === 1 ? m.bowlCard1 : m.bowlCard2;
  const striker = batCard[m.strikerIdx] || batCard[0];
  const bowler = bowlCard[m.bowlerIdx % bowlCard.length];
  const isSpin = bowler.isSpin || ['OFFSPIN','LEGSPIN','GOOGLY','DOOSRA','CARROM'].includes(m.deliveryId);

  const deliv = userBat
    ? C3D_ALL_DELIVERIES[Math.floor(Math.random() * C3D_ALL_DELIVERIES.length)]
    : (C3D_ALL_DELIVERIES.find(d => d.id === m.deliveryId) || C3D_ALL_DELIVERIES[0]);

  const wearPct = Math.min(1, m.balls / Math.max(12, m.maxBalls));
  if (c3dScene && !silent) c3dScene.updatePitchWear(m.pitchType, wearPct);

  // Adaptive AI Memory
  const sig = `${deliv.id}_${m.pitchLen}`;
  const repeated = m.recentDeliveries.slice(-3).filter(s => s === sig).length;
  m.recentDeliveries.push(sig);
  if (m.recentDeliveries.length > 6) m.recentDeliveries.shift();
  const aiReadBonus = (!userBat && repeated >= 1) ? 18 : 0;

  const distFromCenter = silent ? 12 : Math.abs(c3dMeterVal - 50);
  const timingQuality = distFromCenter <= 11 ? 'PERFECT' : distFromCenter <= 24 ? 'GOOD' : 'POOR';

  const spinMult = (m.pitchType === 'DRY' ? 1.45 : 1.0) + wearPct * 0.45;
  const swingMult = (m.pitchType === 'GREEN' ? 1.35 : 1.0) * (deliv.late && wearPct > 0.5 ? 1.4 : 1.0);

  let runs = 0, isWkt = false, isBowled = false, isCaught = false, isLBW = false;
  const skillEdge = ((striker.bat || 78) - (bowler.bowl || 78)) * 0.35;

  if (userBat && !silent) {
    const modeRisk = m.shotMode === 'SCOOP' ? 13 : m.shotMode === 'LOFT' ? 7 : 2;
    const roll = Math.random() * 100 + skillEdge;
    if (timingQuality === 'PERFECT') {
      runs = m.shotMode === 'GROUND' ? (roll > 52 ? 4 : 2) : (roll > 34 ? 6 : 4);
    } else if (timingQuality === 'GOOD') {
      if (roll < modeRisk) { isWkt = true; isCaught = true; }
      else runs = m.shotMode === 'GROUND' ? (roll > 62 ? 2 : 1) : (roll > 70 ? 4 : 2);
    } else {
      if (roll < 26 + modeRisk) {
        isWkt = true;
        if (Math.random() < 0.45) isBowled = true;
        else if (Math.random() < 0.5) isLBW = true;
        else isCaught = true;
      } else runs = Math.random() < 0.5 ? 0 : 1;
    }
  } else {
    const fieldMod = m.fieldPreset === 'ATTACKING' ? 6 : m.fieldPreset === 'DEFENSIVE' ? -6 : 0;
    const roll = Math.random() * 100 + skillEdge + aiReadBonus + (!silent && timingQuality === 'POOR' ? 16 : !silent && timingQuality === 'PERFECT' ? -14 : 0);
    if (roll < 15 + fieldMod) {
      isWkt = true;
      if (Math.random() < 0.45) isBowled = true;
      else if (Math.random() < 0.4) isLBW = true;
      else isCaught = true;
    } else if (roll < 42) runs = 0;
    else if (roll < 66) runs = 1;
    else if (roll < 78) runs = 2;
    else if (roll < 91) runs = 4;
    else runs = 6;
  }

  return { deliv, isSpin, spinMult, swingMult, timingQuality, aiReadBonus, runs, isWkt, isBowled, isCaught, isLBW, striker, bowler, batCard, bowlCard };
}

function c3dApplyBallOutcome(res, silent=false) {
  const m = c3dMatch;
  const { deliv, timingQuality, aiReadBonus, runs, isWkt, isBowled, isCaught, isLBW, striker, bowler, batCard } = res;
  m.balls++;
  striker.b++;
  bowler.balls++;
  if (bowler.balls === 6) { bowler.ov++; bowler.balls = 0; }
  m.lastWktDRS = null;

  if (isWkt) {
    m.wkts++;
    bowler.w++;
    striker.out = true;
    m.thisOver.push('W');
    const wType = isBowled ? 'BOWLED' : isLBW ? 'LBW' : 'CAUGHT';
    m.lastWktDRS = { type: wType, batter: striker.name, bowler: bowler.name, overturn: (isLBW && Math.random() < 0.45) };
    if (!silent) {
      sfxUnsold();
      c3dSetBanner(`💥 <b>OUT (${wType})!</b> ${striker.name} dismissed by ${bowler.name} (${deliv.name})!`, true);
    }
    if (m.wkts < 10 && m.nextBatIdx < batCard.length) {
      m.strikerIdx = m.nextBatIdx++;
      batCard[m.strikerIdx].batted = true;
    }
  } else {
    m.runs += runs;
    striker.r += runs;
    bowler.r += runs;
    if (runs === 4) striker.f4++;
    if (runs === 6) striker.s6++;
    m.thisOver.push(String(runs));
    if (!silent) {
      if (runs === 6) sfxHijack();
      else if (runs === 4) sfxPaddle();
      else beep(520, 0.05, 'triangle', 0.07);
      const readTag = aiReadBonus ? ' <span style="color:#f43f5e">[⚠️ AI READ REPEATED BALL!]</span>' : '';
      const head = runs === 6 ? '🚀 <b>MASSIVE SIX!</b>' : runs === 4 ? '🔥 <b>CRISP FOUR!</b>' : runs === 0 ? '• Dot Ball' : `${runs} Run${runs>1?'s':''}`;
      c3dSetBanner(`${head} — ${striker.name} off ${bowler.name} (${deliv.name} • ${timingQuality})${readTag}`, runs >= 4);
    }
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
      m.inn1Balls = m.balls;
      m.target = m.runs + 1;
      m.inn = 2;
      m.runs = 0; m.wkts = 0; m.balls = 0;
      m.strikerIdx = 0; m.nonStrikerIdx = 1; m.nextBatIdx = 2; m.bowlerIdx = 0;
      m.thisOver = []; m.recentDeliveries = [];
      if (c3dScene && !silent) c3dScene.setTeamColors(m.t2.color, m.t1.color);
      if (!silent) {
        c3dSetBanner(`🏏 <b>INNINGS BREAK!</b> ${m.t2.id} need <b>${m.target}</b> runs in ${m.maxOvers} overs!`, true);
        showToast(`🏏 Innings Break! Target: ${m.target}`);
      }
    } else {
      m.finished = true;
      const winT = m.runs >= m.target ? m.t2 : m.t1;
      const margin = m.runs >= m.target ? `${10 - m.wkts} wickets` : `${m.inn1Score - m.runs} runs`;
      c3dSetBanner(`🏆 <b>FULL TIME!</b> ${winT.name} won by <b>${margin}</b>!`, true);
      if (!silent) {
        fireConfetti(winT.color);
        sfxCrowdRoar(1.5);
        showToast(`🏆 ${winT.id} WON BY ${margin}!`);
      }
      if (m.commitToSeason) c3dCommitMatchToSeason();
    }
  }
}

function c3dPlayBall() {
  if (!c3dMatch || c3dMatch.busy || c3dMatch.finished) return;
  c3dMatch.busy = true;
  const m = c3dMatch;
  const res = c3dResolveBallCore(false);
  const userBat = c3dIsUserBatting();
  const shotAngleRad = (userBat ? m.shotAngleDeg : (Math.random() * 240 - 120)) * Math.PI / 180;
  const shotDist = res.runs === 6 ? 70 : res.runs === 4 ? 63 : res.runs === 2 ? 36 : res.runs === 1 ? 24 : 8;

  const animParams = {
    targetX: m.pitchTargetX,
    bounceZ: m.pitchTargetZ,
    swing: (res.deliv.swing || 0) * res.swingMult,
    seam: res.deliv.seam || 0,
    spin: (res.deliv.spin || 0) * res.spinMult,
    bounce: res.deliv.bounce || 1.0,
    isSpin: res.isSpin,
    shotAngleRad,
    shotDist,
    runs: res.runs,
    isBowled: res.isBowled,
    isCaught: res.isCaught
  };

  const done = () => {
    c3dApplyBallOutcome(res, false);
    m.busy = false;
    c3dRenderControls();
    c3dUpdateHUD();
  };

  if (c3dScene) c3dScene.animateDelivery(animParams, done);
  else done();
}

function c3dSimBall() {
  if (!c3dMatch || c3dMatch.busy || c3dMatch.finished) return;
  const res = c3dResolveBallCore(false);
  c3dApplyBallOutcome(res, false);
  c3dRenderControls();
  c3dUpdateHUD();
}

function c3dSimOver() {
  if (!c3dMatch || c3dMatch.busy || c3dMatch.finished) return;
  const m = c3dMatch;
  const startInn = m.inn;
  const targetBalls = Math.min(m.maxBalls, (Math.floor(m.balls / 6) + 1) * 6);
  while (!m.finished && m.inn === startInn && m.balls < targetBalls) {
    c3dApplyBallOutcome(c3dResolveBallCore(true), true);
  }
  c3dSetBanner(`⏩ Over simulated! ${m.inn===1?m.t1.id:m.t2.id} ${m.runs}/${m.wkts} (${Math.floor(m.balls/6)}.${m.balls%6} ov)`, false);
  c3dRenderControls();
  c3dUpdateHUD();
}

function c3dSimCrunchTime() {
  if (!c3dMatch || c3dMatch.busy || c3dMatch.finished) return;
  const m = c3dMatch;
  const last2Start = Math.max(0, m.maxBalls - 12);
  // Sim up to Last 2 Overs of 2nd Innings (Crunch Time!)
  let guard = 0;
  while (!m.finished && guard < 400) {
    if (m.inn === 2 && m.balls >= last2Start) break;
    c3dApplyBallOutcome(c3dResolveBallCore(true), true);
    guard++;
  }
  if (!m.finished && c3dScene) {
    c3dScene.setTeamColors(m.t2.color, m.t1.color);
    c3dScene.updatePitchWear(m.pitchType, 0.85);
  }
  if (!m.finished) {
    const need = Math.max(1, m.target - m.runs);
    const left = m.maxBalls - m.balls;
    c3dSetBanner(`🔥 <b>CRUNCH TIME!</b> ${m.t2.id} need <b>${need} runs off ${left} balls</b>!`, true);
    showToast(`🔥 Crunch Time! Need ${need} off ${left} balls!`);
  }
  c3dRenderControls();
  c3dUpdateHUD();
}

function c3dSimToEnd() {
  if (!c3dMatch || c3dMatch.finished) return;
  let guard = 0;
  while (!c3dMatch.finished && guard < 500) {
    c3dApplyBallOutcome(c3dResolveBallCore(true), true);
    guard++;
  }
  c3dRenderControls();
  c3dUpdateHUD();
}

function c3dCommitMatchToSeason() {
  const m = c3dMatch;
  if (!m || !m.commitToSeason || m.committed || !state.seasonData) return;
  m.committed = true;
  const s = state.seasonData;
  const A = s.table[m.t1.id], B = s.table[m.t2.id];
  if (!A || !B) return;

  const bWins = m.runs >= m.target;
  const winner = bWins ? B : A;
  const margin = bWins ? `${10 - m.wkts} wickets` : `${m.inn1Score - m.runs} runs`;
  const idx = (m.fixtureIdx !== null && m.fixtureIdx !== undefined) ? m.fixtureIdx : s.nextIndex;

  const toStdInn = (teamId, runs, wkts, balls, batCard, bowlCard) => {
    const bc = batCard.filter(b => b.batted).map(b => {
      if (s.pStats[b.id]) { s.pStats[b.id].runs += b.r; s.pStats[b.id].impact += b.r * 1.1; }
      return { name: b.name, r: b.r, b: b.b, f4: b.f4, s6: b.s6, sr: ((b.r / Math.max(1, b.b)) * 100).toFixed(1), out: b.out };
    });
    const bwc = bowlCard.filter(b => b.ov > 0 || b.balls > 0).map(b => {
      if (s.pStats[b.id]) { s.pStats[b.id].wkts += b.w; s.pStats[b.id].impact += b.w * 25; }
      return { id: b.id, name: b.name, ov: +(b.ov + b.balls / 10).toFixed(1), r: b.r, w: b.w };
    });
    return { team: teamId, score: `${runs}/${wkts}`, overs: `${Math.floor(balls/6)}.${balls%6}`, batCard: bc, bowlCard: bwc };
  };

  const inn1 = toStdInn(m.t1.id, m.inn1Score, m.inn1Wkts, m.inn1Balls, m.batCard1, m.bowlCard1);
  const inn2 = toStdInn(m.t2.id, m.runs, m.wkts, m.balls, m.batCard2, m.bowlCard2);
  const starBat = [...(bWins ? inn2.batCard : inn1.batCard)].sort((a,b) => b.r - a.r)[0];
  const potm = starBat ? `${starBat.name} (${starBat.r} off ${starBat.b})` : winner.id;
  const oneLiner = `🏟️ 3D MATCH: ${winner.id} beat ${bWins?A.id:B.id} by ${margin} — POTM: ${potm}.`;

  s.matches.push({
    idx: s.matches.length, label: m.label, venue: m.t1.home.split(' (')[0],
    t1: A.id, s1: inn1.score, t2: B.id, s2: inn2.score,
    winner: winner.id, margin, potm, injury: null, superOver: null, impactNotes: [], oneLiner, inn1, inn2
  });

  if (idx < 70) {
    A.m++; B.m++;
    const ov1 = Math.max(1, m.inn1Balls / 6);
    const ov2 = Math.max(1, m.balls / 6);
    A.rf += m.inn1Score; A.of += ov1; A.ra += m.runs; A.oa += ov2;
    B.rf += m.runs; B.of += ov2; B.ra += m.inn1Score; B.oa += ov1;
    if (!A.form) A.form = []; if (!B.form) B.form = [];
    if (winner.id === A.id) { A.w++; A.pts += 2; B.l++; A.form.push('W'); B.form.push('L'); }
    else { B.w++; B.pts += 2; A.l++; B.form.push('W'); A.form.push('L'); }
    s.standings = Object.values(s.table).map(t => {
      t.nrr = +((t.rf / Math.max(1, t.of)) - (t.ra / Math.max(1, t.oa))).toFixed(3);
      return t;
    }).sort((a,b) => b.pts - a.pts || b.nrr - a.nrr);
  } else if (idx === 70) { s.playoffWinners.q1W = winner.id; s.playoffWinners.q1L = winner.id === A.id ? B.id : A.id; }
  else if (idx === 71) { s.playoffWinners.elW = winner.id; }
  else if (idx === 72) { s.playoffWinners.q2W = winner.id; }
  else if (idx === 73) { s.champId = winner.id; s.runnerId = winner.id === A.id ? B.id : A.id; s.finished = true; finalizeSeasonAwards(); }

  if (idx === s.nextIndex) s.nextIndex++;
  saveState();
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
    c3dSetBanner(`📺 <b>DRS OVERTURNED — NOT OUT!</b> Wickets: MISSING!`, true);
    sfxTrade();
    showToast('📺 DRS: NOT OUT! Decision Overturned!');
  } else {
    c3dSetBanner(`📺 <b>DRS: THREE REDS — OUT STANDS!</b>`, false);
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
  const batCard = c3dMatch.inn === 1 ? c3dMatch.batCard1 : c3dMatch.batCard2;
  batCard[batCard.length - 1] = {
    id: imp.id, name: imp.name, role: imp.role, ovr: imp.ovr, bat: imp.bat || imp.ovr, sr: imp.sr || 140,
    r: 0, b: 0, f4: 0, s6: 0, out: false, batted: false
  };
  c3dSetBanner(`⚡ <b>IMPACT SUB:</b> ${imp.name} (${roleLabel(imp.role)}) enters the 3D match!`, true);
  sfxTrade();
  showToast(`⚡ Impact Sub ${imp.name} Activated!`);
  c3dUpdateHUD();
}

function c3dRenderControls() {
  const box = document.getElementById('c3dHudBottomControls');
  if (!box || !c3dMatch) return;

  if (c3dMatch.finished) {
    const winT = c3dMatch.runs >= c3dMatch.target ? c3dMatch.t2 : c3dMatch.t1;
    const margin = c3dMatch.runs >= c3dMatch.target ? `${10 - c3dMatch.wkts} wickets` : `${c3dMatch.inn1Score - c3dMatch.runs} runs`;
    box.innerHTML = `
      <div style="text-align:center;padding:8px">
        <div style="font-family:'Chakra Petch',sans-serif;font-size:20px;font-weight:700;color:var(--gold)">🏆 ${winT.name.toUpperCase()} WON BY ${margin.toUpperCase()}!</div>
        <div class="btn-row" style="margin-top:8px">
          <button class="btn btn-gold" onclick="exit3DArenaFullscreen()">✅ Done &amp; Return</button>
          <button class="btn btn-blue" onclick="start3DMatch()">🔄 Rematch</button>
        </div>
      </div>`;
    return;
  }

  const userBat = c3dIsUserBatting();
  if (userBat) {
    box.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px">
        <div>
          <div style="font-size:9.5px;font-weight:800;color:var(--gold);margin-bottom:3px">🧭 SHOT DIRECTION</div>
          <div class="filter-bar" id="c3dDirRow" style="margin:0">
            <button class="chip ${c3dMatch.shotDirLabel==='OFF'?'active':''}" data-dir="OFF" onclick="c3dSetShotDir('OFF')">↖ Off-Side</button>
            <button class="chip ${c3dMatch.shotDirLabel==='STRAIGHT'?'active':''}" data-dir="STRAIGHT" onclick="c3dSetShotDir('STRAIGHT')">⬆ Straight</button>
            <button class="chip ${c3dMatch.shotDirLabel==='LEG'?'active':''}" data-dir="LEG" onclick="c3dSetShotDir('LEG')">↗ Leg-Side</button>
          </div>
        </div>
        <div>
          <div style="font-size:9.5px;font-weight:800;color:#38bdf8;margin-bottom:3px">⚡ SHOT TYPE</div>
          <div class="filter-bar" id="c3dShotRow" style="margin:0">
            <button class="chip ${c3dMatch.shotMode==='GROUND'?'active':''}" data-sm="GROUND" onclick="c3dSetShotMode('GROUND')">Ground / Gap</button>
            <button class="chip ${c3dMatch.shotMode==='LOFT'?'active':''}" data-sm="LOFT" onclick="c3dSetShotMode('LOFT')">Loft 4/6</button>
            <button class="chip ${c3dMatch.shotMode==='SCOOP'?'active':''}" data-sm="SCOOP" onclick="c3dSetShotMode('SCOOP')">Scoop / Ramp</button>
          </div>
        </div>
      </div>
      <div class="c3d-meter-track" style="margin-bottom:6px"><div class="c3d-meter-needle" id="c3dMeterNeedle"></div></div>
      <button class="btn btn-gold" style="width:100%;padding:12px;font-size:15px;letter-spacing:0.8px" onclick="c3dPlayBall()">🏏 HIT SHOT (SPACE)</button>`;
  } else {
    const coreDelivs = C3D_ALL_DELIVERIES.slice(0, 8);
    box.innerHTML = `
      <div style="margin-bottom:5px">
        <div style="font-size:9.5px;font-weight:800;color:var(--gold);margin-bottom:3px">🎯 DELIVERY TYPE</div>
        <div class="filter-bar" id="c3dDelivRow" style="margin:0">
          ${coreDelivs.map(d => `<button class="chip ${c3dMatch.deliveryId===d.id?'active':''}" data-del="${d.id}" onclick="c3dSelectDelivery('${d.id}')">${d.name}</button>`).join('')}
        </div>
      </div>
      <div style="display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center;margin-bottom:6px">
        <div class="filter-bar" id="c3dLenRow" style="margin:0">
          <button class="chip ${c3dMatch.pitchLen==='FULL'?'active':''}" data-len="FULL" onclick="c3dSetPitchLen('FULL')">Full</button>
          <button class="chip ${c3dMatch.pitchLen==='GOOD'?'active':''}" data-len="GOOD" onclick="c3dSetPitchLen('GOOD')">Good Length</button>
          <button class="chip ${c3dMatch.pitchLen==='SHORT'?'active':''}" data-len="SHORT" onclick="c3dSetPitchLen('SHORT')">Short</button>
        </div>
        <div class="c3d-meter-track"><div class="c3d-meter-needle" id="c3dMeterNeedle"></div></div>
      </div>
      <button class="btn btn-blue" style="width:100%;padding:12px;font-size:15px;letter-spacing:0.8px" onclick="c3dPlayBall()">🎯 BOWL (SPACE)</button>`;
  }
}

function c3dUpdateHUD() {
  const m = c3dMatch;
  if (!m) return;
  const batT = m.inn === 1 ? m.t1 : m.t2;
  const batCard = m.inn === 1 ? m.batCard1 : m.batCard2;
  const bowlCard = m.inn === 1 ? m.bowlCard1 : m.bowlCard2;
  const striker = batCard[m.strikerIdx] || batCard[0];
  const nonStriker = batCard[m.nonStrikerIdx] || batCard[1] || striker;
  const bowler = bowlCard[m.bowlerIdx % bowlCard.length];
  const ovStr = `${Math.floor(m.balls / 6)}.${m.balls % 6}`;
  const crr = (m.runs / Math.max(0.16, m.balls / 6)).toFixed(2);
  let eqStr = `CRR ${crr}`;
  if (m.inn === 2 && m.target) {
    const need = Math.max(0, m.target - m.runs);
    const bl = Math.max(1, m.maxBalls - m.balls);
    const rrr = ((need / bl) * 6).toFixed(2);
    eqStr = `Need ${need} off ${bl}b (RRR ${rrr})`;
  }

  const scEl = document.getElementById('c3dHudScoreMain');
  if (scEl) {
    scEl.innerHTML = `<span style="color:${batT.color}">${batT.id} ${m.runs}/${m.wkts}</span> <small style="color:#cbd5e1">(${ovStr}/${m.maxOvers})</small> • <span style="color:#facc15">${eqStr}</span>`;
  }
  const crEl = document.getElementById('c3dHudCreaseLine');
  if (crEl) {
    crEl.innerHTML = `<span>🏏 <b>${striker.name}*</b> ${striker.r}(${striker.b})</span> • <span>${nonStriker.name} ${nonStriker.r}(${nonStriker.b})</span> • <span>🎯 <b>${bowler.name}</b> ${bowler.ov}.${bowler.balls}-${bowler.r}-${bowler.w}</span>`;
  }
  const ballsEl = document.getElementById('c3dHudThisOver');
  if (ballsEl) {
    ballsEl.innerHTML = Array.from({ length: 6 }, (_, i) => {
      const out = m.thisOver[i];
      if (!out) return `<span class="c3d-bdot">${i+1}</span>`;
      const cls = out === '6' ? 'b6' : out === '4' ? 'b4' : out === 'W' ? 'bw' : 'br';
      return `<span class="c3d-bdot ${cls}">${out}</span>`;
    }).join('');
  }
  const drsBtn = document.getElementById('btnC3dDrs');
  if (drsBtn) drsBtn.disabled = !m.lastWktDRS || m.drsLeft <= 0;
}

document.addEventListener('keydown', (e) => {
  const fsOpen = document.getElementById('c3dArenaFullscreen')?.classList.contains('open');
  if (e.code === 'Space' && fsOpen) {
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
      e.preventDefault();
      c3dPlayBall();
    }
  }
});
