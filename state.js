/* === GAME STATE & SCREEN MANAGER === */
let currentSlot = 1;

const GameState={
  defaults:{gold:50,waterQuality:0,tanks:[{id:0,quality:1,jellyfish:[],decor:{decor_weed:0,decor_coral:0,decor_pearl:0}}],collection:{},inventory:{net_silver:0,net_golden:0,decor_weed:0,decor_coral:0,decor_pearl:0},stats:{totalCaught:0,perfectQTEs:0}},
  state:null,listeners:[],
  init(){
    const s=localStorage.getItem('memo_save_slot_' + currentSlot);
    if(s){try{this.state=JSON.parse(s)}catch(e){this.state=null}}
    if(!this.state)this.state=JSON.parse(JSON.stringify(this.defaults));
    if(!this.state.tanks) this.state.tanks = [{id:0,quality:1,jellyfish:[],decor:{decor_weed:0,decor_coral:0,decor_pearl:0}}];
    if(!this.state.inventory) this.state.inventory = {net_silver:0,net_golden:0,decor_weed:0,decor_coral:0,decor_pearl:0};
    if(!this.state.collection) this.state.collection = {};
    if(this.state.waterQuality === undefined) this.state.waterQuality = 0;
    
    this.state.tanks.forEach(tank => {
      if(!tank.decor) tank.decor = {decor_weed:0,decor_coral:0,decor_pearl:0};
      if(!tank.jellyfish) tank.jellyfish = [];
      tank.jellyfish = tank.jellyfish.map(item => {
        if(typeof item === 'string') {
          return { id: item, addedAt: Date.now() - 86400000, bred: false };
        }
        return item;
      });
    });
    
    SPECIES.forEach(sp=>{if(!this.state.collection[sp.id])this.state.collection[sp.id]={count:0,discovered:false,quality:0}});
    if(!this.state.stats)this.state.stats={totalCaught:0,perfectQTEs:0};
  },
  save(){localStorage.setItem('memo_save_slot_' + currentSlot, JSON.stringify(this.state))},
  subscribe(fn){this.listeners.push(fn)},
  notify(){this.listeners.forEach(fn=>fn());this.save()},
  addGold(n){this.state.gold=Math.max(0,this.state.gold+n);this.notify()},
  getGold(){return Math.floor(this.state.gold)},
  getTankMaxCap(tank){ return tank.quality > 1 ? 9 : 4; }
};

const ScreenManager={
  current:'main',
  show(id, arg){
    document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
    document.getElementById('screen-'+id).classList.add('active');
    document.querySelectorAll('.top-bar-btn').forEach(b=>b.classList.toggle('active',b.dataset.screen===id));
    this.current=id;
    if(id==='main')TankManager.render();
    if(id==='encyclopedia')EncyclopediaUI.render();
    if(id==='shop')ShopUI.render();
    if(id==='inventory')InventoryUI.render();
    if(id==='catch')CatchScene.enter();
    if(id==='minigames')MiniGamesUI.render();
    if(id==='observe')ObserveUI.enter(arg);
  }
};