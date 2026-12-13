// ============================================================================
// THE GAVEL HOUSE — 3D BROADCAST CRICKET ENGINE (v70, built on v65)
// Uses Three.js + Free MIT-Licensed Rigged 3D Humanoid Models from GitHub CDN:
//   • Xbot.glb    (idle, walk, run)
//   • Soldier.glb (Idle, Walk, Run)
// Dynamic IPL Franchise Jersey Tinting • Broadcast Cameras • Season Wiring
// ============================================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const CDN_BASE = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf';
const MODEL_URLS = {
  xbot: `${CDN_BASE}/Xbot.glb`,
  soldier: `${CDN_BASE}/Soldier.glb`
};

const M3D_KITS = {
  SRH:  { primary: '#FF6500', accent: '#111111', trim: '#FACC15', text: '#FFFFFF' },
  CSK:  { primary: '#F9CD05', accent: '#005FA9', trim: '#005FA9', text: '#090D16' },
  MI:   { primary: '#004BA0', accent: '#D1AB3E', trim: '#D1AB3E', text: '#FFFFFF' },
  RCB:  { primary: '#EC1C24', accent: '#1C1C1C', trim: '#D4AF37', text: '#FFFFFF' },
  KKR:  { primary: '#3A225D', accent: '#D4AF37', trim: '#D4AF37', text: '#FFFFFF' },
  RR:   { primary: '#EA1A85', accent: '#004B8D', trim: '#FACC15', text: '#FFFFFF' },
  DC:   { primary: '#004C93', accent: '#EF1B23', trim: '#FACC15', text: '#FFFFFF' },
  PBKS: { primary: '#DD1F2D', accent: '#D4AF37', trim: '#F8FAFC', text: '#FFFFFF' },
  GT:   { primary: '#1B2133', accent: '#B89B5E', trim: '#38BDF8', text: '#FFFFFF' },
  LSG:  { primary: '#0057E2', accent: '#F26522', trim: '#FACC15', text: '#FFFFFF' }
};

let scene, camera, renderer, clock;
let loadedModels = { xbot: null, soldier: null };
let activeModelKey = 'xbot';
let mixers = [];
let actorMeshes = {};
let ballMesh, ballShadow;
let m3dState = null;
let autoTimer = null;
let camMode = 0; // 0: Broadcast Behind-Bowler, 1: High Tactical, 2: Side Angle
let animData = null;
let initialized = false;

function getAppState() {
  if (typeof state !== 'undefined' && state) return state;
  if (getAppState()) return getAppState();
  return null;
}

function getKit(teamId) {
  return M3D_KITS[teamId] || { primary: '#0284C7', accent: '#0F172A', trim: '#FACC15', text: '#FFFFFF' };
}

function makeGrassTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2E7D32' : '#256629';
    ctx.fillRect(0, i * 32, 512, 32);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let i = 0; i < 800; i++) ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

function makePitchTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#D4AE7A';
  ctx.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 1100; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(139,90,43,0.12)' : 'rgba(255,245,220,0.12)';
    ctx.fillRect(Math.random() * 256, Math.random() * 1024, 3, 8);
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(10, 90, 236, 6);
  ctx.fillRect(10, 928, 236, 6);
  ctx.fillRect(28, 55, 6, 40); ctx.fillRect(222, 55, 6, 40);
  ctx.fillRect(28, 928, 6, 40); ctx.fillRect(222, 928, 6, 40);
  return new THREE.CanvasTexture(c);
}

function makeCrowdTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1E293B'; ctx.fillRect(0, 0, 512, 128);
  const cols = ['#FACC15', '#FF6500', '#38BDF8', '#F43F5E', '#FFFFFF', '#10B981', '#A855F7'];
  for (let y = 8; y < 120; y += 12) {
    for (let x = 6; x < 508; x += 10) {
      ctx.fillStyle = cols[(x * 7 + y * 13) % cols.length];
      ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 1);
  return tex;
}

