/* === SHOP === */
const ShopUI={
  activeCategory: 'water', initialized: false,
  init() {
    const sidebar = document.getElementById('shop-sidebar');
    if (sidebar) {
      sidebar.querySelectorAll('.shop-sidebar-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          sidebar.querySelectorAll('.shop-sidebar-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active'); this.activeCategory = btn.dataset.cat; this.render();
        });
      });
    }
  },
  getItemCategory(it){
    if (it.id.startsWith('water_')) return 'water';
    if (it.id.startsWith('net_')) return 'net';
    if (it.id.startsWith('tank_')) return 'tank';
    if (it.id.startsWith('decor_')) return 'decor';
    return 'all';
  },
  render(){
    if (!this.initialized) { this.init(); this.initialized = true; }
    const g=document.getElementById('shop-grid');g.innerHTML='';

    if (this.activeCategory === 'sell') {
      this.renderSellJellyfish(g);
      return;
    }

    SHOP_ITEMS.forEach(it=>{
      if (this.activeCategory !== this.getItemCategory(it)) return;
      const cb=GameState.getGold()>=it.cost&&this.checkReq(it);
      const el=document.createElement('div');el.className='shop-item';
      el.innerHTML=`<h3>${it.icon} ${it.name}</h3><div class="shop-desc">${it.desc}</div><div class="shop-cost">${it.cost} 金币</div><button class="shop-buy-btn" ${cb?'':'disabled'}>购买</button>`;
      el.querySelector('.shop-buy-btn').addEventListener('click',()=>this.buy(it));g.appendChild(el)
    });
  },

  renderSellJellyfish(container) {
    const allCaughtJellyfish = [];

    GameState.state.tanks.forEach((tank, tankIdx) => {
      if(tank.jellyfish) {
        tank.jellyfish.forEach((jfItem, jfIdx) => {
          const spId = typeof jfItem === 'string' ? jfItem : jfItem.id;
          const sp = SPECIES.find(s => s.id === spId);
          if (sp) {
            allCaughtJellyfish.push({ tankIdx, jfIdx, sp });
          }
        });
      }
    });

    if (allCaughtJellyfish.length === 0) {
      container.innerHTML = `
        <div class="empty-sell-msg">
          <div style="font-size:38px;margin-bottom:10px;filter:drop-shadow(0 0 12px rgba(120,180,240,0.4));">🪼</div>
          <div>当前无可出售水母</div>
          <div style="font-size:12px;color:rgba(120,170,220,0.5);margin-top:8px;">在【打捞】中捕捉水母后可在此出售获得金币</div>
        </div>`;
      return;
    }

    allCaughtJellyfish.forEach(({ tankIdx, jfIdx, sp }) => {
      const sellPrice = 35 * sp.rarity;
      const card = document.createElement('div');
      card.className = 'sell-jf-card';
      card.innerHTML = `
        <div class="tank-tag">水母缸 #${tankIdx + 1}</div>
        <div class="rarity-tag rarity-${sp.rarity}">${'★'.repeat(sp.rarity)}</div>
        <div class="jf-preview-container"></div>
        <div class="jf-name">${sp.name}</div>
        <div class="sell-action-row">
          <div class="sell-price">+${sellPrice} 金币</div>
          <button class="sell-btn">出 售</button>
        </div>
      `;

      card.querySelector('.jf-preview-container').appendChild(JellyfishRenderer.create(sp, 0.75));
      card.querySelector('.sell-btn').addEventListener('click', () => {
        this.sellJellyfish(tankIdx, jfIdx, sp, sellPrice);
      });

      container.appendChild(card);
    });
  },

  sellJellyfish(tankIdx, jfIdx, sp, price) {
    const tank = GameState.state.tanks[tankIdx];
    if (tank && tank.jellyfish && tank.jellyfish[jfIdx]) {
      tank.jellyfish.splice(jfIdx, 1);
      GameState.addGold(price);
      GameState.save();
      showToast(`成功出售【${sp.name}】，获得 ${price} 金币！`);
      TankManager.render();
      this.render();
    }
  },

  checkReq(it){
    if(it.limit!==undefined && (GameState.state.inventory[it.id] || 0) >= it.limit) return false;
    if(!it.req)return true;
    if(it.req.waterQuality!==undefined&&GameState.state.waterQuality!==it.req.waterQuality)return false;
    return true;
  },
  buy(it){
    if(GameState.getGold()<it.cost||!this.checkReq(it))return;
    GameState.addGold(-it.cost);
    if(it.type === 'tool' || it.type === 'decor') { GameState.state.inventory[it.id]=(GameState.state.inventory[it.id]||0)+1; }
    else if(it.effect && it.effect.waterQuality!==undefined) {
      GameState.state.waterQuality=it.effect.waterQuality;
      if(it.effect.waterQuality >= 1) {
        const tip = document.getElementById('main-water-tip');
        if(tip) tip.style.display = 'none';
      }
    }
    else if(it.effect && it.effect.addTank){
      if(GameState.state.tanks.length<6) {
        GameState.state.tanks.push({ id:GameState.state.tanks.length, quality:1, jellyfish:[], decor:{decor_weed:0,decor_coral:0,decor_pearl:0}, placedDecors:[] });
      } else { showToast('水母缸已达上限'); return; }
    }
    else if(it.effect && it.effect.upgradeTank){
      const t=GameState.state.tanks.find(t=>t.quality<5);if(t)t.quality++;else{showToast('所有水母缸已满级');return}
    }
    GameState.save(); showToast('购买成功: '+it.name); this.render();
  }
};

