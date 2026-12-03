/* === TANK MANAGER === */
const TankManager={
  render(){
    const c=document.getElementById('tanks-container');c.innerHTML='';
    GameState.state.tanks.forEach((tank,idx)=>{
      const maxCap = GameState.getTankMaxCap(tank);
      const count = tank.jellyfish ? tank.jellyfish.length : 0;
      
      const el=document.createElement('div');el.className='tank';
      el.innerHTML=`
        <div class="tank-cap-hint">容量: ${count}/${maxCap}</div>
        <div class="tank-quality">品质 ${'★'.repeat(tank.quality)}${'☆'.repeat(5-tank.quality)}</div>
        <div class="tank-label">水母缸 #${idx+1}</div>
      `;
      
      for(let i=0;i<5;i++){const b=document.createElement('div');b.className='bubble';const sz=4+Math.random()*8;b.style.cssText=`width:${sz}px;height:${sz}px;left:${10+Math.random()*80}%;bottom:${Math.random()*30}%;animation-duration:${3+Math.random()*4}s;animation-delay:${Math.random()*3}s;`;el.appendChild(b)}
      
      if(tank.placedDecors && tank.placedDecors.length > 0) {
        tank.placedDecors.forEach(dec => {
          const decEl = ObserveUI.createDecorVisual(dec.id);
          decEl.style.position = 'absolute';
          decEl.style.left = dec.x + '%';
          decEl.style.top = dec.y + '%';
          decEl.style.transform = 'scale(0.55)';
          decEl.style.pointerEvents = 'none';
          el.appendChild(decEl);
        });
      } 

      if(tank.jellyfish && tank.jellyfish.length > 0){
        const wq = GameState.state.waterQuality || 1;
        const swimDur = Math.max(4, (12 - wq * 1.2)).toFixed(1);
        
        tank.jellyfish.forEach((jfObj,ji)=>{
          const spId = typeof jfObj === 'string' ? jfObj : jfObj.id;
          const sp=SPECIES.find(s=>s.id===spId);if(!sp)return;
          const swimWrap = document.createElement('div');
          swimWrap.className = 'swim-drift';
          swimWrap.style.position = 'absolute';
          swimWrap.style.left=(10+(ji%3)*80)+'px';
          swimWrap.style.top=(25+Math.floor(ji/3)*80)+'px';
          swimWrap.style.animationDelay=(ji * -1.5)+'s';
          swimWrap.style.setProperty('--swim-dur', `${swimDur}s`);
          
          const jf=JellyfishRenderer.create(sp, 0.55);
          swimWrap.appendChild(jf);
          el.appendChild(swimWrap);
        });
      }else{el.innerHTML+='<div class="tank-empty-hint">空缸<br><span style="font-size:10px;opacity:0.5">打捞水母来填满它</span></div>'}
      
      const obsBtn = document.createElement('button');
      obsBtn.className = 'tank-observe-btn';
      obsBtn.textContent = '观察水母缸';
      obsBtn.onclick = () => ScreenManager.show('observe', idx);
      el.appendChild(obsBtn);
      
      c.appendChild(el);
    });
  }
};

