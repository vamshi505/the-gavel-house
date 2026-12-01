// ============================================================================
// THE GAVEL HOUSE — ANNUAL YOUTH INTAKE (10 IND + 10 OS), IPL BOARD MEETING
// & PRE-AUCTION COACHING STAFF REVIEW (v65)
// ============================================================================

const REAL_IND_YOUTH_POOL = [
  { name:'Lakshya Raichandani', role:'B', age:18, ovr:76, base:30, sr:142, econ:null, phase:'Top Anchor' },
  { name:'Aaryavir Sehwag', role:'B', age:18, ovr:77, base:30, sr:154, econ:null, phase:'PP Opener' },
  { name:'Anvay Dravid', role:'WK', age:18, ovr:76, base:30, sr:141, econ:null, phase:'WK Middle' },
  { name:'Yashbardhan Singh Chauhan', role:'AR', age:18, ovr:75, base:30, sr:138, econ:8.1, phase:'Pace AR' },
  { name:'Abhigyan Kundu', role:'WK', age:18, ovr:77, base:30, sr:146, econ:null, phase:'WK Finisher' },
  { name:'Aaron George', role:'B', age:18, ovr:75, base:30, sr:144, econ:null, phase:'Middle Enforcer' },
  { name:'Vedant Trivedi', role:'B', age:18, ovr:74, base:30, sr:139, econ:null, phase:'Top Anchor' },
  { name:'Mohamed Enaan', role:'BW', age:18, ovr:76, base:30, sr:80, econ:7.5, phase:'Mystery Spin' },
  { name:'Deepesh Devendran', role:'BW', age:18, ovr:77, base:30, sr:74, econ:7.9, phase:'Death Pace' },
  { name:'Henil Patel', role:'BW', age:18, ovr:75, base:30, sr:76, econ:8.1, phase:'PP Swing Pace' },
  { name:'Udhav Mohan', role:'BW', age:18, ovr:75, base:30, sr:72, econ:8.0, phase:'Express Pace' },
  { name:'Kishan Kumar Singh', role:'BW', age:18, ovr:74, base:30, sr:75, econ:8.2, phase:'PP Swing Pace' },
  { name:'Kushagra Ojha', role:'B', age:18, ovr:74, base:30, sr:145, econ:null, phase:'Death Finisher' },
  { name:'Arjun Rajput', role:'AR', age:18, ovr:75, base:30, sr:136, econ:8.0, phase:'Spin AR' },
  { name:'Mohit Ulva', role:'AR', age:19, ovr:76, base:30, sr:140, econ:7.9, phase:'Spin AR' },
  { name:'V.K. Vineeth', role:'B', age:18, ovr:74, base:30, sr:143, econ:null, phase:'PP Opener' },
  { name:'Rajat Baghel', role:'WK', age:18, ovr:74, base:30, sr:142, econ:null, phase:'WK Opener' },
  { name:'Aryan Savsani', role:'BW', age:18, ovr:74, base:30, sr:70, econ:7.8, phase:'Middle Spin' },
  { name:'Kavya Patel', role:'AR', age:18, ovr:74, base:30, sr:137, econ:8.2, phase:'Finisher AR' },
  { name:'Ishan Sood', role:'BW', age:18, ovr:75, base:30, sr:72, econ:8.1, phase:'Express Pace' }
];

