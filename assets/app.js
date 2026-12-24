
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let dark=localStorage.getItem('sc-dark')==='1';document.body.classList.toggle('dark',dark);
$('#themeBtn')?.addEventListener('click',()=>{dark=!dark;localStorage.setItem('sc-dark',dark?'1':'0');document.body.classList.toggle('dark',dark)});
function randInt(n){if(n<=0)return 0;const max=Math.floor(4294967296/n)*n;const a=new Uint32Array(1);do{crypto.getRandomValues(a)}while(a[0]>=max);return a[0]%n}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=randInt(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const COLORS=['#ef4444','#f97316','#f59e0b','#84cc16','#22c55e','#14b8a6','#06b6d4','#3b82f6','#6366f1','#8b5cf6','#d946ef','#ec4899'];
let muted=localStorage.getItem('sc-mute')==='1';
function beep(f=880){if(muted)return;try{const ctx=new(window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;g.gain.value=.08;o.connect(g).connect(ctx.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35);o.stop(ctx.currentTime+.4)}catch(e){}}
$('#muteBtn')?.addEventListener('click',e=>{muted=!muted;localStorage.setItem('sc-mute',muted?'1':'0');e.target.textContent=muted?'🔇 Sound off':'🔊 Sound on'});
if($('#muteBtn'))$('#muteBtn').textContent=muted?'🔇 Sound off':'🔊 Sound on';
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(let i=0;i<70;i++){const d=document.createElement('div');d.textContent=['🎉','✨','🎊','⭐'][randInt(4)];d.style.cssText=`position:fixed;top:-30px;left:${randInt(100)}vw;font-size:${16+randInt(22)}px;z-index:99;pointer-events:none;transition:all ${1.6+Math.random()}s ease-in`;document.body.appendChild(d);requestAnimationFrame(()=>{d.style.top='105vh';d.style.transform=`rotate(${randInt(720)-360}deg)`});setTimeout(()=>d.remove(),3000)}}

// Wheel engine (pages with #wheel + #options)
const canvas=$('#wheel');
if(canvas){
 const ctx=canvas.getContext('2d');let rotation=0,spinning=false,lastWinner=null;
 const key='sc-'+document.body.dataset.tool;
 function getOptions(){return $('#options').value.split(/[\n,]+/).map(s=>s.trim()).filter(Boolean)}
 function weights(){const w=$('#weights');if(!w)return null;const arr=w.value.split(/[\n,]+/).map(s=>parseFloat(s)).filter(x=>x>0);return arr.length===getOptions().length?arr:null}
 function draw(){const opts=getOptions().length?getOptions():['Add','Options'];const n=opts.length,c=canvas.width/2,r=c-8;ctx.clearRect(0,0,canvas.width,canvas.height);
  for(let i=0;i<n;i++){const a0=rotation+i*2*Math.PI/n,a1=rotation+(i+1)*2*Math.PI/n;ctx.beginPath();ctx.moveTo(c,c);ctx.arc(c,c,r,a0,a1);ctx.closePath();ctx.fillStyle=COLORS[i%COLORS.length];ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
   ctx.save();ctx.translate(c,c);ctx.rotate((a0+a1)/2);ctx.textAlign='right';ctx.fillStyle='#fff';ctx.font='bold '+Math.max(13,Math.min(24,340/n))+'px system-ui';ctx.fillText(String(opts[i]).slice(0,22),r-14,7);ctx.restore()}
  ctx.beginPath();ctx.arc(c,c,44,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.fillStyle='#7c3aed';ctx.font='900 17px system-ui';ctx.textAlign='center';ctx.fillText('SPIN',c,c+6);
  const cnt=$('#count');if(cnt)cnt.textContent=getOptions().length+' options';}
 function history(){try{return JSON.parse(localStorage.getItem(key+'-hist')||'[]')}catch(e){return[]}}
 function renderHist(){const h=history(),el=$('#history');if(el)el.innerHTML=h.length?h.map(x=>`<span class="chip">${x.replace(/</g,'&lt;')}</span>`).join(''):'<span class="small">No results yet.</span>'}
 function showResult(txt){lastWinner=txt;const r=$('#result');r.style.display='block';r.textContent='🏆 '+txt;const h=history();h.unshift(txt);localStorage.setItem(key+'-hist',JSON.stringify(h.slice(0,30)));renderHist();confetti();beep(1046)}
 function pickIndex(opts){const w=weights();if(!w)return randInt(opts.length);const total=w.reduce((a,b)=>a+b,0);let x=randInt(1000000)/1000000*total;for(let i=0;i<w.length;i++){x-=w[i];if(x<0)return i}return w.length-1}
 function spin(){if(spinning)return;let opts=getOptions();if(opts.length<2){alert('Please add at least 2 options.');return}
  const idx=pickIndex(opts),n=opts.length,seg=2*Math.PI/n;
  // pointer at top (-90deg). Segment idx center must land at -PI/2
  const targetCenter=-Math.PI/2;let desired=targetCenter-(idx+.5)*seg;
  const turns=(5+randInt(3))*2*Math.PI;const start=rotation;let end=desired;while(end<start+turns)end+=2*Math.PI;
  const dur=matchMedia('(prefers-reduced-motion: reduce)').matches?50:4200,t0=performance.now();spinning=true;
  function frame(t){const p=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-p,4);rotation=start+(end-start)*e;draw();if(p<1)requestAnimationFrame(frame);else{spinning=false;rotation=end;draw();showResult(opts[idx])}}
  requestAnimationFrame(frame)}
 $('#spinBtn').addEventListener('click',spin);
 $('#options').addEventListener('input',draw);
 $('#shuffleBtn')?.addEventListener('click',()=>{$('#options').value=shuffle(getOptions()).join('\n');draw()});
 $('#dedupeBtn')?.addEventListener('click',()=>{$('#options').value=[...new Set(getOptions())].join('\n');draw()});
 $('#resetBtn')?.addEventListener('click',()=>{$('#options').value=document.body.dataset.defaults.split('|').join('\n');rotation=0;$('#result').style.display='none';draw()});
 $('#removeWinnerBtn')?.addEventListener('click',()=>{if(!lastWinner)return;$('#options').value=getOptions().filter(o=>o!==lastWinner).join('\n');draw()});
 $('#clearHistBtn')?.addEventListener('click',()=>{localStorage.removeItem(key+'-hist');renderHist()});
 $('#saveBtn')?.addEventListener('click',()=>{const name=prompt('Wheel name?');if(!name)return;const all=JSON.parse(localStorage.getItem('sc-wheels')||'{}');all[name]=$('#options').value;localStorage.setItem('sc-wheels',JSON.stringify(all));renderSaved();alert('Saved!')});
 function renderSaved(){const el=$('#saved');if(!el)return;const all=JSON.parse(localStorage.getItem('sc-wheels')||'{}');el.innerHTML=Object.keys(all).map(n=>`<div class="row"><button class="ghost" data-load="${n.replace(/"/g,'')}">${n.replace(/</g,'&lt;')}</button><button class="secondary" data-del="${n.replace(/"/g,'')}">Delete</button></div>`).join('')||'<span class="small">No saved wheels.</span>';
  $$('#saved [data-load]').forEach(b=>b.onclick=()=>{$('#options').value=all[b.dataset.load];draw()});
  $$('#saved [data-del]').forEach(b=>b.onclick=()=>{delete all[b.dataset.del];localStorage.setItem('sc-wheels',JSON.stringify(all));renderSaved()})}
 $('#copyBtn')?.addEventListener('click',async()=>{if(lastWinner)await navigator.clipboard.writeText('SpinChoice picked: '+lastWinner);alert('Copied!')});
 $('#shareBtn')?.addEventListener('click',async()=>{const text='SpinChoice picked: '+(lastWinner||'');if(navigator.share)await navigator.share({title:'SpinChoice',text,url:location.href});else{await navigator.clipboard.writeText(text+' '+location.href);alert('Copied to share!')}});
 $('#pngBtn')?.addEventListener('click',()=>{const c=document.createElement('canvas');c.width=1080;c.height=1080;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,1080,1080);g.addColorStop(0,'#7c3aed');g.addColorStop(1,'#ec4899');x.fillStyle=g;x.fillRect(0,0,1080,1080);x.fillStyle='#fff';x.textAlign='center';x.font='900 64px system-ui';x.fillText('SpinChoice',540,300);x.font='900 92px system-ui';x.fillText(String(lastWinner||'Spin first!').slice(0,24),540,560);const a=document.createElement('a');a.download='spinchoice-result.png';a.href=c.toDataURL('image/png');a.click()});
 $$('[data-preset]').forEach(b=>b.addEventListener('click',()=>{$('#options').value=b.dataset.preset.split('|').join('\n');draw()}));
 const savedOpt=localStorage.getItem(key+'-opts');if(savedOpt)$('#options').value=savedOpt;
 $('#options').addEventListener('change',()=>localStorage.setItem(key+'-opts',$('#options').value));
 draw();renderHist();renderSaved();
}
// Random name picker multiple winners
if($('#pickNamesBtn')){$('#pickNamesBtn').addEventListener('click',()=>{let names=[...new Set($('#names').value.split(/[\n,]+/).map(s=>s.trim()).filter(Boolean))];const k=Math.max(1,parseInt($('#winnerCount').value)||1);if(names.length<k){alert('Not enough unique names.');return}shuffle(names);const win=names.slice(0,k);const r=$('#result');r.style.display='block';r.textContent='🏆 '+win.join(', ');confetti();beep()})}
// Random number
if($('#pickNumBtn')){let used=new Set(JSON.parse(localStorage.getItem('sc-nums')||'[]'));
 $('#pickNumBtn').addEventListener('click',()=>{const min=parseInt($('#min').value),max=parseInt($('#max').value);const excl=new Set($('#exclude').value.split(/[\s,]+/).map(Number));if(isNaN(min)||isNaN(max)||max<min){alert('Enter a valid range.');return}
  const pool=[];for(let i=min;i<=max;i++)if(!excl.has(i)&&!used.has(i))pool.push(i);if(!pool.length){alert('No numbers left — reset history.');return}
  const v=pool[randInt(pool.length)];used.add(v);localStorage.setItem('sc-nums',JSON.stringify([...used]));const r=$('#result');r.style.display='block';r.textContent='🏆 '+v;$('#numHist').textContent='Picked: '+[...used].join(', ');confetti()});
 $('#resetNumBtn').addEventListener('click',()=>{used.clear();localStorage.removeItem('sc-nums');$('#numHist').textContent=''});}
// Chore assign
if($('#assignBtn')){$('#assignBtn').addEventListener('click',()=>{const chores=$('#options').value.split(/[\n,]+/).map(s=>s.trim()).filter(Boolean);const people=$('#people').value.split(/[\n,]+/).map(s=>s.trim()).filter(Boolean);if(!chores.length||!people.length){alert('Add chores and people.');return}shuffle(chores);const r=$('#result');r.style.display='block';r.style.fontSize='20px';r.innerHTML=chores.map((c,i)=>`${people[i%people.length].replace(/</g,'&lt;')} → ${c.replace(/</g,'&lt;')}`).join('<br>');confetti()})}