/* === PANORAMIC OBSERVE SCREEN === */
const ObserveUI={
  activeTankIndex: 0,
  pausedJellyfish: null,
  
  enter(tankIdx){
    this.activeTankIndex = tankIdx;
    document.getElementById('decor-panel').classList.remove('show');
    const ocean = document.getElementById('observe-ocean');
    ocean.innerHTML = '';
    
    CatchScene.buildOceanDecor(ocean);
    this.renderObserveDecors(ocean);
    
    const tank = GameState.state.tanks[tankIdx];
    const wq = GameState.state.waterQuality || 1;
    const animDurBase = Math.max(5, (16 - wq * 1.8));

    if(tank.jellyfish && tank.jellyfish.length > 0) {
      tank.jellyfish.forEach((jfObj, idx) => {
        const spId = typeof jfObj === 'string' ? jfObj : jfObj.id;
        const sp = SPECIES.find(s=>s.id===spId);
        if(!sp) return;
        
        const wrapper = document.createElement('div');
        wrapper.className = 'observe-jf';
        wrapper.style.position = 'absolute';
        wrapper.style.left = (12 + Math.random()*70) + '%';
        wrapper.style.top = (15 + Math.random()*55) + '%';
        
        const duration = (animDurBase + Math.random()*4).toFixed(1) + 's';
        const delay = (idx * -2.2) + 's';
        wrapper.style.animation = `observe-swim-anim ${duration} ease-in-out infinite ${delay}`;
        
        const jfElement = JellyfishRenderer.create(sp, 1.35);
        wrapper.appendChild(jfElement);
        
        wrapper.addEventListener('click', (e)=>{
          e.stopPropagation();
          this.triggerDanceCGCheck(wrapper, sp);
          this.showObservePopover(wrapper, sp);
        });
        ocean.appendChild(wrapper);
      });

      this.checkBreedingCG(tank);
    }
  },

  createDecorVisual(id) {
    const wrap = document.createElement('div');
    if (id === 'decor_weed') {
      wrap.className = 'placed-decor decor-weed-visual';
      wrap.innerHTML = `<div class="seaweed-blade" style="height:90px;width:8px;"></div><div class="seaweed-blade" style="height:70px;left:8px;width:6px;"></div>`;
    } else if (id === 'decor_coral') {
      wrap.className = 'placed-decor decor-coral-visual';
      wrap.innerHTML = `
        <svg width="110" height="110" viewBox="0 0 120 120" style="overflow:visible;">
          <defs>
            <radialGradient id="coralGrad" cx="50%" cy="80%" r="75%">
              <stop offset="0%" stop-color="#ff2e63"/>
              <stop offset="60%" stop-color="#ff4757"/>
              <stop offset="100%" stop-color="#8c0027"/>
            </radialGradient>
            <filter id="coralGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#ff2e63" flood-opacity="0.85"/>
            </filter>
          </defs>
          <g filter="url(#coralGlow)">
            <path d="M54 115 C55 100 57 90 60 80 C63 90 65 100 66 115 Z" fill="url(#coralGrad)"/>
            <path d="M58 85 C50 72 38 65 25 58 C15 52 10 40 12 28 C13 22 18 24 17 30 C15 40 22 48 30 52 C42 58 52 68 57 78 Z" fill="url(#coralGrad)"/>
            <path d="M28 53 C22 42 16 32 8 25 C4 20 10 18 13 22 C18 28 24 38 27 46 Z" fill="#ff4757"/>
            <path d="M35 55 C33 42 28 30 25 15 C23 8 28 8 29 14 C31 26 35 38 37 50 Z" fill="#ff4757"/>
            <path d="M14 32 C8 26 4 18 2 10 C0 5 6 5 8 9 C11 16 15 22 18 27 Z" fill="#ff6b81"/>
            <path d="M60 82 C60 65 58 50 55 35 C53 22 58 10 62 4 C64 1 68 5 66 10 C62 20 62 35 63 50 C64 62 62 75 60 82 Z" fill="url(#coralGrad)"/>
            <path d="M57 48 C50 38 42 28 38 18 C35 12 40 10 42 14 C46 22 52 32 58 42 Z" fill="#ff4757"/>
            <path d="M63 42 C68 32 75 25 80 16 C83 10 88 14 85 18 C80 26 72 34 66 42 Z" fill="#ff4757"/>
            <path d="M62 82 C70 72 82 65 95 56 C105 48 110 38 108 26 C107 20 102 22 103 28 C105 38 98 46 90 52 C78 60 68 70 63 80 Z" fill="url(#coralGrad)"/>
            <path d="M90 53 C96 42 102 30 110 22 C114 17 118 21 115 25 C108 32 102 42 96 50 Z" fill="#ff4757"/>
            <path d="M82 58 C86 46 92 35 96 22 C98 16 103 18 101 24 C97 35 91 46 86 55 Z" fill="#ff4757"/>
            <path d="M106 30 C112 24 116 16 118 8 C120 3 114 3 112 7 C110 14 106 20 102 26 Z" fill="#ff6b81"/>
            <circle cx="12" cy="28" r="2.5" fill="#ffeaa7"/>
            <circle cx="8" cy="25" r="2" fill="#ffeaa7"/>
            <circle cx="2" cy="10" r="2" fill="#ffeaa7"/>
            <circle cx="25" cy="15" r="2.5" fill="#ffeaa7"/>
            <circle cx="62" cy="4" r="3" fill="#ffeaa7"/>
            <circle cx="38" cy="18" r="2" fill="#ffeaa7"/>
            <circle cx="80" cy="16" r="2" fill="#ffeaa7"/>
            <circle cx="108" cy="26" r="2.5" fill="#ffeaa7"/>
            <circle cx="110" cy="22" r="2" fill="#ffeaa7"/>
            <circle cx="118" cy="8" r="2" fill="#ffeaa7"/>
          </g>
        </svg>`;
    } else if (id === 'decor_pearl') {
      wrap.className = 'placed-decor decor-pearl-visual';
      wrap.innerHTML = `<div class="pearl-ball"></div><div class="pearl-pedestal"></div>`;
    }
    return wrap;
  },

  renderObserveDecors(container) {
    const tank = GameState.state.tanks[this.activeTankIndex];
    if(!tank.placedDecors) tank.placedDecors = [];
    
    tank.placedDecors.forEach((dec) => {
      const el = this.createDecorVisual(dec.id);
      el.style.left = dec.x + '%';
      el.style.top = dec.y + '%';
      
      let isDragging = false;
      let startX = 0, startY = 0;

      const onStart = (e) => {
        e.stopPropagation();
        isDragging = true;
        const pageX = e.touches ? e.touches[0].clientX : e.clientX;
        const pageY = e.touches ? e.touches[0].clientY : e.clientY;
        startX = pageX;
        startY = pageY;
      };

      const onMove = (e) => {
        if (!isDragging) return;
        if (e.cancelable) e.preventDefault();
        const pageX = e.touches ? e.touches[0].clientX : e.clientX;
        const pageY = e.touches ? e.touches[0].clientY : e.clientY;
        const dx = pageX - startX;
        const dy = pageY - startY;
        startX = pageX;
        startY = pageY;

        const rect = container.getBoundingClientRect();
        let newX = dec.x + (dx / rect.width) * 100;
        let newY = dec.y + (dy / rect.height) * 100;

        dec.x = Math.max(2, Math.min(88, newX));
        dec.y = Math.max(5, Math.min(82, newY));

        el.style.left = dec.x + '%';
        el.style.top = dec.y + '%';
      };

      const onEnd = () => {
        if (isDragging) {
          isDragging = false;
          GameState.save();
        }
      };

      el.addEventListener('mousedown', onStart);
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onEnd);

      el.addEventListener('touchstart', onStart, {passive: false});
      window.addEventListener('touchmove', onMove, {passive: false});
      window.addEventListener('touchend', onEnd);

      container.appendChild(el);
    });
  },

  renderDecorPanel(){
    const grid = document.getElementById('decor-panel-grid'); grid.innerHTML = '';
    const tank = GameState.state.tanks[this.activeTankIndex];
    if(!tank.placedDecors) tank.placedDecors = [];

    const decors = [
      { id: 'decor_weed', name: '极地海藻', icon: '🌿' },
      { id: 'decor_coral', name: '粉红珊瑚 Reef', icon: '🪸' },
      { id: 'decor_pearl', name: '夜明宝珠', icon: '🔮' }
    ];

    decors.forEach(dec => {
      const ownedInInv = GameState.state.inventory[dec.id] || 0;
      const placedInTank = tank.placedDecors.filter(d => d.id === dec.id).length;

      const item = document.createElement('div'); item.className = 'decor-panel-item';
      item.innerHTML = `
        <div class="decor-panel-info">
          <span class="decor-panel-icon">${dec.icon}</span>
          <div>
            <strong>${dec.name}</strong>
            <div class="decor-panel-nums">背包剩余: <span style="color:#ffd740;font-weight:bold;">${ownedInInv}</span> | 缸内摆放: ${placedInTank}</div>
          </div>
        </div>
        <div class="decor-panel-btns">
          <button class="decor-panel-btn add-btn" ${ownedInInv <= 0 ? 'disabled' : ''}>布置</button>
          <button class="decor-panel-btn remove-btn" ${placedInTank <= 0 ? 'disabled' : ''}>撤回</button>
        </div>`;

      item.querySelector('.add-btn').onclick = (e) => { e.stopPropagation(); this.placeDecor(dec.id); };
      item.querySelector('.remove-btn').onclick = (e) => { e.stopPropagation(); this.removeDecor(dec.id); };
      grid.appendChild(item);
    });
  },

  placeDecor(id) {
    const tank = GameState.state.tanks[this.activeTankIndex];
    if ((GameState.state.inventory[id] || 0) > 0) {
      GameState.state.inventory[id]--;
      if(!tank.placedDecors) tank.placedDecors = [];
      tank.placedDecors.push({
        id: id,
        x: 20 + Math.floor(Math.random() * 55),
        y: 60 + Math.floor(Math.random() * 15)
      });
      GameState.notify();
      this.enter(this.activeTankIndex);
      this.renderDecorPanel();
    }
  },

  removeDecor(id) {
    const tank = GameState.state.tanks[this.activeTankIndex];
    if (tank.placedDecors && tank.placedDecors.length > 0) {
      const idx = tank.placedDecors.findIndex(d => d.id === id);
      if (idx !== -1) {
        tank.placedDecors.splice(idx, 1);
        GameState.state.inventory[id] = (GameState.state.inventory[id] || 0) + 1;
        GameState.notify();
        this.enter(this.activeTankIndex);
        this.renderDecorPanel();
      }
    }
  },

  triggerDanceCGCheck(wrapper, sp) {
    const wq = GameState.state.waterQuality || 0;
    if(wq >= 2 && Math.random() < (0.15 + wq * 0.05)) {
      const inner = wrapper.querySelector('.jf-simple-shape');
      if(inner) {
        inner.classList.add('jf-dancing-cg');
        AudioEngine.playSfx('mb_win');
        this.showCGModal(
          '✨【水母舞动 CG】触发！',
          `纯净的海水激起了【${sp.name}】的欢乐，它在水中展开了优美的游动之舞！`,
          JellyfishRenderer.create(sp, 1.3)
        );
        setTimeout(() => inner.classList.remove('jf-dancing-cg'), 5000);
      }
    }
  },

  checkBreedingCG(tank) {
    const counts = {};
    tank.jellyfish.forEach(item => {
      const spId = typeof item === 'string' ? item : item.id;
      if(!counts[spId]) counts[spId] = [];
      counts[spId].push(item);
    });

    for(let spId in counts) {
      const list = counts[spId];
      if(list.length >= 2) {
        const now = Date.now();
        const eligible = list.filter(item => typeof item === 'object' && !item.bred && (now - item.addedAt >= 86400000));
        
        if(eligible.length >= 2) {
          if(Math.random() < 0.15) {
            eligible[0].bred = true;
            eligible[1].bred = true;
            
            const sp = SPECIES.find(s=>s.id===spId);
            const maxCap = GameState.getTankMaxCap(tank);
            if(tank.jellyfish.length < maxCap) {
              tank.jellyfish.push({ id: spId, addedAt: now, bred: false });
            }
            GameState.save();
            AudioEngine.playSfx('mb_win');
            
            setTimeout(() => {
              this.showCGModal(
                '💖【水母繁育 CG】达成！',
                `在同一缸中共处 24 小时后，两只【${sp.name}】成功繁育出了一只可爱的幼体水母！已自动放入水母缸！`,
                JellyfishRenderer.create(sp, 1.4)
              );
            }, 600);
            break;
          }
        }
      }
    }
  },

  showCGModal(title, desc, jfEl) {
    const ov = document.getElementById('cg-modal-overlay');
    document.getElementById('cg-title').textContent = title;
    document.getElementById('cg-desc').textContent = desc;
    const disp = document.getElementById('cg-display'); disp.innerHTML = '';
    if(jfEl) disp.appendChild(jfEl);
    ov.classList.add('show');
    document.getElementById('cg-close-btn').onclick = () => ov.classList.remove('show');
  },

  showObservePopover(element, sp) {
    if (this.pausedJellyfish) this.pausedJellyfish.style.animationPlayState = 'running';
    this.pausedJellyfish = element;
    element.style.animationPlayState = 'paused';
    const pop = document.getElementById('observe-popover');
    pop.innerHTML = `<button class="pop-btn" id="pop-close">关闭</button><h3>${sp.name}</h3><div class="pop-sci">${sp.sci}</div><div class="pop-text"><strong>栖息地:</strong> ${sp.habitat}</div><div class="pop-text"><strong>食性:</strong> ${sp.diet}</div><div class="pop-text"><strong>科普:</strong> ${sp.desc}</div>`;
    const rect = element.getBoundingClientRect();
    let posX = Math.max(10, Math.min(rect.left + 70, window.innerWidth - 260));
    let posY = Math.max(10, Math.min(rect.top - 30, window.innerHeight - 200));
    pop.style.left = posX + 'px'; pop.style.top = posY + 'px'; pop.style.display = 'block';
    document.getElementById('pop-close').onclick = (e) => { e.stopPropagation(); this.hideObservePopover(); };
  },

  hideObservePopover() {
    const pop = document.getElementById('observe-popover'); pop.style.display = 'none';
    if (this.pausedJellyfish) { this.pausedJellyfish.style.animationPlayState = 'running'; this.pausedJellyfish = null; }
  }
};