const REAL_OS_YOUTH_POOL = [
  { name:'Thomas Rew', role:'WK', age:19, ovr:79, base:50, sr:152, econ:null, phase:'WK Middle' },
  { name:'Ben Mayes', role:'B', age:19, ovr:78, base:50, sr:148, econ:null, phase:'PP Opener' },
  { name:'Manny Lumsden', role:'BW', age:19, ovr:78, base:50, sr:75, econ:7.8, phase:'Express Pace' },
  { name:'Caleb Falconer', role:'AR', age:19, ovr:77, base:50, sr:142, econ:8.1, phase:'Pace AR' },
  { name:'Alex Green', role:'BW', age:19, ovr:76, base:50, sr:74, econ:8.0, phase:'PP Swing Pace' },
  { name:'James Minto', role:'BW', age:18, ovr:77, base:50, sr:72, econ:7.9, phase:'Death Pace' },
  { name:'Jewel Andrew', role:'WK', age:19, ovr:79, base:50, sr:154, econ:null, phase:'WK Finisher' },
  { name:'Shamar Apple', role:'B', age:19, ovr:77, base:50, sr:158, econ:null, phase:'Death Finisher' },
  { name:'Joshua Dorne', role:'B', age:19, ovr:76, base:50, sr:140, econ:null, phase:'Top Anchor' },
  { name:'Oliver Peake', role:'B', age:19, ovr:78, base:50, sr:146, econ:null, phase:'Middle Enforcer' },
  { name:'Will Malajczuk', role:'B', age:19, ovr:77, base:50, sr:152, econ:null, phase:'PP Opener' },
  { name:'Hayden Schiller', role:'AR', age:19, ovr:76, base:50, sr:138, econ:8.1, phase:'Pace AR' },
  { name:'Hugo Bogue', role:'B', age:19, ovr:76, base:50, sr:147, econ:null, phase:'Middle Enforcer' },
  { name:'Mason Clarke', role:'BW', age:19, ovr:76, base:50, sr:74, econ:8.0, phase:'Express Pace' },
  { name:'Muhammad Bulbulia', role:'B', age:19, ovr:77, base:50, sr:144, econ:null, phase:'Top Anchor' },
  { name:'Daniel Bosman', role:'BW', age:19, ovr:76, base:50, sr:72, econ:8.1, phase:'Death Pace' },
  { name:'Corne Botha', role:'AR', age:19, ovr:76, base:50, sr:141, econ:8.2, phase:'Finisher AR' },
  { name:'Vimath Dinsara', role:'B', age:19, ovr:76, base:50, sr:143, econ:null, phase:'Middle Enforcer' },
  { name:'Kavija Gamage', role:'AR', age:19, ovr:77, base:50, sr:145, econ:7.8, phase:'Spin AR' },
  { name:'Azizul Hakim Tamim', role:'AR', age:19, ovr:77, base:50, sr:140, econ:7.7, phase:'Spin AR' }
];

const IPL_BOARD_RULES_CATALOG = [
  {
    id:'FIVE_OS_XI',
    title:'5 Overseas Players Allowed in Playing XI',
    desc:'Teams may field up to 5 Overseas players in their Playing XI (up from 4) to boost international star power.',
    impactTag:'PLAYING XI RULE'
  },
  {
    id:'PURSE_BOOST',
    title:'Mega Purse Expansion (+₹15 Cr)',
    desc:'IPL Governing Council increases every franchise purse by ₹15.00 Cr for this season to fuel bigger bidding wars.',
    impactTag:'AUCTION PURSE'
  },
  {
    id:'NO_IMPACT_SUB',
    title:'Impact Player Rule Abolished',
    desc:'Pure 11 vs 11 cricket returns! Impact Substitutes are disabled for this season, making genuine All-Rounders priceless.',
    impactTag:'MATCH RULE'
  },
  {
    id:'NO_BID_CAP',
    title:'₹25 Cr Bid Cap Removed (Unlimited)',
    desc:'The ₹25.00 Cr ceiling is lifted for this auction — franchises can bid without any upper limit on marquee superstars.',
    impactTag:'AUCTION RULE'
  },
  {
    id:'EXTRA_RTM',
    title:'Bonus Right-To-Match (RTM) Card',
    desc:'Every franchise receives +1 extra RTM card for this auction to protect their core stars.',
    impactTag:'AUCTION RULE'
  },
  {
    id:'POWER_SURGE',
    title:'2-Over Batting Power Surge',
    desc:'Batting teams get a 2-over Power Surge in the middle/death overs, increasing scoring rates and boundary drama.',
    impactTag:'MATCH RULE'
  }
];