/* === ENCYCLOPEDIA === */
const EncyclopediaUI={
  render(){
    const grid=document.getElementById('ency-grid');grid.innerHTML='';
    const sortedSpecies = [...SPECIES].sort((a, b) => a.rarity - b.rarity);
    sortedSpecies.forEach(sp=>{
      const col=GameState.state.collection[sp.id],disc=col&&col.discovered;
      const card=document.createElement('div');card.className='ency-card'+(disc?'':' undiscovered');
      const pv=document.createElement('div');pv.className='jf-preview';pv.appendChild(JellyfishRenderer.create(sp,.6));card.appendChild(pv);
      card.innerHTML+=`<div class="ency-name">${disc?sp.name:'???'}</div><div class="ency-sci">${disc?sp.sci:'未发现'}</div><div class="ency-rarity rarity-${sp.rarity}">${'★'.repeat(sp.rarity)}</div>`;
      if(disc)card.addEventListener('click',()=>this.showDetail(sp));
      grid.appendChild(card);
    });
  },
  showDetail(sp){
    const col=GameState.state.collection[sp.id],ov=document.getElementById('ency-detail-overlay'),d=document.getElementById('ency-detail');
    d.innerHTML=`<button class="ency-detail-close" id="ency-close">&times;</button><h2>${sp.name}</h2><div class="sci-name">${sp.sci}</div><div class="jf-display" id="ency-jf-display"></div><p style="margin-bottom:16px;font-size:13px;color:#a0ccf0;line-height:1.6">${sp.desc}</p><div class="detail-info"><div class="detail-label">栖息地</div><div class="detail-value">${sp.habitat}</div><div class="detail-label">食物</div><div class="detail-value">${sp.diet}</div><div class="detail-label">体型</div><div class="detail-value">${sp.size}</div><div class="detail-label">危险性</div><div class="detail-value">${'⚡'.repeat(sp.danger)}</div><div class="detail-label">稀有度</div><div class="detail-value rarity-${sp.rarity}">${'★'.repeat(sp.rarity)}</div><div class="detail-label">拥有数量</div><div class="detail-value" style="color:#ffd740">${col?col.count:0}</div></div><p style="margin-top:16px;padding:12px;background:rgba(80,160,255,.06);border-radius:8px;font-size:12px;color:rgba(150,190,230,.7);line-height:1.5">💡 ${sp.funFact}</p>`;
    document.getElementById('ency-jf-display').appendChild(JellyfishRenderer.create(sp,1.1));
    ov.classList.add('show');
    document.getElementById('ency-close').onclick=()=>ov.classList.remove('show');
    ov.onclick=e=>{if(e.target===ov)ov.classList.remove('show')};
  }
};

