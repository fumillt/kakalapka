// Short plucked notes, a walking bass and foley, all on the same suspendable audio clock.
export function makeAudio(prefs) {
  let ctx, music, effects, next=0, beat=0, pace=0;
  function enable() {
    try {
      if(!ctx) {
        ctx=new AudioContext();
        music=ctx.createGain();
        effects=ctx.createGain();
        music.connect(ctx.destination);
        effects.connect(ctx.destination);
      }
      music.gain.value=prefs.music?0.34:0;
      effects.gain.value=prefs.sound?0.62:0;
      if(ctx.state==="suspended") ctx.resume().catch(()=>{});
    } catch {}
  }
  function note(bus,at,from,to,length,volume=0.1,type="sine") {
    const source=ctx.createOscillator(), gain=ctx.createGain();
    source.type=type;
    source.frequency.setValueAtTime(from,at);
    source.frequency.exponentialRampToValueAtTime(to,at+length);
    gain.gain.setValueAtTime(0.0001,at);
    gain.gain.linearRampToValueAtTime(volume,at+0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001,at+length);
    source.connect(gain).connect(bus);
    source.start(at);
    source.stop(at+length);
  }
  function fx(key) {
    if(!ctx || !prefs.sound) return;
    const t=ctx.currentTime;
    const play=(a,b,d=.2,v=.12,offset=0,type="sine")=>note(effects,t+offset,a,b,d,v,type);
    switch(key) {
      case "jump":play(240,680,.19);break;
      case "bounce":play(120,870,.38,.16,0,"triangle");break;
      case "drink":case "meal":
        for(let i=0;i<4;i++) play(330+i*100,810+i*80,.14,.12,i*.086);break;
      case "mark":case "splash":case "bonus":
        for(let i=0;i<7;i++) play(530+i*31,195,.102,.056,i*.035);
        if(key==="splash") break;
        play(660,660,.25,.12,.19);
        if(key==="bonus") play(988,988,.33,.15,.28);
        break;
      case "scratch":case "clean":
        for(let i=0;i<5;i++) play(368,99,.13,.04,i*.16,"sawtooth");break;
      case "noticed":play(480,827,.17);play(833,535,.22,.13,.16);break;
      case "caught":case "crash":play(400,60,.68,.19,0,"triangle");break;
      case "escape":case "unlock":play(543,818,.2);play(810,1048,.26,.1,.17);break;
      case "bump":case "chase":case "empty":play(155,57,.35,.17,0,"triangle");break;
      case "laser":play(1300,360,.32,.076);break;
      case "ready":play(810,1312,.17);break;
      case "win":case "catch":case "arrive":
        [523,659,784,1047].forEach((n,i)=>play(n,n,.56,.2,i*.099,"triangle"));break;
      case "play":case "ate":
        play(490,831,.19,.09,0,"triangle");play(831,469,.36,.13,.16,"triangle");break;
      default:play(526,719,.13);
    }
  }
  function tick(s,dt) {
    if(!ctx || ctx.state!=="running") return;
    const now=ctx.currentTime;
    if(s?.streaming) {
      pace-=dt;
      if(pace<=0) {
        note(effects,now,377+Math.sin(s.time*41)*62,165,.128,.045);
        pace=.059;
      }
    } else if(s && s.grounded && Math.abs(s.vx)>1 && !s.finish) {
      pace-=dt;
      if(pace<=0) {
        note(effects,now,132,67,.062,.032);
        pace=.145;
      }
    }
    if(!prefs.music) return;
    if(next<now) next=now+0.025;
    while(next<now+0.12) {
      const chords=[[48,55,59,64,67,71],[45,52,55,60,64,67],[41,48,52,57,60,64],[43,50,53,59,62,69]];
      const chord=chords[Math.floor(beat/8)%4];
      const offset=s?.trip?5:s?.chapter.clinic?-2:0;
      const hz=i=>440*2**((chord[i]+offset-69)/12);
      const n=[2,4,0,3,5,0,4,3,2,0,3,4,0,5,4,0][beat%16];
      if(beat%4===0) note(music,next,hz(beat%8?1:0),hz(beat%8?1:0),.64,.22,"triangle");
      if(n) note(music,next,hz(n),hz(n),.38,.125,"triangle");
      if(beat%4===2) note(music,next,215,54,.109,.13);
      next+=(s?.trip ? .162 : .226)*(beat%2?0.89:1.11);
      beat++;
    }
  }
  return {enable,fx,tick,suspend:()=>ctx?.suspend().catch(()=>{})};
}