function buildProceduralYoungster(isOS, idx, seasonNum){
  const indFirst = ['Rohan','Aarav','Dev','Pranav','Siddharth','Kabir','Vihaan','Nikhil','Aditya','Tushar','Yash','Omkar','Parth','Samarth'];
  const indLast  = ['Deshmukh','Kulkarni','Choudhary','Bhardwaj','Nair','Reddy','Bhatia','Solanki','Rathore','Joshi','Tiwari','Malik','Shetty','Verma'];
  const osFirst  = ['Liam','Noah','Ethan','Callum','Toby','Aiden','Marcus','Devon','Kieran','Lachlan','Jaden','Rory','Tariq','Nolan'];
  const osLast   = ['Vance','Mercer','Thornton','Kerr','Bates','Pretorius','Dixon','Sinclair','Houghton','Mendez','Galloway','Sutherland','Holder','Forde'];
  const roles = ['B','B','WK','AR','AR','BW','BW'];
  const role = roles[(idx + seasonNum) % roles.length];
  const fn = isOS ? osFirst[(idx * 3 + seasonNum) % osFirst.length] : indFirst[(idx * 3 + seasonNum) % indFirst.length];
  const ln = isOS ? osLast[(idx * 5 + seasonNum * 2) % osLast.length] : indLast[(idx * 5 + seasonNum * 2) % indLast.length];
  return {
    name: `${fn} ${ln}`,
    role,
    age: 18 + (idx % 3),
    ovr: 74 + ((idx + seasonNum) % 7),
    base: isOS ? 50 : 30,
    sr: role === 'BW' ? 75 : (136 + (idx % 20)),
    econ: (role === 'BW' || role === 'AR') ? +(7.5 + (idx % 12) * 0.1).toFixed(2) : null,
    phase: role === 'B' ? 'PP Opener' : role === 'WK' ? 'WK Finisher' : role === 'AR' ? 'Pace AR' : 'Express Pace'
  };
}

async function generateAIYoungsters(countInd, countOS, seasonNum){
  if (!getSavedApiKey() || (countInd <= 0 && countOS <= 0)) return null;
  const prompt = `Generate ${countInd} realistic Indian SMAT/U-19 cricket prospects and ${countOS} realistic Overseas U-19/T20 cricket prospects (ages 18-20) for IPL Season ${seasonNum}.
Return ONLY valid JSON:
{"indian": [{"name": "Full Name", "role": "B"|"WK"|"AR"|"BW", "age": 19, "ovr": 76, "sr": 144, "econ": 7.9}], "overseas": [{"name": "Full Name", "role": "B"|"WK"|"AR"|"BW", "age": 19, "ovr": 77, "sr": 146, "econ": 8.0}]}`;
  return await callGeminiJSON(prompt, 0.85, 6500);
}