/* === INVENTORY === */
const InventoryUI={
  render(){
    const g=document.getElementById('inv-grid');g.innerHTML='';
    const qStr = GameState.state.waterQuality > 0 ? '★'.repeat(GameState.state.waterQuality) : '未购买';
    const items=[{icon:'💧',name:`海水品质: ${qStr}`,count:''},{icon:'🫙',name:'水母缸',count:GameState.state.tanks.length+'/6'}];
    Object.entries(GameState.state.inventory).forEach(([k,v])=>{if(v<=0)return;const si=SHOP_ITEMS.find(s=>s.id===k);if(si)items.push({icon:si.icon,name:si.name,count:v})});
    SPECIES.forEach(sp=>{const col=GameState.state.collection[sp.id];if(col&&col.count>0)items.push({icon:'🪸',name:sp.name,count:'x'+col.count})});
    items.forEach(it=>{const el=document.createElement('div');el.className='inv-item';el.innerHTML=`<div class="inv-icon">${it.icon}</div><div class="inv-name">${it.name}</div><div class="inv-count">${it.count}</div>`;g.appendChild(el)});
  }
};

/* === MINI-GAMES === */
const MINIGAMES=[
  {id:'memory',name:'记忆翻牌',icon:'🃏',desc:'翻开相同的卡牌',reward:'20-60',play:MG_Memory},
  {id:'reaction',name:'反应测试',icon:'⚡',desc:'变绿瞬间迅速点击',reward:'10-40',play:MG_Reaction},
  {id:'guess',name:'猜数字',icon:'🔢',desc:'猜1-100之间的数字',reward:'15-50',play:MG_Guess},
  {id:'sequence',name:'序列记忆',icon:'🧠',desc:'复现灯光闪烁序列',reward:'20-80',play:MG_Sequence},
];

const MiniGamesUI={
  render(){
    const g=document.getElementById('mg-grid');g.innerHTML='';
    MINIGAMES.forEach(mg=>{
      const el=document.createElement('div');el.className='mg-card';
      el.innerHTML=`<div class="mg-icon">${mg.icon}</div><h3>${mg.name}</h3><div class="mg-desc">${mg.desc}</div><div class="mg-reward">奖励: ${mg.reward} 金币</div>`;
      el.addEventListener('click',()=>mg.play());
      g.appendChild(el);
    });
  }
};

function mgOpen(title,content){
  const ov=document.getElementById('mg-play-overlay'),box=document.getElementById('mg-play-box');
  box.innerHTML=`<button class="mg-play-close" id="mg-close">&times;</button><h2>${title}</h2><div class="mg-play-area" id="mg-area">${content}</div>`;
  ov.classList.add('show');
  document.getElementById('mg-close').onclick=()=>ov.classList.remove('show');
}
function mgClose(){document.getElementById('mg-play-overlay').classList.remove('show')}
function mgReward(gold){GameState.addGold(gold);showToast(`+${gold} 金币!`)}

