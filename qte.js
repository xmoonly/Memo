/* === QTE SYSTEM === */

const QTE_LAYOUT_CONFIG = {
  bottomRatio: 0.22,  
  widthRatio: 0.80,   
  maxWidthPx: 850     
};

function updateQTEDynamicLayout() {
  const qteScreen = document.getElementById('screen-qte');
  const lane = document.getElementById('qte-lane');
  const jfArea = document.getElementById('qte-jf-area');
  
  if (!qteScreen || !lane) return;

  const screenW = qteScreen.clientWidth;
  const screenH = qteScreen.clientHeight;

  const bottomPx = screenH * QTE_LAYOUT_CONFIG.bottomRatio;
  const laneWidth = Math.min(screenW * QTE_LAYOUT_CONFIG.widthRatio, QTE_LAYOUT_CONFIG.maxWidthPx);

  lane.style.position = 'absolute';
  lane.style.bottom = `${bottomPx}px`;
  lane.style.left = '50%';
  lane.style.transform = 'translateX(-50%)';
  lane.style.width = `${laneWidth}px`;
  lane.style.margin = '0';

  if (jfArea) {
    jfArea.style.position = 'absolute';
    jfArea.style.top = '60px';
    jfArea.style.bottom = `${bottomPx + lane.offsetHeight + 15}px`;
    jfArea.style.left = '0';
    jfArea.style.right = '0';
  }
}

window.addEventListener('resize', updateQTEDynamicLayout);

function attachHandDrawnRibbons(jfContainer) {
  const innerShape = jfContainer.classList.contains('jf-simple-shape') 
    ? jfContainer 
    : (jfContainer.querySelector('.jf-simple-shape') || jfContainer);

  innerShape.style.position = 'relative'; // 确保绝对定位基准正确

  const old = innerShape.querySelector('.organic-ribbon-overlay');
  if (old) old.remove();

  const svgNS = "http://www.w3.org/2000/svg";
  const ribbonSvg = document.createElementNS(svgNS, "svg");
  ribbonSvg.setAttribute("class", "organic-ribbon-overlay");
  ribbonSvg.setAttribute("id", "organic-ribbon-overlay");
  ribbonSvg.setAttribute("viewBox", "0 0 100 110");
  ribbonSvg.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:15;";

  ribbonSvg.innerHTML = `
    <defs>
      <filter id="softRibbonGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="1.5" result="blur"/>
        <feMerge>
          <feMergeNode in="blur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>
    <!-- 光带 1: 斜向松垮环绕水母伞顶 -->
    <path class="hand-ribbon-path ribbon-wave-1" 
          d="M 20,32 C 34,16 68,18 80,34 C 64,50 32,48 20,32 Z" 
          fill="none" stroke="rgba(160, 245, 255, 0.85)" stroke-width="1.3" filter="url(#softRibbonGlow)" />
    <!-- 光带 2: 柔和的波浪光圈环绕下伞边缘 -->
    <path class="hand-ribbon-path ribbon-wave-2" 
          d="M 16,46 C 32,56 68,56 84,44 C 68,34 32,34 16,46 C 30,60 70,60 84,46" 
          fill="none" stroke="rgba(245, 190, 255, 0.8)" stroke-width="1.3" filter="url(#softRibbonGlow)" />
    <!-- 光带 3: 顺着触手飘逸延伸的细光束 -->
    <path class="hand-ribbon-path ribbon-wave-3" 
          d="M 30,44 C 42,65 28,86 44,104 C 54,84 46,62 50,46" 
          fill="none" stroke="rgba(255, 235, 170, 0.75)" stroke-width="1.1" filter="url(#softRibbonGlow)" />
  `;

  innerShape.appendChild(ribbonSvg);
}