function buildStadium() {
  scene.background = new THREE.Color(0x60A5FA);
  scene.fog = new THREE.FogExp2(0x93C5FD, 0.0042);

  scene.add(new THREE.HemisphereLight(0xFFFFFF, 0x1E3A1E, 1.05));
  const sun = new THREE.DirectionalLight(0xFFFBEB, 1.45);
  sun.position.set(25, 48, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(72, 64),
    new THREE.MeshStandardMaterial({ map: makeGrassTexture(), roughness: 0.9 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const ring30 = new THREE.Mesh(
    new THREE.RingGeometry(27.5, 27.9, 64),
    new THREE.MeshBasicMaterial({ color: 0xFFFFFF, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
  );
  ring30.rotation.x = -Math.PI / 2; ring30.position.y = 0.02;
  scene.add(ring30);

  const rope = new THREE.Mesh(
    new THREE.RingGeometry(58, 58.6, 64),
    new THREE.MeshBasicMaterial({ color: 0xF8FAFC, side: THREE.DoubleSide })
  );
  rope.rotation.x = -Math.PI / 2; rope.position.y = 0.03;
  scene.add(rope);

  const pitch = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 22),
    new THREE.MeshStandardMaterial({ map: makePitchTexture(), roughness: 0.95 })
  );
  pitch.rotation.x = -Math.PI / 2; pitch.position.y = 0.04; pitch.receiveShadow = true;
  scene.add(pitch);

  const stumpMat = new THREE.MeshStandardMaterial({ color: 0xFDE68A, roughness: 0.4 });
  [-9.6, 9.6].forEach(zPos => {
    [-0.14, 0, 0.14].forEach(xOff => {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 8), stumpMat);
      s.position.set(xOff, 0.375, zPos); s.castShadow = true;
      scene.add(s);
    });
  });

  const ledBoard = new THREE.Mesh(
    new THREE.CylinderGeometry(61, 61, 1.6, 48, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x0F172A, side: THREE.BackSide, emissive: 0x1E293B })
  );
  ledBoard.position.y = 0.8;
  scene.add(ledBoard);

  const stands = new THREE.Mesh(
    new THREE.CylinderGeometry(72, 62, 12, 48, 1, true),
    new THREE.MeshStandardMaterial({ map: makeCrowdTexture(), side: THREE.BackSide, roughness: 0.8 })
  );
  stands.position.y = 7.2;
  scene.add(stands);

  const sight = new THREE.Mesh(
    new THREE.BoxGeometry(14, 5.5, 0.6),
    new THREE.MeshStandardMaterial({ color: 0xF1F5F9, roughness: 0.6 })
  );
  sight.position.set(0, 2.8, -56);
  scene.add(sight);

  ballMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.3, metalness: 0.1 })
  );
  ballMesh.castShadow = true;
  ballMesh.position.set(0, 1.5, 11);
  scene.add(ballMesh);

  ballShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.16, 12),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45 })
  );
  ballShadow.rotation.x = -Math.PI / 2;
  ballShadow.position.set(0, 0.06, 11);
  scene.add(ballShadow);
}

function createFallbackPlayer(primaryHex, accentHex, hasBat) {
  const g = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.55, 6, 12), new THREE.MeshStandardMaterial({ color: primaryHex, roughness: 0.5 }));
  torso.position.y = 1.15; torso.castShadow = true; g.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), new THREE.MeshStandardMaterial({ color: 0xD89B6C, roughness: 0.7 }));
  head.position.y = 1.72; head.castShadow = true; g.add(head);
  [-0.12, 0.12].forEach(lx => {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.55, 4, 8), new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.6 }));
    leg.position.set(lx, 0.45, 0); leg.castShadow = true; g.add(leg);
  });
  if (hasBat) {
    const bat = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.82, 0.04), new THREE.MeshStandardMaterial({ color: 0xFDE68A }));
    bat.position.set(0.32, 0.72, 0.25); bat.rotation.z = -0.25; g.add(bat);
  }
  return g;
}