function MG_Memory(){
  const emojis=['🐙','🦀','🐠','🐡','🦈','🐳'];
  let cards=[...emojis,...emojis];
  for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}
  let html='<div class="mem-grid" style="grid-template-columns:repeat(4,56px)">';
  cards.forEach((c,i)=>html+=`<div class="mem-cell" data-idx="${i}" data-val="${c}">${c}</div>`);
  html+='</div><div class="mg-result" id="mem-result"></div>';
  mgOpen('记忆翻牌',html);
  let flipped=[],matched=0,moves=0;
  document.querySelectorAll('.mem-cell').forEach(cell=>{
    cell.addEventListener('click',function(){
      if(this.classList.contains('flipped')||this.classList.contains('matched')||flipped.length>=2)return;
      AudioEngine.playSfx('mb_click');
      this.classList.add('flipped');flipped.push(this);
      if(flipped.length===2){
        moves++;
        if(flipped[0].dataset.val===flipped[1].dataset.val){
          flipped.forEach(f=>f.classList.add('matched'));matched+=2;flipped=[];
          AudioEngine.playSfx('mb_win');
          if(matched===cards.length){
            const gold=Math.max(20,60-moves*3);
            document.getElementById('mem-result').innerHTML=`完成! ${moves}步 +${gold}金币<br><div style="margin-top:15px;display:flex;gap:10px;justify-content:center;"><button class="mg-btn" id="mem-retry-btn">再来一次</button><button class="mg-btn" id="mem-exit-btn" style="background:rgba(200,80,80,0.2);">退出游戏</button></div>`;
            mgReward(gold);
            document.getElementById('mem-retry-btn').onclick = () => MG_Memory();
            document.getElementById('mem-exit-btn').onclick = () => mgClose();
          }
        }else{
          setTimeout(()=>{ AudioEngine.playSfx('mb_lose'); flipped.forEach(f=>f.classList.remove('flipped'));flipped=[] },600)
        }
      }
    });
  });
}

function MG_Reaction(){
  mgOpen('反应测试','<div class="react-circle react-wait" id="react-circle"></div><div style="font-size:13px;color:rgba(150,190,230,.6)">变绿瞬间立即点击</div><div class="mg-result" id="react-result"></div>');
  const circle=document.getElementById('react-circle');
  let startTime=0,state='wait',timeout;
  timeout=setTimeout(()=>{circle.classList.remove('react-wait');circle.classList.add('react-go');startTime=Date.now();state='go'},1500+Math.random()*2500);
  circle.addEventListener('click',function(){
    if(state==='wait'){
      clearTimeout(timeout); AudioEngine.playSfx('mb_lose'); circle.classList.add('react-early');
      document.getElementById('react-result').innerHTML=`太早了!<br><div style="margin-top:15px;display:flex;gap:10px;justify-content:center;"><button class="mg-btn" id="react-retry-btn">重试</button><button class="mg-btn" id="react-exit-btn" style="background:rgba(200,80,80,0.2);">退出</button></div>`;
      state='done';
      document.getElementById('react-retry-btn').onclick = () => MG_Reaction();
      document.getElementById('react-exit-btn').onclick = () => mgClose();
    }
    else if(state==='go'){
      const rt=Date.now()-startTime;const gold=rt<220?40:rt<350?25:15;
      AudioEngine.playSfx('mb_win');
      document.getElementById('react-result').innerHTML=`${rt}ms! +${gold}金币<br><div style="margin-top:15px;display:flex;gap:10px;justify-content:center;"><button class="mg-btn" id="react-retry-btn">再来一次</button><button class="mg-btn" id="react-exit-btn" style="background:rgba(200,80,80,0.2);">退出</button></div>`;
      mgReward(gold); state='done';
      document.getElementById('react-retry-btn').onclick = () => MG_Reaction();
      document.getElementById('react-exit-btn').onclick = () => mgClose();
    }
  });
}

function MG_Guess(){
  const target=Math.floor(Math.random()*100)+1;let attempts=0;
  mgOpen('猜数字','<div style="font-size:13px;color:rgba(150,190,230,.6);margin-bottom:12px">猜一个1-100的数字</div><div style="display:flex;align-items:center;gap:8px;"><input class="guess-input" id="guess-inp" type="number" min="1" max="100" placeholder="?"><button class="mg-btn" id="guess-btn">猜</button></div><div class="guess-hint" id="guess-hint"></div><div class="mg-result" id="guess-result"></div>');
  document.getElementById('guess-btn').addEventListener('click',()=>{
    const v=parseInt(document.getElementById('guess-inp').value);if(isNaN(v))return;attempts++;
    if(v===target){
      const gold=Math.max(15,50-attempts*5);
      AudioEngine.playSfx('mb_win');
      document.getElementById('guess-result').innerHTML=`答对了! ${attempts}次 +${gold}金币<br><div style="margin-top:15px;display:flex;gap:10px;justify-content:center;"><button class="mg-btn" id="guess-retry-btn">再来一次</button><button class="mg-btn" id="guess-exit-btn" style="background:rgba(200,80,80,0.2);">退出</button></div>`;
      mgReward(gold);
      document.getElementById('guess-btn').disabled=true;
      document.getElementById('guess-retry-btn').onclick = () => MG_Guess();
      document.getElementById('guess-exit-btn').onclick = () => mgClose();
    } else {
      AudioEngine.playSfx('mb_lose');
      document.getElementById('guess-hint').textContent=v<target?'太小了!':'太大了!'
    }
  });
  document.getElementById('guess-inp').addEventListener('keydown',e=>{if(e.key==='Enter')document.getElementById('guess-btn').click()});
}