async function injectAnnualYouthIntake(seasonNum){
  if (!Array.isArray(state.usedYouthNames)) state.usedYouthNames = [];
  const existingNames = new Set(state.players.map(p => p.name.toLowerCase()));
  const usedSet = new Set(state.usedYouthNames.map(n => n.toLowerCase()));

  const indBatch = [];
  for (const cand of REAL_IND_YOUTH_POOL) {
    if (indBatch.length >= 10) break;
    const nl = cand.name.toLowerCase();
    if (!existingNames.has(nl) && !usedSet.has(nl)) {
      indBatch.push({ ...cand, os: false });
      existingNames.add(nl);
      state.usedYouthNames.push(cand.name);
    }
  }

  const osBatch = [];
  for (const cand of REAL_OS_YOUTH_POOL) {
    if (osBatch.length >= 10) break;
    const nl = cand.name.toLowerCase();
    if (!existingNames.has(nl) && !usedSet.has(nl)) {
      osBatch.push({ ...cand, os: true });
      existingNames.add(nl);
      state.usedYouthNames.push(cand.name);
    }
  }

  const needInd = 10 - indBatch.length;
  const needOS = 10 - osBatch.length;

  // If real youth pool runs out, generate new players using integrated AI (with procedural fallback)!
  if (needInd > 0 || needOS > 0) {
    const aiGen = await generateAIYoungsters(needInd, needOS, seasonNum);
    if (aiGen && Array.isArray(aiGen.indian)) {
      for (const g of aiGen.indian) {
        if (indBatch.length >= 10) break;
        if (g && g.name && !existingNames.has(g.name.toLowerCase())) {
          indBatch.push({ name: g.name, role: ['B','WK','AR','BW'].includes(g.role) ? g.role : 'B', age: g.age || 19, ovr: Math.min(83, Math.max(72, g.ovr || 76)), base: 30, sr: g.sr || 140, econ: g.econ || null, os: false, aiGenerated: true });
          existingNames.add(g.name.toLowerCase());
        }
      }
    }
    if (aiGen && Array.isArray(aiGen.overseas)) {
      for (const g of aiGen.overseas) {
        if (osBatch.length >= 10) break;
        if (g && g.name && !existingNames.has(g.name.toLowerCase())) {
          osBatch.push({ name: g.name, role: ['B','WK','AR','BW'].includes(g.role) ? g.role : 'AR', age: g.age || 19, ovr: Math.min(84, Math.max(73, g.ovr || 77)), base: 50, sr: g.sr || 142, econ: g.econ || null, os: true, aiGenerated: true });
          existingNames.add(g.name.toLowerCase());
        }
      }
    }
    let fallbackIdx = 0;
    while (indBatch.length < 10) {
      const p = buildProceduralYoungster(false, fallbackIdx++, seasonNum);
      if (!existingNames.has(p.name.toLowerCase())) {
        indBatch.push({ ...p, os: false, aiGenerated: true });
        existingNames.add(p.name.toLowerCase());
      }
    }
    while (osBatch.length < 10) {
      const p = buildProceduralYoungster(true, fallbackIdx++, seasonNum);
      if (!existingNames.has(p.name.toLowerCase())) {
        osBatch.push({ ...p, os: true, aiGenerated: true });
        existingNames.add(p.name.toLowerCase());
      }
    }
  }

  const combined = [...indBatch, ...osBatch];
  combined.forEach(item => {
    const newId = state.players.length;
    const role = item.role;
    const master = (role === 'B' || role === 'WK') ? 'Batters' : role === 'AR' ? 'All-Rounders' : 'Bowlers';
    const newP = {
      id: newId,
      name: item.name,
      set: `Youth S${seasonNum}`,
      role,
      os: Boolean(item.os),
      base: item.base || (item.os ? 50 : 30),
      ovr: item.ovr || 76,
      age: item.age || 18,
      tier: item.ovr >= 80 ? 'B' : 'C',
      fairVal: item.os ? 240 : 180,
      master,
      status: 'AVAIL',
      soldTo: null,
      soldPrice: 0,
      injured: false,
      youthIntake: true,
      aiGenerated: Boolean(item.aiGenerated)
    };
    Object.assign(newP, computePlayerSplitStats(newP, newId));
    if (item.sr) newP.sr = item.sr;
    if (item.econ) newP.econ = item.econ;
    if (item.phase) newP.phase = item.phase;
    state.players.push(newP);
  });

  const msg = `🌟 SEASON ${seasonNum} YOUTH INTAKE: +10 Indian SMAT/U-19 & +10 Overseas Youngsters added to the Auction Pool!`;
  pushTicker(msg);
  addReaction(msg, '#10b981');
  showToast(`🌟 Added 20 New Youngsters (10 IND + 10 OS) to Pool!`);
  renderAll();
  saveState();
}

// ============================================================================
// ANNUAL IPL GOVERNING COUNCIL / BOARD MEETING (DYNAMIC RULES + AI REACTIONS)
// ============================================================================
let pendingBoardRule = null;