function spawnRiggedActor(key, x, z, rotY, primaryHex, accentHex, hasBat = false, preferModel = null) {
  if (actorMeshes[key]) scene.remove(actorMeshes[key]);
  const modelKey = preferModel || activeModelKey;
  const gltf = loadedModels[modelKey] || loadedModels.xbot || loadedModels.soldier;
  let obj;
  if (gltf) {
    obj = SkeletonUtils.clone(gltf.scene);
    obj.scale.set(1.05, 1.05, 1.05);
    obj.traverse(n => {
      if (n.isMesh) {
        n.castShadow = true;
        n.material = n.material.clone();
        const nm = (n.name || '').toLowerCase();
        if (modelKey === 'xbot') {
          if (nm.includes('surface')) n.material.color.set(primaryHex);
          else n.material.color.set(accentHex);
        } else {
          // Soldier.glb tint blend so franchise colors clearly read on the uniform
          n.material.color.lerp(new THREE.Color(primaryHex), 0.58);
        }
      }
    });
    if (hasBat) {
      const bat = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.88, 0.045),
        new THREE.MeshStandardMaterial({ color: 0xFDE68A, roughness: 0.4 })
      );
      bat.position.set(0.36, 0.85, 0.28);
      bat.rotation.z = -0.3;
      obj.add(bat);
    }
    const mixer = new THREE.AnimationMixer(obj);
    const idleClip = gltf.animations.find(a => a.name.toLowerCase().includes('idle')) || gltf.animations[0];
    let curAction = null;
    if (idleClip) {
      curAction = mixer.clipAction(idleClip);
      curAction.play();
    }
    mixers.push({ key, mixer, clips: gltf.animations, curAction });
  } else {
    obj = createFallbackPlayer(primaryHex, accentHex, hasBat);
  }
  // Soldier.glb faces -Z by default whereas Xbot faces +Z
  const facingOffset = (gltf && modelKey === 'soldier') ? Math.PI : 0;
  obj.position.set(x, 0, z);
  obj.rotation.y = rotY + facingOffset;
  scene.add(obj);
  actorMeshes[key] = obj;
}

function fadeActorTo(key, clipKeyword) {
  const m = mixers.find(x => x.key === key);
  if (!m || !m.clips) return;
  const clip = m.clips.find(c => c.name.toLowerCase().includes(clipKeyword.toLowerCase()));
  if (!clip) return;
  const nextAction = m.mixer.clipAction(clip);
  if (m.curAction && m.curAction !== nextAction) {
    m.curAction.fadeOut(0.18);
    nextAction.reset().fadeIn(0.18).play();
  } else {
    nextAction.play();
  }
  m.curAction = nextAction;
}

function setupActorsForTeams(batTeam, bowlTeam) {
  mixers = [];
  const bKit = getKit(batTeam.id);
  const fKit = getKit(bowlTeam.id);

  spawnRiggedActor('striker',    0.25, -9.1,  0,       bKit.primary, bKit.accent, true);
  spawnRiggedActor('nonStriker', 1.65,  8.8,  Math.PI, bKit.primary, bKit.accent, true);
  spawnRiggedActor('bowler',    -0.45, 13.5,  Math.PI, fKit.primary, fKit.accent, false);
  spawnRiggedActor('keeper',    -0.10, -12.6, 0,       fKit.primary, fKit.accent, false);
  // Umpire uses Soldier.glb if loaded for instant visual distinction
  spawnRiggedActor('umpire',     0.55,  10.8, Math.PI, '#1E293B', '#0F172A', false, loadedModels.soldier ? 'soldier' : null);
  spawnRiggedActor('fielder1',  -14.0, -18.0, 0.5,     fKit.primary, fKit.accent, false);
  spawnRiggedActor('fielder2',   16.0, -12.0, -0.6,    fKit.primary, fKit.accent, false);
  spawnRiggedActor('fielder3',  -18.0,  2.0,  1.2,     fKit.primary, fKit.accent, false);
}

function applyCameraPreset() {
  if (!camera) return;
  if (camMode === 0) {
    camera.position.set(0.3, 4.9, 19.8);
    camera.lookAt(0, 1.1, -6.5);
  } else if (camMode === 1) {
    camera.position.set(0, 22, 24);
    camera.lookAt(0, 0, -2);
  } else {
    camera.position.set(16, 6.5, 0);
    camera.lookAt(0, 1.0, -3);
  }
}

