'use strict';
const AudioKit=(()=>{
 let ctx,master,music,enabled=true,stream,sendSignal,myID,peers=new Map(),hostVoice=null,ice=[],spoken=new Map(),lastMeow=0,steps=0,tick=-1,lastFx=0,lastPhase,alarm=-1
 const speaking=new Set();let lastDuct=null
 function init(){
  if(!ctx){
   ctx=new AudioContext()
   master=ctx.createGain();master.gain.value=enabled?.64:0;master.connect(ctx.destination)
   music=ctx.createGain();music.gain.value=.42;music.connect(master)
   setInterval(()=>{
    if(document.hidden||!enabled)return
    tick++
    const seq=[110,165,220,246.94,130.81,196,261.63,196,98,146.83,196,246.94,82.4,123.47,164.81,196]
    tone(seq[tick%16],1.28,.055,'sine',0,1,music)
    if(tick%4===0)tone(seq[tick%16]/2,2.4,.11,'sine',0,1,music)
   },650)
  }
  ctx.resume().catch(()=>{})
 }
 function tone(f,d,v=.13,type='sine',delay=0,end=1,out=master,pan=0){
  if(!ctx||!enabled||v<.001)return
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner()
  o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*end,t+d)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.016);g.gain.exponentialRampToValueAtTime(.0001,t+d)
  p.pan.value=pan;o.connect(g).connect(p).connect(out);o.start(t);o.stop(t+d+.03)
 }
 const cache=new Map()
 // Procedural Foley: metal partials, filtered air, a falling bass drum and two distant heartbeats.
 function synth(type){
  if(cache.has(type))return cache.get(type)
  const rate=ctx.sampleRate,b=ctx.createBuffer(1,Math.ceil(rate*({strike:1.75,death:2.55,dive:.67,surface:.65,glide:.74}[type])),rate)
  const a=b.getChannelData(0),TAU=2*Math.PI
  let seed=5481
  const rnd=()=>((seed=seed*16807%2147483647)/1073741824-1)
  function wave(at,len,hz,stop,amp,fall=4,rise=.01,harm=0){
   let phase=0
   const j=Math.round(at*rate)
   for(let i=0;i<len*rate&&j+i<a.length;i++){
    const u=i/(rate*len)
    phase+=TAU*hz*Math.pow(stop/hz,u)/rate
    const env=Math.min(i/rate/rise,1)*Math.exp(-u*fall)*Math.min(1,(1-u)*30)
    a[j+i]+=amp*env*(Math.sin(phase)+harm*Math.sin(phase*2.013))
   }
  }
  function hiss(at,len,amp,lo,hi,rise){
   let low=0,high=0
   for(let i=0,j=Math.round(at*rate);i<len*rate&&j+i<a.length;i++){
    const u=i/rate/len,x=rnd()
    low+=lo*(x-low);high+=hi*(x-high)
    a[j+i]+=amp*(high-low)*(u<rise?u/rise:Math.exp(-6*(u-rise)/(1-rise)))
   }
  }
  function latch(at,amt){
   hiss(at,.13,.5*amt,.15,.93,.025)
   for(const f of [429,720,1126,1630,2950])wave(at,.32,f,f*.996,amt*.068,8,.001)
   wave(at,.21,162,63,.37*amt,6,.001)
  }
  if(type==='strike'||type==='death'){
   for(let f of [267,282,499,726])wave(0,.64,f,f*2.42,.09,2.4,.225,.2)
   hiss(0,.45,.9,.03,.35,.47)
   hiss(.216,.32,.82,.22,.85,.047)
   wave(.221,.18,1570,126,.23,4,.002)
   wave(.234,.6,159,31,.81,4,.003,.26)
   wave(.24,.95,73,36,.32,4,.006,.42)
   for(let k=0;k<4;k++)latch(.247+k*.106,.68*Math.pow(.46,k))
   for(let f of [97,103,156])wave(.289,1.3,f,f*.72,.16,3.8,.028,.25)
   if(type==='death'){
    for(let beat of [.68,1.39,2.05]){
     wave(beat,.29,108,38,.44,5,.008,.28)
     wave(beat+.144,.22,86,44,.3,6,.006,.25)
    }
    wave(.32,2.17,1190,974,.063,2.9,.2)
    hiss(.3,2.1,.64,.001,.04,.12)
   }
  }else if(type==='glide'){
   hiss(0,.68,.67,.007,.155,.48);wave(0,.63,84,310,.14,2,.22)
   wave(.26,.46,212,59,.14,3,.07)
  }else{
   latch(.014,.57);hiss(.065,.48,.41,.01,.3,.44)
   wave(.045,.46,type==='dive'?505:238,type==='dive'?186:513,.083,3,.06,.58)
   latch(.397,.85)
  }
  for(let i=0;i<a.length;i++)a[i]=Math.tanh(a[i]*1.17)*.87
  cache.set(type,b);return b
 }
 function foley(type,volume,pan=0){
  if(!enabled||!ctx||volume<.001)return
  const source=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner()
  source.buffer=synth(type);g.gain.value=volume;p.pan.value=pan
  source.connect(g).connect(p).connect(master);source.start()
 }
 function cue(type,v=1,pan=0){
  if(['strike','death','dive','surface','glide'].includes(type))return foley(type,v,pan)
  const seq=({ok:[523,659,784],hit:[160,83,60],guard:[400,800],pulse:[640,890],smoke:[230,132],alarm:[420,330],vote:[196,262,330,392],result:[164,123,98],loss:[220,196,165,110],end:[220,330,440,554,660,880],intro:[130,196,262],tap:[550],wrong:[133,92],meow:[580,480]})[type]
  seq?.forEach((f,i)=>tone(f,type==='tap'?.09:.38,v*(type==='tap'?.08:.18),type==='hit'?'triangle':'sine',i*.102,type==='meow'?(i?.68:1.55):type==='hit'?.21:1,master,pan))
 }
 function openPeer(id){
  if(peers.has(id))return peers.get(id)
  const pc=new RTCPeerConnection({iceServers:ice}),q={pc,candidates:[]}
  peers.set(id,q)
  if(myID<id){
   q.tx=pc.addTransceiver('audio',{direction:'sendrecv'}).sender
   if(stream)q.tx.replaceTrack(stream.getAudioTracks()[0])
  }
  pc.onicecandidate=e=>{if(e.candidate)sendSignal?.(id,{ice:e.candidate})}
  pc.ontrack=({track})=>{
   const media=new MediaStream([track])
   q.sink=new Audio();q.sink.muted=true;q.sink.srcObject=media;q.sink.play().catch(()=>{})
   q.src=ctx.createMediaStreamSource(media);q.g=ctx.createGain();q.g.gain.value=0;q.pan=ctx.createStereoPanner()
   q.filter=ctx.createBiquadFilter();q.filter.frequency.value=17000;q.meter=ctx.createAnalyser();q.meter.fftSize=256;q.buf=new Uint8Array(256)
   q.src.connect(q.meter).connect(q.filter).connect(q.g).connect(q.pan).connect(ctx.destination)
  }
  if(myID<id)pc.setLocalDescription().then(()=>sendSignal?.(id,{sdp:pc.localDescription})).catch(()=>{})
  return q
 }
 async function receive(id,m){
  if(!sendSignal||hostVoice||myID==null||!window.RTCPeerConnection)return
  const q=openPeer(id),pc=q.pc
  if(m.sdp){
   await pc.setRemoteDescription(m.sdp)
   for(const c of q.candidates)await pc.addIceCandidate(c)
   q.candidates=[]
   if(m.sdp.type==='offer'){
    const audio=pc.getTransceivers().find(t=>t.receiver.track.kind==='audio')
    audio.direction='sendrecv';q.tx=audio.sender
    if(stream)await q.tx.replaceTrack(stream.getAudioTracks()[0])
    await pc.setLocalDescription();sendSignal(id,{sdp:pc.localDescription})}
  }else if(m.ice){if(pc.remoteDescription)await pc.addIceCandidate(m.ice);else q.candidates.push(m.ice)}
 }
 async function mic(){
  if(stream){stopMic();return false}
  if(!navigator.mediaDevices?.getUserMedia)throw Error('Mikrofon için HTTPS veya localhost gerekli.')
  const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false})
  if(!sendSignal){s.getTracks().forEach(t=>t.stop());return false}
  stream=s
  await Promise.all([...peers.values()].map(q=>q.tx?.replaceTrack(s.getAudioTracks()[0])))
  return true
 }
 function stopMic(){
  stream?.getTracks().forEach(t=>t.stop());stream=null
  for(const q of peers.values())q.tx?.replaceTrack(null).catch(()=>{})
 }
 function drop(id){
  const q=peers.get(id);q.src?.disconnect();q.pan?.disconnect();q.pc.close()
  if(q.sink)q.sink.srcObject=null
  peers.delete(id)
 }
 function clear(){
  stopMic();for(const id of peers.keys())drop(id)
  positions.clear();steps=0;myID=null;sendSignal=null;lastFx=0;lastDuct=null;lastPhase=null;lastMeow=0;alarm=-1;spoken.clear();speaking.clear()
 }
 function update(s){
  if(!ctx)return
  const vent=s.me.duct?.n
  if(vent!=null&&lastDuct!=null&&vent!==lastDuct)cue('glide',.92)
  lastDuct=vent
  if(lastPhase!==s.phase){cue(s.phase==='end'&&!(s.solo!=null?s.solo===s.me.id:s.winner===KN.team(s.me))?'loss':s.phase);lastPhase=s.phase}
  const me=s.players.find(o=>o.id===s.me.id)
  if(myID!=null&&myID!==me.id)for(const id of peers.keys())drop(id)
  myID=me.id
  for(const id of peers.keys())if(!s.players.some(p=>p.id===id&&!p.bot))drop(id)
  speaking.clear()
  for(const p of s.players){
   if(p===me)continue
   if(!p.bot&&sendSignal&&!hostVoice&&window.RTCPeerConnection){
    const q=openPeer(p.id)
    if(q.g){
     const time=ctx.currentTime
     q.g.gain.setTargetAtTime(p.gain,time,.042);q.pan.pan.setTargetAtTime(p.pan,time,.045)
     q.filter.frequency.setTargetAtTime(p.gain<.25?1250:16000,time,.08)
     q.meter.getByteTimeDomainData(q.buf)
     if(p.gain>.02&&q.buf.some(n=>Math.abs(n-128)>10))speaking.add(p.id)
    }
   }
   if(s.phase==='play'&&p.bot&&p.gain>.05&&p.x!=null&&s.time-lastMeow>2.6&&Math.random()<.018){
    cue('meow',.6*p.gain,p.pan);lastMeow=s.time;spoken.set(p.id,s.time+.52)
   }
   if(spoken.get(p.id)>s.time)speaking.add(p.id)
  }
  if(s.phase==='play'&&s.time>steps){
   let step=false
   for(const p of s.players){
    if(p.gain>0&&p.x!=null&&!(s.me.duct&&p===me)){
     const prev=positions.get(p.id)
     if(prev&&KN.dist(prev,p)>3&&KN.dist(prev,p)<100){tone(104,.11,.08*p.gain,'triangle',0,.56,master,p.pan);step=true}
     positions.set(p.id,p)
    }
   }
   if(step)steps=s.time+.26
  }
  if(s.phase==='play'&&s.sabotage&&alarm!==Math.floor(s.sabotage.ttl/5)){cue('alarm');alarm=Math.floor(s.sabotage.ttl/5)}
  if(!s.sabotage)alarm=-1
  for(const e of s.effects||[])if(e.id>lastFx){cue(e.type==='strike'&&e.victim===me.id?'death':e.type,Math.max(0,1-KN.dist(e,me)/640),KN.clamp((e.x-me.x)/450,-1,1));lastFx=e.id}
 }
 const positions=new Map()
 return {init,cue,tone,update,clear,receive,mic,speaking,
  connect(send,host,servers){sendSignal=send;hostVoice=host;ice=servers||[]},
  get enabled(){return enabled},toggle(){enabled=!enabled;master.gain.value=enabled?.64:0;return enabled}}
})()