const QTESystem={
  session:null,rafId:null,keyHandler:null,countdownInterval:null,
  DIRS:['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'],
  SYM:{ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→'},
  
  start(speciesId){
    AudioEngine.stopBgm();
    AudioEngine.resume();
    CatchScene.leave();
    const sp=SPECIES.find(s=>s.id===speciesId);if(!sp)return;
    
    document.getElementById('qte-species-name').textContent='打捞: '+sp.name;
    document.getElementById('qte-score').textContent='0';
    document.getElementById('qte-combo').textContent='';
    document.getElementById('qte-results').classList.remove('show');
    
    const lane=document.getElementById('qte-lane');
    lane.querySelectorAll('.qte-arrow').forEach(a=>a.remove());
    let hitZone = lane.querySelector('.qte-hit-zone');
    if (!hitZone) {
      hitZone = document.createElement('div');
      hitZone.className = 'qte-hit-zone';
      hitZone.innerHTML = '<div class="qte-hit-zone-label">HIT</div>';
      lane.appendChild(hitZone);
    }
    
    const jfA=document.getElementById('qte-jf-area');
    jfA.innerHTML='';
    const jfElement = JellyfishRenderer.create(sp, 1.4);
    jfElement.classList.add('qte-jf-swimming');
    
    jfA.appendChild(jfElement);
    attachHandDrawnRibbons(jfElement); 
    
    ScreenManager.show('qte');
    setTimeout(updateQTEDynamicLayout, 10);
    
    if(this.keyHandler) document.removeEventListener('keydown', this.keyHandler);
    if(this.countdownInterval) clearInterval(this.countdownInterval);
    if(this.rafId) cancelAnimationFrame(this.rafId);
    this.session = null;
    
    let cdOverlay = document.getElementById('qte-cd-overlay');
    if(!cdOverlay) {
      cdOverlay = document.createElement('div');
      cdOverlay.id = 'qte-cd-overlay';
      cdOverlay.style.cssText = 'position:absolute;top:0;left:0;right:0;bottom:0;z-index:80;display:flex;align-items:center;justify-content:center;font-size:80px;font-weight:bold;color:#ffd740;text-shadow:0 0 30px rgba(255,215,0,0.8);pointer-events:none;transition:all 0.2s ease;';
      document.getElementById('screen-qte').appendChild(cdOverlay);
    }
    cdOverlay.style.opacity = '1';
    
    let count = 3;
    cdOverlay.textContent = count;
    AudioEngine.playSfx('mb_click');
    
    this.countdownInterval = setInterval(() => {
      count--;
      if(count > 0) {
        cdOverlay.textContent = count;
        AudioEngine.playSfx('mb_click');
      } else if(count === 0) {
        cdOverlay.textContent = 'START!';
        AudioEngine.playSfx('hit');
      } else {
        clearInterval(this.countdownInterval);
        cdOverlay.style.opacity = '0';
        this.beginQTESession(sp, lane);
      }
    }, 1000);
  },
  
  beginQTESession(sp, lane){
    const x = sp.rarity;
    const y = 3 * x + 2;
    const totalDuration = x < 4 ? 10.0 : 25.0;
    
    const now = AudioEngine.ctx.currentTime;
    AudioEngine.schedulePieceForDuration(sp.piece, 0, totalDuration);
    
    const piece = BACH_PIECES[sp.piece];
    const spb = 60 / piece.bpm;
    const pieceLenBeats = piece.notes[piece.notes.length - 1][1] + piece.notes[piece.notes.length - 1][2];
    const pieceLenSec = pieceLenBeats * spb;
    
    const musicalBeatTimes = [];
    let loopSec = 0;
    while(loopSec < totalDuration) {
      piece.notes.forEach(([m, b, d]) => {
        const noteSec = loopSec + b * spb;
        if(noteSec >= 1.5 && noteSec <= totalDuration - 0.8) {
          musicalBeatTimes.push(noteSec);
        }
      });
      loopSec += pieceLenSec;
    }
    
    const sortedBeats = [...new Set(musicalBeatTimes)].sort((a,b)=>a-b);
    const selectedHitTimes = [];
    
    if(sortedBeats.length >= y) {
      for(let i = 0; i < y; i++) {
        const idx = Math.round(i * (sortedBeats.length - 1) / (y - 1));
        selectedHitTimes.push(sortedBeats[idx]);
      }
    } else {
      const step = (totalDuration - 2.5) / (y - 1);
      for(let i = 0; i < y; i++) selectedHitTimes.push(1.5 + i * step);
    }
    
    const seq = [];
    for(let i = 0; i < y; i++) {
      const relHitTime = selectedHitTimes[i];
      const absHitTime = now + relHitTime;
      
      seq.push({
        beat: i,
        time: absHitTime,
        dir: this.DIRS[Math.floor(Math.random() * 4)],
        state: 'pending',
        el: null
      });
    }
    
    this.session = {
      speciesId: sp.id, sp, sequence: seq, score: 0, combo: 0, maxCombo: 0,
      totalHits: 0, perfects: 0, startTime: now, duration: totalDuration,
      endTime: now + totalDuration, laneWidth: lane.offsetWidth
    };
    
    seq.forEach(s => {
      const el = document.createElement('div');
      el.className = 'qte-arrow';
      el.textContent = this.SYM[s.dir];
      el.style.display = 'none';
      lane.appendChild(el);
      s.el = el;
    });
    
    this.keyHandler = e => {
      if(this.DIRS.includes(e.key)){
        e.preventDefault();
        this.handleInput(e.key);
      }
    };
    document.addEventListener('keydown', this.keyHandler);
    this.renderLoop();
  },

  renderLoop(){
    if(!this.session) return;
    const now = AudioEngine.ctx.currentTime, s = this.session, hzx = 130, at = 2.0;
    s.sequence.forEach(ar => {
      if(ar.state === 'pending' || ar.state === 'hit_anim'){
        const tu = ar.time - now;
        if(tu < at + 0.5 && tu > -0.5){
          ar.el.style.display = 'flex';
          ar.el.style.left = (hzx + (tu / at) * (s.laneWidth - hzx - 60)) + 'px';
        }
        if(ar.state === 'pending' && tu < -0.35){
          ar.state = 'missed';
          ar.el.classList.add('missed');
          s.combo = 0;
          this.updateCombo();
        }
      }
    });
    if(now > s.endTime + 0.3){
      this.showResults();
      return;
    }
    this.rafId = requestAnimationFrame(() => this.renderLoop());
  },

  handleInput(dir){
    if(!this.session) return;
    const now = AudioEngine.ctx.currentTime, s = this.session;
    let best = null, bd = Infinity;
    s.sequence.forEach(a => {
      if(a.state !== 'pending' || a.dir !== dir) return;
      const d = Math.abs(a.time - now);
      if(d < bd && d < 0.5){ bd = d; best = a; }
    });
    if(!best) return;
    
    let grade, pts;
    if(bd < 0.08){ grade = 'perfect'; pts = 100; s.perfects++; }
    else if(bd < 0.18){ grade = 'good'; pts = 60; }
    else if(bd < 0.35){ grade = 'ok'; pts = 30; }
    else return;
    
    best.state = 'hit_anim'; best.el.classList.add('hit-' + grade);
    s.combo++; s.totalHits++; if(s.combo > s.maxCombo) s.maxCombo = s.combo;
    
    const ribbonOverlay = document.getElementById('organic-ribbon-overlay');
    if (ribbonOverlay && (grade === 'perfect' || grade === 'good')) {
      ribbonOverlay.classList.add('active');
    }

    let netBonus = 1.0;
    if ((GameState.state.inventory.net_golden || 0) > 0) netBonus = 1.25;
    else if ((GameState.state.inventory.net_silver || 0) > 0) netBonus = 1.10;
    
    let finalPts = Math.round(pts * netBonus);
    let comboMult = 1 + Math.floor(s.combo / 5) * 0.2;
    let scoreGained = Math.round(finalPts * comboMult);
    
    s.score += scoreGained;
    document.getElementById('qte-score').textContent = s.score;
    this.updateCombo();
    AudioEngine.playSfx('hit');
    
    const fb = document.getElementById('qte-feedback');
    fb.textContent = (grade === 'perfect' ? 'PERFECT! ' : grade === 'good' ? 'GOOD ' : 'OK ') + '+' + scoreGained;
    fb.className = 'qte-feedback show ' + grade;
    setTimeout(() => fb.classList.remove('show'), 300);
    setTimeout(() => { best.el.style.opacity = '0'; }, 200);
  },

  updateCombo(){
    const s = this.session; if(!s) return;
    document.getElementById('qte-combo').textContent = s.combo > 1 ? s.combo + 'x COMBO' : '';
  },

  showResults(){
    if(this.rafId) cancelAnimationFrame(this.rafId);
    if(this.keyHandler) document.removeEventListener('keydown', this.keyHandler);
    AudioEngine.stopAllScheduled();
    const s = this.session; if(!s) return;
    
    const tot = s.sequence.length;
    const hasNet = ((GameState.state.inventory.net_silver || 0) > 0 || (GameState.state.inventory.net_golden || 0) > 0);
    
    let cr, ql, ge;
    if (!hasNet && s.totalHits < tot) {
      cr = 'escape';
      ql = '未全部命中！没有购买渔网的情况下，需要全部成功才能捕获水母！';
      ge = 5;
    } else {
      const hr = tot > 0 ? s.totalHits / tot : 0;
      if(hr < .3){ cr = 'escape'; ql = '水母溜走了...'; ge = 5; }
      else if(hr < .6){ cr = 'common'; ql = '普通品质'; ge = 15 + s.sp.rarity * 5; }
      else if(hr < .85){ cr = 'healthy'; ql = '健康品质'; ge = 30 + s.sp.rarity * 10; }
      else { cr = 'pristine'; ql = '完美品质!'; ge = 60 + s.sp.rarity * 20; }
    }
    
    GameState.addGold(ge);
    if(cr !== 'escape'){
      const col = GameState.state.collection[s.speciesId]; col.discovered = true; col.count++;
      const tank = GameState.state.tanks.find(t => {
        const maxCap = GameState.getTankMaxCap(t);
        return (!t.jellyfish || t.jellyfish.length < maxCap);
      });
      if(tank){
        if(!tank.jellyfish) tank.jellyfish = [];
        tank.jellyfish.push({ id: s.speciesId, addedAt: Date.now(), bred: false });
      }
      GameState.state.stats.totalCaught++; GameState.save(); 
      
      AudioEngine.playSfx('music_box_ting');
      
      const ribbonOverlay = document.getElementById('organic-ribbon-overlay');
      if (ribbonOverlay) ribbonOverlay.classList.add('active');
    } else { 
      const ribbonOverlay = document.getElementById('organic-ribbon-overlay');
      if (ribbonOverlay) ribbonOverlay.classList.remove('active');
      AudioEngine.playSfx('miss'); 
    }
    
    const card = document.getElementById('qte-results-card');
    card.innerHTML = `<h2>${cr === 'escape' ? '水母逃跑了!' : '捕获成功!'}</h2><div class="result-jf" id="result-jf"></div><div class="result-stats">命中: ${s.totalHits}/${tot} | 最大连击: ${s.maxCombo} | Perfect: ${s.perfects}</div><div class="result-stats">${ql}</div><div class="result-gold" style="color:#ffd740;font-weight:bold;">+${ge} 金币</div><button id="qte-back-btn">返回</button>`;
    if(cr !== 'escape') document.getElementById('result-jf').appendChild(JellyfishRenderer.create(s.sp, 1.1));
    document.getElementById('qte-results').classList.add('show');
    document.getElementById('qte-back-btn').onclick = () => {
      this.session = null;
      ScreenManager.show('main');
      AudioEngine.playBgm();
    };
  }
};