function init3DEngineIfNeeded() {
  if (initialized) return;
  initialized = true;
  const vp = document.getElementById('m3dViewport');
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(46, vp.clientWidth / Math.max(1, vp.clientHeight), 0.1, 220);
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(vp.clientWidth, vp.clientHeight);
  renderer.shadowMap.enabled = true;
  vp.prepend(renderer.domElement);
  clock = new THREE.Clock();

  buildStadium();
  applyCameraPreset();

  window.addEventListener('resize', () => {
    if (!renderer || !camera) return;
    const w = vp.clientWidth, h = Math.max(1, vp.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  const loader = new GLTFLoader();
  loader.load(MODEL_URLS.xbot, (gltf) => {
    loadedModels.xbot = gltf;
    if (m3dState) setupActorsForTeams(m3dState.batTeam, m3dState.bowlTeam);
    const el = document.getElementById('m3dCommText');
    if (el) el.textContent = '✅ Rigged 3D Xbot.glb Loaded! Tap NEXT BALL to bowl.';
  }, undefined, () => {});

  loader.load(MODEL_URLS.soldier, (gltf) => {
    loadedModels.soldier = gltf;
    if (m3dState) setupActorsForTeams(m3dState.batTeam, m3dState.bowlTeam);
  }, undefined, () => {});

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    mixers.forEach(m => m.mixer.update(dt));

    if (animData) {
      animData.t += dt * (m3dState ? m3dState.speed : 1);
      const bObj = actorMeshes.bowler;
      if (animData.phase === 'RUNUP') {
        const dur = animData.isSpin ? 0.45 : 0.60;
        const p = Math.min(1, animData.t / dur);
        const startZ = animData.isSpin ? 11.8 : 13.5;
        if (bObj) bObj.position.z = startZ - p * (startZ - 9.4);
        ballMesh.position.set(-0.3, 1.6, (startZ - 0.2) - p * (startZ - 9.4));
        if (p >= 1) {
          animData.phase = 'DELIVERY'; animData.t = 0;
          fadeActorTo('bowler', 'idle');
        }
      } else if (animData.phase === 'DELIVERY') {
        const dur = animData.isSpin ? 0.62 : 0.44;
        const p = Math.min(1, animData.t / dur);
        const z = 9.3 - p * 18.4;
        const bounceP = 0.68;
        let y;
        if (p < bounceP) {
          const lp = p / bounceP;
          y = 1.9 * (1 - lp * lp) + 0.11;
        } else {
          const ap = (p - bounceP) / (1 - bounceP);
          y = 0.11 + Math.sin(ap * Math.PI * 0.85) * (animData.isSpin ? 1.05 : 0.82);
        }
        const x = -0.25 + p * (animData.turnX || 0.35);
        ballMesh.position.set(x, y, z);
        ballShadow.position.set(x, 0.06, z);
        if (p >= 1) {
          animData.phase = 'SHOT'; animData.t = 0;
          if (animData.runs > 0) {
            fadeActorTo('striker', 'run');
            fadeActorTo('nonStriker', 'run');
          }
        }
      } else if (animData.phase === 'SHOT') {
        const dur = animData.runs === 6 ? 1.05 : 0.72;
        const p = Math.min(1, animData.t / dur);
        const dist = animData.runs === 6 ? 58 : animData.runs === 4 ? 52 : animData.runs > 0 ? 24 : 3;
        const ang = animData.shotAng;
        const x = Math.sin(ang) * dist * p;
        const z = -9.1 + Math.cos(ang) * dist * p;
        const peakY = animData.runs === 6 ? 16 : animData.runs === 4 ? 3.2 : 1.1;
        const y = 0.55 + Math.sin(p * Math.PI) * peakY;
        ballMesh.position.set(x, Math.max(0.11, y), z);
        ballShadow.position.set(x, 0.06, z);

        if (camMode === 0 && animData.runs >= 4) {
          camera.lookAt(x * 0.65, Math.max(1, y * 0.45), z * 0.65);
        }
        if (p >= 1) {
          fadeActorTo('striker', 'idle');
          fadeActorTo('nonStriker', 'idle');
          if (bObj) bObj.position.z = 13.5;
          applyCameraPreset();
          const cb = animData.onDone;
          animData = null;
          if (cb) cb();
        }
      }
    }
    renderer.render(scene, camera);
  }
  animate();
}

function build3DMatchState(t1Id, t2Id, commitToSeason = false, label = 'IPL T20 Match', fixtureIdx = null) {
  const st = getAppState();
  const team1 = st.teams.find(t => t.id === t1Id) || st.teams[0];
  const team2 = st.teams.find(t => t.id === t2Id) || st.teams.find(t => t.id !== team1.id) || st.teams[1];

  const getXI = (t) => {
    if (t.squad && t.squad.length >= 11 && typeof window.computePlayingXII === 'function') {
      return window.computePlayingXII(t, team1.home).xi;
    }
    return st.players.slice(0, 11);
  };
  const makeBat = (xi) => xi.map((p, i) => ({ id: p.id, name: p.name, ovr: p.ovr || 78, r: 0, b: 0, f4: 0, s6: 0, out: false, batted: i < 2 }));
  const makeBowl = (xi) => {
    const bw = xi.filter(p => p.role === 'BW' || p.role === 'AR');
    return (bw.length >= 4 ? bw : xi).slice(0, 5).map(p => ({
      id: p.id, name: p.name, ovr: p.ovr || 78,
      isSpin: typeof window.isSpinner === 'function' ? window.isSpinner(p) : false,
      ov: 0, balls: 0, r: 0, w: 0
    }));
  };

  const xi1 = getXI(team1), xi2 = getXI(team2);
  return {
    label, commitToSeason, fixtureIdx,
    t1: team1, t2: team2,
    inn: 1, target: null,
    inn1Score: 0, inn1Wkts: 0, inn1Balls: 0,
    batTeam: team1, bowlTeam: team2,
    batCards: [makeBat(xi1), makeBat(xi2)],
    bowlCards: [makeBowl(xi2), makeBowl(xi1)],
    runs: 0, wkts: 0, balls: 0, maxBalls: 120,
    strikerIdx: 0, nonStrikerIdx: 1, nextBatIdx: 2, bowlerIdx: 0,
    agg: 'BALANCED', speed: 1, busy: false, finished: false, committed: false, wagon: []
  };
}

function update3DHUD() {
  if (!m3dState) return;
  const m = m3dState;
  const batXI = m.batCards[m.inn - 1];
  const bowlXI = m.bowlCards[m.inn - 1];
  const b1 = batXI[m.strikerIdx] || batXI[0];
  const b2 = batXI[m.nonStrikerIdx] || batXI[1] || b1;
  const bw = bowlXI[m.bowlerIdx % bowlXI.length];
  const kit = getKit(m.batTeam.id);

  const badge = document.getElementById('m3dTeamBadge');
  badge.style.background = kit.primary; badge.style.color = kit.text; badge.textContent = m.batTeam.id;
  document.getElementById('m3dScoreMain').textContent = `${m.runs}/${m.wkts}`;
  const ov = `${Math.floor(m.balls / 6)}.${m.balls % 6}`;
  const crr = (m.runs / Math.max(0.16, m.balls / 6)).toFixed(2);
  const chaseTxt = m.inn === 2 && m.target ? ` • Need ${Math.max(0, m.target - m.runs)} off ${Math.max(0, m.maxBalls - m.balls)}b` : '';
  document.getElementById('m3dScoreSub').textContent = `INN ${m.inn} • ${ov}/20 OV • CRR ${crr}${chaseTxt}`;
  document.getElementById('m3dProj').textContent = m.inn === 2 && m.target ? m.target : (m.balls > 0 ? Math.round((m.runs / m.balls) * 120) : 168);
  document.getElementById('m3dProjLbl').textContent = m.inn === 2 ? 'TARGET' : 'PROJ';
  document.getElementById('m3dBat1').textContent = `• ${b1.name.split(' ').pop().toUpperCase()}* ${b1.r} (${b1.b})`;
  document.getElementById('m3dBat2').textContent = `${b2.name.split(' ').pop().toUpperCase()} ${b2.r} (${b2.b})`;
  document.getElementById('m3dBowl1').textContent = `${bw.name.split(' ').pop().toUpperCase()} ${bw.w}-${bw.r} • ${bw.ov}.${bw.balls}`;

  document.getElementById('m3dScorecardBody').innerHTML = `
    <div style="font-size:11px;color:#94A3B8;margin-bottom:6px"><b>${m.batTeam.name}</b> — Innings ${m.inn} (${m.runs}/${m.wkts})</div>
    <table><thead><tr><th>Batter</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th></tr></thead><tbody>
      ${batXI.filter(x => x.batted).map(x => `<tr><td><b>${x.name}${x.out ? '' : '*'}</b></td><td><b>${x.r}</b></td><td>${x.b}</td><td>${x.f4}</td><td>${x.s6}</td><td>${((x.r / Math.max(1, x.b)) * 100).toFixed(1)}</td></tr>`).join('')}
    </tbody></table>
    <table style="margin-top:8px"><thead><tr><th>Bowler</th><th>O</th><th>R</th><th>W</th><th>Econ</th></tr></thead><tbody>
      ${bowlXI.filter(x => x.ov > 0 || x.balls > 0).map(x => `<tr><td><b>${x.name}</b></td><td>${x.ov}.${x.balls}</td><td>${x.r}</td><td><b>${x.w}</b></td><td>${(x.r / Math.max(0.16, x.ov + x.balls / 6)).toFixed(2)}</td></tr>`).join('')}
    </tbody></table>`;

  const wc = document.getElementById('m3dWagonCvs');
  if (wc) {
    const ctx = wc.getContext('2d');
    ctx.clearRect(0, 0, 280, 280);
    ctx.beginPath(); ctx.arc(140, 140, 120, 0, Math.PI * 2);
    ctx.fillStyle = '#14532D'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    m.wagon.forEach(s => {
      ctx.beginPath(); ctx.moveTo(140, 140);
      ctx.lineTo(140 + Math.sin(s.ang) * (s.runs >= 4 ? 116 : 62), 140 + Math.cos(s.ang) * (s.runs >= 4 ? 116 : 62));
      ctx.strokeStyle = s.runs === 6 ? '#FACC15' : s.runs === 4 ? '#38BDF8' : '#34D399';
      ctx.lineWidth = s.runs >= 4 ? 2.5 : 1.4; ctx.stroke();
    });
  }
}

function show3DBanner(big, sub) {
  const b = document.getElementById('m3dEventBanner');
  document.getElementById('m3dEvBig').textContent = big;
  document.getElementById('m3dEvSub').textContent = sub;
  b.classList.add('show');
  clearTimeout(b._t);
  b._t = setTimeout(() => b.classList.remove('show'), 1450);
}

function commit3DMatchToSeason() {
  const m = m3dState;
  if (!m || !m.commitToSeason || m.committed || !getAppState() || !getAppState().seasonData) return;
  m.committed = true;
  const s = getAppState().seasonData;
  const A = s.table[m.t1.id], B = s.table[m.t2.id];
  if (!A || !B) return;

  const bWins = m.runs >= (m.target || (m.inn1Score + 1));
  const winner = bWins ? B : A;
  const margin = bWins ? `${10 - m.wkts} wickets` : `${Math.max(1, m.inn1Score - m.runs)} runs`;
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
    return { team: teamId, score: `${runs}/${wkts}`, overs: `${Math.floor(balls / 6)}.${balls % 6}`, batCard: bc, bowlCard: bwc };
  };

  const inn1 = toStdInn(m.t1.id, m.inn1Score, m.inn1Wkts, m.inn1Balls, m.batCards[0], m.bowlCards[0]);
  const inn2 = toStdInn(m.t2.id, m.runs, m.wkts, m.balls, m.batCards[1], m.bowlCards[1]);
  const starBat = [...(bWins ? inn2.batCard : inn1.batCard)].sort((a, b) => b.r - a.r)[0];
  const potm = starBat ? `${starBat.name} (${starBat.r} off ${starBat.b})` : winner.id;
  const oneLiner = `🎥 3D BROADCAST: ${winner.id} beat ${bWins ? A.id : B.id} by ${margin} — POTM: ${potm}.`;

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
    }).sort((a, b) => b.pts - a.pts || b.nrr - a.nrr);
  } else if (idx === 70) { s.playoffWinners.q1W = winner.id; s.playoffWinners.q1L = winner.id === A.id ? B.id : A.id; }
  else if (idx === 71) { s.playoffWinners.elW = winner.id; }
  else if (idx === 72) { s.playoffWinners.q2W = winner.id; }
  else if (idx === 73) { s.champId = winner.id; s.runnerId = winner.id === A.id ? B.id : A.id; s.finished = true; if (typeof window.finalizeSeasonAwards === 'function') window.finalizeSeasonAwards(); }

  if (idx === s.nextIndex) s.nextIndex++;
  if (typeof window.saveState === 'function') window.saveState();
  if (typeof window.renderSeason === 'function') window.renderSeason();
}

