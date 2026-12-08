// ============================================================================
// THE GAVEL HOUSE — PRO BROADCAST TACTICAL & INTERACTIVE CRICKET MATCH ENGINE
// Inspired by Cricket Captain 2026, Masterstroke, Tonk! Cricket & Cricket Chairman
// Crisp Canvas/SVG Telemetry • Strict GM Control • Pre-Match Setup • 21 Balls •
// Adaptive AI "Read Meter" • Dynamic 11-Fielder Radar • T20, ODI & Test Rules •
// Hawk-Eye DRS • Manhattan, Worm & Wagon Wheel • Zero Toy Sprites
// ============================================================================

const PM_KITS = {
  // IPL Franchises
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
  // 12 ICC Full Member Nations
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

function getPMKit(teamId, format='T20') {
  const base = PM_KITS[teamId] || { primary:'#0284C7', accent:'#FACC15', trim:'#FFFFFF', text:'#FFFFFF' };
  if (format === 'TEST') {
    return {
      primary:'#F8FAFC', accent:'#E2E8F0', trim:base.primary,
      cap:base.primary, text:'#0F172A', badgeBg:base.primary, badgeText:base.text
    };
  }
  return {
    primary:base.primary, accent:base.accent, trim:base.trim || base.accent,
    cap:base.primary, text:base.text, badgeBg:base.primary, badgeText:base.text
  };
}

// 21 Realistic Deliveries (12 Pace + 9 Spin)
const PM_DELIVERIES = [
  // Pace (12)
  { id:'OUTSWING',  cat:'PACE', name:'Outswinger',       spd:139, swing:0.76, seam:0.15, spin:0,     bounce:1.00, minBallOv:0 },
  { id:'INSWING',   cat:'PACE', name:'Inswinger',        spd:140, swing:-0.76,seam:0.15, spin:0,     bounce:1.00, minBallOv:0 },
  { id:'REVERSE',   cat:'PACE', name:'Reverse Swing',    spd:145, swing:-0.94,seam:0.24, spin:0,     bounce:0.95, minBallOv:12, reverse:true },
  { id:'OFFCUT',    cat:'PACE', name:'Off-Cutter',       spd:121, swing:0.00, seam:-0.60,spin:0,     bounce:0.92, minBallOv:0 },
  { id:'LEGCUT',    cat:'PACE', name:'Leg-Cutter',       spd:120, swing:0.00, seam:0.60, spin:0,     bounce:0.92, minBallOv:0 },
  { id:'KNUCKLE',   cat:'PACE', name:'Knuckleball',      spd:109, swing:0.05, seam:0.18, spin:0,     bounce:0.76, minBallOv:0 },
  { id:'SLOWER_B',  cat:'PACE', name:'Slow Bouncer',     spd:112, swing:0.00, seam:0.12, spin:0,     bounce:1.36, minBallOv:0 },
  { id:'YORKER',    cat:'PACE', name:'Toe-Crush Yorker', spd:147, swing:0.12, seam:0.06, spin:0,     bounce:0.44, minBallOv:0 },
  { id:'BOUNCER',   cat:'PACE', name:'Bouncer',          spd:145, swing:0.00, seam:0.10, spin:0,     bounce:1.54, minBallOv:0 },
  { id:'WOBBLE',    cat:'PACE', name:'Wobble Seam',      spd:141, swing:0.12, seam:0.66, spin:0,     bounce:1.10, minBallOv:0 },
  { id:'SLOWER_P',  cat:'PACE', name:'Slower Ball',      spd:114, swing:0.08, seam:0.12, spin:0,     bounce:0.86, minBallOv:0 },
  { id:'EXPRESS',   cat:'PACE', name:'Express Pace',     spd:149, swing:0.05, seam:0.14, spin:0,     bounce:1.12, minBallOv:0 },
  // Spin (9)
  { id:'OFFBREAK',  cat:'SPIN', name:'Off-Break',        spd:88,  swing:0.00, seam:0.00, spin:-0.78, bounce:0.96, minBallOv:0 },
  { id:'ARMBALL',   cat:'SPIN', name:'Arm Ball',         spd:96,  swing:0.24, seam:0.00, spin:-0.10, bounce:0.90, minBallOv:0 },
  { id:'DOOSRA',    cat:'SPIN', name:'Doosra',           spd:89,  swing:0.00, seam:0.00, spin:0.78,  bounce:0.95, minBallOv:0 },
  { id:'CARROM',    cat:'SPIN', name:'Carrom Ball',      spd:92,  swing:0.00, seam:0.00, spin:0.74,  bounce:0.94, minBallOv:0 },
  { id:'LEGBREAK',  cat:'SPIN', name:'Leg-Break',        spd:86,  swing:0.00, seam:0.00, spin:0.84,  bounce:1.04, minBallOv:0 },
  { id:'GOOGLY',    cat:'SPIN', name:'Googly',           spd:85,  swing:0.00, seam:0.00, spin:-0.82, bounce:0.98, minBallOv:0 },
  { id:'FLIPPER',   cat:'SPIN', name:'Flipper',          spd:94,  swing:0.00, seam:0.00, spin:0.10,  bounce:0.68, minBallOv:0 },
  { id:'SLIDER',    cat:'SPIN', name:'Slider',           spd:95,  swing:0.00, seam:0.00, spin:0.20,  bounce:0.84, minBallOv:0 },
  { id:'TOPSPIN',   cat:'SPIN', name:'Top-Spinner',      spd:90,  swing:0.00, seam:0.00, spin:0.05,  bounce:1.28, minBallOv:0 }
];

// 11 Fielder Slots with named cricket positions (normalized x: -1..1, y: -1..1)
const PM_FIELD_POSITIONS = [
  { key:'SLIP',   label:'1st Slip',    x:-0.14, y:0.34 },
  { key:'GULLY',  label:'Gully',       x:-0.26, y:0.30 },
  { key:'POINT',  label:'Point',       x:-0.48, y:0.22 },
  { key:'COVER',  label:'Cover',       x:-0.52, y:0.04 },
  { key:'XCOV',   label:'Deep X-Cov',  x:-0.78, y:-0.32 },
  { key:'LOFF',   label:'Long-Off',    x:-0.34, y:-0.78 },
  { key:'LON',    label:'Long-On',     x:0.34,  y:-0.78 },
  { key:'DMID',   label:'Deep Mid-Wk', x:0.82,  y:-0.18 },
  { key:'SQLEG',  label:'Square Leg',  x:0.56,  y:0.18 },
  { key:'FLEG',   label:'Fine Leg',    x:0.38,  y:0.68 },
  { key:'THIRD',  label:'Third Man',   x:-0.42, y:0.68 }
];

const PM_FIELD_PRESETS = {
  PP_ATTACK: {
    SLIP:[-0.12,0.34], GULLY:[-0.24,0.28], POINT:[-0.36,0.18], COVER:[-0.38,0.02],
    XCOV:[-0.44,-0.22], LOFF:[-0.34,-0.42], LON:[0.34,-0.42], DMID:[0.44,-0.16],
    SQLEG:[0.38,0.16], FLEG:[0.24,0.44], THIRD:[-0.26,0.44]
  },
  BALANCED: {
    SLIP:[-0.14,0.34], GULLY:[-0.28,0.26], POINT:[-0.54,0.18], COVER:[-0.56,0.02],
    XCOV:[-0.78,-0.34], LOFF:[-0.34,-0.78], LON:[0.34,-0.78], DMID:[0.82,-0.18],
    SQLEG:[0.56,0.18], FLEG:[0.34,0.72], THIRD:[-0.36,0.72]
  },
  SPIN_TRAP: {
    SLIP:[-0.10,0.32], GULLY:[-0.22,0.24], POINT:[-0.38,0.14], COVER:[-0.42,-0.02],
    XCOV:[-0.78,-0.38], LOFF:[-0.36,-0.80], LON:[0.36,-0.80], DMID:[0.84,-0.22],
    SQLEG:[0.34,0.14], FLEG:[0.38,0.74], THIRD:[-0.40,0.74]
  },
  DEATH_UMBRELLA: {
    SLIP:[-0.22,0.44], GULLY:[-0.42,0.34], POINT:[-0.76,0.26], COVER:[-0.82,-0.04],
    XCOV:[-0.82,-0.48], LOFF:[-0.36,-0.84], LON:[0.36,-0.84], DMID:[0.86,-0.26],
    SQLEG:[0.74,0.24], FLEG:[0.38,0.82], THIRD:[-0.40,0.82]
  }
};

// ============================================================================
// TELEMETRY CANVAS RENDERERS: STADIUM RADAR, INTERACTIVE PITCH MAP,
// MANHATTAN, WORM & WAGON WHEEL
// ============================================================================
class TacticalBroadcastCanvas {
  constructor(radarCvs, pitchCvs, manCvs, wormCvs, wagonCvs) {
    this.rCvs = radarCvs; this.rCtx = radarCvs ? radarCvs.getContext('2d') : null;
    this.pCvs = pitchCvs; this.pCtx = pitchCvs ? pitchCvs.getContext('2d') : null;
    this.mCvs = manCvs;   this.mCtx = manCvs ? manCvs.getContext('2d') : null;
    this.wCvs = wormCvs;  this.wCtx = wormCvs ? wormCvs.getContext('2d') : null;
    this.gCvs = wagonCvs; this.gCtx = wagonCvs ? wagonCvs.getContext('2d') : null;

    this.batKit = getPMKit('SRH', 'T20');
    this.bowlKit = getPMKit('MI', 'T20');
    this.ballColor = '#FFFFFF';
    this.pitchType = 'FLAT';
    this.wearPct = 0.05;
    this.fieldCoords = PM_FIELD_POSITIONS.map(p => ({ ...p }));
    this.targetSpot = { x: 0.0, y: 0.62 }; // normalized on pitch map (x: -1..1, y: 0..1)
    this.pitchDots = [];
    this.wagonShots = [];
    this.overBars = []; // [{ ov, r1, w1, r2, w2 }]
    this.ballPos = { x: 0, y: -0.25, z: 0, visible: false };
    this.ballTrail = [];
    this.shotArc = null;
    this.bailsPop = 0;
    this.shake = 0;
    this.activeAnim = null;

    this._onResize = () => this.resizeAll();
    window.addEventListener('resize', this._onResize);
    if (typeof ResizeObserver !== 'undefined' && radarCvs && radarCvs.parentElement) {
      this._ro = new ResizeObserver(() => this.resizeAll());
      this._ro.observe(radarCvs.parentElement);
    }
    this.resizeAll();
    this.startLoop();
  }

  fitHiDPI(cvs) {
    if (!cvs || !cvs.parentElement) return { w: 280, h: 180 };
    const r = cvs.getBoundingClientRect();
    const w = Math.max(140, Math.floor(r.width || cvs.parentElement.clientWidth || 300));
    const h = Math.max(110, Math.floor(r.height || cvs.parentElement.clientHeight || 180));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (cvs.width !== Math.floor(w * dpr) || cvs.height !== Math.floor(h * dpr)) {
      cvs.width = Math.floor(w * dpr);
      cvs.height = Math.floor(h * dpr);
    }
    const ctx = cvs.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w, h };
  }

  resizeAll() {
    this.rDim = this.fitHiDPI(this.rCvs);
    this.pDim = this.fitHiDPI(this.pCvs);
    this.mDim = this.fitHiDPI(this.mCvs);
    this.wDim = this.fitHiDPI(this.wCvs);
    this.gDim = this.fitHiDPI(this.gCvs);
    this.redrawStatic();
  }

  redrawStatic() {
    this.drawRadar();
    this.drawPitchMap();
    this.drawManhattan();
    this.drawWorm();
    this.drawWagonWheel();
  }

  applyFieldPreset(presetKey) {
    const map = PM_FIELD_PRESETS[presetKey] || PM_FIELD_PRESETS.BALANCED;
    this.fieldCoords.forEach(f => {
      const pt = map[f.key];
      if (pt) { f.x = pt[0]; f.y = pt[1]; }
    });
    this.drawRadar();
  }

  toggleFielderSlot(key) {
    const f = this.fieldCoords.find(item => item.key === key);
    if (!f) return;
    // Toggle between inner ring (~0.36 radius) and deep boundary (~0.80 radius)
    const dist = Math.hypot(f.x, f.y);
    const targetR = dist > 0.56 ? 0.36 : 0.80;
    const ang = Math.atan2(f.y, f.x);
    f.x = Math.max(-0.90, Math.min(0.90, Math.cos(ang) * targetR));
    f.y = Math.max(-0.90, Math.min(0.90, Math.sin(ang) * targetR));
    this.drawRadar();
    return f;
  }

  projRadar(nx, ny, z=0) {
    const { w, h } = this.rDim || { w: 420, h: 320 };
    const cx = w * 0.5, cy = h * 0.53;
    const scale = 1 + ny * 0.14;
    const rx = w * 0.42 * scale;
    const ry = h * 0.38;
    return { sx: cx + nx * rx, sy: cy + ny * ry - z, s: scale };
  }

  drawRadar() {
    if (!this.rCtx || !this.rDim) return;
    const ctx = this.rCtx;
    const { w, h } = this.rDim;
    ctx.clearRect(0, 0, w, h);

    // Midnight stadium surround + subtle floodlight glow
    ctx.fillStyle = '#050914';
    ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.12, 10, w * 0.5, h * 0.5, w * 0.65);
    glow.addColorStop(0, 'rgba(254,249,195,0.14)');
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5, cy = h * 0.53;
    const rx = w * 0.44, ry = h * 0.40;

    // Stadium tiers
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 1.09, ry * 1.11, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#0d1528';
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Mowed outfield
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#15803d';
    ctx.fill();
    ctx.clip();

    for (let i = 0; i < 12; i++) {
      if (i % 2 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.045)';
        ctx.fillRect(cx - rx, (cy - ry) + i * (ry * 2 / 12), rx * 2, ry * 2 / 12);
      }
    }
    // 30-yard circle
    ctx.beginPath();
    ctx.setLineDash([5, 5]);
    ctx.ellipse(cx, cy, rx * 0.48, ry * 0.48, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.setLineDash([]);

    // Boundary rope
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.96, ry * 0.96, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.restore();

    // Pitch strip
    const pTL = this.projRadar(-0.045, -0.26);
    const pTR = this.projRadar(0.045, -0.26);
    const pBR = this.projRadar(0.055, 0.26);
    const pBL = this.projRadar(-0.055, 0.26);
    ctx.beginPath();
    ctx.moveTo(pTL.sx, pTL.sy); ctx.lineTo(pTR.sx, pTR.sy); ctx.lineTo(pBR.sx, pBR.sy); ctx.lineTo(pBL.sx, pBL.sy);
    ctx.closePath();
    ctx.fillStyle = this.pitchType === 'GREEN' ? '#9cb578' : this.pitchType === 'DRY' ? '#c5965c' : '#d6b483';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Stumps & flying bails
    const sTop = this.projRadar(0, -0.24);
    const sBot = this.projRadar(0, 0.24);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sTop.sx - 4, sTop.sy - 7, 8, 7);
    ctx.fillRect(sBot.sx - 4, sBot.sy - 9, 8, 9);
    if (this.bailsPop > 0) {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(sBot.sx - 8 - this.bailsPop * 10, sBot.sy - 14 - Math.sin(this.bailsPop * Math.PI) * 12, 5, 2.5);
      ctx.fillRect(sBot.sx + 4 + this.bailsPop * 10, sBot.sy - 14 - Math.sin(this.bailsPop * Math.PI) * 12, 5, 2.5);
    }

    // Batter & Bowler markers in kit colors
    const batPt = this.projRadar(-0.02, 0.21);
    const bowlPt = this.projRadar(0.02, -0.34);
    const drawMarker = (pt, kit, label) => {
      ctx.beginPath();
      ctx.arc(pt.sx, pt.sy, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = kit.primary;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = kit.trim;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8.5px monospace';
      ctx.fillText(label, pt.sx - 6, pt.sy - 9);
    };
    drawMarker(batPt, this.batKit, 'BAT');
    drawMarker(bowlPt, this.bowlKit, 'BWL');

    // 11 Fielders in Bowling Kit Colors
    this.fieldCoords.forEach(f => {
      const fp = this.projRadar(f.x, f.y);
      ctx.beginPath();
      ctx.arc(fp.sx, fp.sy, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = this.bowlKit.primary;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = this.bowlKit.trim;
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 7.5px monospace';
      ctx.fillText(f.label.split(' ').pop(), fp.sx + 7, fp.sy + 3);
    });

    // Shot Arc or Ball Trail
    if (this.shotArc && this.shotArc.pts.length > 1) {
      const maxI = Math.max(1, Math.floor(this.shotArc.pts.length * this.shotArc.prog));
      // Ground shadow
      ctx.beginPath();
      for (let i = 0; i < maxI; i++) {
        const g = this.projRadar(this.shotArc.pts[i].x, this.shotArc.pts[i].y, 0);
        if (i === 0) ctx.moveTo(g.sx, g.sy); else ctx.lineTo(g.sx, g.sy);
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Glowing golden-orange parabolic trajectory arc
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < maxI; i++) {
        const a = this.projRadar(this.shotArc.pts[i].x, this.shotArc.pts[i].y, this.shotArc.pts[i].z);
        if (i === 0) ctx.moveTo(a.sx, a.sy); else ctx.lineTo(a.sx, a.sy);
      }
      ctx.strokeStyle = this.shotArc.runs === 6 ? '#facc15' : '#fb923c';
      ctx.lineWidth = 3.2;
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.restore();
    }

    if (this.ballPos.visible) {
      const bp = this.projRadar(this.ballPos.x, this.ballPos.y, this.ballPos.z);
      ctx.beginPath();
      ctx.arc(bp.sx, bp.sy, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = this.ballColor;
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Clickable 2D Pitch Map (set length & line directly by clicking!)
  drawPitchMap() {
    if (!this.pCtx || !this.pDim) return;
    const ctx = this.pCtx;
    const { w, h } = this.pDim;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#080e1c';
    ctx.fillRect(0, 0, w, h);

    const px = w * 0.24, py = h * 0.08, pw = w * 0.52, ph = h * 0.84;
    ctx.fillStyle = this.pitchType === 'GREEN' ? '#9eb678' : this.pitchType === 'DRY' ? '#c5965c' : '#d6b483';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px, py, pw, ph);

    // Length bands: Bouncer/Short (top), Good (mid), Full/Yorker (bottom)
    [0.24, 0.54, 0.78].forEach(f => {
      const yLine = py + ph * f;
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(15,23,42,0.45)';
      ctx.beginPath(); ctx.moveTo(px, yLine); ctx.lineTo(px + pw, yLine); ctx.stroke();
      ctx.setLineDash([]);
    });

    ctx.fillStyle = 'rgba(15,23,42,0.75)';
    ctx.font = 'bold 8px monospace';
    ctx.fillText('SHORT/BNC', px + 3, py + ph * 0.16);
    ctx.fillText('GOOD', px + 3, py + ph * 0.42);
    ctx.fillText('FULL', px + 3, py + ph * 0.68);
    ctx.fillText('YORKER', px + 3, py + ph * 0.89);

    // Cracks from progressive wear
    const cracks = Math.floor(this.wearPct * 14);
    ctx.strokeStyle = 'rgba(59,47,47,0.6)';
    for (let i = 0; i < cracks; i++) {
      const cx = px + pw * (0.2 + ((i * 29) % 60) * 0.01);
      const cy = py + ph * (0.15 + ((i * 37) % 70) * 0.01);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 3, cy + 8); ctx.stroke();
    }

    // Past bounce dots (red = wicket, gold = 4/6, blue = dot/single)
    this.pitchDots.forEach(d => {
      const dx = px + pw * (0.5 + d.nx * 0.42);
      const dy = py + ph * Math.max(0.06, Math.min(0.94, d.ny));
      ctx.beginPath();
      ctx.arc(dx, dy, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = d.isWkt ? '#f43f5e' : (d.runs >= 4 ? '#facc15' : '#38bdf8');
      ctx.fill();
    });

    // Selected Target Crosshair
    const tx = px + pw * (0.5 + this.targetSpot.x * 0.42);
    const ty = py + ph * Math.max(0.08, Math.min(0.92, this.targetSpot.y));
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(tx, ty, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(tx, ty, 2.5, 0, Math.PI * 2); ctx.fill();
  }

  drawManhattan() {
    if (!this.mCtx || !this.mDim) return;
    const ctx = this.mCtx; const { w, h } = this.mDim;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#080e1c'; ctx.fillRect(0, 0, w, h);
    const bars = this.overBars;
    if (!bars.length) {
      ctx.fillStyle = '#94a3b8'; ctx.font = '11px monospace';
      ctx.fillText('Manhattan Over-by-Over Bars populate as overs are bowled...', 12, h * 0.5);
      return;
    }
    const maxR = Math.max(12, ...bars.map(b => Math.max(b.r1 || 0, b.r2 || 0)));
    const padL = 24, padB = 18, padT = 10;
    const plotW = w - padL - 10, plotH = h - padT - padB;
    const bw = Math.max(4, plotW / bars.length - 2);
    bars.forEach((b, i) => {
      const x = padL + i * (plotW / bars.length);
      const val = b.r2 !== undefined ? b.r2 : b.r1;
      const bh = Math.max(3, (val / maxR) * plotH);
      ctx.fillStyle = b.w2 > 0 || b.w1 > 0 ? '#f43f5e' : '#facc15';
      ctx.fillRect(x, padT + plotH - bh, bw, bh);
      if (i % 2 === 0 || bars.length <= 12) {
        ctx.fillStyle = '#94a3b8'; ctx.font = '8px monospace';
        ctx.fillText(String(b.ov), x, h - 5);
      }
    });
  }

  drawWorm() {
    if (!this.wCtx || !this.wDim) return;
    const ctx = this.wCtx; const { w, h } = this.wDim;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#080e1c'; ctx.fillRect(0, 0, w, h);
    const bars = this.overBars;
    if (!bars.length) {
      ctx.fillStyle = '#94a3b8'; ctx.font = '11px monospace';
      ctx.fillText('Cumulative Run Worm compares Innings 1 vs Innings 2...', 12, h * 0.5);
      return;
    }
    let c1 = 0, c2 = 0;
    const s1 = [], s2 = [];
    bars.forEach(b => {
      c1 += (b.r1 || 0); s1.push(c1);
      if (b.r2 !== undefined) { c2 += b.r2; s2.push(c2); }
    });
    const maxY = Math.max(40, c1, c2);
    const padL = 32, padB = 18, padT = 10;
    const pw = w - padL - 10, ph = h - padT - padB;

    const plotLine = (arr, color) => {
      if (!arr.length) return;
      ctx.beginPath();
      arr.forEach((v, i) => {
        const x = padL + (i / Math.max(1, arr.length - 1)) * pw;
        const y = padT + ph - (v / maxY) * ph;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = color; ctx.lineWidth = 2.4; ctx.stroke();
    };
    plotLine(s1, '#38bdf8');
    plotLine(s2, '#facc15');
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 9px monospace'; ctx.fillText(`Inn1: ${c1}`, padL, 12);
    if (s2.length) { ctx.fillStyle = '#facc15'; ctx.fillText(`Inn2: ${c2}`, padL + 74, 12); }
  }

  drawWagonWheel() {
    if (!this.gCtx || !this.gDim) return;
    const ctx = this.gCtx; const { w, h } = this.gDim;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#080e1c'; ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5, cy = h * 0.5;
    const r = Math.min(w, h) * 0.42;

    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#14532d'; ctx.fill();
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 1.6; ctx.stroke();

    ctx.beginPath(); ctx.setLineDash([3, 3]);
    ctx.arc(cx, cy, r * 0.48, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.stroke(); ctx.setLineDash([]);

    ctx.fillStyle = '#d6b483';
    ctx.fillRect(cx - 2.5, cy - r * 0.22, 5, r * 0.44);

    const originY = cy + r * 0.14;
    this.wagonShots.forEach(sh => {
      const ex = cx + Math.sin(sh.angleRad) * (r * sh.distNorm);
      const ey = originY - Math.cos(sh.angleRad) * (r * sh.distNorm);
      ctx.beginPath(); ctx.moveTo(cx, originY); ctx.lineTo(ex, ey);
      ctx.strokeStyle = sh.runs === 6 ? '#facc15' : sh.runs === 4 ? '#fb923c' : '#34d399';
      ctx.lineWidth = sh.runs >= 4 ? 2.2 : 1.3;
      ctx.stroke();
    });
  }

  animateDelivery(params, onComplete) {
    this.bailsPop = 0;
    this.ballTrail = [];
    this.shotArc = null;
    this.ballPos.visible = true;
    this.activeAnim = { ...params, phase: 'FLIGHT', t: 0, onComplete };
  }

  startLoop() {
    let last = performance.now();
    const tick = (now) => {
      requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const d = this.activeAnim;
      if (d) {
        d.t += dt;
        if (d.phase === 'FLIGHT') {
          const dur = d.isSpin ? 0.52 : 0.38;
          const p = Math.min(1, d.t / dur);
          const sy = -0.25, ey = 0.23;
          const y = sy + (ey - sy) * p;
          const bFrac = Math.max(0.2, Math.min(0.85, (d.bounceNy - sy) / (ey - sy)));
          let x = d.lineX * 0.12 + Math.sin(p * Math.PI) * (d.swing || 0) * 0.04;
          let z;
          if (p < bFrac) {
            const lp = p / bFrac;
            z = 16 * (1 - lp * lp) + 1;
          } else {
            const ap = (p - bFrac) / Math.max(0.05, 1 - bFrac);
            x += ap * ((d.spin || 0) * 0.05 + (d.seam || 0) * 0.03);
            z = 1 + Math.sin(ap * Math.PI * 0.85) * 10 * (d.bounce || 1.0);
          }
          this.ballPos = { x, y, z, visible: true };
          this.ballTrail.push({ x, y, z });
          if (this.ballTrail.length > 22) this.ballTrail.shift();

          if (p >= 1) {
            this.pitchDots.push({ nx: d.lineX, ny: d.targetSpotY, runs: d.runs, isWkt: d.isBowled || d.isCaught });
            if (this.pitchDots.length > 45) this.pitchDots.shift();
            this.drawPitchMap();

            if (d.isBowled) {
              this.bailsPop = 1;
              this.shake = 0.32;
              d.phase = 'DONE'; d.t = 0;
            } else if (d.runs > 0 || d.isCaught) {
              d.phase = 'ARC'; d.t = 0;
              const dist = d.isCaught ? 0.50 : d.shotDistNorm;
              const endX = Math.sin(d.shotAngleRad) * dist;
              const endY = 0.22 - Math.cos(d.shotAngleRad) * dist;
              const peakZ = d.runs === 6 ? 56 : d.isCaught ? 38 : d.isLofted ? 26 : 4;
              const pts = [];
              for (let i = 0; i <= 20; i++) {
                const t = i / 20;
                pts.push({ x: endX * t, y: 0.22 * (1 - t) + endY * t, z: Math.sin(t * Math.PI) * peakZ });
              }
              this.shotArc = { pts, prog: 0, runs: d.runs, isLofted: d.isLofted };
              if (d.runs >= 4) this.shake = 0.25;
              this.wagonShots.push({ angleRad: d.shotAngleRad, distNorm: dist, runs: d.runs });
              if (this.wagonShots.length > 45) this.wagonShots.shift();
              this.drawWagonWheel();
            } else {
              d.phase = 'DONE'; d.t = 0;
            }
          }
        } else if (d.phase === 'ARC') {
          const dur = d.runs === 6 ? 0.72 : 0.52;
          const p = Math.min(1, d.t / dur);
          if (this.shotArc) {
            this.shotArc.prog = p;
            const pt = this.shotArc.pts[Math.min(this.shotArc.pts.length - 1, Math.floor(p * (this.shotArc.pts.length - 1)))];
            this.ballPos = { x: pt.x, y: pt.y, z: pt.z, visible: true };
          }
          if (p >= 1) { d.phase = 'DONE'; d.t = 0; }
        } else if (d.phase === 'DONE') {
          if (d.t > 0.22) {
            const cb = d.onComplete;
            this.activeAnim = null;
            if (cb) cb();
          }
        }
      }

      if (this.shake > 0) this.shake -= dt;
      this.drawRadar();
    };
    requestAnimationFrame(tick);
  }
}

// ============================================================================
// PRO MATCH CONTROLLER (PRE-MATCH SETUP • STRICT GM CONTROL • T20/ODI/TEST •
// HAWKEYE DRS • TABS: RADAR & PITCH | SCORECARD | CHARTS | MATCHUP & PITCH)
// ============================================================================
let pmCanvas = null;
let pmMatch = null;
let pmSetupDraft = null;
let pmMeterRaf = null;
let pmMeterVal = 50;
let pmMeterDir = 1;

function populateProMatchSelectors() {
  const s1 = document.getElementById('pmTeam1Sel');
  const s2 = document.getElementById('pmTeam2Sel');
  if (!s1 || !s2 || s1.options.length > 0) return;

  const g1A = document.createElement('optgroup'); g1A.label = 'IPL Franchises';
  const g1B = document.createElement('optgroup'); g1B.label = 'IPL Franchises';
  if (typeof TEAMS_META !== 'undefined') {
    TEAMS_META.forEach((t, i) => {
      g1A.appendChild(new Option(`${t.id} — ${t.name}`, `IPL:${t.id}`, i === 4, i === 4));
      g1B.appendChild(new Option(`${t.id} — ${t.name}`, `IPL:${t.id}`, i === 1, i === 1));
    });
  }
  s1.appendChild(g1A); s2.appendChild(g1B);

  const g2A = document.createElement('optgroup'); g2A.label = 'ICC Full Member Nations (12)';
  const g2B = document.createElement('optgroup'); g2B.label = 'ICC Full Member Nations (12)';
  if (typeof INTL_TEAMS_DATA !== 'undefined') {
    INTL_TEAMS_DATA.forEach(t => {
      g2A.appendChild(new Option(`🌍 ${t.id} — ${t.name}`, `INTL:${t.id}`));
      g2B.appendChild(new Option(`🌍 ${t.id} — ${t.name}`, `INTL:${t.id}`));
    });
  }
  s1.appendChild(g2A); s2.appendChild(g2B);
}

function resolvePMSquad(code) {
  if (code.startsWith('INTL:')) {
    const id = code.slice(5);
    const ic = typeof ensureIntlCareerState === 'function' ? ensureIntlCareerState() : null;
    const tm = ic ? ic.teams.find(x => x.id === id) : null;
    if (tm) {
      const xi = tm.xiIds.map(pid => tm.squad.find(p => p.id === pid)).filter(Boolean);
      return { id: tm.id, name: tm.name, home: tm.home, xi, impact: null };
    }
  }
  const id = code.startsWith('IPL:') ? code.slice(4) : code;
  const t = state.teams.find(x => x.id === id) || state.teams[0];
  const xii = (t.squad.length >= 11) ? computePlayingXII(t, t.home) : { xi: state.players.slice(0, 11), impact: state.players[11] };
  return { id: t.id, name: t.name, home: t.home, xi: xii.xi, impact: xii.impact };
}

function detectPitchProfile(venue='') {
  const v = venue.toLowerCase();
  if (v.includes('chepauk') || v.includes('ekana') || v.includes('jaipur') || v.includes('mirpur')) return 'DRY';
  if (v.includes('mullanpur') || v.includes('wankhede') || v.includes('ahmedabad') || v.includes('malahide')) return 'GREEN';
  if (v.includes('chinnaswamy') || v.includes('uppal') || v.includes('lahore')) return 'FLAT';
  return 'STICKY';
}

function openPreMatchSetupModal(t1Id='SRH', t2Id='MI', format='T20', label='IPL Match', commitToSeason=false, fixtureIdx=null) {
  populateProMatchSelectors();
  const s1 = document.getElementById('pmTeam1Sel');
  const s2 = document.getElementById('pmTeam2Sel');
  const fmtSel = document.getElementById('pmFormatSel');
  if (s1) s1.value = t1Id.includes(':') ? t1Id : `IPL:${t1Id}`;
  if (s2) s2.value = t2Id.includes(':') ? t2Id : `IPL:${t2Id}`;
  if (fmtSel) fmtSel.value = format;

  const homeObj = state.teams.find(x => x.id === (t1Id.includes(':') ? t1Id.split(':')[1] : t1Id));
  pmSetupDraft = {
    label: label || `${t1Id} vs ${t2Id}`,
    commitToSeason,
    fixtureIdx,
    pitchType: detectPitchProfile(homeObj ? homeObj.home : ''),
    overcast: Math.random() < 0.35,
    dewFactor: format === 'TEST' ? 'None' : (Math.random() < 0.5 ? 'Moderate Night Dew' : 'Heavy Evening Dew'),
    tossChoice: 'HEADS',
    tossWinnerId: null,
    batFirstSide: 'TEAM1'
  };
  pmRollToss(true);
  document.getElementById('pmSetupModal')?.classList.add('open');
}

function pmRollToss(silent=false) {
  if (!pmSetupDraft) return;
  const c1 = document.getElementById('pmTeam1Sel')?.value || 'IPL:SRH';
  const c2 = document.getElementById('pmTeam2Sel')?.value || 'IPL:MI';
  const t1 = resolvePMSquad(c1);
  const t2 = resolvePMSquad(c2);
  const wonByT1 = Math.random() < 0.5;
  pmSetupDraft.tossWinnerId = wonByT1 ? t1.id : t2.id;
  pmSetupDraft.batFirstSide = wonByT1 ? 'TEAM1' : 'TEAM2';
  const el = document.getElementById('pmSetupTossResult');
  if (el) {
    const batFirstName = wonByT1 ? t1.id : t2.id;
    el.innerHTML = `🪙 <b>${pmSetupDraft.tossWinnerId}</b> won the toss and elected to bat first (<b>${batFirstName}</b> batting Innings 1).`;
  }
  if (!silent) beep(720, 0.06, 'triangle', 0.09);
}

function pmToggleBatFirst() {
  if (!pmSetupDraft) return;
  pmSetupDraft.batFirstSide = pmSetupDraft.batFirstSide === 'TEAM1' ? 'TEAM2' : 'TEAM1';
  const c1 = document.getElementById('pmTeam1Sel')?.value || 'IPL:SRH';
  const c2 = document.getElementById('pmTeam2Sel')?.value || 'IPL:MI';
  const t1 = resolvePMSquad(c1);
  const t2 = resolvePMSquad(c2);
  const el = document.getElementById('pmSetupTossResult');
  if (el) {
    const batFirstId = pmSetupDraft.batFirstSide === 'TEAM1' ? t1.id : t2.id;
    el.innerHTML = `🪙 Toss Winner: <b>${pmSetupDraft.tossWinnerId || t1.id}</b> • Batting 1st: <b>${batFirstId}</b>.`;
  }
}

function launchSeasonFixtureInProEngine(t1Id, t2Id, format='T20', label='Season Match', commitToSeason=true, fixtureIdx=null) {
  openPreMatchSetupModal(`IPL:${t1Id}`, `IPL:${t2Id}`, format, label, commitToSeason, fixtureIdx);
  startProMatchFromSetup();
}

function startProMatchFromSetup() {
  populateProMatchSelectors();
  document.getElementById('pmSetupModal')?.classList.remove('open');

  const c1 = document.getElementById('pmTeam1Sel')?.value || 'IPL:SRH';
  const c2 = document.getElementById('pmTeam2Sel')?.value || 'IPL:MI';
  if (c1 === c2) { showToast('Please pick two different teams!'); return; }

  const format = document.getElementById('pmFormatSel')?.value || 'T20';
  const pitchType = document.getElementById('pmPitchSel')?.value || (pmSetupDraft && pmSetupDraft.pitchType) || 'FLAT';
  const overcast = document.getElementById('pmOvercastSel')?.value === 'YES';
  const dewFactor = document.getElementById('pmDewSel')?.value || 'Moderate Night Dew';
  const batFirstSide = pmSetupDraft ? pmSetupDraft.batFirstSide : 'TEAM1';

  const rawA = resolvePMSquad(c1);
  const rawB = resolvePMSquad(c2);
  const t1 = batFirstSide === 'TEAM1' ? rawA : rawB;
  const t2 = batFirstSide === 'TEAM1' ? rawB : rawA;

  const maxOvers = format === 'ODI' ? 50 : format === 'TEST' ? 90 : 20;
  const maxBowlerOv = format === 'ODI' ? 10 : format === 'TEST' ? 99 : 4;

  const makeBatCard = (xi) => xi.map((p, idx) => ({
    id: p.id, name: p.name, role: p.role, ovr: p.ovr || 78,
    bat: p.bat || p.ovr || 78, sr: p.sr || 138, phase: p.phase || roleLabel(p.role),
    r: 0, b: 0, f4: 0, s6: 0, out: false, dismissal: 'not out', batted: idx < 2, settled: idx < 2 ? 45 : 10
  }));
  const makeBowlCard = (xi) => {
    const bw = xi.filter(p => p.role === 'BW' || p.role === 'AR');
    return (bw.length >= 4 ? bw : xi).slice(0, 6).map(p => ({
      id: p.id, name: p.name, ovr: p.ovr || 78, bowl: p.bowl || p.ovr || 78,
      isSpin: isSpinner(p), ov: 0, balls: 0, maidens: 0, curOvRuns: 0, dots: 0, r: 0, w: 0, stamina: 100
    }));
  };

  // Strict GM determination: if user is GM of one of the teams, lock userTeam to that franchise!
  const gmId = state.humanTeamId || '';
  const initialControl = (gmId === t1.id) ? 'BAT' : (gmId === t2.id) ? 'BOWL' : 'BAT';

  pmMatch = {
    label: (pmSetupDraft && pmSetupDraft.label) || `${t1.id} vs ${t2.id}`,
    commitToSeason: Boolean(pmSetupDraft && pmSetupDraft.commitToSeason),
    fixtureIdx: pmSetupDraft ? pmSetupDraft.fixtureIdx : null,
    format,
    maxOvers,
    maxBalls: maxOvers * 6,
    maxBowlerOv,
    pitchType,
    overcast,
    dewFactor,
    gmId,
    controlMode: initialControl, // 'BAT' | 'BOWL' | 'WATCH'
    batControlStyle: 'TIMING',  // 'TIMING' | 'TACTICAL'
    aggression: 3,              // 1..6
    shotDir: 'STRAIGHT',        // 'OFF' | 'STRAIGHT' | 'LEG' | '360'
    shotType: 'LOFT',           // 'GAP' | 'LOFT' | 'SCOOP'
    runIntent: 'NORMAL',        // 'SAFE' | 'NORMAL' | 'AGGRESSIVE'
    deliveryId: 'OUTSWING',
    bowlSide: 'OVER',           // 'OVER' | 'ROUND'
    effortPct: 75,              // 50..100
    targetSpotX: 0.0,
    targetSpotY: 0.62,
    fieldPreset: 'BALANCED',
    t1, t2,
    inn: 1,
    testDay: 1,
    totalMatchBalls: 0,
    innScores: [0, 0, 0, 0],
    innWkts: [0, 0, 0, 0],
    innBalls: [0, 0, 0, 0],
    runs: 0, wkts: 0, balls: 0,
    target: null,
    strikerIdx: 0, nonStrikerIdx: 1, nextBatIdx: 2,
    bowlerIdx: 0,
    batCards: [makeBatCard(t1.xi), makeBatCard(t2.xi), makeBatCard(t1.xi), makeBatCard(t2.xi)],
    bowlCards: [makeBowlCard(t2.xi), makeBowlCard(t1.xi), makeBowlCard(t2.xi), makeBowlCard(t1.xi)],
    overBars: [],
    curOverR: 0, curOverW: 0,
    thisOver: [],
    recentDeliveries: [],
    fowList: [],
    drsLeft: 2,
    lastDRS: null,
    impactUsed: [false, false],
    timeoutsUsed: [0, 0],
    activeTab: 'radar',
    cardViewInn: 1,
    busy: false,
    finished: false,
    committed: false
  };

  openProArenaOverlay();
  pmStartMeter();
  pmSwitchTab('radar');
  pmRenderDock();
  pmUpdateHUD();
  pmLog(`🏟️ <b>${t1.id} vs ${t2.id}</b> (${format === 'TEST' ? 'Test Match' : format === 'ODI' ? '50-Ov ODI' : 'IPL T20'}) • Pitch: <b>${pitchType}</b>${overcast ? ' • ☁️ Overcast' : ''}`);
  sfxCrowdRoar(0.85);
}

function getActiveBattingTeam() {
  if (!pmMatch) return null;
  return (pmMatch.inn % 2 === 1) ? pmMatch.t1 : pmMatch.t2;
}

function getActiveBowlingTeam() {
  const bat = getActiveBattingTeam();
  return bat && bat.id === pmMatch.t1.id ? pmMatch.t2 : pmMatch.t1;
}

// Strict GM Franchise Control check:
// Returns true if the active controller is batting for this ball
function isUserControllingBatter() {
  if (!pmMatch) return true;
  const batT = getActiveBattingTeam();
  const bowlT = getActiveBowlingTeam();
  if (pmMatch.gmId) {
    if (pmMatch.gmId === batT.id) return true;
    if (pmMatch.gmId === bowlT.id) return false;
  }
  return pmMatch.controlMode === 'BAT';
}

function pmSetControlMode(mode) {
  if (!pmMatch) return;
  pmMatch.controlMode = mode;
  document.querySelectorAll('#pmCtrlModePills .chip').forEach(b => b.classList.toggle('active', b.dataset.cm === mode));
  pmRenderDock();
  pmUpdateHUD();
}

function pmSetBatStyle(st) {
  if (!pmMatch) return;
  pmMatch.batControlStyle = st;
  pmRenderDock();
}

function pmSetAggression(lvl) {
  if (!pmMatch) return;
  pmMatch.aggression = lvl;
  document.querySelectorAll('#pmAggRow .chip').forEach(b => b.classList.toggle('active', parseInt(b.dataset.agg, 10) === lvl));
}

function pmSetShotDir(dir) {
  if (!pmMatch) return;
  pmMatch.shotDir = dir;
  document.querySelectorAll('#pmDirRow .chip').forEach(b => b.classList.toggle('active', b.dataset.dir === dir));
}

function pmSetShotType(tp) {
  if (!pmMatch) return;
  pmMatch.shotType = tp;
  document.querySelectorAll('#pmShotRow .chip').forEach(b => b.classList.toggle('active', b.dataset.tp === tp));
}

function pmSetRunIntent(intent) {
  if (!pmMatch) return;
  pmMatch.runIntent = intent;
  document.querySelectorAll('#pmRunRow .chip').forEach(b => b.classList.toggle('active', b.dataset.run === intent));
}

function pmSelectDelivery(id) {
  if (!pmMatch) return;
  const dObj = PM_DELIVERIES.find(d => d.id === id);
  const ballOv = Math.floor(pmMatch.balls / 6);
  if (dObj && dObj.minBallOv > ballOv && pmMatch.format !== 'TEST') {
    showToast(`Reverse Swing unlocks after Over ${dObj.minBallOv}!`);
    return;
  }
  pmMatch.deliveryId = id;
  document.querySelectorAll('#pmDelivRow .chip').forEach(b => b.classList.toggle('active', b.dataset.del === id));
}

function pmSelectBowler(idx) {
  if (!pmMatch) return;
  pmMatch.bowlerIdx = parseInt(idx, 10) || 0;
  pmUpdateHUD();
}

function pmSetFieldPreset(presetKey) {
  if (!pmMatch) return;
  pmMatch.fieldPreset = presetKey;
  if (pmCanvas) pmCanvas.applyFieldPreset(presetKey);
  showToast(`🛡️ Field Set: ${presetKey.replace('_', ' ')}`);
}

function pmOnPitchClick(ev) {
  if (!pmMatch || !pmCanvas || !pmCanvas.pCvs || !pmCanvas.pDim) return;
  const rect = pmCanvas.pCvs.getBoundingClientRect();
  const px = rect.width * 0.24, py = rect.height * 0.08, pw = rect.width * 0.52, ph = rect.height * 0.84;
  const cx = ev.clientX - rect.left;
  const cy = ev.clientY - rect.top;
  const nx = Math.max(-1, Math.min(1, ((cx - (px + pw * 0.5)) / (pw * 0.42))));
  const ny = Math.max(0.08, Math.min(0.92, (cy - py) / ph));
  pmMatch.targetSpotX = nx;
  pmMatch.targetSpotY = ny;
  pmCanvas.targetSpot = { x: nx, y: ny };
  pmCanvas.drawPitchMap();
  const lenLbl = ny < 0.28 ? 'SHORT/BOUNCER' : ny < 0.56 ? 'GOOD LENGTH' : ny < 0.80 ? 'FULL' : 'YORKER';
  const lineLbl = nx < -0.25 ? 'WIDE OFF' : nx > 0.25 ? 'LEG STUMP' : 'STUMPS';
  const lblEl = document.getElementById('pmTargetSpotLbl');
  if (lblEl) lblEl.textContent = `Target: ${lenLbl} • ${lineLbl}`;
}

function pmOnRadarClick(ev) {
  if (!pmMatch || !pmCanvas || !pmCanvas.rCvs || !pmCanvas.rDim) return;
  const rect = pmCanvas.rCvs.getBoundingClientRect();
  const mx = ev.clientX - rect.left;
  const my = ev.clientY - rect.top;
  let best = null, bestDist = 26;
  pmCanvas.fieldCoords.forEach(f => {
    const pt = pmCanvas.projRadar(f.x, f.y);
    const d = Math.hypot(pt.sx - mx, pt.sy - my);
    if (d < bestDist) { bestDist = d; best = f; }
  });
  if (best) {
    const updated = pmCanvas.toggleFielderSlot(best.key);
    if (updated) {
      const zone = Math.hypot(updated.x, updated.y) > 0.56 ? 'Boundary Rope' : 'Catching Ring';
      showToast(`🏃 ${updated.label} moved to ${zone}!`);
    }
  }
}

function pmStartMeter() {
  if (pmMeterRaf) cancelAnimationFrame(pmMeterRaf);
  const step = () => {
    pmMeterRaf = requestAnimationFrame(step);
    if (!pmMatch || pmMatch.busy || pmMatch.finished) return;
    pmMeterVal += pmMeterDir * 2.2;
    if (pmMeterVal >= 100) { pmMeterVal = 100; pmMeterDir = -1; }
    if (pmMeterVal <= 0) { pmMeterVal = 0; pmMeterDir = 1; }
    const needle = document.getElementById('pmTimingNeedle');
    if (needle) needle.style.left = `${pmMeterVal}%`;
  };
  step();
}

function pmLog(html) {
  const box = document.getElementById('pmCommFeed');
  if (!box) return;
  const ov = pmMatch ? `${Math.floor(pmMatch.balls/6)}.${pmMatch.balls%6}` : '0.0';
  box.innerHTML = `<div class="msg"><b>${ov}:</b> ${html}</div>` + box.innerHTML;
}

function openProArenaOverlay() {
  const ov = document.getElementById('pmArenaOverlay');
  if (!ov) return;
  ov.classList.add('open');
  requestAnimationFrame(() => {
    const rCvs = document.getElementById('pmRadarCanvas');
    const pCvs = document.getElementById('pmPitchCanvas');
    const mCvs = document.getElementById('pmManhattanCanvas');
    const wCvs = document.getElementById('pmWormCanvas');
    const gCvs = document.getElementById('pmWagonCanvas');
    if (rCvs && !pmCanvas) {
      pmCanvas = new TacticalBroadcastCanvas(rCvs, pCvs, mCvs, wCvs, gCvs);
    } else if (pmCanvas) {
      pmCanvas.resizeAll();
    }
    if (pmCanvas && pmMatch) {
      const batT = getActiveBattingTeam();
      const bowlT = getActiveBowlingTeam();
      pmCanvas.batKit = getPMKit(batT.id, pmMatch.format);
      pmCanvas.bowlKit = getPMKit(bowlT.id, pmMatch.format);
      pmCanvas.ballColor = pmMatch.format === 'TEST' ? '#DC2626' : '#FFFFFF';
      pmCanvas.pitchType = pmMatch.pitchType;
      pmCanvas.wearPct = 0.05;
      pmCanvas.pitchDots = [];
      pmCanvas.wagonShots = [];
      pmCanvas.overBars = [];
      pmCanvas.applyFieldPreset(pmMatch.fieldPreset);
      pmCanvas.redrawStatic();
    }
  });
}

function exitProArenaOverlay() {
  const ov = document.getElementById('pmArenaOverlay');
  if (ov) ov.classList.remove('open');
  if (pmMatch && pmMatch.commitToSeason) {
    if (!pmMatch.finished && !pmMatch.committed) {
      if (confirm('Simulate & save this match result to the Season Points Table before exiting?')) {
        pmSimToEnd();
      }
    }
    switchView('season');
    renderSeason();
  }
}

function pmSwitchTab(tabName) {
  if (pmMatch) pmMatch.activeTab = tabName;
  document.querySelectorAll('#pmTabsBar .lm-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
  document.querySelectorAll('#pmArenaOverlay .pm-tab-pane').forEach(p => p.classList.toggle('active', p.id === 'pmPane-' + tabName));
  if (pmCanvas) pmCanvas.resizeAll();
  pmRenderAnalyticsPanes();
}

function pmResolveBallCore(silent=false) {
  const m = pmMatch;
  const userBats = isUserControllingBatter();
  const batCard = m.batCards[m.inn - 1];
  const bowlCard = m.bowlCards[m.inn - 1];
  const striker = batCard[m.strikerIdx] || batCard[0];
  const bowler = bowlCard[m.bowlerIdx % bowlCard.length];
  const isSpin = bowler.isSpin || ['OFFBREAK','ARMBALL','DOOSRA','CARROM','LEGBREAK','GOOGLY','FLIPPER','SLIDER','TOPSPIN'].includes(m.deliveryId);

  const deliv = userBats
    ? PM_DELIVERIES[Math.floor(Math.random() * PM_DELIVERIES.length)]
    : (PM_DELIVERIES.find(d => d.id === m.deliveryId) || PM_DELIVERIES[0]);

  // Progressive pitch deterioration + overcast/dew modifiers
  const wearPct = m.format === 'TEST'
    ? Math.min(1, (m.testDay - 1) * 0.22 + (m.totalMatchBalls / 2700) * 0.25)
    : Math.min(1, m.balls / Math.max(12, m.maxBalls));
  if (pmCanvas && !silent) {
    pmCanvas.wearPct = wearPct;
    pmCanvas.drawPitchMap();
  }

  // Adaptive AI "Read Meter" (tracks last 6 deliveries)
  const sig = `${deliv.id}_${m.targetSpotY.toFixed(1)}_${m.targetSpotX.toFixed(1)}`;
  const repCount = m.recentDeliveries.slice(-6).filter(s => s === sig).length;
  m.recentDeliveries.push(sig);
  if (m.recentDeliveries.length > 6) m.recentDeliveries.shift();
  const readPct = Math.min(95, repCount * 28 + (striker.settled || 20) * 0.25);
  const aiReadEdge = (!userBats && repCount >= 1) ? (repCount * 11) : 0;

  // Bowler fatigue & effort drain
  const staminaFactor = Math.max(0.65, (bowler.stamina || 100) / 100);
  const effortBoost = (m.effortPct - 70) * 0.08;
  bowler.stamina = Math.max(30, (bowler.stamina || 100) - (1.4 + (m.effortPct / 100) * 1.8));
  striker.settled = Math.min(100, (striker.settled || 15) + 7);

  // Dew factor in 2nd innings reduces spin grip & helps chase
  const dewChaseBoost = (m.inn === 2 && m.dewFactor && m.dewFactor.includes('Heavy')) ? 6 : 0;
  const overcastSwing = (m.overcast && !isSpin) ? 1.32 : 1.0;
  const spinPower = (m.pitchType === 'DRY' ? 1.45 : 1.0) + wearPct * (m.format === 'TEST' ? 0.9 : 0.4) - (m.inn === 2 && m.dewFactor?.includes('Heavy') ? 0.35 : 0);

  const distCenter = silent ? 12 : Math.abs(pmMeterVal - 50);
  const timingQuality = distCenter <= 11 ? 'PERFECT' : distCenter <= 24 ? 'GOOD' : 'POOR';

  let runs = 0, isWkt = false, isBowled = false, isCaught = false, isLBW = false;
  const skillEdge = ((striker.bat || 78) - (bowler.bowl || 78) * staminaFactor) * 0.34;
  const aggMod = (m.aggression - 3) * 5.5;
  const fmtMod = m.format === 'TEST' ? -15 : m.format === 'ODI' ? -5 : 4;

  if (userBats && !silent) {
    const useTactical = m.batControlStyle === 'TACTICAL';
    const riskExtra = (useTactical ? aggMod * 0.75 : (m.shotType === 'SCOOP' ? 13 : m.shotType === 'LOFT' ? 7 : 1))
      + (m.runIntent === 'AGGRESSIVE' ? 4 : 0);
    const roll = Math.random() * 100 + skillEdge + (useTactical ? aggMod : 0) + fmtMod * 0.25;
    if (timingQuality === 'PERFECT' || (useTactical && m.aggression >= 5 && roll > 48)) {
      runs = (!useTactical && m.shotType === 'GAP') ? (roll > 55 ? 4 : 2) : (roll > 36 ? 6 : 4);
    } else if (timingQuality === 'GOOD' || (useTactical && m.aggression >= 3 && roll > 34)) {
      if (roll < 7 + riskExtra * 0.45) { isWkt = true; isCaught = true; }
      else runs = m.shotType === 'GAP' ? (roll > 62 ? 2 : 1) : (roll > 68 ? 4 : 2);
    } else {
      if (roll < 24 + riskExtra) {
        isWkt = true;
        if (Math.random() < 0.45) isBowled = true;
        else if (Math.random() < 0.5) isLBW = true;
        else isCaught = true;
      } else runs = m.runIntent === 'AGGRESSIVE' && Math.random() < 0.4 ? 2 : (Math.random() < 0.5 ? 0 : 1);
    }
  } else {
    const fieldPenalty = m.fieldPreset === 'DEATH_UMBRELLA' ? -6 : m.fieldPreset === 'PP_ATTACK' ? 6 : 0;
    const roll = Math.random() * 100 + skillEdge + fmtMod + aiReadEdge + dewChaseBoost + fieldPenalty - effortBoost
      + (!silent && timingQuality === 'POOR' ? 14 : !silent && timingQuality === 'PERFECT' ? -14 : 0);
    if (roll < 15) {
      isWkt = true;
      if (Math.random() < 0.44) isBowled = true;
      else if (Math.random() < 0.42) isLBW = true;
      else isCaught = true;
    } else if (roll < (m.format === 'TEST' ? 64 : 42)) runs = 0;
    else if (roll < (m.format === 'TEST' ? 80 : 66)) runs = 1;
    else if (roll < (m.format === 'TEST' ? 88 : 78)) runs = 2;
    else if (roll < 92) runs = 4;
    else runs = 6;
  }

  return { deliv, isSpin, spinPower, overcastSwing, timingQuality, readPct, aiReadEdge, runs, isWkt, isBowled, isCaught, isLBW, striker, bowler, batCard, bowlCard };
}

function pmApplyBallOutcome(res, silent=false) {
  const m = pmMatch;
  const { deliv, timingQuality, readPct, aiReadEdge, runs, isWkt, isBowled, isCaught, isLBW, striker, bowler, batCard } = res;
  m.balls++;
  m.totalMatchBalls++;
  if (m.format === 'TEST') m.testDay = Math.min(5, Math.floor(m.totalMatchBalls / 540) + 1);

  striker.b++;
  bowler.balls++;
  bowler.curOvRuns += runs;
  m.curOverR += runs;

  if (bowler.balls === 6) {
    bowler.ov++;
    if (bowler.curOvRuns === 0) bowler.maidens++;
    bowler.curOvRuns = 0;
    bowler.balls = 0;
  }
  m.lastDRS = null;

  if (isWkt) {
    m.wkts++;
    m.curOverW++;
    bowler.w++;
    striker.out = true;
    const wKind = isBowled ? 'BOWLED' : isLBW ? 'LBW' : 'CAUGHT';
    striker.dismissal = `${wKind.toLowerCase()} b ${bowler.name}`;
    m.thisOver.push('W');
    m.fowList.push(`${m.wkts}-${m.runs} (${striker.name}, ${Math.floor(m.balls/6)}.${m.balls%6})`);
    m.lastDRS = {
      type: wKind, batter: striker.name, bowler: bowler.name,
      pitching: Math.random() < 0.85 ? 'IN-LINE' : 'OUTSIDE LEG',
      impact: (isLBW && Math.random() < 0.35) ? 'OUTSIDE OFF' : 'IN-LINE',
      wickets: (isLBW && Math.random() < 0.42) ? 'UMPIRE CALL / MISSING' : 'HITTING STUMPS'
    };
    if (!silent) {
      sfxUnsold();
      pmLog(`💥 <b>${wKind}!</b> ${striker.name} (${striker.r} off ${striker.b}) out to ${bowler.name} [${deliv.name}]`);
    }
    if (m.wkts < 10 && m.nextBatIdx < batCard.length) {
      m.strikerIdx = m.nextBatIdx++;
      batCard[m.strikerIdx].batted = true;
    }
  } else {
    m.runs += runs;
    striker.r += runs;
    bowler.r += runs;
    if (runs === 0) bowler.dots++;
    if (runs === 4) striker.f4++;
    if (runs === 6) striker.s6++;
    m.thisOver.push(String(runs));
    if (!silent) {
      if (runs === 6) sfxHijack();
      else if (runs === 4) sfxPaddle();
      else beep(520, 0.05, 'triangle', 0.07);
      const readWarn = aiReadEdge ? ` <span style="color:#f43f5e">[Read ${Math.round(readPct)}%]</span>` : '';
      pmLog(`${runs===6?'🚀 <b>SIX!</b>':runs===4?'🔥 <b>FOUR!</b>':runs===0?'• Dot':`${runs} run${runs>1?'s':''}`} — ${striker.name} off ${bowler.name} (${deliv.name} • ${timingQuality})${readWarn}`);
    }
    if (runs % 2 === 1) [m.strikerIdx, m.nonStrikerIdx] = [m.nonStrikerIdx, m.strikerIdx];
  }

  if (m.balls % 6 === 0) {
    const ovIdx = Math.floor(m.balls / 6);
    const existing = m.overBars.find(x => x.ov === ovIdx);
    if (!existing) {
      m.overBars.push({ ov: ovIdx, r1: m.inn === 1 ? m.curOverR : 0, w1: m.inn === 1 ? m.curOverW : 0, r2: m.inn === 2 ? m.curOverR : undefined, w2: m.inn === 2 ? m.curOverW : undefined });
    } else if (m.inn === 2) {
      existing.r2 = m.curOverR;
      existing.w2 = m.curOverW;
    }
    m.curOverR = 0; m.curOverW = 0;
    m.thisOver = [];
    m.bowlerIdx++;
    [m.strikerIdx, m.nonStrikerIdx] = [m.nonStrikerIdx, m.strikerIdx];
  }

  pmCheckEnd(silent);
}

function pmCheckEnd(silent=false) {
  const m = pmMatch;
  const maxInn = m.format === 'TEST' ? 4 : 2;
  const chased = (m.inn === maxInn && m.target !== null && m.runs >= m.target);
  const doneInn = chased || m.wkts >= 10 || (m.format !== 'TEST' && m.balls >= m.maxBalls) || (m.format === 'TEST' && m.totalMatchBalls >= 2700);
  if (!doneInn) return;

  m.innScores[m.inn - 1] = m.runs;
  m.innWkts[m.inn - 1] = m.wkts;
  m.innBalls[m.inn - 1] = m.balls;

  if (m.inn < maxInn && !(m.format === 'TEST' && m.totalMatchBalls >= 2700)) {
    m.inn++;
    if (m.inn === maxInn) {
      m.target = m.format === 'TEST'
        ? Math.max(1, (m.innScores[0] + m.innScores[2]) - m.innScores[1] + 1)
        : (m.innScores[0] + 1);
    }
    m.runs = 0; m.wkts = 0; m.balls = 0; m.curOverR = 0; m.curOverW = 0;
    m.strikerIdx = 0; m.nonStrikerIdx = 1; m.nextBatIdx = 2; m.bowlerIdx = 0;
    m.thisOver = []; m.recentDeliveries = [];
    const batT = getActiveBattingTeam();
    const bowlT = getActiveBowlingTeam();
    if (pmCanvas && !silent) {
      pmCanvas.batKit = getPMKit(batT.id, m.format);
      pmCanvas.bowlKit = getPMKit(bowlT.id, m.format);
      pmCanvas.wagonShots = [];
      pmCanvas.drawWagonWheel();
    }
    if (!silent) {
      pmLog(`🏏 <b>INNINGS ${m.inn} STARTED!</b> ${batT.id} batting${m.target ? ` (Target: ${m.target})` : ''}`);
      showToast(`🏏 Innings ${m.inn} Underway!`);
    }
  } else {
    m.finished = true;
    const winName = m.runs >= (m.target || 9999) ? m.t2.name : m.t1.name;
    const margin = m.runs >= (m.target || 9999) ? `${10 - m.wkts} wickets` : `${Math.max(1, (m.innScores[0] || 0) - m.runs)} runs`;
    pmLog(`🏆 <b>MATCH COMPLETE!</b> ${winName} won by <b>${margin}</b>!`);
    if (!silent) {
      fireConfetti('#facc15');
      sfxCrowdRoar(1.5);
      showToast(`🏆 ${winName} WON BY ${margin}!`);
    }
    if (m.commitToSeason) pmCommitToSeason();
  }
}

function pmDeclareTest() {
  if (!pmMatch || pmMatch.format !== 'TEST' || pmMatch.finished || pmMatch.inn >= 4) return;
  pmMatch.innScores[pmMatch.inn - 1] = pmMatch.runs;
  pmMatch.innWkts[pmMatch.inn - 1] = pmMatch.wkts;
  pmMatch.innBalls[pmMatch.inn - 1] = pmMatch.balls;
  pmMatch.inn++;
  if (pmMatch.inn === 4) {
    pmMatch.target = Math.max(1, (pmMatch.innScores[0] + pmMatch.innScores[2]) - pmMatch.innScores[1] + 1);
  }
  pmMatch.runs = 0; pmMatch.wkts = 0; pmMatch.balls = 0; pmMatch.curOverR = 0; pmMatch.curOverW = 0;
  pmMatch.strikerIdx = 0; pmMatch.nonStrikerIdx = 1; pmMatch.nextBatIdx = 2; pmMatch.bowlerIdx = 0;
  pmMatch.thisOver = [];
  const batT = getActiveBattingTeam();
  const bowlT = getActiveBowlingTeam();
  if (pmCanvas) {
    pmCanvas.batKit = getPMKit(batT.id, 'TEST');
    pmCanvas.bowlKit = getPMKit(bowlT.id, 'TEST');
  }
  pmLog(`📢 <b>INNINGS DECLARED!</b> ${batT.id} walks out for Innings ${pmMatch.inn}.`);
  pmRenderDock();
  pmUpdateHUD();
}

function pmStrategicTimeout() {
  if (!pmMatch || pmMatch.format !== 'T20' || pmMatch.finished) return;
  const idx = (pmMatch.inn - 1) % 2;
  if (pmMatch.timeoutsUsed[idx] >= 1) { showToast('Strategic Timeout already used this innings!'); return; }
  pmMatch.timeoutsUsed[idx]++;
  const batCard = pmMatch.batCards[pmMatch.inn - 1];
  const striker = batCard[pmMatch.strikerIdx];
  if (striker) striker.settled = Math.max(15, (striker.settled || 40) - 22);
  sfxTrade();
  pmLog(`⏱️ <b>STRATEGIC TIMEOUT!</b> Momentum reset — concentration broken!`);
  showToast('⏱️ Strategic Timeout taken!');
}

function pmPlayBall() {
  if (!pmMatch || pmMatch.busy || pmMatch.finished) return;
  pmMatch.busy = true;
  const m = pmMatch;
  const res = pmResolveBallCore(false);
  const userBats = isUserControllingBatter();
  const angDeg = userBats
    ? (m.shotDir === 'OFF' ? -54 : m.shotDir === 'LEG' ? 54 : m.shotDir === '360' ? (Math.random() * 180 - 90) : (Math.random() * 20 - 10))
    : (Math.random() * 240 - 120);

  const animParams = {
    lineX: m.targetSpotX,
    targetSpotY: m.targetSpotY,
    bounceNy: -0.22 + m.targetSpotY * 0.44,
    swing: (res.deliv.swing || 0) * res.overcastSwing,
    seam: res.deliv.seam || 0,
    spin: (res.deliv.spin || 0) * res.spinPower,
    bounce: res.deliv.bounce || 1.0,
    isSpin: res.isSpin,
    shotAngleRad: angDeg * Math.PI / 180,
    shotDistNorm: res.runs === 6 ? 0.96 : res.runs === 4 ? 0.90 : res.runs === 2 ? 0.55 : res.runs === 1 ? 0.35 : 0.14,
    isLofted: res.runs === 6 || m.shotType === 'LOFT',
    runs: res.runs,
    isBowled: res.isBowled,
    isCaught: res.isCaught
  };

  const finish = () => {
    pmApplyBallOutcome(res, false);
    m.busy = false;
    pmRenderDock();
    pmUpdateHUD();
  };

  if (pmCanvas) pmCanvas.animateDelivery(animParams, finish);
  else finish();
}

function pmSimBall() {
  if (!pmMatch || pmMatch.busy || pmMatch.finished) return;
  pmApplyBallOutcome(pmResolveBallCore(false), false);
  pmRenderDock();
  pmUpdateHUD();
}

function pmSimOver() {
  if (!pmMatch || pmMatch.busy || pmMatch.finished) return;
  const m = pmMatch;
  const startInn = m.inn;
  const targetB = (Math.floor(m.balls / 6) + 1) * 6;
  while (!m.finished && m.inn === startInn && m.balls < targetB) {
    pmApplyBallOutcome(pmResolveBallCore(true), true);
  }
  pmLog(`⏩ Over completed (${getActiveBattingTeam().id} ${m.runs}/${m.wkts}).`);
  pmRenderDock();
  pmUpdateHUD();
}

function pmSimSpell() {
  if (!pmMatch || pmMatch.busy || pmMatch.finished) return;
  const m = pmMatch;
  const startInn = m.inn;
  const targetB = Math.min(m.maxBalls, m.balls + 18); // 3 overs
  while (!m.finished && m.inn === startInn && m.balls < targetB) {
    pmApplyBallOutcome(pmResolveBallCore(true), true);
  }
  pmLog(`🎯 3-Over Spell simulated (${getActiveBattingTeam().id} ${m.runs}/${m.wkts}).`);
  pmRenderDock();
  pmUpdateHUD();
}

function pmSimCrunchTime() {
  if (!pmMatch || pmMatch.busy || pmMatch.finished) return;
  const m = pmMatch;
  const maxInn = m.format === 'TEST' ? 4 : 2;
  const last4Start = Math.max(0, m.maxBalls - 24);
  let guard = 0;
  while (!m.finished && guard < 1500) {
    if (m.inn === maxInn && m.balls >= last4Start) break;
    pmApplyBallOutcome(pmResolveBallCore(true), true);
    guard++;
  }
  if (!m.finished && pmCanvas) {
    const batT = getActiveBattingTeam();
    const bowlT = getActiveBowlingTeam();
    pmCanvas.batKit = getPMKit(batT.id, m.format);
    pmCanvas.bowlKit = getPMKit(bowlT.id, m.format);
  }
  pmLog(`🔥 <b>CRUNCH TIME (LAST 4 OVERS)!</b>`);
  showToast('🔥 Jumped straight to Crunch Time!');
  pmRenderDock();
  pmUpdateHUD();
}

function pmSimInnings() {
  if (!pmMatch || pmMatch.busy || pmMatch.finished) return;
  const m = pmMatch;
  const startInn = m.inn;
  let guard = 0;
  while (!m.finished && m.inn === startInn && guard < 1200) {
    pmApplyBallOutcome(pmResolveBallCore(true), true);
    guard++;
  }
  pmRenderDock();
  pmUpdateHUD();
}

function pmSimToEnd() {
  if (!pmMatch || pmMatch.finished) return;
  let guard = 0;
  while (!pmMatch.finished && guard < 3000) {
    pmApplyBallOutcome(pmResolveBallCore(true), true);
    guard++;
  }
  pmRenderDock();
  pmUpdateHUD();
}

function pmCommitToSeason() {
  const m = pmMatch;
  if (!m || !m.commitToSeason || m.committed || !state.seasonData) return;
  m.committed = true;
  const s = state.seasonData;
  const A = s.table[m.t1.id], B = s.table[m.t2.id];
  if (!A || !B) return;

  const bWins = m.runs >= (m.target || (m.innScores[0] + 1));
  const winner = bWins ? B : A;
  const margin = bWins ? `${10 - m.wkts} wickets` : `${Math.max(1, m.innScores[0] - m.runs)} runs`;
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
  const oneLiner = `📺 BROADCAST MATCH: ${winner.id} beat ${bWins?A.id:B.id} by ${margin} — POTM: ${potm}.`;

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

function pmOpenDRS() {
  if (!pmMatch || !pmMatch.lastDRS || pmMatch.drsLeft <= 0) {
    showToast('No reviewable appeal or 0 DRS reviews left!');
    return;
  }
  const d = pmMatch.lastDRS;
  pmMatch.drsLeft--;
  pmMatch.lastDRS = null;
  const overturned = d.wickets.includes('MISSING');
  if (overturned) {
    pmMatch.wkts = Math.max(0, pmMatch.wkts - 1);
    const bc = pmMatch.batCards[pmMatch.inn - 1];
    const bObj = bc.find(x => x.name === d.batter);
    if (bObj) { bObj.out = false; bObj.dismissal = 'not out*'; }
  }
  const modal = document.getElementById('pmDrsModal');
  const body = document.getElementById('pmDrsBody');
  if (modal && body) {
    body.innerHTML = `
      <div style="text-align:center;margin-bottom:8px;font-family:'IBM Plex Mono',monospace;font-size:11.5px">
        Reviewing <b>${d.batter}</b> (${d.type}) off <b>${d.bowler}</b>
      </div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;font-family:'IBM Plex Mono',monospace;margin-bottom:10px">
        <div style="background:#0f172a;border:1.5px solid #38bdf8;border-radius:5px;padding:8px">
          <div style="font-size:9px;color:#94a3b8">PITCHING</div>
          <div style="font-size:11.5px;font-weight:800;color:#ef4444;margin-top:3px">${d.pitching}</div>
        </div>
        <div style="background:#0f172a;border:1.5px solid #38bdf8;border-radius:5px;padding:8px">
          <div style="font-size:9px;color:#94a3b8">IMPACT</div>
          <div style="font-size:11.5px;font-weight:800;color:#facc15;margin-top:3px">${d.impact}</div>
        </div>
        <div style="background:#0f172a;border:1.5px solid #38bdf8;border-radius:5px;padding:8px">
          <div style="font-size:9px;color:#94a3b8">WICKETS</div>
          <div style="font-size:11.5px;font-weight:800;color:${overturned?'#10b981':'#ef4444'};margin-top:3px">${d.wickets}</div>
        </div>
      </div>
      <div style="padding:10px;border-radius:6px;text-align:center;font-family:'Chakra Petch',sans-serif;font-size:17px;font-weight:700;background:${overturned?'rgba(16,185,129,0.2)':'rgba(225,29,72,0.2)'};border:1.5px solid ${overturned?'#10b981':'#f43f5e'};color:${overturned?'#6ee7b7':'#fda4af'}">
        ${overturned ? '🟢 OVERTURNED — NOT OUT!' : '🔴 OUT STANDS ON HAWKEYE!'}
      </div>`;
    modal.classList.add('open');
  }
  pmUpdateHUD();
}

function pmUseImpact() {
  if (!pmMatch || pmMatch.format !== 'T20') { showToast('Impact Player applies to IPL T20!'); return; }
  const sideIdx = (pmMatch.inn - 1) % 2;
  if (pmMatch.impactUsed[sideIdx]) { showToast('Impact Sub already used!'); return; }
  const batT = getActiveBattingTeam();
  const imp = batT.impact;
  if (!imp) { showToast('No Impact Sub on bench.'); return; }
  pmMatch.impactUsed[sideIdx] = true;
  const bc = pmMatch.batCards[pmMatch.inn - 1];
  bc[bc.length - 1] = {
    id: imp.id, name: imp.name, role: imp.role, ovr: imp.ovr, bat: imp.bat || imp.ovr,
    sr: imp.sr || 140, phase: imp.phase || roleLabel(imp.role), r: 0, b: 0, f4: 0, s6: 0, out: false, dismissal: 'not out', batted: false, settled: 25
  };
  sfxTrade();
  pmLog(`⚡ <b>IMPACT SUB:</b> ${imp.name} (${roleLabel(imp.role)}) subbed in for ${batT.id}!`);
  showToast(`⚡ Impact Sub ${imp.name} Activated!`);
}

function pmRenderDock() {
  const box = document.getElementById('pmDockControls');
  if (!box || !pmMatch) return;
  if (pmMatch.finished) {
    box.innerHTML = `<div class="btn-row" style="margin:0"><button class="btn btn-gold" onclick="exitProArenaOverlay()">✅ Save &amp; Exit</button><button class="btn btn-blue" onclick="startProMatchFromSetup()">🔄 Rematch</button></div>`;
    return;
  }

  const userBats = isUserControllingBatter();
  const testExtra = pmMatch.format === 'TEST' ? `<button class="btn btn-sm btn-purple" onclick="pmDeclareTest()">📢 Declare</button>` : '';
  const t20Extra = pmMatch.format === 'T20' ? `<button class="btn btn-sm" onclick="pmStrategicTimeout()">⏱️ Timeout</button>` : '';

  if (userBats) {
    const isTac = pmMatch.batControlStyle === 'TACTICAL';
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px">
        <div class="filter-bar" style="margin:0">
          <button class="chip ${!isTac?'active':''}" onclick="pmSetBatStyle('TIMING')">🎯 Timing Bar</button>
          <button class="chip ${isTac?'active':''}" onclick="pmSetBatStyle('TACTICAL')">🧠 Captain Tactical</button>
        </div>
        <div style="display:flex;gap:5px">${testExtra}${t20Extra}</div>
      </div>
      ${isTac ? `
        <div class="m25-dock-grid">
          <div>
            <div class="m25-lbl">6-BAR AGGRESSION</div>
            <div class="filter-bar" id="pmAggRow" style="margin:0">
              ${[1,2,3,4,5,6].map(n => `<button class="chip ${pmMatch.aggression===n?'active':''}" style="padding:3px 7px" data-agg="${n}" onclick="pmSetAggression(${n})">${n}</button>`).join('')}
            </div>
          </div>
          <div>
            <div class="m25-lbl">SHOT FOCUS</div>
            <div class="filter-bar" id="pmDirRow" style="margin:0">
              <button class="chip ${pmMatch.shotDir==='OFF'?'active':''}" data-dir="OFF" onclick="pmSetShotDir('OFF')">OFF</button>
              <button class="chip ${pmMatch.shotDir==='STRAIGHT'?'active':''}" data-dir="STRAIGHT" onclick="pmSetShotDir('STRAIGHT')">V</button>
              <button class="chip ${pmMatch.shotDir==='LEG'?'active':''}" data-dir="LEG" onclick="pmSetShotDir('LEG')">LEG</button>
              <button class="chip ${pmMatch.shotDir==='360'?'active':''}" data-dir="360" onclick="pmSetShotDir('360')">360°</button>
            </div>
          </div>
          <div>
            <div class="m25-lbl">RUNNING</div>
            <div class="filter-bar" id="pmRunRow" style="margin:0">
              <button class="chip ${pmMatch.runIntent==='SAFE'?'active':''}" data-run="SAFE" onclick="pmSetRunIntent('SAFE')">Safe</button>
              <button class="chip ${pmMatch.runIntent==='NORMAL'?'active':''}" data-run="NORMAL" onclick="pmSetRunIntent('NORMAL')">Norm</button>
              <button class="chip ${pmMatch.runIntent==='AGGRESSIVE'?'active':''}" data-run="AGGRESSIVE" onclick="pmSetRunIntent('AGGRESSIVE')">Push</button>
            </div>
          </div>
          <button class="btn btn-gold" style="padding:11px;font-size:14px" onclick="pmPlayBall()">🏏 PLAY BALL (SPACE)</button>
        </div>
      ` : `
        <div class="m25-dock-grid">
          <div>
            <div class="m25-lbl">DIRECTION (← ↑ →)</div>
            <div class="filter-bar" id="pmDirRow" style="margin:0">
              <button class="chip ${pmMatch.shotDir==='OFF'?'active':''}" data-dir="OFF" onclick="pmSetShotDir('OFF')">OFF</button>
              <button class="chip ${pmMatch.shotDir==='STRAIGHT'?'active':''}" data-dir="STRAIGHT" onclick="pmSetShotDir('STRAIGHT')">STRAIGHT</button>
              <button class="chip ${pmMatch.shotDir==='LEG'?'active':''}" data-dir="LEG" onclick="pmSetShotDir('LEG')">LEG</button>
            </div>
          </div>
          <div>
            <div class="m25-lbl">SHOT TYPE</div>
            <div class="filter-bar" id="pmShotRow" style="margin:0">
              <button class="chip ${pmMatch.shotType==='GAP'?'active':''}" data-tp="GAP" onclick="pmSetShotType('GAP')">GAP</button>
              <button class="chip ${pmMatch.shotType==='LOFT'?'active':''}" data-tp="LOFT" onclick="pmSetShotType('LOFT')">LOFT</button>
              <button class="chip ${pmMatch.shotType==='SCOOP'?'active':''}" data-tp="SCOOP" onclick="pmSetShotType('SCOOP')">SCOOP</button>
            </div>
          </div>
          <div>
            <div class="m25-lbl">TIMING SWEET SPOT</div>
            <div class="c3d-meter-track"><div class="c3d-meter-needle" id="pmTimingNeedle"></div></div>
          </div>
          <button class="btn btn-gold" style="padding:11px;font-size:14px" onclick="pmPlayBall()">🏏 HIT SHOT (SPACE)</button>
        </div>
      `}`;
  } else {
    const bowlCard = pmMatch.bowlCards[pmMatch.inn - 1];
    const ballOv = Math.floor(pmMatch.balls / 6);
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px">
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
          <span class="m25-lbl" style="margin:0">BOWLER:</span>
          <select class="input-box" style="width:auto;padding:3px 7px;font-size:10.5px" onchange="pmSelectBowler(this.value)">
            ${bowlCard.map((b, i) => `<option value="${i}" ${i===pmMatch.bowlerIdx?'selected':''}>${b.name} (${b.ov}.${b.balls}-${b.r}-${b.w} • Stam ${Math.round(b.stamina)}%)</option>`).join('')}
          </select>
          <span class="m25-lbl" style="margin:0">EFFORT ${pmMatch.effortPct}%:</span>
          <input type="range" min="50" max="100" value="${pmMatch.effortPct}" style="width:76px" oninput="pmMatch.effortPct=parseInt(this.value,10);pmRenderDock()" />
        </div>
        <span id="pmTargetSpotLbl" style="font-family:'IBM Plex Mono',monospace;font-size:10px;color:#facc15">Click Pitch Map to set spot</span>
      </div>
      <div class="filter-bar" id="pmDelivRow" style="margin-bottom:5px">
        ${PM_DELIVERIES.map(d => {
          const locked = d.minBallOv > ballOv && pmMatch.format !== 'TEST';
          return `<button class="chip ${pmMatch.deliveryId===d.id?'active':''}" style="padding:3px 7px;font-size:9.5px;${locked?'opacity:0.4':''}" data-del="${d.id}" onclick="pmSelectDelivery('${d.id}')">${d.name}${locked?' 🔒':''}</button>`;
        }).join('')}
      </div>
      <div style="display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center">
        <div class="c3d-meter-track"><div class="c3d-meter-needle" id="pmTimingNeedle"></div></div>
        <button class="btn btn-gold" style="padding:10px 18px;font-size:14px" onclick="pmPlayBall()">🎯 BOWL (SPACE)</button>
      </div>`;
  }
}

function pmRenderAnalyticsPanes() {
  if (!pmMatch) return;
  const m = pmMatch;
  if (pmCanvas) {
    pmCanvas.overBars = m.overBars;
    pmCanvas.drawManhattan();
    pmCanvas.drawWorm();
  }

  // Scorecard Pane
  const scEl = document.getElementById('pmScorecardBody');
  if (scEl) {
    const innIdx = Math.min(m.inn, m.cardViewInn || m.inn) - 1;
    const bc = m.batCards[innIdx] || m.batCards[0];
    const bwc = m.bowlCards[innIdx] || m.bowlCards[0];
    const batObj = (innIdx % 2 === 0) ? m.t1 : m.t2;
    scEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">
        <b>${batObj.name} — Innings ${innIdx + 1} (${m.innScores[innIdx] || m.runs}/${m.innWkts[innIdx] || m.wkts})</b>
        <div style="display:flex;gap:4px">
          ${Array.from({length: m.format==='TEST'?4:2}, (_, k) => `<button class="chip ${(m.cardViewInn||m.inn)===(k+1)?'active':''}" onclick="pmMatch.cardViewInn=${k+1};pmRenderAnalyticsPanes()">Inn ${k+1}</button>`).join('')}
        </div>
      </div>
      <div class="tbl-wrap"><table><thead><tr><th>Batter</th><th>Dismissal</th><th>R</th><th>B</th><th>4s</th><th>6s</th><th>SR</th></tr></thead><tbody>
        ${bc.filter(b=>b.batted).map(b=>`<tr><td><b>${b.name}</b></td><td style="font-size:10px;color:var(--muted)">${b.dismissal}</td><td><b>${b.r}</b></td><td>${b.b}</td><td>${b.f4}</td><td>${b.s6}</td><td>${((b.r/Math.max(1,b.b))*100).toFixed(1)}</td></tr>`).join('')}
      </tbody></table></div>
      <div style="font-size:10.5px;color:var(--muted);margin:6px 0"><b>FOW:</b> ${m.fowList.join(' • ') || 'None yet'}</div>
      <div class="tbl-wrap"><table><thead><tr><th>Bowler</th><th>O</th><th>M</th><th>R</th><th>W</th><th>Dots</th><th>Econ</th></tr></thead><tbody>
        ${bwc.filter(b=>b.ov>0||b.balls>0).map(b=>`<tr><td><b>${b.name}</b></td><td>${b.ov}.${b.balls}</td><td>${b.maidens}</td><td>${b.r}</td><td><b>${b.w}</b></td><td>${b.dots}</td><td>${(b.r/Math.max(0.16,b.ov+b.balls/6)).toFixed(2)}</td></tr>`).join('')}
      </tbody></table></div>`;
  }

  // Matchup & Pitch Intel Pane
  const intelEl = document.getElementById('pmIntelBody');
  if (intelEl) {
    const bc = m.batCards[m.inn - 1];
    const bwc = m.bowlCards[m.inn - 1];
    const striker = bc[m.strikerIdx] || bc[0];
    const bowler = bwc[m.bowlerIdx % bwc.length];
    const wear = Math.round((pmCanvas ? pmCanvas.wearPct : 0.1) * 100);
    const readP = Math.min(95, m.recentDeliveries.slice(-6).filter(s => s.startsWith(m.deliveryId)).length * 28);
    intelEl.innerHTML = `
      <div class="msg"><b>🏟️ Pitch &amp; Weather:</b> Surface <b>${m.pitchType}</b> • Crack/Wear <b>${wear}%</b> • Overcast: <b>${m.overcast?'YES (Swing+)':'NO'}</b> • Dew: <b>${m.dewFactor}</b></div>
      <div class="msg"><b>🏏 Striker Profile:</b> ${striker.name} (${striker.phase}) • Settled: <b>${Math.round(striker.settled)}%</b> • AI Read Meter: <b>${readP}%</b></div>
      <div class="msg"><b>🎯 Bowler Spell:</b> ${bowler.name} (${bowler.isSpin?'Spin':'Pace'}) • Stamina: <b>${Math.round(bowler.stamina)}%</b> • Effort: <b>${m.effortPct}%</b></div>`;
  }
}

function pmUpdateHUD() {
  if (!pmMatch) return;
  const m = pmMatch;
  const batT = getActiveBattingTeam();
  const bowlT = getActiveBowlingTeam();
  const kit = getPMKit(batT.id, m.format);
  const bc = m.batCards[m.inn - 1];
  const bwc = m.bowlCards[m.inn - 1];
  const striker = bc[m.strikerIdx] || bc[0];
  const nonStriker = bc[m.nonStrikerIdx] || bc[1] || striker;
  const bowler = bwc[m.bowlerIdx % bwc.length];

  const badge = document.getElementById('pmHudBadge');
  if (badge) { badge.style.background = kit.badgeBg; badge.style.color = kit.badgeText; badge.textContent = batT.id; }

  const sc = document.getElementById('pmHudScore');
  const ovStr = `${Math.floor(m.balls/6)}.${m.balls%6}`;
  const crr = (m.runs / Math.max(0.16, m.balls/6)).toFixed(2);
  let eq = `CRR ${crr}`;
  if (m.format === 'TEST') {
    const sess = (m.totalMatchBalls % 540) < 180 ? 'LUNCH' : (m.totalMatchBalls % 540) < 360 ? 'TEA' : 'STUMPS';
    eq = `Day ${m.testDay} • ${sess} • Inn ${m.inn}/4`;
  } else if (m.inn === 2 && m.target) {
    const need = Math.max(0, m.target - m.runs);
    const bl = Math.max(1, m.maxBalls - m.balls);
    eq = `Need ${need} off ${bl}b • RRR ${((need/bl)*6).toFixed(2)}`;
  }
  if (sc) sc.innerHTML = `${m.runs}/${m.wkts} <small style="color:#cbd5e1">(${ovStr}${m.format!=='TEST'?'/'+m.maxOvers:''} ov)</small> • <span style="color:#34d399">${eq}</span>`;

  const batL = document.getElementById('pmHudBatters');
  if (batL) batL.innerHTML = `🏏 <b style="color:#facc15">${striker.name}*</b> ${striker.r}(${striker.b}) | ${nonStriker.name} ${nonStriker.r}(${nonStriker.b})`;

  const bowlL = document.getElementById('pmHudBowler');
  if (bowlL) bowlL.innerHTML = `🎯 <b>${bowler.name}</b> ${bowler.ov}.${bowler.balls}-${bowler.maidens}-${bowler.r}-${bowler.w}`;

  const drsBtn = document.getElementById('btnPmDrs');
  if (drsBtn) drsBtn.disabled = !m.lastDRS || m.drsLeft <= 0;

  const ctrlPills = document.getElementById('pmCtrlModePills');
  if (ctrlPills) {
    ctrlPills.style.display = m.gmId ? 'none' : 'flex';
  }
  const gmPill = document.getElementById('pmGmLockPill');
  if (gmPill) {
    if (m.gmId) {
      gmPill.style.display = 'inline-flex';
      gmPill.textContent = `🛡️ GM: ${m.gmId} (${isUserControllingBatter() ? 'BATTING' : 'BOWLING'})`;
    } else gmPill.style.display = 'none';
  }
  pmRenderAnalyticsPanes();
}