async function openIPLBoardMeetingModal(seasonNum){
  const sNum = seasonNum || (state.seasonNumber || 1);
  if (!state.activeSeasonRules) state.activeSeasonRules = [];
  const rule = IPL_BOARD_RULES_CATALOG[(sNum + Math.floor(Math.random() * IPL_BOARD_RULES_CATALOG.length)) % IPL_BOARD_RULES_CATALOG.length];
  pendingBoardRule = rule;

  document.getElementById('bmTitle').textContent = `🏛️ IPL BOARD MEETING — SEASON ${sNum} RULES`;
  document.getElementById('bmSub').textContent = `Governing Council Proposal • Implemented immediately for Season ${sNum}`;
  document.getElementById('bmRuleBox').innerHTML = `
    <span class="pill pill-warn" style="margin-bottom:5px">${rule.impactTag}</span>
    <div style="font-family:'Chakra Petch',sans-serif;font-size:18px;font-weight:700;color:var(--gold)">${rule.title}</div>
    <div style="font-size:12px;color:var(--text);margin-top:4px">${rule.desc}</div>`;

  const feed = document.getElementById('bmReactionsFeed');
  feed.innerHTML = `<div class="msg" style="opacity:0.75">🎙️ Franchise GMs &amp; senior players reacting to the IPL Board announcement...</div>`;
  document.getElementById('boardMeetingBackdrop')?.classList.add('open');

  // Generate AI reactions (some excited, some angry & questioning the Board!)
  let reactions = null;
  if (getSavedApiKey()) {
    const prompt = `IPL Governing Council just announced a new rule for Season ${sNum}: "${rule.title}" (${rule.desc}).
Generate 4 vivid, realistic reactions (max 22 words each): 2 from IPL Franchise GMs (1 excited, 1 angry/questioning the Board) and 2 from star IPL players (1 thrilled, 1 unhappy/concerned).
Return ONLY valid JSON: {"reactions": [{"who": "CSK GM", "mood": "ANGRY"|"EXCITED", "text": "..."}, ...]}`;
    const aiRes = await callGeminiJSON(prompt, 0.85, 6000);
    if (aiRes && Array.isArray(aiRes.reactions) && aiRes.reactions.length) reactions = aiRes.reactions;
  }

  if (!reactions) {
    reactions = [
      { who:'RCB GM', mood:'EXCITED', text:`Love this energy! "${rule.title}" rewards bold, aggressive franchises — we are 100% behind the Board!` },
      { who:'CSK GM', mood:'ANGRY', text:`Unacceptable! Changing rules like "${rule.title}" right before the auction disrupts our entire squad strategy!` },
      { who:'Hardik Pandya (Player)', mood:'EXCITED', text:`New rules keep the IPL fresh and unpredictable — players are pumped for Season ${sNum}!` },
      { who:'Jasprit Bumrah (Player)', mood:'ANGRY', text:`Did the Board even consult the players? "${rule.title}" puts extra pressure on our balance!` }
    ];
  }

  feed.innerHTML = reactions.map(r => {
    const isAngry = String(r.mood || '').toUpperCase().includes('ANGRY');
    return `<div class="msg" style="border-left-color:${isAngry?'#f43f5e':'#10b981'}">${isAngry?'😡':'🔥'} <b>${r.who}:</b> "${r.text}"</div>`;
  }).join('');
}

async function questionIPLBoard(){
  const inp = document.getElementById('bmQuestionInput');
  const q = (inp?.value || '').trim();
  if (!q || !pendingBoardRule) return;
  inp.value = '';
  const feed = document.getElementById('bmReactionsFeed');
  feed.innerHTML += `<div class="msg user"><b>You (${state.humanTeamId || 'Commissioner'}):</b> ${q}</div>`;
  feed.scrollTop = feed.scrollHeight;

  let reply = `We hear your concern on "${pendingBoardRule.title}", but the Governing Council believes this brings fresh energy to Season ${state.seasonNumber || 1}.`;
  if (getSavedApiKey()) {
    const prompt = `You are the IPL Governing Council Chairman in a live Board Meeting about the new rule "${pendingBoardRule.title}" (${pendingBoardRule.desc}).
A Franchise GM just questioned/challenged you: "${q}".
Reply in 1-2 sharp, authoritative yet realistic sentences (max 30 words).
Return ONLY valid JSON: {"reply": "..."}`;
    const aiRes = await callGeminiJSON(prompt, 0.75, 5500);
    if (aiRes && aiRes.reply) reply = aiRes.reply;
  }
  feed.innerHTML += `<div class="msg" style="border-left-color:var(--gold)">🏛️ <b>IPL Board Chairman:</b> "${reply}"</div>`;
  feed.scrollTop = feed.scrollHeight;
  beep(560, 0.06, 'sine', 0.08);
}

function implementBoardRuleAndContinue(approve=true){
  document.getElementById('boardMeetingBackdrop')?.classList.remove('open');
  if (approve && pendingBoardRule) {
    const r = pendingBoardRule;
    state.activeSeasonRules = [r.id];
    if (r.id === 'PURSE_BOOST') {
      state.teams.forEach(t => t.purse += 1500);
    } else if (r.id === 'NO_BID_CAP') {
      state.maxBidCap = 99999; MAX_BID_CAP = 99999;
    } else if (r.id === 'EXTRA_RTM') {
      state.teams.forEach(t => t.rtmCards = (t.rtmCards || 2) + 1);
    }
    const msg = `🏛️ IPL BOARD RULE PASSED (Season ${state.seasonNumber || 1}): ${r.title}!`;
    pushTicker(msg);
    addReaction(msg, '#facc15');
    sfxTrade();
    showToast(`🏛️ Rule Implemented: ${r.title}!`);
  } else {
    state.activeSeasonRules = [];
    showToast('🏛️ Board proposal rejected — Standard IPL rules kept.');
  }
  renderAll();
  saveState();
  // Immediately proceed to Pre-Auction Coaching Staff Review!
  setTimeout(() => openPreAuctionCoachReview(), 350);
}