function checkInningsTransition() {
  const m = m3dState;
  const chased = (m.inn === 2 && m.target !== null && m.runs >= m.target);
  const doneInn = chased || m.wkts >= 10 || m.balls >= m.maxBalls;
  if (!doneInn) return;

  if (m.inn === 1) {
    m.inn1Score = m.runs; m.inn1Wkts = m.wkts; m.inn1Balls = m.balls;
    m.inn = 2; m.target = m.inn1Score + 1;
    m.batTeam = m.t2; m.bowlTeam = m.t1;
    m.runs = 0; m.wkts = 0; m.balls = 0;
    m.strikerIdx = 0; m.nonStrikerIdx = 1; m.nextBatIdx = 2; m.bowlerIdx = 0;
    m.wagon = [];
    setupActorsForTeams(m.batTeam, m.bowlTeam);
    show3DBanner('INNINGS BREAK', `${m.t2.id} NEED ${m.target} TO WIN`);
    document.getElementById('m3dCommText').textContent = `🏏 Innings 2: ${m.t2.id} chasing ${m.target} against ${m.t1.id}!`;
  } else {
    m.finished = true;
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; document.getElementById('m3dAutoBtn')?.classList.remove('on'); }
    const bWins = m.runs >= (m.target || 9999);
    const winId = bWins ? m.t2.id : m.t1.id;
    const margin = bWins ? `${10 - m.wkts} WICKETS` : `${Math.max(1, m.inn1Score - m.runs)} RUNS`;
    show3DBanner(`${winId} WON!`, `BY ${margin}`);
    document.getElementById('m3dCommText').textContent = `🏆 FULL TIME: ${winId} won by ${margin}!`;
    if (m.commitToSeason) commit3DMatchToSeason();
  }
}

