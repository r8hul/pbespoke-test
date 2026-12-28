(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const WA='https://wa.me/66950011764?text=';
// Menu
const burger=$('.burger'),nav=$('.nav');
if(burger){const set=o=>{nav.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.textContent=o?'Close':'Menu'};
burger.addEventListener('click',()=>set(!nav.classList.contains('open')));nav.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)})}
// Trip planner: turns two dates into a tape measure of days
const plan=$('#planner');
if(plan){
  const from=$('#arrive'),to=$('#leave'),tape=$('#tape'),msg=$('#planMsg'),go=$('#planGo');
  const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
  const read=v=>{const[a,b,c]=v.split('-').map(Number);return new Date(a,b-1,c)};
  const nice=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  const now=new Date();from.min=iso(now);from.value=iso(add(now,1));to.value=iso(add(now,5));
  const el=plan.elements,bench=$('#bench');let shirts=false,ready=false;
  const card=()=>{ // fills in the order card on the homepage
    const isShirt=el.want.value==='Shirts';
    if(isShirt!==shirts){shirts=isShirt;$$('.cloth',plan).forEach((l,i)=>{const inp=$('input',l),im=$('img',l),n=String(i+1).padStart(2,'0');inp.dataset.suit??=inp.value;
      inp.value=isShirt?`Shirt swatch ${i+1}`:inp.dataset.suit;im.src=`/assets/img/${isShirt?'shirt':'suit'}-fabric-${n}-260.webp`;im.alt=inp.value})}
    $('#lapels').hidden=isShirt;$('#cLapT').hidden=$('#cLap').hidden=$('#cardDraw').hidden=isShirt;
    const k=$$('.cloth input',plan).findIndex(x=>x.checked)+1;
    const cid=`${isShirt?'shirt':'suit'}-${String(k).padStart(2,'0')}`;bench.style.backgroundImage=`url(/assets/img/weave-${cid}.webp)`;if(ready&&window.PBcloth?.[0]!==cid)window.PBset(cid);
    $('#cWho').textContent=el.who.value.trim()||'Your name';$('#cWant').textContent=el.want.value;$('#cCloth').textContent=el.cloth.value;$('#cLap').textContent=el.lapel.value;
    $('#cardDraw').replaceChildren($('.lapel:has(:checked) svg',plan).cloneNode(true));
  };
  const draw=()=>{
    if(bench)card();
    if(!from.value||!to.value)return;
    to.min=from.value;
    if(to.value<from.value)to.value=from.value;
    const a=read(from.value),b=read(to.value),days=Math.round((b-a)/864e5)+1,shown=Math.min(days,8);
    const list=[];for(let i=0;i<shown;i++)list.push(shown<days&&i===shown-1?b:add(a,i));
    const tag=i=>i===0?'Measure':i===shown-1?'Collect':i===Math.floor((shown-1)/2)&&shown>2?'Fitting':'';
    tape.style.setProperty('--n',shown);tape.style.setProperty('--ticks',shown*8);
    tape.replaceChildren(...list.map((d,i)=>{const e=document.createElement('div');e.className='day';
      const s=document.createElement('span'),n=document.createElement('b'),t=document.createElement('strong');
      s.textContent=d.toLocaleDateString('en-GB',{weekday:'short'})+' '+d.toLocaleDateString('en-GB',{month:'short'});n.textContent=d.getDate();t.textContent=days===1?'Same day':tag(i);e.append(n,s,t);return e}));
    msg.textContent=days<3?`${days===1?'One day':'Two days'} is tight. Message us before you travel and we’ll tell you honestly what can be finished.`
      :`${days} days in Bangkok. This is an example order of visits; we confirm the real times once we know your cloth and garments.`;
    if(bench){const w=el.who.value.trim(),s=el.want.value==='Shirts';go.href=WA+encodeURIComponent(`Hello PBespoke, here is my order card.\n${w?`Name: ${w}\n`:''}Garment: ${el.want.value}\nCloth: ${el.cloth.value}\n${s?'':`Lapel: ${el.lapel.value}\n`}In Bangkok: ${nice(a)} to ${nice(b)}\nCan you make it in that time, and what would it cost?`)}
    else go.href=WA+encodeURIComponent(`Hello PBespoke, I'm in Bangkok from ${nice(a)} to ${nice(b)} and I'm interested in: ${el.want.value}. Can you make it in that time, and what would it cost?`);
  };
  plan.addEventListener('input',draw);plan.addEventListener('submit',e=>{e.preventDefault();window.open(go.href,'_blank','noopener')});
  if(bench)document.addEventListener('cloth',e=>{const m=/^suit-(\d+)$/.exec(e.detail[0]);if(!m||el.want.value==='Shirts')return;const i=$$('.cloth input',plan)[+m[1]-1];if(i&&!i.checked){i.checked=true;draw()}});
  if(bench){const m=/^suit-(\d+)$/.exec(window.PBcloth?.[0]||'');const i=m&&$$('.cloth input',plan)[+m[1]-1];if(i)i.checked=true}
  draw();ready=true;
}
// Client wall
const more=$('#wallMore');if(more)more.addEventListener('click',()=>{const all=$('.wall').classList.toggle('all');more.textContent=all?'Show fewer':more.dataset.label;more.setAttribute('aria-expanded',all);if(!all)$('#our-suits').scrollIntoView()});
// Style finder
const F=window.PB_LOOKS;
if(F){let o='Business',m='Classic';const out=$('#looks');
const show=()=>{out.innerHTML=F[o][m].map(([t,d,s,alt])=>`<article><img src="/assets/img/${s}-960.webp" srcset="/assets/img/${s}-480.webp 480w,/assets/img/${s}-960.webp 960w" sizes="(max-width:760px) 72vw,30vw" width="960" height="1200" loading="lazy" alt="${alt}"><h3>${t}</h3><p>${d}</p></article>`).join('');
$('#finderGo').href=WA+encodeURIComponent(`Hello PBespoke, I'm looking for something for: ${o.toLowerCase()}, in a ${m.toLowerCase()} style. What would you suggest?`)};
$$('.pick').forEach(p=>p.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',p).forEach(x=>x.setAttribute('aria-pressed',x===b));p.dataset.k==='o'?o=b.textContent:m=b.textContent;show()}));
$$('.pick button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===o||b.textContent===m));show()}
// Fabric tabs
const tabs=$$('[role=tab]');
tabs.forEach((t,i)=>{const pick=x=>{tabs.forEach(q=>{const on=q===x;q.setAttribute('aria-selected',on);q.tabIndex=on?0:-1;$('#'+q.getAttribute('aria-controls')).hidden=!on});};
t.addEventListener('click',()=>pick(t));t.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){const x=tabs[(i+d+tabs.length)%tabs.length];pick(x);x.focus()}})});
// Photo viewer
const dlg=$('#viewer');
if(dlg){const im=$('img',dlg),n=$('span',dlg);let set=[],i=0;
const at=k=>{i=(k+set.length)%set.length;im.src=set[i].dataset.full;im.alt=$('img',set[i]).alt;n.textContent=`${i+1} of ${set.length}`};
$$('[data-full]').forEach(b=>b.addEventListener('click',()=>{set=$$('[data-full]',b.parentElement).filter(x=>x.offsetParent);at(set.indexOf(b));dlg.showModal()}));
$('.prev',dlg).onclick=()=>at(i-1);$('.next',dlg).onclick=()=>at(i+1);$('.close',dlg).onclick=()=>dlg.close();
dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')at(i-1);if(e.key==='ArrowRight')at(i+1)});
let x0;dlg.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});dlg.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)at(i+(d<0?1:-1))})}
// Reviews
const rv=$('.rv');if(rv)$$('.arrows button').forEach((b,k)=>b.addEventListener('click',()=>rv.scrollBy({left:(k?1:-1)*rv.firstElementChild.offsetWidth,behavior:'smooth'})));
// Re-cloth the site
$$('[data-cloth]').forEach(b=>b.addEventListener('click',()=>{window.PBset(b.dataset.cloth);const n=$('#clothName');if(n)n.textContent=b.dataset.name;const w=$('#wearing');if(w)w.textContent=b.dataset.name}));
$$('[data-cloth]').forEach(b=>{if(b.dataset.cloth===window.PBcloth?.[0]){b.setAttribute('aria-pressed',true);const n=$('#clothName');if(n)n.textContent=b.dataset.name}});
// Header turns solid once the cloth has scrolled away
const top=$('.top'),hero=$('.stage');if(top&&hero)new IntersectionObserver(e=>top.classList.toggle('clear',e[0].isIntersecting),{rootMargin:'-92px 0px 0px 0px'}).observe(hero);
// Rail arrows
$$('[data-rail]').forEach(b=>b.addEventListener('click',()=>$('.rail').scrollBy({left:+b.dataset.rail*$('.rail').clientWidth*.7,behavior:'smooth'})));
// Enquiry form
const f=$('#contactForm');
if(f)f.addEventListener('submit',async e=>{e.preventDefault();const b=$('button',f),n=$('#formNote');if(f._honey.value||b.disabled)return;
b.disabled=true;b.textContent='Sending';n.textContent='';const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);
try{const d=new URLSearchParams(new FormData(f));d.set('_subject','New PBespoke website enquiry: '+f.elements.name.value);d.set('_replyto',f.elements.email.value);
const r=await fetch('https://formsubmit.co/ajax/rahuljaswani183@gmail.com',{method:'POST',headers:{Accept:'application/json'},body:d,signal:c.signal});const j=await r.json();if(!r.ok||String(j.success)!=='true')throw 0;
n.textContent='Enquiry sent. We’ll reply by email or WhatsApp.';f.reset()}
catch{n.textContent='Your enquiry was not confirmed as sent. Try again, or message us on WhatsApp.'}
finally{clearTimeout(t);b.disabled=false;b.textContent='Send enquiry'}});
})();