// ============================================================================
// PRE-AUCTION COACHING STAFF REVIEW (AI GMs + USER GM)
// ============================================================================
async function openPreAuctionCoachReview(){
  const feed = document.getElementById('crAIFeed');
  const userBox = document.getElementById('crUserBox');
  if (!feed || !userBox) return;

  // 1. AI GMs decide whether they are happy with their coaching staff or want a change!
  const aiLogs = [];
  const freeHeads = shuffleArr(COACH_MARKET_POOL.head.filter(c => !state.teams.some(t => t.staff[0] === c.name)));
  let hireIdx = 0;

  state.teams.forEach(t => {
    if (t.id === state.humanTeamId) return;
    const wantsChange = (Math.random() < 0.25) && freeHeads[hireIdx];
    if (wantsChange) {
      const oldCoach = (t.staff[0] || '').split(' (')[0];
      const newH = freeHeads[hireIdx++];
      t.staff[0] = newH.name;
      t.pref = [...newH.pref];
      t.inflator = newH.inflator;
      t.mindset = newH.mindset;
      t.style = newH.mindset;
      t.chatter = `👔 New Head Coach: ${newH.name.split(' (')[0]} appointed!`;
      aiLogs.push(`<div class="msg" style="border-left-color:${t.color}">🔄 <b style="color:${t.color}">${t.id} GM:</b> Replaced <b>${oldCoach}</b> with <b>${newH.name}</b> — looking for fresh auction energy!</div>`);
    } else {
      aiLogs.push(`<div class="msg" style="border-left-color:#10b981;opacity:0.85">✅ <b>${t.id} GM:</b> Happy with <b>${(t.staff[0]||'Coach').split(' (')[0]}</b> — retaining coaching staff.</div>`);
    }
  });
  feed.innerHTML = aiLogs.join('');

  // 2. Ask User GM if they are happy with their Coaching Staff
  if (state.humanTeamId) {
    const myT = state.teams.find(x => x.id === state.humanTeamId);
    if (myT) {
      userBox.innerHTML = `
        <div style="background:var(--input-bg);border:1.5px solid var(--gold);border-radius:6px;padding:10px">
          <div style="font-size:11px;font-weight:800;color:var(--gold);margin-bottom:4px">🛡️ YOUR FRANCHISE (${myT.id}) COACHING STAFF</div>
          <div style="font-size:12px;margin-bottom:8px">
            <b>Head Coach:</b> ${myT.staff[0]}<br/>
            <b>Bowling / Director:</b> ${myT.staff[1]}<br/>
            <b>Mentor / Owner:</b> ${myT.staff[2]}
          </div>
          <div class="btn-row" style="margin-top:0">
            <button class="btn btn-green btn-sm" onclick="closeCoachReviewModal()">✅ Happy — Keep Staff</button>
            <button class="btn btn-gold btn-sm" onclick="closeCoachReviewModal();openCoachMarketDrawer()">🔄 Change Coaches</button>
          </div>
        </div>`;
    }
  } else {
    userBox.innerHTML = `
      <div class="btn-row" style="margin-top:0">
        <button class="btn btn-green btn-sm" onclick="closeCoachReviewModal()">✅ Continue to Auction</button>
        <button class="btn btn-blue btn-sm" onclick="closeCoachReviewModal();openCoachMarketDrawer()">👔 Edit Any Team's Coaches</button>
      </div>`;
  }

  document.getElementById('coachReviewBackdrop')?.classList.add('open');
  renderTeams();
  saveState();
}

function closeCoachReviewModal(){
  document.getElementById('coachReviewBackdrop')?.classList.remove('open');
}
