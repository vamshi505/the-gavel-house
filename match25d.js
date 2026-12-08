// ============================================================================
// THE GAVEL HOUSE — PHASE 1: 2.5D TV BROADCAST CRICKET MATCH ENGINE
// High-DPI HTML5 2D Canvas • Star Sports / Cricinfo Broadcast Aesthetic •
// IPL T20, ODI (50 Ov) & Test (5-Day Multi-Innings) • Authentic Kits •
// 21 Deliveries • Adaptive AI • Hawkeye DRS • Pitch Map & Wagon Wheel
// ============================================================================

const M25_KITS = {
  // A. IPL Franchises
  SRH:  { primary:'#FF6500', accent:'#111111', trim:'#FACC15', text:'#FFFFFF' },
  CSK:  { primary:'#F9CD05', accent:'#005FA9', trim:'#005FA9', text:'#090D16' },
  MI:   { primary:'#004BA0', accent:'#D1AB3E', trim:'#D1AB3E', text:'#FFFFFF' },
  RCB:  { primary:'#EC1C24', accent:'#1C1C1C', trim:'#D4AF37', text:'#FFFFFF' },
  KKR:  { primary:'#3A225D', accent:'#D4AF37', trim:'#D4AF37', text:'#FFFFFF' },
  RR:   { primary:'#EA1A85', accent:'#004B8D', trim:'#FACC15', text:'#FFFFFF' },
  DC:   { primary:'#004C93', accent:'#EF1B23', trim:'#FACC15', text:'#FFFFFF' },
  PBKS: { primary:'#DD1F2D', accent:'#D4AF37', trim:'#F8FAFC', text:'#FFFFFF' },
  GT:   { primary:'#1B2133', accent:'#B89B5E', trim:'#38BDF8', text:'#FFFFFF' },
  LSG:  { primary:'#0057E2', accent:'#F26522', trim:'#FACC15', text:'#FFFFFF' },
  // B. ICC Full Member Nations (Limited Overs — T20I & ODI)
  IND:  { primary:'#0070C0', accent:'#FF6600', trim:'#FF6600', text:'#FFFFFF' },
  AUS:  { primary:'#FFD700', accent:'#006633', trim:'#006633', text:'#090D16' },
  ENG:  { primary:'#CE1124', accent:'#00247D', trim:'#FFFFFF', text:'#FFFFFF' },
  NZ:   { primary:'#111111', accent:'#008080', trim:'#94A3B8', text:'#FFFFFF' },
  SA:   { primary:'#007A4D', accent:'#FFB612', trim:'#FFB612', text:'#FFFFFF' },
  PAK:  { primary:'#01411C', accent:'#8CC63F', trim:'#8CC63F', text:'#FFFFFF' },
  WI:   { primary:'#7B002C', accent:'#FCD116', trim:'#FCD116', text:'#FFFFFF' },
  SL:   { primary:'#0033A0', accent:'#FFBE00', trim:'#FFBE00', text:'#FFFFFF' },
  BAN:  { primary:'#006A4E', accent:'#F42A41', trim:'#F42A41', text:'#FFFFFF' },
  AFG:  { primary:'#0038A8', accent:'#D32011', trim:'#10B981', text:'#FFFFFF' },
  IRE:  { primary:'#169B62', accent:'#FF883E', trim:'#FFFFFF', text:'#FFFFFF' },
  ZIM:  { primary:'#D40000', accent:'#FFD200', trim:'#111111', text:'#FFFFFF' }
};

function getM25TeamKit(teamId, format='T20') {
  const base = M25_KITS[teamId] || { primary:'#0284C7', accent:'#FACC15', trim:'#FFFFFF', text:'#FFFFFF' };
  if (format === 'TEST') {
    return {
      primary: '#F8FAFC',
      accent: '#E2E8F0',
      trim: base.primary,
      cap: base.primary,
      text: '#0F172A',
      badgeBg: base.primary,
      badgeText: base.text
    };
  }
  return {
    primary: base.primary,
    accent: base.accent,
    trim: base.trim || base.accent,
    cap: base.primary,
    text: base.text,
    badgeBg: base.primary,
    badgeText: base.text
  };
}

// 21 Authentic Deliveries across Pace & Spin
const M25_DELIVERIES = [
  { id:'YORKER',   cat:'PACE', name:'YORKER',      spd:146, swing:0.10, seam:0.05, spin:0,     bounce:0.48, defLen:'FULL' },
  { id:'BOUNCER',  cat:'PACE', name:'BOUNCER',     spd:144, swing:0.00, seam:0.10, spin:0,     bounce:1.52, defLen:'SHORT' },
  { id:'OUTSWING', cat:'PACE', name:'OUTSWING',    spd:139, swing:0.75, seam:0.15, spin:0,     bounce:1.00, defLen:'GOOD' },
  { id:'INSWING',  cat:'PACE', name:'INSWING',     spd:140, swing:-0.75,seam:0.15, spin:0,     bounce:1.00, defLen:'FULL' },
  { id:'KNUCKLE',  cat:'PACE', name:'KNUCKLE',     spd:110, swing:0.05, seam:0.18, spin:0,     bounce:0.76, defLen:'GOOD' },
  { id:'SLOWER',   cat:'PACE', name:'SLOWER',      spd:113, swing:0.08, seam:0.12, spin:0,     bounce:0.86, defLen:'GOOD' },
  { id:'OFF-SPIN', cat:'SPIN', name:'OFF-SPIN',    spd:88,  swing:0.00, seam:0.00, spin:-0.78, bounce:0.96, defLen:'GOOD' },
  { id:'LEG-SPIN', cat:'SPIN', name:'LEG-SPIN',    spd:86,  swing:0.00, seam:0.00, spin:0.84,  bounce:1.04, defLen:'GOOD' },
  { id:'GOOGLY',   cat:'SPIN', name:'GOOGLY',      spd:85,  swing:0.00, seam:0.00, spin:-0.82, bounce:0.98, defLen:'FULL' },
  { id:'DOOSRA',   cat:'SPIN', name:'DOOSRA',      spd:89,  swing:0.00, seam:0.00, spin:0.76,  bounce:0.95, defLen:'GOOD' },
  { id:'CARROM',   cat:'SPIN', name:'CARROM',      spd:92,  swing:0.00, seam:0.00, spin:0.72,  bounce:0.94, defLen:'GOOD' },
  // Extra 10 variations for 21 total
  { id:'FAST',     cat:'PACE', name:'EXPRESS',     spd:148, swing:0.00, seam:0.14, spin:0,     bounce:1.08, defLen:'GOOD' },
  { id:'REVERSE',  cat:'PACE', name:'REVERSE SWG', spd:145, swing:-0.92,seam:0.22, spin:0,     bounce:0.94, defLen:'FULL', late:true },
  { id:'OFFCUT',   cat:'PACE', name:'OFF-CUTTER',  spd:122, swing:0.00, seam:-0.58,spin:0,     bounce:0.92, defLen:'GOOD' },
  { id:'LEGCUT',   cat:'PACE', name:'LEG-CUTTER',  spd:121, swing:0.00, seam:0.58, spin:0,     bounce:0.92, defLen:'GOOD' },
  { id:'WOBBLE',   cat:'PACE', name:'WOBBLE SEAM', spd:141, swing:0.10, seam:0.65, spin:0,     bounce:1.10, defLen:'GOOD' },
  { id:'ARMBALL',  cat:'SPIN', name:'ARM BALL',    spd:96,  swing:0.25, seam:0.00, spin:-0.10, bounce:0.90, defLen:'FULL' },
  { id:'TOPSPIN',  cat:'SPIN', name:'TOP-SPINNER', spd:90,  swing:0.00, seam:0.00, spin:0.05,  bounce:1.28, defLen:'GOOD' },
  { id:'FLIPPER',  cat:'SPIN', name:'FLIPPER',     spd:94,  swing:0.00, seam:0.00, spin:0.10,  bounce:0.68, defLen:'FULL' },
  { id:'SLIDER',   cat:'SPIN', name:'SLIDER',      spd:95,  swing:0.00, seam:0.00, spin:0.20,  bounce:0.84, defLen:'GOOD' },
  { id:'CHINAMAN', cat:'SPIN', name:'CHINAMAN',    spd:84,  swing:0.00, seam:0.00, spin:-0.86, bounce:1.00, defLen:'GOOD' }
];

// Normalized ground coordinates (-1..+1 relative to stadium radius; batter at (0, +0.26), bowler at (0, -0.26))
const M25_FIELD_PRESETS = {
  ATTACKING: [
    [-0.10, 0.34], [-0.26, 0.30], [-0.42, 0.16], [-0.44, -0.14], [-0.26, -0.34],
    [0.22, 0.31],  [0.40, 0.12],  [0.44, -0.18], [0.26, -0.34],  [0.06, -0.38], [0.0, 0.62]
  ],
  BALANCED: [
    [-0.14, 0.36], [-0.46, 0.32], [-0.72, 0.08], [-0.62, -0.34], [-0.30, -0.66],
    [0.26, 0.32],  [0.64, 0.22],  [0.72, -0.22], [0.40, -0.60],  [0.10, -0.66], [-0.04, 0.74]
  ],
  DEATH: [
    [-0.36, 0.56], [-0.74, 0.36], [-0.88, -0.06], [-0.76, -0.52], [-0.32, -0.84],
    [0.36, 0.56],  [0.76, 0.34],  [0.88, -0.12],  [0.74, -0.54],  [0.30, -0.84], [0.0, -0.88]
  ]
};