window.launch3DBroadcastMatch = (t1Id = null, t2Id = null, commitToSeason = false, label = 'IPL T20 3D Broadcast', fixtureIdx = null) => {
  try {
    const st = getAppState();
    if (!st || !st.teams) {
      alert('Auction state not loaded yet.');
      return;
    }
    const aId = t1Id || st.humanTeamId || 'SRH';
    const bId = t2Id || (st.teams.find(t => t.id !== aId)?.id || 'MI');
    document.getElementById('m3dOverlay').classList.add('open');

    const oppSel = document.getElementById('m3dOppSelect');
    if (oppSel && !oppSel.options.length) {
      st.teams.forEach(t => oppSel.add(new Option(`vs ${t.id} — ${t.name}`, t.id)));
    }
    if (oppSel) oppSel.value = bId;

    m3dState = build3DMatchState(aId, bId, commitToSeason, label, fixtureIdx);
    requestAnimationFrame(() => {
      try {
        init3DEngineIfNeeded();
        setupActorsForTeams(m3dState.batTeam, m3dState.bowlTeam);
        update3DHUD();
      } catch (err) {
        const el = document.getElementById('m3dCommText');
        if (el) el.textContent = '⚠️ 3D Init Error: ' + (err.message || err);
        console.error(err);
      }
    });
  } catch (err) {
    const el = document.getElementById('m3dCommText');
    if (el) el.textContent = '⚠️ 3D Launch Error: ' + (err.message || err);
    console.error(err);
  }
};

