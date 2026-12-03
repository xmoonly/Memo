/* === audio === */
const AudioEngine={
  ctx:null,masterGain:null,
  activeOscillators:[],
  bgmInterval:null,bgmPlaying:false,melodyIndex:0,nextMelodyTime:0,nextRaindropTime:0,
  init(){this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.masterGain=this.ctx.createGain();this.masterGain.gain.value=0.5;this.masterGain.connect(this.ctx.destination)},
  resume(){if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume()},
  midiToFreq(m){return 440*Math.pow(2,(m-69)/12)},
  playNote(freq,t,dur){
    const c=this.ctx,end=t+Math.max(dur,.7);
    const o1=c.createOscillator();o1.type='sine';o1.frequency.value=freq;
    const g1=c.createGain();g1.gain.setValueAtTime(0,t);g1.gain.linearRampToValueAtTime(.35,t+.004);g1.gain.exponentialRampToValueAtTime(.001,t+Math.min(dur*.8,.6));
    o1.connect(g1);g1.connect(this.masterGain);
    const o2=c.createOscillator();o2.type='sine';o2.frequency.value=freq*3;
    const g2=c.createGain();g2.gain.setValueAtTime(0,t);g2.gain.linearRampToValueAtTime(.08,t+.003);g2.gain.exponentialRampToValueAtTime(.001,t+.2);
    o2.connect(g2);g2.connect(this.masterGain);
    [o1,o2].forEach(o=>{ o.start(t);o.stop(end); this.activeOscillators.push(o); })
  },
  stopAllScheduled(){
    this.activeOscillators.forEach(o=>{ try{o.stop();}catch(e){} });
    this.activeOscillators=[];
  },
  schedulePieceForDuration(pid, startOffset, totalDuration){
    const p=BACH_PIECES[pid];if(!p)return;
    const spb=60/p.bpm, st=this.ctx.currentTime + startOffset;
    const pLenBeats = p.notes[p.notes.length - 1][1] + p.notes[p.notes.length - 1][2];
    const pLenSec = pLenBeats * spb;
    
    let loopStart = 0;
    while(loopStart < totalDuration + 1.0) {
      p.notes.forEach(([m, b, d]) => {
        const noteTime = loopStart + b * spb;
        if(noteTime <= totalDuration + 1.0) {
          this.playNote(this.midiToFreq(m), st + noteTime, d * spb);
        }
      });
      loopStart += pLenSec;
    }
  },
  playSfx(type){
    if(!this.ctx)return;const n=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.connect(g);g.connect(this.masterGain);
    if(type==='hit'){o.type='sine';o.frequency.value=880;g.gain.setValueAtTime(.15,n);g.gain.exponentialRampToValueAtTime(.001,n+.15);o.start(n);o.stop(n+.15)}
    else if(type==='miss'){o.type='sawtooth';o.frequency.value=200;g.gain.setValueAtTime(.1,n);g.gain.exponentialRampToValueAtTime(.001,n+.2);o.start(n);o.stop(n+.2)}
    else if(type==='catch'){o.type='sine';o.frequency.setValueAtTime(523,n);o.frequency.linearRampToValueAtTime(1047,n+.3);g.gain.setValueAtTime(.2,n);g.gain.exponentialRampToValueAtTime(.001,n+.4);o.start(n);o.stop(n+.4)}
    
    else if(type==='music_box_ting'){
      const notes = [1046.5, 1318.5, 1567.98]; // C6, E6, G6 高音八音盒和弦
      notes.forEach((freq, idx) => {
        const st = n + idx * 0.06; 
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, st);
        
        const overtone = this.ctx.createOscillator();
        const overtoneGain = this.ctx.createGain();
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(freq * 3.01, st);

        gain.gain.setValueAtTime(0, st);
        gain.gain.linearRampToValueAtTime(0.15, st + 0.003); 
        gain.gain.exponentialRampToValueAtTime(0.0001, st + 1.2); 

        overtoneGain.gain.setValueAtTime(0, st);
        overtoneGain.gain.linearRampToValueAtTime(0.03, st + 0.002);
        overtoneGain.gain.exponentialRampToValueAtTime(0.0001, st + 0.25);

        osc.connect(gain); gain.connect(this.masterGain);
        overtone.connect(overtoneGain); overtoneGain.connect(this.masterGain);

        osc.start(st); osc.stop(st + 1.3);
        overtone.start(st); overtone.stop(st + 0.3);
      });
    }
    else if(type==='mb_win'){
      [1047, 1319, 1568].forEach((freq, idx) => {
        const t = n + idx * 0.1;
        const osc = this.ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = freq;
        const gain = this.ctx.createGain(); gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(0.2, t + 0.005); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
        osc.connect(gain); gain.connect(this.masterGain); osc.start(t); osc.stop(t + 0.5);
      });
    }
    else if(type==='mb_lose'){
      [880, 830].forEach((freq, idx) => {
        const t = n + idx * 0.15;
        const osc = this.ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = freq;
        const gain = this.ctx.createGain(); gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(0.15, t + 0.005); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
        osc.connect(gain); gain.connect(this.masterGain); osc.start(t); osc.stop(t + 0.6);
      });
    }
    else if(type==='mb_click'){
      const osc = this.ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = 1175;
      const gain = this.ctx.createGain(); gain.gain.setValueAtTime(0, n); gain.gain.linearRampToValueAtTime(0.15, n + 0.003); gain.gain.exponentialRampToValueAtTime(0.001, n + 0.2);
      osc.connect(gain); gain.connect(this.masterGain); osc.start(n); osc.stop(n + 0.25);
    }
  },
  playBgm(){
    if(this.bgmPlaying) return;
    this.resume();
    this.bgmPlaying = true;
    const bpm = 65, stepTime = 60 / bpm;
    const melody = [
      [65, 0.5], [68, 0.5], [66, 1], [65, 1], [63, 1], [65, 1], [61, 2], [61, 1],
      [63, 1], [65, 1], [66, 1], [68, 1], [70, 1.5], [68, 0.5], [66, 1], [65, 1],
      [63, 3], [65, 0.5], [68, 0.5], [66, 1], [65, 1], [63, 1]
    ];
    this.melodyIndex = 0;
    this.nextMelodyTime = this.ctx.currentTime;
    this.nextRaindropTime = this.ctx.currentTime;
    
    const schedule = () => {
      if(!this.bgmPlaying) return;
      const now = this.ctx.currentTime;
      while(this.nextRaindropTime < now + 0.3) {
        this.playRaindropNote(68, this.nextRaindropTime, stepTime * 0.4);
        this.nextRaindropTime += stepTime / 2;
      }
      while(this.nextMelodyTime < now + 0.3) {
        const item = melody[this.melodyIndex];
        if(item) {
          if(item[0] > 0) this.playMelodyNote(item[0], this.nextMelodyTime, item[1] * stepTime * 0.9);
          this.nextMelodyTime += item[1] * stepTime;
          this.melodyIndex = (this.melodyIndex + 1) % melody.length;
        } else { this.nextMelodyTime += stepTime; }
      }
      this.bgmInterval = setTimeout(schedule, 100);
    };
    schedule();
  },
  stopBgm(){ this.bgmPlaying = false; if(this.bgmInterval) clearTimeout(this.bgmInterval); },
  playRaindropNote(midi, t, dur){
    const freq = this.midiToFreq(midi);
    const o = this.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.04, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + Math.min(dur, 0.15));
    o.connect(g); g.connect(this.masterGain); o.start(t); o.stop(t + dur);
  },
  playMelodyNote(midi, t, dur){
    const freq = this.midiToFreq(midi);
    const o1 = this.ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = freq;
    const g1 = this.ctx.createGain(); g1.gain.setValueAtTime(0, t); g1.gain.linearRampToValueAtTime(0.12, t + 0.005); g1.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o1.connect(g1); g1.connect(this.masterGain); o1.start(t); o1.stop(t + dur + 0.2);
  }
};