// ============================================================================
// 2.5D PERSPECTIVE STADIUM RENDERER + PITCH MAP + WAGON WHEEL
// ============================================================================
class Broadcast25DEngine {
  constructor(stadiumCvs, pitchMapCvs, wagonCvs) {
    this.cvs = stadiumCvs;
    this.ctx = stadiumCvs.getContext('2d');
    this.pmCvs = pitchMapCvs;
    this.pmCtx = pitchMapCvs ? pitchMapCvs.getContext('2d') : null;
    this.wwCvs = wagonCvs;
    this.wwCtx = wagonCvs ? wagonCvs.getContext('2d') : null;

    this.batKit = getM25TeamKit('SRH', 'T20');
    this.bowlKit = getM25TeamKit('MI', 'T20');
    this.ballColor = '#FFFFFF';
    this.pitchType = 'FLAT';
    this.wearPct = 0.05;
    this.fieldPreset = 'BALANCED';

    // Dynamic fielder positions (smoothly interpolate toward preset targets & chase ball!)
    this.fielders = M25_FIELD_PRESETS.BALANCED.map(([x, y]) => ({ x, y, tx: x, ty: y }));
    this.bowlerPos = { x: 0.03, y: -0.36 };
    this.batterSwing = 0;
    this.bailsBroken = false;
    this.bailsAnim = 0;

    this.ball = { x: 0.03, y: -0.26, z: 18, visible: true };
    this.trail = [];
    this.shotArc = null; // { pts:[], prog:0, isLofted:bool, runs:0 }
    this.shakeTimer = 0;
    this.shakeAmp = 0;

    this.pitchDots = []; // { nx, ny, runs, isWkt }
    this.wagonShots = []; // { angleRad, distNorm, runs }
    this.activeAnim = null;
    this.running = false;

    this._onResize = () => this.resizeAll();
    window.addEventListener('resize', this._onResize);
    if (typeof ResizeObserver !== 'undefined' && stadiumCvs.parentElement) {
      this._ro = new ResizeObserver(() => this.resizeAll());
      this._ro.observe(stadiumCvs.parentElement);
    }
    this.resizeAll();
    this.startLoop();
  }

  resizeCanvasHiDPI(canvas) {
    if (!canvas || !canvas.parentElement) return { w: 300, h: 200 };
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(180, Math.floor(rect.width || canvas.parentElement.clientWidth || 640));
    const h = Math.max(130, Math.floor(rect.height || canvas.parentElement.clientHeight || 360));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }

  resizeAll() {
    this.dim = this.resizeCanvasHiDPI(this.cvs);
    this.pmDim = this.resizeCanvasHiDPI(this.pmCvs);
    this.wwDim = this.resizeCanvasHiDPI(this.wwCvs);
    this.drawPitchMap();
    this.drawWagonWheel();
  }

  setTeamKits(batId, bowlId, format='T20') {
    this.batKit = getM25TeamKit(batId, format);
    this.bowlKit = getM25TeamKit(bowlId, format);
    this.ballColor = format === 'TEST' ? '#DC2626' : '#FFFFFF';
  }

  setFieldPreset(preset) {
    this.fieldPreset = preset;
    const coords = M25_FIELD_PRESETS[preset] || M25_FIELD_PRESETS.BALANCED;
    this.fielders.forEach((f, i) => {
      const [tx, ty] = coords[i % coords.length];
      f.tx = tx;
      f.ty = ty;
    });
  }

  // Project normalized stadium coordinates (nx: -1..1, ny: -1..1) onto 2.5D elliptical broadcast field
  project(nx, ny, zHeight=0) {
    const { w, h } = this.dim || { w: 720, h: 420 };
    const cx = w * 0.5;
    const cy = h * 0.54;
    // Perspective foreshortening: top of screen (ny < 0, bowler end) is narrower & closer to horizon
    const depthScale = 1 + ny * 0.16;
    const rx = w * 0.43 * depthScale;
    const ry = h * 0.37;
    const sx = cx + nx * rx;
    const sy = cy + ny * ry - zHeight;
    return { sx, sy, scale: depthScale };
  }

  drawStadium() {
    const ctx = this.ctx;
    const { w, h } = this.dim || { w: 720, h: 420 };
    ctx.clearRect(0, 0, w, h);

    // 1. Deep Midnight Night-Sky & Stadium Backdrop
    const sky = ctx.createRadialGradient(w * 0.5, h * 0.25, 20, w * 0.5, h * 0.5, w * 0.72);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(1, '#04070f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Subtle 4-Corner Stadium Floodlight Glow Cones
    const corners = [[w * 0.12, h * 0.10], [w * 0.88, h * 0.10], [w * 0.08, h * 0.28], [w * 0.92, h * 0.28]];
    corners.forEach(([fx, fy]) => {
      const fl = ctx.createRadialGradient(fx, fy, 4, fx, fy, w * 0.28);
      fl.addColorStop(0, 'rgba(254, 249, 195, 0.22)');
      fl.addColorStop(0.5, 'rgba(56, 189, 248, 0.06)');
      fl.addColorStop(1, 'transparent');
      ctx.fillStyle = fl;
      ctx.fillRect(0, 0, w, h);

      // Floodlight tower head
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(fx - 10, fy - 4, 20, 7);
    });

    const cx = w * 0.5;
    const cy = h * 0.54;
    const rx = w * 0.45;
    const ry = h * 0.39;

    // 2. Dark Stadium Spectator Tiers (Outer Bowl)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy - 4, rx * 1.13, ry * 1.16, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#0b1222';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#1e293b';
    ctx.stroke();

    // Crowd Tier Ring + Glowing LED Perimeter Advertising Hoarding
    ctx.beginPath();
    ctx.ellipse(cx, cy - 2, rx * 1.06, ry * 1.08, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#131c31';
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#0284c7';
    ctx.stroke();

    // 3. Lush Mowed Emerald Outfield
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    const turfGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, rx);
    turfGrad.addColorStop(0, '#16a34a');
    turfGrad.addColorStop(0.65, '#15803d');
    turfGrad.addColorStop(1, '#14532d');
    ctx.fillStyle = turfGrad;
    ctx.fill();

    // Clip inside outfield to draw mowed grass stripes & rings
    ctx.clip();
    const stripeCount = 14;
    for (let i = 0; i < stripeCount; i++) {
      if (i % 2 === 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        const sy = (cy - ry) + (i * (ry * 2 / stripeCount));
        ctx.fillRect(cx - rx, sy, rx * 2, ry * 2 / stripeCount);
      }
    }
    // Concentric mowed ring
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.72, ry * 0.72, 0, 0, Math.PI * 2);
    ctx.lineWidth = 14;
    ctx.strokeStyle = 'rgba(20, 83, 45, 0.25)';
    ctx.stroke();

    // 4. 30-Yard Inner Circle (Dashed White Oval)
    ctx.beginPath();
    ctx.setLineDash([7, 6]);
    ctx.ellipse(cx, cy, rx * 0.46, ry * 0.46, 0, 0, Math.PI * 2);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.stroke();
    ctx.setLineDash([]);

    // 5. Crisp White Boundary Rope
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.965, ry * 0.965, 0, 0, Math.PI * 2);
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = '#f8fafc';
    ctx.stroke();
    ctx.restore();

    // 6. Central 2.5D Perspective Brown Pitch Strip
    const topL = this.project(-0.048, -0.27);
    const topR = this.project(0.048, -0.27);
    const botR = this.project(0.056, 0.27);
    const botL = this.project(-0.056, 0.27);

    ctx.beginPath();
    ctx.moveTo(topL.sx, topL.sy);
    ctx.lineTo(topR.sx, topR.sy);
    ctx.lineTo(botR.sx, botR.sy);
    ctx.lineTo(botL.sx, botL.sy);
    ctx.closePath();

    const pitchCol = this.pitchType === 'GREEN' ? '#a3b87c' : this.pitchType === 'DRY' ? '#c89b62' : '#d6b483';
    ctx.fillStyle = pitchCol;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.stroke();

