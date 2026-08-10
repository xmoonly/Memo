/* === SAVE SLOTS SYSTEM === */
function renderSaveSlots() {
  const container = document.getElementById('slot-select-container');
  container.innerHTML = '';
  for(let i=1; i<=3; i++) {
    const s = localStorage.getItem('memo_save_slot_' + i);
    let infoHtml = '', hasData = false, parsed = null;
    if(s) { try { parsed = JSON.parse(s); hasData = true; } catch(e) { parsed = null; } }
    if(hasData && parsed) {
      let jfCount = 0;
      if(parsed.tanks) parsed.tanks.forEach(t => { if(t.jellyfish) jfCount += t.jellyfish.length; });
      infoHtml = `💰 金币: ${Math.floor(parsed.gold || 0)}<br>🪼 水母数: ${jfCount}<br>🌊 海水品质: ★${parsed.waterQuality || 0}`;
    } else {
      infoHtml = '<span style="opacity: 0.5;">- 无记忆碎片 -</span>';
    }
    const card = document.createElement('div'); card.className = 'slot-card';
    card.innerHTML = `<div class="slot-title">记录盘 #${i}</div><div class="slot-info">${infoHtml}</div><div class="slot-btn-group"><button class="slot-btn enter-btn" data-slot="${i}">${hasData ? '进入记忆' : '开启旅程'}</button>${hasData ? `<button class="slot-btn del-btn" data-slot="${i}">抹除</button>` : ''}</div>`;
    card.querySelector('.enter-btn').addEventListener('click', (e) => { e.stopPropagation(); selectSlot(i); });
    if(hasData) card.querySelector('.del-btn').addEventListener('click', (e) => { e.stopPropagation(); deleteSlot(i); });
    container.appendChild(card);
  }
}

function selectSlot(slotNum) {
  currentSlot = slotNum;
  const saveOverlay = document.getElementById('save-overlay');
  saveOverlay.classList.remove('show');
  setTimeout(() => { saveOverlay.style.display = 'none'; }, 600);
  init();
  setTimeout(() => { AudioEngine.playBgm(); }, 500);
}

function deleteSlot(slotNum) {
  if(confirm(`⚠️ 确定要永久抹除 [记录盘 #${slotNum}] 吗？`)) {
    localStorage.removeItem('memo_save_slot_' + slotNum); renderSaveSlots();
  }
}

/* === INIT & MAIN APP === */
function init(){
  try { AudioEngine.init(); } catch(e) { console.error("Audio Engine Load Failed:", e); }
  try { GameState.init(); } catch(e) { console.error("Game State Load Failed:", e); }
  
  GameState.subscribe(()=>{
    const goldCount = document.getElementById('gold-count');
    if(goldCount) goldCount.textContent=GameState.getGold();
  });
  
  const goldCount = document.getElementById('gold-count');
  if(goldCount) goldCount.textContent=GameState.getGold();
  
  if(GameState.state && GameState.state.waterQuality >= 1) {
    const tip = document.getElementById('main-water-tip');
    if(tip) tip.style.display = 'none';
  }

  document.querySelectorAll('.top-bar-btn').forEach(btn=>btn.addEventListener('click',()=>{
    ObserveUI.hideObservePopover(); ScreenManager.show(btn.dataset.screen);
  }));
  
  const catchBtn = document.getElementById('btn-catch');
  if(catchBtn) {
    catchBtn.addEventListener('click',()=>{
      if(GameState.state.waterQuality <= 0) {
        showToast('⚠️ 无法打捞：缸中没有海水！请先去【商店】购买【基础海水】🧪。'); return;
      }
      ScreenManager.show('catch');
    });
  }

  const catchBack = document.getElementById('catch-back');
  if(catchBack) catchBack.addEventListener('click',()=>{CatchScene.leave();ScreenManager.show('main')});
  
  const observeBack = document.getElementById('observe-back');
  if(observeBack) observeBack.addEventListener('click',()=>{ ObserveUI.hideObservePopover(); ScreenManager.show('main'); });
  
  const mgBackBtn = document.getElementById('mg-back-btn');
  if(mgBackBtn) mgBackBtn.addEventListener('click',()=>ScreenManager.show('main'));
  
  const observeOcean = document.getElementById('observe-ocean');
  if(observeOcean) observeOcean.addEventListener('click', () => { ObserveUI.hideObservePopover(); });

  const qteQuitBtn = document.getElementById('qte-quit-btn');
  if(qteQuitBtn) {
    qteQuitBtn.addEventListener('click', () => {
      if(QTESystem.countdownInterval) clearInterval(QTESystem.countdownInterval);
      if(QTESystem.rafId) cancelAnimationFrame(QTESystem.rafId);
      if(QTESystem.keyHandler) document.removeEventListener('keydown', QTESystem.keyHandler);
      AudioEngine.stopAllScheduled();
      QTESystem.session = null;
      ScreenManager.show('main');
      AudioEngine.playBgm();
      showToast('已主动退出打捞');
    });
  }

  const decorToggle = document.getElementById('observe-decor-toggle');
  if(decorToggle) {
    decorToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const panel = document.getElementById('decor-panel');
      if(panel) {
        panel.classList.toggle('show');
        if(panel.classList.contains('show')) ObserveUI.renderDecorPanel();
      }
    });
  }

  // 每秒挂机收益
  setInterval(()=>{
    if(!GameState.state) return;
    let inc=0;
    GameState.state.tanks.forEach(t=>{
      if(!t.jellyfish)return;
      t.jellyfish.forEach(item=>{
        const jfId = typeof item === 'string' ? item : item.id;
        const sp=SPECIES.find(s=>s.id===jfId);
        if(sp)inc+=sp.goldPerMin*t.quality*GameState.state.waterQuality;
      })
    });
    if(inc>0)GameState.addGold(inc/60);
  },1000);

  try { TankManager.render(); } catch(e) { console.error("Tank Manager Render Failed:", e); }
}

/* === 开始界面安全独立绑定（防崩溃保护） === */
(function setupStartOverlay() {
  try {
    const startOverlay = document.getElementById('start-overlay');
    if(startOverlay) {
      startOverlay.addEventListener('click', () => {
        startOverlay.classList.add('hidden');
        setTimeout(() => { startOverlay.style.display = 'none'; }, 600);
        const saveOverlay = document.getElementById('save-overlay');
        if(saveOverlay) {
          saveOverlay.style.display = 'flex';
          saveOverlay.classList.add('show');
          renderSaveSlots();
        }
      });
    }
  } catch(err) {
    console.error("Start overlay bind error:", err);
  }
})();