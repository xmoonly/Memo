/* === CATCH SCENE  === */
const CatchScene={
  jfElements:[],spawnTimer:null,
  enter(){
    const ocean=document.getElementById('catch-ocean');ocean.innerHTML='';CatchScene.jfElements=[];
    CatchScene.buildOceanDecor(ocean);
    setTimeout(()=>CatchScene.spawnWave(ocean), 100);
    CatchScene.spawnTimer=setInterval(()=>CatchScene.spawnWave(ocean),8000);
  },
  buildOceanDecor(ocean){
    const floor=document.createElement('div');floor.className='ocean-floor';ocean.appendChild(floor);
    for(let i=0;i<8;i++){
      const r=document.createElement('div');r.className='light-ray';
      r.style.left=(5+i*12+Math.random()*4)+'%';
      r.style.setProperty('--ray-r',(-10+i*3)+'deg');
      r.style.setProperty('--ray-o',(0.02+Math.random()*0.04).toFixed(3));
      r.style.animationDuration=(6+Math.random()*6)+'s';
      r.style.animationDelay=(Math.random()*4)+'s';
      ocean.appendChild(r);
    }
    const swCount=6+Math.floor(Math.random()*5);
    for(let i=0;i<swCount;i++){
      const sw=document.createElement('div');sw.className='seaweed';
      sw.style.left=(5+Math.random()*90)+'%';
      const blades=2+Math.floor(Math.random()*3);
      for(let j=0;j<blades;j++){
        const blade=document.createElement('div');blade.className='seaweed-blade';
        blade.style.height=(40+Math.random()*60)+'px';
        blade.style.left=(j*4-blades*2)+'px';
        blade.style.setProperty('--sw-dur',(3+Math.random()*3)+'s');
        sw.appendChild(blade);
      }
      ocean.appendChild(sw);
    }
    for(let i=0;i<8;i++){
      const b=document.createElement('div');b.className='bubble';
      const sz=3+Math.random()*6;
      b.style.cssText=`width:${sz}px;height:${sz}px;left:${Math.random()*95}%;bottom:${Math.random()*15}%;animation-duration:${4+Math.random()*5}s;animation-delay:${Math.random()*4}s;`;
      ocean.appendChild(b);
    }
  },
  spawnWave(ocean){
    if(!ocean)return;
    ocean.querySelectorAll('.catch-jf-clickable').forEach(el=>{
      el.style.transition = 'opacity 1.2s ease-in-out, transform 1.2s ease-in-out';
      el.style.opacity='0';
      el.style.transform='scale(0.3) translateY(-80px)';
      setTimeout(()=>{if(el.parentNode) el.parentNode.removeChild(el)}, 1200);
    });

    const speciesCount={};const picks=[];
    let attempts=0;
    while(picks.length<8 && attempts<100){
      attempts++;
      const sp=CatchScene.pickSpecies();
      if(!sp) continue;
      const cnt=speciesCount[sp.id]||0;
      if(cnt<3){speciesCount[sp.id]=cnt+1;picks.push(sp)}
    }
    
    const cols=4, rows=2;
    const wq = (GameState && GameState.state && GameState.state.waterQuality) ? GameState.state.waterQuality : 1;
    const animDurBase = Math.max(5, (16 - wq * 1.8));

    picks.forEach((sp,i)=>{
      const col=i%cols, row=Math.floor(i/cols);
      const el=document.createElement('div');
      el.className='catch-jf-clickable';
      el.style.position='absolute';
      
      const duration = (animDurBase + Math.random() * 4).toFixed(1) + 's';
      const delay = (i * -1.8).toFixed(1) + 's';
      el.style.animation = `observe-swim-anim ${duration} ease-in-out infinite ${delay}`;
      
      const jf = JellyfishRenderer.create(sp, 1.1);
      el.appendChild(jf);
      
      const pctX = (6 + col * 22 + Math.random() * 10).toFixed(2);
      const pctY = (10 + row * 38 + Math.random() * 18).toFixed(2);
      
      el.style.left = pctX + '%';
      el.style.top = pctY + '%';
      
      el.addEventListener('click',()=>{
        if(CatchScene.spawnTimer)clearInterval(CatchScene.spawnTimer);
        CatchScene.spawnTimer=null;
        QTESystem.start(sp.id);
      });
      ocean.appendChild(el);
    });
  },
  pickSpecies(){
    const weights=SPECIES.map(s=>6-s.rarity);
    const total=weights.reduce((a,b)=>a+b,0);
    let r=Math.random()*total;
    for(let i=0;i<SPECIES.length;i++){r-=weights[i];if(r<=0)return SPECIES[i]}
    return SPECIES[0];
  },
  leave(){if(CatchScene.spawnTimer){clearInterval(CatchScene.spawnTimer);CatchScene.spawnTimer=null}}
};