function MG_Sequence(){
  const colors=['#e74c3c','#3498db','#2ecc71','#f39c12'];
  let seq=[],level=0,inputIdx=0,showing=false;
  let html='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;width:180px">';
  colors.forEach((c,i)=>html+=`<div class="mg-btn seq-btn" data-idx="${i}" style="width:80px;height:80px;background:${c};opacity:0.4;border-radius:12px;border:none"></div>`);
  html+='</div><div style="margin-top:12px;font-size:13px;color:rgba(150,190,230,.6)" id="seq-status">准备...</div><div class="mg-result" id="seq-result"></div>';
  mgOpen('序列记忆',html);
  const btns=document.querySelectorAll('.seq-btn');
  function nextRound(){
    level++;seq.push(Math.floor(Math.random()*4));inputIdx=0;showing=true;
    document.getElementById('seq-status').textContent=`第${level}轮 - 观察...`;
    let i=0;const iv=setInterval(()=>{
      btns.forEach(b=>b.style.opacity='0.4');
      if(i<seq.length){
        btns[seq[i]].style.opacity='1'; AudioEngine.playSfx('mb_click');
        setTimeout(()=>btns[seq[i]].style.opacity='0.4',400);i++
      } else { clearInterval(iv);showing=false;document.getElementById('seq-status').textContent='你的回合!' }
    },600);
  }
  btns.forEach(btn=>{btn.addEventListener('click',function(){
    if(showing)return;
    const idx=parseInt(this.dataset.idx);
    this.style.opacity='1';setTimeout(()=>this.style.opacity='0.4',200);
    AudioEngine.playSfx('mb_click');
    if(idx===seq[inputIdx]){
      inputIdx++;
      if(inputIdx===seq.length){
        AudioEngine.playSfx('mb_win');
        if(level>=6){
          const gold=80;
          document.getElementById('seq-result').innerHTML=`通关! +${gold}金币<br><div style="margin-top:15px;display:flex;gap:10px;justify-content:center;"><button class="mg-btn" id="seq-retry-btn">再来一次</button><button class="mg-btn" id="seq-exit-btn" style="background:rgba(200,80,80,0.2);">退出</button></div>`;
          mgReward(gold);
          document.getElementById('seq-retry-btn').onclick = () => MG_Sequence();
          document.getElementById('seq-exit-btn').onclick = () => mgClose();
        } else { document.getElementById('seq-status').textContent='正确!';setTimeout(nextRound,800) }
      }
    } else {
      AudioEngine.playSfx('mb_lose');
      const gold=Math.max(5,level*10);
      document.getElementById('seq-result').innerHTML=`到达第${level}轮 +${gold}金币<br><div style="margin-top:15px;display:flex;gap:10px;justify-content:center;"><button class="mg-btn" id="seq-retry-btn">再来一次</button><button class="mg-btn" id="seq-exit-btn" style="background:rgba(200,80,80,0.2);">退出</button></div>`;
      mgReward(gold);
      document.getElementById('seq-retry-btn').onclick = () => MG_Sequence();
      document.getElementById('seq-exit-btn').onclick = () => mgClose();
    }
  })});
  setTimeout(nextRound,800);
}

function showToast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2000)}