    // Progressive Pitch Wear & Cracks
    const crackCount = Math.floor(this.wearPct * 16);
    ctx.strokeStyle = 'rgba(59, 47, 47, 0.55)';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < crackCount; i++) {
      const side = (i % 2 === 0 ? -1 : 1) * (0.01 + ((i * 7) % 30) * 0.001);
      const py = -0.18 + ((i * 19) % 36) * 0.01;
      const p1 = this.project(side, py);
      const p2 = this.project(side + 0.006, py + 0.035);
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.stroke();
    }

    // White Popping & Bowling Crease Lines
    [ -0.25, -0.21, 0.21, 0.25 ].forEach(cyNorm => {
      const cl = this.project(-0.054, cyNorm);
      const cr = this.project(0.054, cyNorm);
      ctx.beginPath();
      ctx.moveTo(cl.sx, cl.sy);
      ctx.lineTo(cr.sx, cr.sy);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    });

    // 7. 3D-Shaded White Stumps & Animated Flying Bails
    this.drawStumps(0, -0.25, 0.85, false);
    this.drawStumps(0, 0.25, 1.08, this.bailsBroken);

    // 8. Players (11 Dynamic Fielders + Keeper + Bowler + Non-Striker + Striker)
    this.fielders.forEach(f => {
      this.drawArcadePlayer(f.x, f.y, this.bowlKit, { isFielder:true });
    });
    // Wicketkeeper behind batter stumps
    this.drawArcadePlayer(0.0, 0.32, this.bowlKit, { isKeeper:true });
    // Non-striker at bowler end
    this.drawArcadePlayer(-0.06, -0.21, this.batKit, { hasBat:true, hasHelmet:true });
    // Bowler
    this.drawArcadePlayer(this.bowlerPos.x, this.bowlerPos.y, this.bowlKit, { isBowler:true });
    // Striker Batter
    this.drawArcadePlayer(-0.025, 0.22, this.batKit, { hasBat:true, hasHelmet:true, swing:this.batterSwing });

    // 9. Glowing Parabolic Shot Trajectory Arc + Ground Shadow
    if (this.shotArc && this.shotArc.pts.length > 1) {
      const arc = this.shotArc;
      const maxIdx = Math.max(1, Math.floor(arc.pts.length * arc.prog));
      // Ground shadow path
      ctx.beginPath();
      for (let i = 0; i < maxIdx; i++) {
        const pt = arc.pts[i];
        const gp = this.project(pt.nx, pt.ny, 0);
        if (i === 0) ctx.moveTo(gp.sx, gp.sy);
        else ctx.lineTo(gp.sx, gp.sy);
      }
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Glowing golden-orange parabolic trajectory arc
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < maxIdx; i++) {
        const pt = arc.pts[i];
        const ap = this.project(pt.nx, pt.ny, pt.z);
        if (i === 0) ctx.moveTo(ap.sx, ap.sy);
        else ctx.lineTo(ap.sx, ap.sy);
      }
      ctx.strokeStyle = arc.runs === 6 ? '#facc15' : arc.runs === 4 ? '#fb923c' : '#38bdf8';
      ctx.lineWidth = arc.isLofted ? 3.5 : 2.6;
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.restore();
    }

    // 10. Ball Trail & Ball Sprite with Ground Shadow
    if (this.trail.length > 1) {
      ctx.beginPath();
      this.trail.forEach((t, idx) => {
        const p = this.project(t.x, t.y, t.z);
        if (idx === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      });
      ctx.strokeStyle = this.ballColor === '#DC2626' ? 'rgba(248, 113, 113, 0.65)' : 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    if (this.ball.visible) {
      const gShadow = this.project(this.ball.x, this.ball.y, 0);
      ctx.beginPath();
      ctx.ellipse(gShadow.sx, gShadow.sy, 4.2, 2.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.fill();

      const bPos = this.project(this.ball.x, this.ball.y, this.ball.z);
      ctx.save();
      ctx.beginPath();
      ctx.arc(bPos.sx, bPos.sy, 4.4 * bPos.scale, 0, Math.PI * 2);
      ctx.fillStyle = this.ballColor;
      ctx.shadowColor = this.ballColor;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  }

  drawStumps(nx, ny, scaleMult, broken) {
    const ctx = this.ctx;
    const base = this.project(nx, ny, 0);
    const s = base.scale * scaleMult;
    const w = 2.2 * s;
    const h = 15 * s;

    [-4.5 * s, 0, 4.5 * s].forEach((dx, idx) => {
      const tilt = (broken && idx === 1) ? 0.28 : (broken && idx === 2) ? -0.18 : 0;
      ctx.save();
      ctx.translate(base.sx + dx, base.sy);
      ctx.rotate(tilt);
      // 3D-shaded white stump
      const grad = ctx.createLinearGradient(-w, 0, w, 0);
      grad.addColorStop(0, '#cbd5e1');
      grad.addColorStop(0.5, '#ffffff');
      grad.addColorStop(1, '#94a3b8');
      ctx.fillStyle = grad;
      ctx.fillRect(-w * 0.5, -h, w, h);
      ctx.restore();
    });

    // Bails
    if (!broken) {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(base.sx - 5.2 * s, base.sy - h - 1.8 * s, 10.4 * s, 2 * s);
    } else {
      const fly = this.bailsAnim;
      ctx.fillStyle = '#ef4444';
      ctx.save();
      ctx.translate(base.sx - (6 + fly * 18) * s, base.sy - h - (4 + Math.sin(fly * Math.PI) * 16) * s);
      ctx.rotate(-fly * 6);
      ctx.fillRect(-3 * s, -1.5 * s, 6 * s, 2 * s);
      ctx.restore();

      ctx.save();
      ctx.translate(base.sx + (6 + fly * 20) * s, base.sy - h - (5 + Math.sin(fly * Math.PI) * 19) * s);
      ctx.rotate(fly * 7);
      ctx.fillRect(-3 * s, -1.5 * s, 6 * s, 2 * s);
      ctx.restore();
    }
  }

  drawArcadePlayer(nx, ny, kit, opts={}) {
    const ctx = this.ctx;
    const pos = this.project(nx, ny, 0);
    const s = pos.scale * (opts.isKeeper ? 0.88 : 1.0);
    const x = pos.sx;
    const y = pos.sy;

    // Ground shadow
    ctx.beginPath();
    ctx.ellipse(x, y, 7 * s, 3.2 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fill();

    // Trousers / Pads
    ctx.fillStyle = (opts.hasBat || opts.isKeeper) ? '#f8fafc' : kit.accent;
    ctx.fillRect(x - 3.6 * s, y - 10 * s, 3 * s, 10 * s);
    ctx.fillRect(x + 0.6 * s, y - 10 * s, 3 * s, 10 * s);

    // Jersey Torso
    ctx.fillStyle = kit.primary;
    ctx.beginPath();
    ctx.roundRect(x - 5.2 * s, y - 20 * s, 10.4 * s, 10.5 * s, 2.5 * s);
    ctx.fill();
    ctx.strokeStyle = kit.trim;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Head + Cap/Helmet
    ctx.beginPath();
    ctx.arc(x, y - 23.5 * s, 3.8 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#d89b6c';
    ctx.fill();

    // Cap / Helmet dome
    ctx.beginPath();
    ctx.arc(x, y - 24.4 * s, 4.0 * s, Math.PI, 0);
    ctx.fillStyle = kit.cap || kit.primary;
    ctx.fill();

    // Willow Bat (with follow-through swing!)
    if (opts.hasBat) {
      ctx.save();
      ctx.translate(x + 4.5 * s, y - 14 * s);
      const ang = -0.35 + (opts.swing || 0) * 1.95;
      ctx.rotate(ang);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-1.4 * s, 0, 2.8 * s, 12 * s);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(-1.4 * s, 0, 2.8 * s, 12 * s);
      ctx.restore();
    }
  }

  // Right-Side Card 1: Live 2.5D Pitch Map & Bounce Heatmap
  drawPitchMap() {
    if (!this.pmCtx || !this.pmDim) return;
    const ctx = this.pmCtx;
    const { w, h } = this.pmDim;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#080e1c';
    ctx.fillRect(0, 0, w, h);

    const px = w * 0.22, py = h * 0.10, pw = w * 0.56, ph = h * 0.80;
    ctx.fillStyle = this.pitchType === 'GREEN' ? '#9cb376' : this.pitchType === 'DRY' ? '#c5965c' : '#d6b483';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px, py, pw, ph);

    // Zone Dividers (Short / Good / Full / Yorker)
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    [0.28, 0.55, 0.78].forEach(frac => {
      const zy = py + ph * frac;
      ctx.beginPath(); ctx.moveTo(px, zy); ctx.lineTo(px + pw, zy); ctx.stroke();
    });
    ctx.setLineDash([]);

    // Zone Labels
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.font = 'bold 8.5px monospace';
    ctx.fillText('SHORT', px + 4, py + ph * 0.24);
    ctx.fillText('GOOD', px + 4, py + ph * 0.51);
    ctx.fillText('FULL', px + 4, py + ph * 0.74);
    ctx.fillText('YORKER', px + 4, py + ph * 0.94);

    // Stumps top & bottom
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(w * 0.5 - 8, py + 3, 16, 3);
    ctx.fillRect(w * 0.5 - 8, py + ph - 6, 16, 3);

    // Progressive cracks
    const cracks = Math.floor(this.wearPct * 12);
    ctx.strokeStyle = 'rgba(59, 47, 47, 0.6)';
    for (let i = 0; i < cracks; i++) {
      const cx = px + pw * (0.2 + ((i * 23) % 60) * 0.01);
      const cy = py + ph * (0.15 + ((i * 31) % 70) * 0.01);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 3, cy + 9); ctx.stroke();
    }

    // Color-coded pitch dots: Red = Wicket, Gold = 4/6, Blue = Dot/Single
    this.pitchDots.forEach(d => {
      const dx = px + pw * (0.5 + d.nx * 0.42);
      const dy = py + ph * d.ny;
      ctx.beginPath();
      ctx.arc(dx, dy, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = d.isWkt ? '#f43f5e' : (d.runs >= 4 ? '#facc15' : '#38bdf8');
      ctx.fill();
      ctx.strokeStyle = '#060a14';
      ctx.lineWidth = 1;
      ctx.stroke();
    });
  }

  // Right-Side Card 2: Live Wagon Wheel
  drawWagonWheel() {
    if (!this.wwCtx || !this.wwDim) return;
    const ctx = this.wwCtx;
    const { w, h } = this.wwDim;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#080e1c';
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5, cy = h * 0.5;
    const r = Math.min(w, h) * 0.42;

    // Ground circle
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#14532d';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#f8fafc';
    ctx.stroke();

    // 30-yard circle
    ctx.beginPath();
    ctx.setLineDash([3, 3]);
    ctx.arc(cx, cy, r * 0.48, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);

    // Pitch strip center
    ctx.fillStyle = '#d6b483';
    ctx.fillRect(cx - 3, cy - r * 0.22, 6, r * 0.44);

    // Direction labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('OFF', 6, cy + 3);
    ctx.fillText('LEG', w - 22, cy + 3);

    // Glowing golden shot lines
    const batOriginY = cy + r * 0.14;
    this.wagonShots.forEach(sh => {
      const ex = cx + Math.sin(sh.angleRad) * (r * sh.distNorm);
      const ey = batOriginY - Math.cos(sh.angleRad) * (r * sh.distNorm);
      ctx.beginPath();
      ctx.moveTo(cx, batOriginY);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle = sh.runs === 6 ? '#facc15' : sh.runs === 4 ? '#fb923c' : '#34d399';
      ctx.lineWidth = sh.runs >= 4 ? 2.2 : 1.4;
      ctx.stroke();
    });
  }

  animateDelivery(params, onComplete) {
    // params: { lineX, bounceNy, swing, seam, spin, bounce, shotAngleRad, shotDistNorm, isLofted, runs, isBowled, isCaught }
    this.bailsBroken = false;
    this.bailsAnim = 0;
    this.batterSwing = 0;
    this.trail = [];
    this.shotArc = null;
    this.activeAnim = { ...params, phase: 'RUNUP', t: 0, onComplete };
  }

  startLoop() {
    if (this.running) return;
    this.running = true;
    let last = performance.now();
    const tick = (now) => {
      if (!this.running) return;
      requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // Smoothly move fielders toward preset positions
      this.fielders.forEach(f => {
        f.x += (f.tx - f.x) * Math.min(1, dt * 5.5);
        f.y += (f.ty - f.y) * Math.min(1, dt * 5.5);
      });

      if (this.bailsBroken && this.bailsAnim < 1) {
        this.bailsAnim = Math.min(1, this.bailsAnim + dt * 2.2);
      }

      const d = this.activeAnim;
      if (d) {
        d.t += dt;
        if (d.phase === 'RUNUP') {
          const p = Math.min(1, d.t / 0.36);
          this.bowlerPos.y = -0.38 + p * 0.13;
          this.ball.x = this.bowlerPos.x;
          this.ball.y = this.bowlerPos.y + 0.01;
          this.ball.z = 16;
          if (p >= 1) { d.phase = 'FLIGHT'; d.t = 0; }
        } else if (d.phase === 'FLIGHT') {
          const dur = d.isSpin ? 0.58 : 0.42;
          const p = Math.min(1, d.t / dur);
          const startY = -0.25, endY = 0.23;
          const y = startY + (endY - startY) * p;
          const bounceP = Math.max(0.25, Math.min(0.86, (d.bounceNy - startY) / (endY - startY)));

          let x = 0.03 * (1 - p) + d.lineX * p + Math.sin(p * Math.PI) * (d.swing || 0) * 0.032;
          let z;
          if (p < bounceP) {
            const lp = p / bounceP;
            z = 18 * (1 - lp * lp) + 1;
          } else {
            const ap = (p - bounceP) / Math.max(0.05, 1 - bounceP);
            x += ap * ((d.spin || 0) * 0.042 + (d.seam || 0) * 0.028);
            z = 1 + Math.sin(ap * Math.PI * 0.85) * 11 * (d.bounce || 1.0);
          }

          this.ball.x = x;
          this.ball.y = y;
          this.ball.z = z;
          this.trail.push({ x, y, z });
          if (this.trail.length > 26) this.trail.shift();

          if (p > 0.68) this.batterSwing = (p - 0.68) / 0.32;

          if (p >= 1) {
            // Record on Pitch Map
            const normBounce = Math.max(0.08, Math.min(0.92, (d.bounceNy + 0.25) / 0.50));
            this.pitchDots.push({ nx: d.lineX * 18, ny: normBounce, runs: d.runs, isWkt: d.isBowled || d.isCaught });
            if (this.pitchDots.length > 40) this.pitchDots.shift();
            this.drawPitchMap();

            if (d.isBowled) {
              this.bailsBroken = true;
              this.shakeTimer = 0.36;
              this.shakeAmp = 6;
              d.phase = 'DONE';
              d.t = 0;
            } else if (d.runs > 0 || d.isCaught) {
              d.phase = 'POST_BAT';
              d.t = 0;
              const dist = d.isCaught ? 0.52 : d.shotDistNorm;
              const endX = Math.sin(d.shotAngleRad) * dist;
              const endY = 0.22 - Math.cos(d.shotAngleRad) * dist;
              const peakZ = d.runs === 6 ? 68 : d.isCaught ? 46 : d.isLofted ? 34 : 6;
              const pts = [];
              for (let i = 0; i <= 24; i++) {
                const t = i / 24;
                pts.push({
                  nx: 0 * (1 - t) + endX * t,
                  ny: 0.22 * (1 - t) + endY * t,
                  z: Math.sin(t * Math.PI) * peakZ
                });
              }
              this.shotArc = { pts, prog: 0, isLofted: d.isLofted || d.runs === 6, runs: d.runs };
              if (d.runs >= 4) { this.shakeTimer = 0.28; this.shakeAmp = d.runs === 6 ? 6 : 3.5; }

              // Nearest fielder runs toward ball!
              let nearest = this.fielders[0], bestD = 99;
              this.fielders.forEach(f => {
                const dd = Math.hypot(f.x - endX, f.y - endY);
                if (dd < bestD) { bestD = dd; nearest = f; }
              });
              if (nearest) { nearest.tx = endX * 0.92; nearest.ty = endY * 0.92; }

              // Record on Wagon Wheel
              this.wagonShots.push({ angleRad: d.shotAngleRad, distNorm: dist, runs: d.runs });
              if (this.wagonShots.length > 40) this.wagonShots.shift();
              this.drawWagonWheel();
            } else {
              d.phase = 'DONE';
              d.t = 0;
            }
          }
        } else if (d.phase === 'POST_BAT') {
          const dur = d.runs === 6 ? 0.78 : 0.58;
          const p = Math.min(1, d.t / dur);
          if (this.shotArc) {
            this.shotArc.prog = p;
            const idx = Math.min(this.shotArc.pts.length - 1, Math.floor(p * (this.shotArc.pts.length - 1)));
            const pt = this.shotArc.pts[idx];
            this.ball.x = pt.nx;
            this.ball.y = pt.ny;
            this.ball.z = pt.z;
          }
          if (p >= 1) {
            d.phase = 'DONE';
            d.t = 0;
          }
        } else if (d.phase === 'DONE') {
          if (d.t > 0.24) {
            this.batterSwing = 0;
            this.bowlerPos.y = -0.36;
            // Reset fielders back to preset spots
            this.setFieldPreset(this.fieldPreset);
            const cb = d.onComplete;
            this.activeAnim = null;
            if (cb) cb();
          }
        }
      }

      const ctx = this.ctx;
      ctx.save();
      if (this.shakeTimer > 0) {
        this.shakeTimer -= dt;
        ctx.translate((Math.random() - 0.5) * this.shakeAmp, (Math.random() - 0.5) * this.shakeAmp);
      }
      this.drawStadium();
      ctx.restore();
    };
    requestAnimationFrame(tick);
  }
}

// ============================================================================
// UNIFIED 2.5D BROADCAST MATCH CONTROLLER (T20 / ODI / TEST + SEASON HOOK)
// ============================================================================
let m25Engine = null;
let m25Match = null;
let m25MeterRaf = null;
let m25MeterVal = 50;
let m25MeterDir = 1;

function populateMatchCenterTeams() {
  const s1 = document.getElementById('mcTeam1Sel');
  const s2 = document.getElementById('mcTeam2Sel');
  if (!s1 || !s2) return;
  if (s1.options.length > 0) return;

  const iplGroup1 = document.createElement('optgroup');
  iplGroup1.label = 'IPL Franchises (Auction Squads)';
  const iplGroup2 = document.createElement('optgroup');
  iplGroup2.label = 'IPL Franchises (Auction Squads)';

  if (typeof TEAMS_META !== 'undefined') {
    TEAMS_META.forEach((t, i) => {
      iplGroup1.appendChild(new Option(`${t.id} — ${t.name}`, `IPL:${t.id}`, i === 4, i === 4));
      iplGroup2.appendChild(new Option(`${t.id} — ${t.name}`, `IPL:${t.id}`, i === 1, i === 1));
    });
  }
  s1.appendChild(iplGroup1);
  s2.appendChild(iplGroup2);

  if (typeof INTL_TEAMS_DATA !== 'undefined') {
    const intlGroup1 = document.createElement('optgroup');
    intlGroup1.label = 'ICC Full Member Nations (12)';
    const intlGroup2 = document.createElement('optgroup');
    intlGroup2.label = 'ICC Full Member Nations (12)';
    INTL_TEAMS_DATA.forEach(t => {
      intlGroup1.appendChild(new Option(`🌍 ${t.id} — ${t.name}`, `INTL:${t.id}`));
      intlGroup2.appendChild(new Option(`🌍 ${t.id} — ${t.name}`, `INTL:${t.id}`));
    });
    s1.appendChild(intlGroup1);
    s2.appendChild(intlGroup2);
  }
}

function resolveM25TeamSquad(code, format='T20') {
  if (code.startsWith('INTL:')) {
    const id = code.slice(5);
    const ic = typeof ensureIntlCareerState === 'function' ? ensureIntlCareerState() : null;
    const tm = ic ? ic.teams.find(x => x.id === id) : null;
    if (tm) {
      const xi = tm.xiIds.map(pid => tm.squad.find(p => p.id === pid)).filter(Boolean);
      return { id: tm.id, name: tm.name, home: tm.home, xi, impact: null, isIntl: true };
    }
  }
  const id = code.startsWith('IPL:') ? code.slice(4) : code;
  const t = state.teams.find(x => x.id === id) || state.teams[0];
  const xii = (t.squad.length >= 11)
    ? computePlayingXII(t, t.home)
    : { xi: state.players.slice(0, 11), impact: state.players[11] };
  return { id: t.id, name: t.name, home: t.home, xi: xii.xi, impact: xii.impact, isIntl: false };
}

function detectM25PitchFromVenue(venueStr='') {
  const v = venueStr.toLowerCase();
  if (v.includes('chepauk') || v.includes('ekana') || v.includes('jaipur') || v.includes('spin') || v.includes('mirpur')) return 'DRY';
  if (v.includes('mullanpur') || v.includes('wankhede') || v.includes('ahmedabad') || v.includes('lord') || v.includes('pace')) return 'GREEN';
  return 'FLAT';
}

function launch25DSeasonFixture(t1Id, t2Id, format='T20', label='IPL Match', commitToSeason=true, fixtureIdx=null, tossInfo=null) {
  populateMatchCenterTeams();
  const s1 = document.getElementById('mcTeam1Sel');
  const s2 = document.getElementById('mcTeam2Sel');
  const fmtSel = document.getElementById('mcFormatSel');
  const pSel = document.getElementById('mcPitchSel');
  const rSel = document.getElementById('mcRoleSel');

  let batFirstId = t1Id, bowlFirstId = t2Id;
  if (tossInfo && tossInfo.batFirstId) {
    batFirstId = tossInfo.batFirstId;
    bowlFirstId = (batFirstId === t1Id) ? t2Id : t1Id;
  }

  const homeTeam = state.teams.find(x => x.id === t1Id);
  const autoPitch = detectM25PitchFromVenue(homeTeam ? homeTeam.home : '');

  if (s1) s1.value = `IPL:${batFirstId}`;
  if (s2) s2.value = `IPL:${bowlFirstId}`;
  if (fmtSel) fmtSel.value = format;
  if (pSel) pSel.value = autoPitch;
  if (rSel && state.humanTeamId) {
    rSel.value = (state.humanTeamId === bowlFirstId) ? 'BOWL_FIRST' : 'BOTH';
  }

  start25DMatch(label, commitToSeason, fixtureIdx);
}

function open25DArenaFullscreen() {
  const fs = document.getElementById('m25ArenaFullscreen');
  if (!fs) return;
  fs.classList.add('open');
  const sCvs = document.getElementById('m25StadiumCanvas');
  const pCvs = document.getElementById('m25PitchMapCanvas');
  const wCvs = document.getElementById('m25WagonCanvas');
  requestAnimationFrame(() => {
    if (sCvs && !m25Engine) {
      m25Engine = new Broadcast25DEngine(sCvs, pCvs, wCvs);
    } else if (m25Engine) {
      m25Engine.resizeAll();
    }
    if (m25Engine && m25Match) {
      m25Engine.setTeamKits(m25Match.t1.id, m25Match.t2.id, m25Match.format);
      m25Engine.pitchType = m25Match.pitchType;
      m25Engine.wearPct = 0.05;
      m25Engine.pitchDots = [];
      m25Engine.wagonShots = [];
      m25Engine.setFieldPreset(m25Match.fieldPreset);
      m25Engine.drawPitchMap();
      m25Engine.drawWagonWheel();
    }
  });
}

function exit25DArenaFullscreen() {
  const fs = document.getElementById('m25ArenaFullscreen');
  if (fs) fs.classList.remove('open');
  if (m25Match && m25Match.commitToSeason) {
    if (!m25Match.finished && !m25Match.committed) {
      if (confirm('Simulate & save this match result to the Season Points Table before exiting?')) {
        m25SimToEnd();
      }
    }
    switchView('season');
    renderSeason();
  }
}

function start25DMatch(customLabel='', commitToSeason=false, fixtureIdx=null) {
  populateMatchCenterTeams();
  const c1 = document.getElementById('mcTeam1Sel')?.value || 'IPL:SRH';
  const c2 = document.getElementById('mcTeam2Sel')?.value || 'IPL:MI';
  if (c1 === c2) { showToast('Please pick two different teams!'); return; }

  const format = document.getElementById('mcFormatSel')?.value || 'T20';
  const pitchType = document.getElementById('mcPitchSel')?.value || 'FLAT';
  const playRole = document.getElementById('mcRoleSel')?.value || 'BOTH';

  const t1 = resolveM25TeamSquad(c1, format);
  const t2 = resolveM25TeamSquad(c2, format);

  const maxOvers = format === 'ODI' ? 50 : format === 'TEST' ? 90 : 20;
  const maxBowlerOv = format === 'ODI' ? 10 : format === 'TEST' ? 99 : 4;

  const makeBatCard = (xi) => xi.map((p, idx) => ({
    id: p.id, name: p.name, role: p.role, ovr: p.ovr || 78, bat: p.bat || p.ovr || 78, sr: p.sr || 138,
    r: 0, b: 0, f4: 0, s6: 0, out: false, batted: idx < 2
  }));
  const makeBowlCard = (xi) => {
    const bw = xi.filter(p => p.role === 'BW' || p.role === 'AR');
    return (bw.length >= 4 ? bw : xi).slice(0, 6).map(p => ({
      id: p.id, name: p.name, ovr: p.ovr || 78, bowl: p.bowl || p.ovr || 78, isSpin: isSpinner(p),
      ov: 0, balls: 0, maidens: 0, curOvRuns: 0, r: 0, w: 0
    }));
  };

  m25Match = {
    label: customLabel || `${t1.id} vs ${t2.id} (${format === 'TEST' ? 'Test Match' : format === 'ODI' ? '50-Ov ODI' : 'IPL T20'})`,
    commitToSeason,
    fixtureIdx,
    format,
    maxOvers,
    maxBalls: maxOvers * 6,
    maxBowlerOv,
    pitchType,
    playRole,
    t1, t2,
    inn: 1, // T20/ODI: 1..2 | TEST: 1..4
    testDay: 1,
    totalMatchBalls: 0,
    innScores: [0, 0, 0, 0],
    innWkts: [0, 0, 0, 0],
    innBalls: [0, 0, 0, 0],
    runs: 0, wkts: 0, balls: 0,
    target: null,
    followOnAvailable: false,
    strikerIdx: 0, nonStrikerIdx: 1, nextBatIdx: 2,
    bowlerIdx: 0,
    batCards: [makeBatCard(t1.xi), makeBatCard(t2.xi), makeBatCard(t1.xi), makeBatCard(t2.xi)],
    bowlCards: [makeBowlCard(t2.xi), makeBowlCard(t1.xi), makeBowlCard(t2.xi), makeBowlCard(t1.xi)],
    thisOver: [],
    recentDeliveries: [],
    shotDir: 'STRAIGHT', // OFF | STRAIGHT | LEG
    shotType: 'LOFT',    // GAP | LOFT | SCOOP
    deliveryId: 'YORKER',
    targetLen: 'GOOD',   // FULL | GOOD | SHORT
    targetLine: 'STUMPS',// OFF | STUMPS | LEG
    fieldPreset: 'BALANCED',
    drsLeft: 2,
    lastReviewable: null,
    impactUsed: [false, false],
    busy: false,
    finished: false,
    committed: false
  };

  open25DArenaFullscreen();
  m25StartMeterLoop();
  m25RenderControls();
  m25UpdateHUD();
  m25SetFlash(`🏟️ ${t1.id} vs ${t2.id} • ${format === 'TEST' ? 'DAY 1 • SESSION 1 (PRE-LUNCH)' : format === 'ODI' ? '50-OVER ODI • POWERPLAY 1' : 'IPL T20 • POWERPLAY'}`, false);
  sfxCrowdRoar(0.85);
}

function m25GetBatTeamObj() {
  if (!m25Match) return null;
  // In T20/ODI: Inn 1 = t1, Inn 2 = t2. In Test: Inn 1,3 = t1; Inn 2,4 = t2 (unless follow-on enforced)
  if (m25Match.followOnEnforced) {
    return (m25Match.inn === 1 || m25Match.inn === 4) ? m25Match.t1 : m25Match.t2;
  }
  return (m25Match.inn % 2 === 1) ? m25Match.t1 : m25Match.t2;
}

function m25GetBowlTeamObj() {
  const bat = m25GetBatTeamObj();
  return bat && bat.id === m25Match.t1.id ? m25Match.t2 : m25Match.t1;
}

function m25IsUserBatting() {
  if (!m25Match) return true;
  if (m25Match.playRole === 'BAT') return m25Match.inn % 2 === 1;
  if (m25Match.playRole === 'BOWL') return m25Match.inn % 2 === 0;
  if (m25Match.playRole === 'BOWL_FIRST') return m25Match.inn % 2 === 0;
  return m25Match.inn % 2 === 1; // BOTH: User bats odd innings, bowls even innings
}

function m25SetFieldPreset(val) {
  if (!m25Match) return;
  m25Match.fieldPreset = val;
  if (m25Engine) m25Engine.setFieldPreset(val);
  const sel = document.getElementById('m25FieldSel');
  if (sel) sel.value = val;
  showToast(`🛡️ Field Preset: ${val}`);
}

function m25SetShotDir(dir) {
  if (!m25Match) return;
  m25Match.shotDir = dir;
  document.querySelectorAll('#m25DirRow .chip').forEach(b => b.classList.toggle('active', b.dataset.dir === dir));
}

function m25SetShotType(tp) {
  if (!m25Match) return;
  m25Match.shotType = tp;
  document.querySelectorAll('#m25ShotRow .chip').forEach(b => b.classList.toggle('active', b.dataset.tp === tp));
}

function m25SelectDelivery(id) {
  if (!m25Match) return;
  m25Match.deliveryId = id;
  const dObj = M25_DELIVERIES.find(d => d.id === id);
  if (dObj && dObj.defLen) m25SetTargetLen(dObj.defLen);
  document.querySelectorAll('#m25DelivRow .chip').forEach(b => b.classList.toggle('active', b.dataset.del === id));
}

function m25SetTargetLen(len) {
  if (!m25Match) return;
  m25Match.targetLen = len;
  document.querySelectorAll('#m25LenRow .chip').forEach(b => b.classList.toggle('active', b.dataset.len === len));
}

function m25SetTargetLine(line) {
  if (!m25Match) return;
  m25Match.targetLine = line;
  document.querySelectorAll('#m25LineRow .chip').forEach(b => b.classList.toggle('active', b.dataset.line === line));
}

function m25StartMeterLoop() {
  if (m25MeterRaf) cancelAnimationFrame(m25MeterRaf);
  const step = () => {
    m25MeterRaf = requestAnimationFrame(step);
    if (!m25Match || m25Match.busy || m25Match.finished) return;
    m25MeterVal += m25MeterDir * 2.15;
    if (m25MeterVal >= 100) { m25MeterVal = 100; m25MeterDir = -1; }
    if (m25MeterVal <= 0) { m25MeterVal = 0; m25MeterDir = 1; }
    const needle = document.getElementById('m25MeterNeedle');
    if (needle) needle.style.left = `${m25MeterVal}%`;
  };
  step();
}

function m25SetFlash(html, isHot=false) {
  const el = document.getElementById('m25FlashBanner');
  if (!el) return;
  el.innerHTML = html;
  el.style.borderColor = isHot ? '#facc15' : '#38bdf8';
  el.style.color = isHot ? '#fde047' : '#e0f2fe';
}

function m25ResolveBallCore(silent=false) {
  const m = m25Match;
  const userBat = m25IsUserBatting();
  const batCard = m.batCards[m.inn - 1];
  const bowlCard = m.bowlCards[m.inn - 1];
  const striker = batCard[m.strikerIdx] || batCard[0];
  const bowler = bowlCard[m.bowlerIdx % bowlCard.length];
  const isSpin = bowler.isSpin || ['OFF-SPIN','LEG-SPIN','GOOGLY','DOOSRA','CARROM','ARMBALL','TOP-SPINNER','FLIPPER','SLIDER','CHINAMAN'].includes(m.deliveryId);

  const deliv = userBat
    ? M25_DELIVERIES[Math.floor(Math.random() * M25_DELIVERIES.length)]
    : (M25_DELIVERIES.find(d => d.id === m.deliveryId) || M25_DELIVERIES[0]);

  // Progressive pitch deterioration (Test 5-day wear or limited-overs wear)
  const wearPct = m.format === 'TEST'
    ? Math.min(1, (m.testDay - 1) * 0.22 + (m.totalMatchBalls / 2700) * 0.25)
    : Math.min(1, m.balls / Math.max(12, m.maxBalls));
  if (m25Engine && !silent) {
    m25Engine.wearPct = wearPct;
    m25Engine.drawPitchMap();
  }

  // Adaptive AI Memory
  const sig = `${deliv.id}_${m.targetLen}_${m.targetLine}`;
  const repeated = m.recentDeliveries.slice(-3).filter(s => s === sig).length;
  m.recentDeliveries.push(sig);
  if (m.recentDeliveries.length > 6) m.recentDeliveries.shift();
  const aiReadBonus = (!userBat && repeated >= 1) ? 19 : 0;

  const distFromCenter = silent ? 12 : Math.abs(m25MeterVal - 50);
  const timing = distFromCenter <= 11 ? 'PERFECT' : distFromCenter <= 24 ? 'GOOD' : 'POOR';

  const spinMult = (m.pitchType === 'DRY' ? 1.45 : 1.0) + wearPct * (m.format === 'TEST' ? 0.85 : 0.45);
  const swingMult = (m.pitchType === 'GREEN' ? 1.38 : 1.0) * (deliv.late && wearPct > 0.45 ? 1.45 : 1.0);

  let runs = 0, isWkt = false, isBowled = false, isCaught = false, isLBW = false;
  const skillEdge = ((striker.bat || 78) - (bowler.bowl || 78)) * 0.34;
  const formatAgg = m.format === 'TEST' ? -14 : m.format === 'ODI' ? -5 : 4;

  if (userBat && !silent) {
    const modeRisk = m.shotType === 'SCOOP' ? 13 : m.shotType === 'LOFT' ? 7 : 2;
    const roll = Math.random() * 100 + skillEdge + formatAgg * 0.3;
    if (timing === 'PERFECT') {
      runs = m.shotType === 'GAP' ? (roll > 50 ? 4 : 2) : (roll > 34 ? 6 : 4);
    } else if (timing === 'GOOD') {
      if (roll < modeRisk) { isWkt = true; isCaught = true; }
      else runs = m.shotType === 'GAP' ? (roll > 60 ? 2 : 1) : (roll > 68 ? 4 : 2);
    } else {
      if (roll < 26 + modeRisk) {
        isWkt = true;
        if (Math.random() < 0.45) isBowled = true;
        else if (Math.random() < 0.5) isLBW = true;
        else isCaught = true;
      } else runs = Math.random() < 0.55 ? 0 : 1;
    }
  } else {
    const fieldMod = m.fieldPreset === 'ATTACKING' ? 6 : m.fieldPreset === 'DEATH' ? -6 : 0;
    const roll = Math.random() * 100 + skillEdge + formatAgg + aiReadBonus + (!silent && timing === 'POOR' ? 16 : !silent && timing === 'PERFECT' ? -14 : 0);
    if (roll < 15 + fieldMod) {
      isWkt = true;
      if (Math.random() < 0.44) isBowled = true;
      else if (Math.random() < 0.42) isLBW = true;
      else isCaught = true;
    } else if (roll < (m.format === 'TEST' ? 62 : 42)) runs = 0;
    else if (roll < (m.format === 'TEST' ? 78 : 66)) runs = 1;
    else if (roll < (m.format === 'TEST' ? 86 : 78)) runs = 2;
    else if (roll < 92) runs = 4;
    else runs = 6;
  }

  return { deliv, isSpin, spinMult, swingMult, timing, aiReadBonus, runs, isWkt, isBowled, isCaught, isLBW, striker, bowler, batCard, bowlCard };
}

function m25ApplyBallOutcome(res, silent=false) {
  const m = m25Match;
  const { deliv, timing, aiReadBonus, runs, isWkt, isBowled, isCaught, isLBW, striker, bowler, batCard } = res;
  m.balls++;
  m.totalMatchBalls++;
  if (m.format === 'TEST') {
    m.testDay = Math.min(5, Math.floor(m.totalMatchBalls / 540) + 1);
  }
  striker.b++;
  bowler.balls++;
  bowler.curOvRuns += runs;
  if (bowler.balls === 6) {
    bowler.ov++;
    if (bowler.curOvRuns === 0) bowler.maidens++;
    bowler.curOvRuns = 0;
    bowler.balls = 0;
  }
  m.lastReviewable = null;

  if (isWkt) {
    m.wkts++;
    bowler.w++;
    striker.out = true;
    m.thisOver.push('W');
    const wType = isBowled ? 'BOWLED' : isLBW ? 'LBW' : 'CAUGHT BEHIND';
    m.lastReviewable = {
      type: wType,
      batter: striker.name,
      bowler: bowler.name,
      pitching: Math.random() < 0.85 ? 'IN-LINE' : 'OUTSIDE LEG',
      impact: (isLBW && Math.random() < 0.35) ? 'OUTSIDE OFF' : 'IN-LINE',
      wickets: (isLBW && Math.random() < 0.42) ? 'MISSING STUMPS' : 'HITTING MIDDLE'
    };
    if (!silent) {
      sfxUnsold();
      m25SetFlash(`💥 <b>OUT (${wType})!</b> ${striker.name} dismissed by ${bowler.name} (${deliv.name})!`, true);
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
      const readTag = aiReadBonus ? ' <span style="color:#f43f5e">[⚠️ AI READ VARIATION!]</span>' : '';
      const head = runs === 6 ? '🚀 <b>MAXIMUM SIX!</b>' : runs === 4 ? '🔥 <b>BOUNDARY FOUR!</b>' : runs === 0 ? '• Dot Ball' : `${runs} Run${runs>1?'s':''}`;
      m25SetFlash(`${head} — ${striker.name} off ${bowler.name} (${deliv.name} • ${timing})${readTag}`, runs >= 4);
    }
    if (runs % 2 === 1) [m.strikerIdx, m.nonStrikerIdx] = [m.nonStrikerIdx, m.strikerIdx];
  }

  if (m.balls % 6 === 0) {
    m.thisOver = [];
    m.bowlerIdx++;
    [m.strikerIdx, m.nonStrikerIdx] = [m.nonStrikerIdx, m.strikerIdx];
  }

  m25CheckInningsOrMatchEnd(silent);
}

function m25CheckInningsOrMatchEnd(silent=false) {
  const m = m25Match;
  const maxInn = m.format === 'TEST' ? 4 : 2;
  const chased = (m.inn === maxInn && m.target !== null && m.runs >= m.target);
  const innOver = chased || m.wkts >= 10 || (m.format !== 'TEST' && m.balls >= m.maxBalls) || (m.format === 'TEST' && m.totalMatchBalls >= 2700);

  if (!innOver) return;

  m.innScores[m.inn - 1] = m.runs;
  m.innWkts[m.inn - 1] = m.wkts;
  m.innBalls[m.inn - 1] = m.balls;

  if (m.inn < maxInn && !(m.format === 'TEST' && m.totalMatchBalls >= 2700)) {
    // Check Test Follow-On after 2nd innings (if Team 2 trails by >= 200)
    if (m.format === 'TEST' && m.inn === 2 && (m.innScores[0] - m.innScores[1]) >= 200) {
      m.followOnAvailable = true;
    }
    m.inn++;
    if (m.inn === maxInn) {
      if (m.format === 'TEST') {
        const team1Tot = m.innScores[0] + m.innScores[2];
        const team2Tot = m.innScores[1];
        m.target = Math.max(1, team1Tot - team2Tot + 1);
      } else {
        m.target = m.innScores[0] + 1;
      }
    }
    m.runs = 0; m.wkts = 0; m.balls = 0;
    m.strikerIdx = 0; m.nonStrikerIdx = 1; m.nextBatIdx = 2; m.bowlerIdx = 0;
    m.thisOver = []; m.recentDeliveries = [];
    const nextBat = m25GetBatTeamObj();
    const nextBowl = m25GetBowlTeamObj();
    if (m25Engine && nextBat && nextBowl && !silent) {
      m25Engine.setTeamKits(nextBat.id, nextBowl.id, m.format);
      m25Engine.wagonShots = [];
      m25Engine.drawWagonWheel();
    }
    if (!silent) {
      m25SetFlash(`🏏 <b>INNINGS ${m.inn} BEGINS!</b> ${nextBat.id} batting${m.target ? ` • Target: ${m.target}` : ''}`, true);
      showToast(`🏏 Innings ${m.inn} Underway!`);
    }
  } else {
    m.finished = true;
    let winName = m.t1.name, margin = 'Match Drawn';
    if (m.format === 'TEST') {
      const t1Tot = m.innScores[0] + m.innScores[2];
      const t2Tot = m.innScores[1] + m.innScores[3];
      if (t2Tot >= (m.target || 9999)) { winName = m.t2.name; margin = `${10 - m.wkts} wickets`; }
      else if (t1Tot > t2Tot) { winName = m.t1.name; margin = `${t1Tot - t2Tot} runs`; }
    } else {
      if (m.runs >= m.target) { winName = m.t2.name; margin = `${10 - m.wkts} wickets`; }
      else if (m.runs === m.innScores[0]) {
        // Super Over tie-breaker!
        const soWin = Math.random() < 0.5 ? m.t2 : m.t1;
        winName = soWin.name;
        margin = 'Super Over Thriller!';
      } else {
        winName = m.t1.name;
        margin = `${m.innScores[0] - m.runs} runs`;
      }
    }
    m25SetFlash(`🏆 <b>FULL TIME!</b> ${winName} won by <b>${margin}</b>!`, true);
    if (!silent) {
      fireConfetti('#facc15');
      sfxCrowdRoar(1.5);
      showToast(`🏆 ${winName} WON BY ${margin}!`);
    }
    if (m.commitToSeason) m25CommitMatchToSeason();
  }
}

function m25DeclareTestInnings() {
  if (!m25Match || m25Match.format !== 'TEST' || m25Match.finished || m25Match.inn >= 4) return;
  m25Match.innScores[m25Match.inn - 1] = m25Match.runs;
  m25Match.innWkts[m25Match.inn - 1] = m25Match.wkts;
  m25Match.innBalls[m25Match.inn - 1] = m25Match.balls;
  m25Match.inn++;
  if (m25Match.inn === 4) {
    m25Match.target = Math.max(1, (m25Match.innScores[0] + m25Match.innScores[2]) - m25Match.innScores[1] + 1);
  }
  m25Match.runs = 0; m25Match.wkts = 0; m25Match.balls = 0;
  m25Match.strikerIdx = 0; m25Match.nonStrikerIdx = 1; m25Match.nextBatIdx = 2; m25Match.bowlerIdx = 0;
  m25Match.thisOver = [];
  const nextBat = m25GetBatTeamObj();
  const nextBowl = m25GetBowlTeamObj();
  if (m25Engine) m25Engine.setTeamKits(nextBat.id, nextBowl.id, 'TEST');
  m25SetFlash(`📢 <b>INNINGS DECLARED!</b> ${nextBat.id} walk out for Innings ${m25Match.inn}!`, true);
  m25RenderControls();
  m25UpdateHUD();
}

function m25PlayBall() {
  if (!m25Match || m25Match.busy || m25Match.finished) return;
  m25Match.busy = true;
  const m = m25Match;
  const res = m25ResolveBallCore(false);
  const userBat = m25IsUserBatting();

  const angleDeg = userBat
    ? (m.shotDir === 'OFF' ? -52 : m.shotDir === 'LEG' ? 52 : (Math.random() * 24 - 12))
    : (Math.random() * 240 - 120);
  const shotAngleRad = angleDeg * Math.PI / 180;
  const shotDistNorm = res.runs === 6 ? 0.96 : res.runs === 4 ? 0.92 : res.runs === 2 ? 0.56 : res.runs === 1 ? 0.36 : 0.14;
  const lineX = m.targetLine === 'OFF' ? -0.022 : m.targetLine === 'LEG' ? 0.022 : 0.002;
  const bounceNy = m.targetLen === 'FULL' ? 0.14 : m.targetLen === 'SHORT' ? -0.08 : 0.03;

  const animParams = {
    lineX,
    bounceNy,
    swing: (res.deliv.swing || 0) * res.swingMult,
    seam: res.deliv.seam || 0,
    spin: (res.deliv.spin || 0) * res.spinMult,
    bounce: res.deliv.bounce || 1.0,
    isSpin: res.isSpin,
    shotAngleRad,
    shotDistNorm,
    isLofted: userBat ? (m.shotType !== 'GAP') : (res.runs === 6),
    runs: res.runs,
    isBowled: res.isBowled,
    isCaught: res.isCaught
  };

  const done = () => {
    m25ApplyBallOutcome(res, false);
    m.busy = false;
    m25RenderControls();
    m25UpdateHUD();
  };

  if (m25Engine) m25Engine.animateDelivery(animParams, done);
  else done();
}

function m25SimBall() {
  if (!m25Match || m25Match.busy || m25Match.finished) return;
  m25ApplyBallOutcome(m25ResolveBallCore(false), false);
  m25RenderControls();
  m25UpdateHUD();
}

function m25SimOver() {
  if (!m25Match || m25Match.busy || m25Match.finished) return;
  const m = m25Match;
  const startInn = m.inn;
  const targetBalls = (Math.floor(m.balls / 6) + 1) * 6;
  while (!m.finished && m.inn === startInn && m.balls < targetBalls) {
    m25ApplyBallOutcome(m25ResolveBallCore(true), true);
  }
  const batT = m25GetBatTeamObj();
  m25SetFlash(`⏩ Over completed! ${batT.id} ${m.runs}/${m.wkts} (${Math.floor(m.balls/6)}.${m.balls%6} ov)`, false);
  m25RenderControls();
  m25UpdateHUD();
}

function m25SimCrunchTime() {
  if (!m25Match || m25Match.busy || m25Match.finished) return;
  const m = m25Match;
  const maxInn = m.format === 'TEST' ? 4 : 2;
  const crunchBalls = Math.max(0, m.maxBalls - 30); // Last 5 Overs!
  let guard = 0;
  while (!m.finished && guard < 1500) {
    if (m.inn === maxInn && m.balls >= crunchBalls) break;
    m25ApplyBallOutcome(m25ResolveBallCore(true), true);
    guard++;
  }
  if (!m.finished) {
    const batT = m25GetBatTeamObj();
    const bowlT = m25GetBowlTeamObj();
    if (m25Engine) m25Engine.setTeamKits(batT.id, bowlT.id, m.format);
    const need = Math.max(1, (m.target || 0) - m.runs);
    const left = Math.max(1, m.maxBalls - m.balls);
    m25SetFlash(`🔥 <b>CRUNCH TIME (LAST 5 OVERS)!</b> ${batT.id} need <b>${need} runs off ${left} balls</b>!`, true);
    showToast(`🔥 Crunch Time! ${batT.id} need ${need} off ${left} balls!`);
  }
  m25RenderControls();
  m25UpdateHUD();
}

function m25SimInnings() {
  if (!m25Match || m25Match.busy || m25Match.finished) return;
  const m = m25Match;
  const startInn = m.inn;
  let guard = 0;
  while (!m.finished && m.inn === startInn && guard < 1200) {
    m25ApplyBallOutcome(m25ResolveBallCore(true), true);
    guard++;
  }
  m25RenderControls();
  m25UpdateHUD();
}

function m25SimToEnd() {
  if (!m25Match || m25Match.finished) return;
  let guard = 0;
  while (!m25Match.finished && guard < 3000) {
    m25ApplyBallOutcome(m25ResolveBallCore(true), true);
    guard++;
  }
  m25RenderControls();
  m25UpdateHUD();
}

function m25CommitMatchToSeason() {
  const m = m25Match;
  if (!m || !m.commitToSeason || m.committed || !state.seasonData) return;
  m.committed = true;
  const s = state.seasonData;
  const A = s.table[m.t1.id], B = s.table[m.t2.id];
  if (!A || !B) return;

  const bWins = m.runs >= (m.target || (m.innScores[0] + 1));
  const winner = bWins ? B : A;
  const margin = bWins ? `${10 - m.wkts} wickets` : `${m.innScores[0] - m.runs} runs`;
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

  const inn1 = toStdInn(m.t1.id, m.innScores[0], m.innWkts[0], m.innBalls[0], m.batCards[0], m.bowlCards[0]);
  const inn2 = toStdInn(m.t2.id, m.runs, m.wkts, m.balls, m.batCards[1], m.bowlCards[1]);
  const starBat = [...(bWins ? inn2.batCard : inn1.batCard)].sort((a,b) => b.r - a.r)[0];
  const potm = starBat ? `${starBat.name} (${starBat.r} off ${starBat.b})` : winner.id;
  const oneLiner = `📺 2.5D BROADCAST: ${winner.id} beat ${bWins?A.id:B.id} by ${margin} — POTM: ${potm}.`;

  s.matches.push({
    idx: s.matches.length, label: m.label, venue: m.t1.home.split(' (')[0],
    t1: A.id, s1: inn1.score, t2: B.id, s2: inn2.score,
    winner: winner.id, margin, potm, injury: null, superOver: null, impactNotes: [], oneLiner, inn1, inn2
  });

  if (idx < 70) {
    A.m++; B.m++;
    const ov1 = Math.max(1, m.innBalls[0] / 6);
    const ov2 = Math.max(1, m.balls / 6);
    A.rf += m.innScores[0]; A.of += ov1; A.ra += m.runs; A.oa += ov2;
    B.rf += m.runs; B.of += ov2; B.ra += m.innScores[0]; B.oa += ov1;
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

// ============================================================================
// INTERACTIVE HAWKEYE BALL-TRACKING DRS MODAL
// ============================================================================
function m25OpenDRSModal() {
  if (!m25Match || !m25Match.lastReviewable || m25Match.drsLeft <= 0) {
    showToast('No close dismissal to review or 0 DRS reviews left!');
    return;
  }
  const drs = m25Match.lastReviewable;
  m25Match.drsLeft--;
  m25Match.lastReviewable = null;

  const isOut = (drs.pitching === 'IN-LINE' && drs.impact !== 'OUTSIDE OFF' && drs.wickets === 'HITTING MIDDLE');
  if (!isOut) {
    m25Match.wkts = Math.max(0, m25Match.wkts - 1);
    const batCard = m25Match.batCards[m25Match.inn - 1];
    const prevBat = batCard.find(b => b.name === drs.batter);
    if (prevBat) prevBat.out = false;
  }

  const modal = document.getElementById('m25DrsModal');
  const body = document.getElementById('m25DrsBody');
  if (modal && body) {
    body.innerHTML = `
      <div style="text-align:center;margin-bottom:8px">
        <div style="font-size:11px;color:#94a3b8;font-family:'IBM Plex Mono',monospace">PLAYER REVIEW: <b>${drs.batter}</b> (${drs.type}) • Bowler: ${drs.bowler}</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px;text-align:center;font-family:'IBM Plex Mono',monospace">
        <div style="background:#0f172a;border:1.5px solid #38bdf8;border-radius:5px;padding:8px">
          <div style="font-size:9px;color:#94a3b8">PITCHING</div>
          <div style="font-size:12px;font-weight:800;color:${drs.pitching==='IN-LINE'?'#ef4444':'#10b981'};margin-top:3px">${drs.pitching}</div>
        </div>
        <div style="background:#0f172a;border:1.5px solid #38bdf8;border-radius:5px;padding:8px">
          <div style="font-size:9px;color:#94a3b8">IMPACT</div>
          <div style="font-size:12px;font-weight:800;color:${drs.impact==='IN-LINE'?'#ef4444':'#10b981'};margin-top:3px">${drs.impact}</div>
        </div>
        <div style="background:#0f172a;border:1.5px solid #38bdf8;border-radius:5px;padding:8px">
          <div style="font-size:9px;color:#94a3b8">WICKETS</div>
          <div style="font-size:12px;font-weight:800;color:${drs.wickets==='HITTING MIDDLE'?'#ef4444':'#10b981'};margin-top:3px">${drs.wickets}</div>
        </div>
      </div>
      <div style="padding:10px;border-radius:6px;text-align:center;font-family:'Chakra Petch',sans-serif;font-size:18px;font-weight:700;background:${isOut?'rgba(225,29,72,0.22)':'rgba(16,185,129,0.22)'};border:2px solid ${isOut?'#f43f5e':'#10b981'};color:${isOut?'#fda4af':'#6ee7b7'}">
        ${isOut ? '🔴 THREE REDS — DECISION: OUT STANDS!' : '🟢 BALL MISSING — DECISION OVERTURNED: NOT OUT!'}
      </div>`;
    modal.classList.add('open');
  }
  m25UpdateHUD();
}

function m25UseImpactPlayer() {
  if (!m25Match || m25Match.format !== 'T20') {
    showToast('Impact Player rule is active in IPL T20 matches only!');
    return;
  }
  const idx = (m25Match.inn - 1) % 2;
  if (m25Match.impactUsed[idx]) { showToast('Impact Player already activated for this team!'); return; }
  const teamObj = idx === 0 ? m25Match.t1 : m25Match.t2;
  const imp = teamObj.impact;
  if (!imp) { showToast('No Impact Sub on bench.'); return; }
  m25Match.impactUsed[idx] = true;
  const batCard = m25Match.batCards[m25Match.inn - 1];
  batCard[batCard.length - 1] = {
    id: imp.id, name: imp.name, role: imp.role, ovr: imp.ovr, bat: imp.bat || imp.ovr, sr: imp.sr || 140,
    r: 0, b: 0, f4: 0, s6: 0, out: false, batted: false
  };
  m25SetFlash(`⚡ <b>IMPACT PLAYER ACTIVATED:</b> ${imp.name} (${roleLabel(imp.role)}) enters the match!`, true);
  sfxTrade();
  showToast(`⚡ Impact Sub ${imp.name} Activated!`);
  m25UpdateHUD();
}

function m25RenderControls() {
  const box = document.getElementById('m25DockControls');
  if (!box || !m25Match) return;

  if (m25Match.finished) {
    box.innerHTML = `
      <div style="text-align:center;padding:6px">
        <div class="btn-row" style="margin:0">
          <button class="btn btn-gold" onclick="exit25DArenaFullscreen()">✅ Save &amp; Return</button>
          <button class="btn btn-blue" onclick="start25DMatch()">🔄 Rematch</button>
        </div>
      </div>`;
    return;
  }

  const userBat = m25IsUserBatting();
  const declBtn = (m25Match.format === 'TEST' && userBat && m25Match.inn < 4)
    ? `<button class="btn btn-sm btn-purple" onclick="m25DeclareTestInnings()">📢 Declare</button>`
    : '';

  if (userBat) {
    box.innerHTML = `
      <div class="m25-dock-grid">
        <div>
          <div class="m25-lbl">SHOT DIRECTION (← ↑ →)</div>
          <div class="filter-bar" id="m25DirRow" style="margin:0">
            <button class="chip ${m25Match.shotDir==='OFF'?'active':''}" data-dir="OFF" onclick="m25SetShotDir('OFF')">OFF</button>
            <button class="chip ${m25Match.shotDir==='STRAIGHT'?'active':''}" data-dir="STRAIGHT" onclick="m25SetShotDir('STRAIGHT')">STRAIGHT</button>
            <button class="chip ${m25Match.shotDir==='LEG'?'active':''}" data-dir="LEG" onclick="m25SetShotDir('LEG')">LEG</button>
          </div>
        </div>
        <div>
          <div class="m25-lbl">SHOT TYPE</div>
          <div class="filter-bar" id="m25ShotRow" style="margin:0">
            <button class="chip ${m25Match.shotType==='GAP'?'active':''}" data-tp="GAP" onclick="m25SetShotType('GAP')">GAP</button>
            <button class="chip ${m25Match.shotType==='LOFT'?'active':''}" data-tp="LOFT" onclick="m25SetShotType('LOFT')">LOFT</button>
            <button class="chip ${m25Match.shotType==='SCOOP'?'active':''}" data-tp="SCOOP" onclick="m25SetShotType('SCOOP')">SCOOP</button>
          </div>
        </div>
        <div class="m25-meter-box">
          <div class="m25-lbl">TIMING METER (SPACEBAR)</div>
          <div class="c3d-meter-track"><div class="c3d-meter-needle" id="m25MeterNeedle"></div></div>
        </div>
        <div style="display:flex;gap:6px;align-items:flex-end">
          ${declBtn}
          <button class="btn btn-gold" style="flex:1;padding:11px;font-size:14px" onclick="m25PlayBall()">🏏 HIT SHOT</button>
        </div>
      </div>`;
  } else {
    const pills = M25_DELIVERIES.slice(0, 11);
    box.innerHTML = `
      <div style="margin-bottom:5px">
        <div class="m25-lbl">DELIVERY VARIATIONS (21 PACE &amp; SPIN)</div>
        <div class="filter-bar" id="m25DelivRow" style="margin:0">
          ${pills.map(d => `<button class="chip ${m25Match.deliveryId===d.id?'active':''}" style="padding:4px 8px;font-size:10px" data-del="${d.id}" onclick="m25SelectDelivery('${d.id}')">${d.name}</button>`).join('')}
        </div>
      </div>
      <div class="m25-dock-grid">
        <div>
          <div class="m25-lbl">LENGTH</div>
          <div class="filter-bar" id="m25LenRow" style="margin:0">
            <button class="chip ${m25Match.targetLen==='FULL'?'active':''}" data-len="FULL" onclick="m25SetTargetLen('FULL')">FULL</button>
            <button class="chip ${m25Match.targetLen==='GOOD'?'active':''}" data-len="GOOD" onclick="m25SetTargetLen('GOOD')">GOOD</button>
            <button class="chip ${m25Match.targetLen==='SHORT'?'active':''}" data-len="SHORT" onclick="m25SetTargetLen('SHORT')">SHORT</button>
          </div>
        </div>
        <div>
          <div class="m25-lbl">LINE</div>
          <div class="filter-bar" id="m25LineRow" style="margin:0">
            <button class="chip ${m25Match.targetLine==='OFF'?'active':''}" data-line="OFF" onclick="m25SetTargetLine('OFF')">OFF</button>
            <button class="chip ${m25Match.targetLine==='STUMPS'?'active':''}" data-line="STUMPS" onclick="m25SetTargetLine('STUMPS')">STUMPS</button>
            <button class="chip ${m25Match.targetLine==='LEG'?'active':''}" data-line="LEG" onclick="m25SetTargetLine('LEG')">LEG</button>
          </div>
        </div>
        <div class="m25-meter-box">
          <div class="m25-lbl">PACE / RELEASE METER</div>
          <div class="c3d-meter-track"><div class="c3d-meter-needle" id="m25MeterNeedle"></div></div>
        </div>
        <div style="display:flex;align-items:flex-end">
          <button class="btn btn-gold" style="width:100%;padding:11px;font-size:14px" onclick="m25PlayBall()">🎯 BOWL</button>
        </div>
      </div>`;
  }
}

function m25UpdateHUD() {
  const m = m25Match;
  if (!m) return;
  const batT = m25GetBatTeamObj();
  const kit = getM25TeamKit(batT.id, m.format);
  const batCard = m.batCards[m.inn - 1];
  const bowlCard = m.bowlCards[m.inn - 1];
  const striker = batCard[m.strikerIdx] || batCard[0];
  const nonStriker = batCard[m.nonStrikerIdx] || batCard[1] || striker;
  const bowler = bowlCard[m.bowlerIdx % bowlCard.length];
  const ovStr = `${Math.floor(m.balls / 6)}.${m.balls % 6}`;
  const crr = (m.runs / Math.max(0.16, m.balls / 6)).toFixed(2);

  let rateInfo = `CRR ${crr}`;
  if (m.format === 'TEST') {
    const sess = (m.totalMatchBalls % 540) < 180 ? 'PRE-LUNCH' : (m.totalMatchBalls % 540) < 360 ? 'POST-LUNCH' : 'POST-TEA';
    rateInfo = `DAY ${m.testDay} • ${sess} • INN ${m.inn}/4`;
  } else if (m.inn === 2 && m.target) {
    const need = Math.max(0, m.target - m.runs);
    const bl = Math.max(1, m.maxBalls - m.balls);
    const rrr = ((need / bl) * 6).toFixed(2);
    rateInfo = `Need ${need} off ${bl}b • RRR ${rrr}`;
  }

  const badgeEl = document.getElementById('m25TeamBadge');
  if (badgeEl) {
    badgeEl.style.background = kit.badgeBg;
    badgeEl.style.color = kit.badgeText;
    badgeEl.textContent = batT.id;
  }
  const scoreEl = document.getElementById('m25ScoreText');
  if (scoreEl) {
    scoreEl.innerHTML = `${m.runs}/${m.wkts} <span style="font-size:12px;color:#cbd5e1">(${ovStr}${m.format!=='TEST'?'/'+m.maxOvers:''} ov)</span>`;
  }
  const rateEl = document.getElementById('m25RateText');
  if (rateEl) rateEl.textContent = rateInfo;

  const fmtEl = document.getElementById('m25FormatPill');
  if (fmtEl) fmtEl.textContent = m.format === 'TEST' ? 'TEST' : m.format === 'ODI' ? 'ODI' : 'IPL T20';

  const batLine = document.getElementById('m25BattersLine');
  if (batLine) {
    batLine.innerHTML = `🏏 <b style="color:#facc15">${striker.name}*</b> ${striker.r}(${striker.b}) &nbsp;|&nbsp; ${nonStriker.name} ${nonStriker.r}(${nonStriker.b})`;
  }
  const bowlLine = document.getElementById('m25BowlerLine');
  if (bowlLine) {
    bowlLine.innerHTML = `🎯 <b>${bowler.name}</b> ${bowler.ov}.${bowler.balls}-${bowler.maidens}-${bowler.r}-${bowler.w}`;
  }

  const drsBtn = document.getElementById('btnM25Drs');
  if (drsBtn) drsBtn.disabled = !m.lastReviewable || m.drsLeft <= 0;
}

// Keyboard shortcuts inside 2.5D Broadcast Arena (Arrow keys for shot direction, Spacebar to Hit/Bowl)
document.addEventListener('keydown', (e) => {
  const fsOpen = document.getElementById('m25ArenaFullscreen')?.classList.contains('open');
  if (!fsOpen) return;
  const tag = (e.target?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

  if (e.code === 'ArrowLeft') { e.preventDefault(); m25SetShotDir('OFF'); }
  else if (e.code === 'ArrowUp') { e.preventDefault(); m25SetShotDir('STRAIGHT'); }
  else if (e.code === 'ArrowRight') { e.preventDefault(); m25SetShotDir('LEG'); }
  else if (e.code === 'Space') { e.preventDefault(); m25PlayBall(); }
});