window.close3DBroadcastMatch = () => {
  if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  document.getElementById('m3dOverlay').classList.remove('open');
  if (m3dState && m3dState.commitToSeason && typeof window.renderSeason === 'function') {
    window.renderSeason();
  }
};

window.play3DBall = () => {
  if (!m3dState || m3dState.busy || m3dState.finished) return;
  m3dState.busy = true;
  document.getElementById('m3dNextBallBtn').disabled = true;

  const m = m3dState;
  const batXI = m.batCards[m.inn - 1];
  const bowlXI = m.bowlCards[m.inn - 1];
  const b1 = batXI[m.strikerIdx] || batXI[0];
  const bw = bowlXI[m.bowlerIdx % bowlXI.length];

  const aggMod = m.agg === 'ATTACK' ? 9 : m.agg === 'DEFEND' ? -8 : 0;
  const roll = Math.random() * 100 + (b1.ovr - bw.ovr) * 0.35 + aggMod;
  let runs = 0, wkt = false;
  if (roll < 10) wkt = true;
  else if (roll < 36) runs = 0;
  else if (roll < 66) runs = 1;
  else if (roll < 77) runs = 2;
  else if (roll < 90) runs = 4;
  else runs = 6;

  const shotAng = (Math.random() * 2.4 - 1.2);
  const spd = bw.isSpin ? (84 + Math.random() * 10).toFixed(1) : (132 + Math.random() * 15).toFixed(1);
  document.getElementById('m3dSpeedPill').textContent = `BALL SPEED: ${spd} KM/H (${bw.isSpin ? 'SPIN' : 'PACE'})`;

  fadeActorTo('bowler', bw.isSpin ? 'walk' : 'run');
  animData = {
    phase: 'RUNUP', t: 0, runs, wkt, shotAng, isSpin: bw.isSpin,
    turnX: (Math.random() - 0.5) * (bw.isSpin ? 0.95 : 0.45),
    onDone: () => {
      m.balls++; b1.b++; bw.balls++;
      const ovStr = `${Math.floor(m.balls / 6)}.${m.balls % 6}`;
      if (wkt) {
        m.wkts++; bw.w++; b1.out = true;
        show3DBanner('WICKET!', `${b1.name.toUpperCase()} OUT FOR ${b1.r} (${b1.b})`);
        document.getElementById('m3dCommText').textContent = `${ovStr} 💥 OUT! ${bw.name} dismisses ${b1.name}!`;
        if (m.wkts < 10 && m.nextBatIdx < batXI.length) { m.strikerIdx = m.nextBatIdx++; batXI[m.strikerIdx].batted = true; }
      } else {
        m.runs += runs; b1.r += runs; bw.r += runs;
        if (runs === 4) { b1.f4++; show3DBanner('FOUR!', `${b1.name.toUpperCase()} • CRISP BOUNDARY`); }
        if (runs === 6) { b1.s6++; show3DBanner('SIX!', `${Math.round(78 + Math.random() * 22)}m INTO THE STANDS`); }
        if (runs > 0) m.wagon.push({ ang: shotAng, runs });
        document.getElementById('m3dCommText').textContent = `${ovStr} ${bw.name} to ${b1.name} — ${runs === 0 ? 'Dot ball.' : `${runs} run${runs > 1 ? 's' : ''}!`}`;
        if (runs % 2 === 1) [m.strikerIdx, m.nonStrikerIdx] = [m.nonStrikerIdx, m.strikerIdx];
      }
      if (bw.balls === 6) {
        bw.ov++; bw.balls = 0; m.bowlerIdx++;
        [m.strikerIdx, m.nonStrikerIdx] = [m.nonStrikerIdx, m.strikerIdx];
      }
      checkInningsTransition();
      m.busy = false;
      document.getElementById('m3dNextBallBtn').disabled = m.finished;
      update3DHUD();
    }
  };
};

window.skip3DOver = () => {
  if (!m3dState || m3dState.busy || m3dState.finished) return;
  const m = m3dState;
  const startInn = m.inn;
  const targetB = Math.min(m.maxBalls, (Math.floor(m.balls / 6) + 1) * 6);
  while (!m.finished && m.inn === startInn && m.balls < targetB) {
    const batXI = m.batCards[m.inn - 1];
    const bowlXI = m.bowlCards[m.inn - 1];
    const b1 = batXI[m.strikerIdx] || batXI[0];
    const bw = bowlXI[m.bowlerIdx % bowlXI.length];
    const r = [0, 1, 1, 2, 4, 6][Math.floor(Math.random() * 6)];
    m.balls++; b1.b++; bw.balls++;
    m.runs += r; b1.r += r; bw.r += r;
    if (r === 4) b1.f4++; if (r === 6) b1.s6++;
    if (bw.balls === 6) { bw.ov++; bw.balls = 0; m.bowlerIdx++; }
    checkInningsTransition();
  }
  document.getElementById('m3dCommText').textContent = `⏭ Over skipped — ${m.batTeam.id} ${m.runs}/${m.wkts}`;
  update3DHUD();
};

window.toggle3DAuto = () => {
  if (!m3dState || m3dState.finished) return;
  const btn = document.getElementById('m3dAutoBtn');
  if (autoTimer) {
    clearInterval(autoTimer); autoTimer = null; btn.classList.remove('on');
  } else {
    btn.classList.add('on');
    autoTimer = setInterval(() => { if (m3dState && !m3dState.busy && !m3dState.finished) window.play3DBall(); }, 2200);
  }
};

window.cycle3DSpeed = () => {
  if (!m3dState) return;
  m3dState.speed = m3dState.speed === 1 ? 2 : m3dState.speed === 2 ? 4 : 1;
  document.getElementById('m3dSpdBtn').innerHTML = `<span class="ic">⏩</span>${m3dState.speed}x`;
};

window.cycle3DCam = () => {
  camMode = (camMode + 1) % 3;
  applyCameraPreset();
};

window.toggle3DModelSkin = () => {
  activeModelKey = activeModelKey === 'xbot' ? 'soldier' : 'xbot';
  document.getElementById('m3dModelBtn').innerHTML = `<span class="ic">🧍</span>${activeModelKey === 'xbot' ? 'XBOT' : 'SOLDR'}`;
  if (m3dState) setupActorsForTeams(m3dState.batTeam, m3dState.bowlTeam);
  if (typeof window.showToast === 'function') window.showToast(`3D Model switched to ${activeModelKey === 'xbot' ? 'Xbot.glb' : 'Soldier.glb'}!`);
};

window.toggle3DPop = (id) => {
  document.querySelectorAll('.m3d-pop').forEach(p => {
    if (p.id === 'm3dPop-' + id) p.classList.toggle('open');
    else p.classList.remove('open');
  });
};

window.set3DAgg = (lvl) => {
  if (m3dState) m3dState.agg = lvl;
  if (typeof window.showToast === 'function') window.showToast(`3D Tactics set to ${lvl}`);
  window.toggle3DPop('tactics');
};
