'use strict';
// Stable order and URL keys keep the original ten swatch positions in shared links.
const designs=[
 ['catlady','Mirror Set','cat','Cat Lady'],
 ['secondwind','Second Wind','second-wind'],
 ['bragi','Bragi','bragi'],
 ['lightwork','Light Work','panda'],
 ['bassline','Bass Line','bass-line'],
 ['wordmark','Heavy Habits','club','Wordmark'],
 ['ironbelle','Iron Belle','iron-belle'],
 ['lastrep','Last Rep','hare'],
 ['catclassic','Mirror Set Classic','cat','Cat Lady Classic'],
 ['irontide','Iron Tide','iron']
];
const colourCount=designs.length;
designs.push(['leopard','Golden Hour','goldenhour','Leopard'],['ox','Iron Ox','ironox','Ox']);
const gold=['gold','Original gold','#e2a024'];
const single=i=>i>=colourCount;
const nameOf=i=>designs[i][1]+(designs[i][3]?' · '+designs[i][3]:'');
const markImage=(i,priority='auto')=>{
 const [key,name,asset]=designs[i];
 const label=key==='catclassic'?'<span class="classic">Classic</span>':'';
 return '<span class="lettering" data-logo="'+asset+'"><img class="script" fetchpriority="'+priority+'" srcset="titles/v1/'+asset+'-720.webp 2x" src="titles/v1/'+asset+'-360.webp" width="360" height="120" alt="'+(label?'Mirror Set':name)+'" draggable="false">'+label+'</span>';
};
const inks=[['red','Brick red','#ca3926'],['teal','Turquoise','#36998d'],['plum','Plum','#a55480'],['moss','Moss','#7d9550'],['denim','Denim','#6489b0']];
const $=q=>document.querySelector(q),rail=$('#rail'),all=$('#grid'),large=$('#large'),count=designs.length;
const wrap=a=>(a+count)%count,num=a=>String(a).padStart(2,'0');
let current=0,mode='dark',side='back',choices=Array(colourCount).fill(0),saved=0;
function hydrate(){
 const [id,ink,md,place,custom]=location.hash.slice(1).split('/');
 let j=designs.findIndex(d=>d[0]===id);current=Math.max(0,j);
 saved=Math.max(0,inks.findIndex(i=>i[0]===ink));choices.fill(saved);
 if(custom&&custom.length===colourCount&&/^[0-4]+$/.test(custom)){
   choices=custom.split('').map(Number);
   if(single(current)&&choices.every(n=>n===choices[0]))saved=choices[0];
 }
 mode=['tee','light'].includes(md)?md:'dark';side=place==='chest'?'chest':'back';
}
hydrate();
const inkOf=i=>single(i)?gold:inks[choices[i]];
const url=(i,s=side)=>{
 const key=designs[i][0];
 return 'gallery/'+key+'-'+inkOf(i)[0]+'-'+mode+'-'+s+'.webp'+(key==='lightwork'?'?v=11':'');
};
const describe=(i,s=side)=>nameOf(i)+', '+inkOf(i)[1]+', '+(s==='back'?'back print':'left chest')+(mode==='tee'?' on a faded black tee':'');
const swatches=(index=-1,labels=false)=>single(index)?
 '<span class="only"><i class="spot" style="--tone:'+gold[2]+'"></i>'+gold[1]+' only</span>':
 inks.map(([id,n,c],i)=>'<button class="swatch" data-ink="'+i+'" data-target="'+index+'" aria-label="'+(index<0?'All multicolour designs':designs[index][1])+', '+n+'" title="'+n+'" style="--tone:'+c+'"><i class="spot"></i>'+(labels?'<span>'+n+'</span>':'')+'</button>').join('');
$('#master').innerHTML=swatches(-1,true);
rail.innerHTML=designs.map(([id,name],i)=>'<article class="slide" aria-roledescription="slide" aria-label="'+nameOf(i)+', '+(i+1)+' of '+count+'"><button class="art" data-go="'+i+'"><img draggable="false" alt=""></button><div class="caption"><h2><button class="title" data-go="'+i+'" aria-label="'+nameOf(i)+'">'+(i===current?markImage(i,'high'):'')+'</button></h2><div class="tiny" role="group" aria-label="Ink for '+name+'">'+swatches(i)+'</div></div></article>').join('');
const slides=[...rail.children];
$('#progress').innerHTML='<span id="number"></span><div class="steps">'+designs.map(([id,name],i)=>'<button data-index="'+i+'" aria-label="'+nameOf(i)+'" title="'+nameOf(i)+'"></button>').join('')+'</div><span>'+num(count)+'</span>';
function position(offset=0){
 const w=rail.clientWidth,small=w<=680,mid=w<=950;
 const step=small?.822:mid?.516:.30;
 for(let [i,s]of slides.entries()){
 let half=Math.floor(count/2),k=wrap(i-current+half)-half,dist=k+offset/(w*step),x=Math.abs(dist),a=Math.min(1,x);
 let paint=x<1.78,active=k===0,exists=Math.abs(k)<3;
 s.classList.toggle('visible',Math.abs(k)<2);s.classList.toggle('main',active);
 s.inert=Math.abs(k)>=2||(small&&!active);
 s.style.zIndex=String(4-Math.round(x));
 s.style.transform='translate3d(calc(-50% + '+(dist*w*step)+'px),0,0) scale('+(1-(small?.14:mid?.19:.16)*a)+')';
 s.style.opacity=paint?(1-(small?.63:mid?.42:.22)*a)*Math.min(1,(1.8-x)/.8):0;
 if(Math.abs(k)<=1){
 const title=s.querySelector('.title');
 if(!title.firstElementChild)title.innerHTML=markImage(i,active?'high':mid?'low':'auto');
 }
 if(exists){
 let img=s.querySelector('.art img');let src=url(i);
 if(img.getAttribute('src')!==src){img.alt=describe(i);img.fetchPriority=active?'high':mid||Math.abs(k)>1?'low':'auto';img.src=src}
 s.querySelector('.art').setAttribute('aria-label',(active?'Enlarge ':'Show ')+describe(i))
 }
 }
}
function mark(){
 let allSame=choices.every(c=>c===choices[0]);
 document.querySelectorAll('[data-ink]').forEach(b=>{let i=+b.dataset.target;let on=i<0?(allSame?choices[0]:-1):choices[i];b.setAttribute('aria-pressed',String(+b.dataset.ink===on))});
}
function update(write=true){
 document.body.dataset.mode=mode;document.body.style.setProperty('--active',inkOf(current)[2]);
 document.querySelectorAll('button[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 document.querySelectorAll('[data-side]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.side===side)));
 document.querySelectorAll('#progress button').forEach((b,i)=>b.setAttribute('aria-current',String(i===current)));
 $('#number').textContent=num(current+1);
 if(large.open)detail();
 mark();position();
 $('#announce').textContent=describe(current)+', '+(current+1)+' of '+count;
 if(write){
 const defaultInk=single(current)?0:saved;
 const link='#'+[designs[current][0],single(current)?gold[0]:inks[saved][0],mode,side].join('/')+(choices.some(c=>c!==defaultInk)?'/'+choices.join(''):'');
 try{history.replaceState(null,'',link)}catch{}
 }
}
let confirmation,inkNote;
function reportInk(i){
 const label=slides[current].querySelector('.only');
 if(!label)return;
 clearTimeout(inkNote);
 label.textContent=inks[i][1]+' applied to 10 other designs';
 inkNote=setTimeout(()=>{if(label.isConnected)label.parentElement.innerHTML=swatches(colourCount)},2000);
}
async function shareLink(){
 const link=location.href;
 try{
   await navigator.clipboard.writeText(link);
   if(link!==location.href)return;
   $('#copy').textContent='Copied';
   clearTimeout(confirmation);
   confirmation=setTimeout(()=>{$('#copy').textContent='Copy link'},1700)
 }catch{
   const field=$('#direct');field.hidden=false;field.value=link;field.select();
 }
}
function detail(){
 $('#copy').textContent='Copy link';$('#direct').hidden=true;
 $('#large h2').innerHTML=markImage(current);
 $('#large h2').setAttribute('aria-label',nameOf(current));
 $('#detail').innerHTML=['back','chest'].map(s=>'<img alt="'+describe(current,s)+'" src="'+url(current,s)+'">').join('');
 $('#detailinks').innerHTML=swatches(current,true);mark()
}
function grid(){
 $('#catalog').innerHTML=designs.map(([id,n],i)=>'<button data-index="'+i+'" aria-label="'+describe(i)+'"><img class="thumb" alt="" src="'+url(i)+'"><span class="grid-name">'+markImage(i)+'</span></button>').join('');all.showModal();all.scrollTop=0
}
function go(i){if(single(current))slides[current].querySelector('.tiny').innerHTML=swatches(current);current=wrap(i);update()}
let drag=null,suppress=0;
document.addEventListener('click',e=>{
 if(e.detail&&Date.now()<suppress)return;
 const b=e.target.closest('button');
 if(!b){if(e.target instanceof HTMLDialogElement){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}return}
 const k=b.dataset;
 if(b.classList.contains('close'))return b.closest('dialog').close();
 if(b.id==='all')return grid();
 if(b.id==='copy')return shareLink();
 if(k.go!==undefined){
 if(+k.go===current){detail();large.showModal();return}
 return go(+k.go)
 }
 if(k.index!==undefined){if(all.open)all.close();return go(+k.index)}
 if(k.step)return go(current+Number(k.step));
 if(k.ink!==undefined){let t=+k.target,c=+k.ink;if(t<0){choices.fill(c);saved=c;if(single(current))reportInk(c)}else{choices[t]=c;if(choices.every(n=>n===c))saved=c}}
 if(k.mode)mode=k.mode;if(k.side)side=k.side;
 update()
});
rail.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('[data-ink]'))return;
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,started:performance.now(),move:false}
});
rail.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.move){
 if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){drag=null;return}
 if(Math.abs(dx)<9)return;
 rail.setPointerCapture(e.pointerId);drag.move=true;rail.classList.add('dragging')
 }
 let max=rail.clientWidth*(rail.clientWidth<=680?.80:rail.clientWidth<=950?.5:.30);
 position(Math.min(max,Math.max(-max,dx)))
});
function finish(e){if(!drag||e.pointerId!==drag.id)return;
 let dx=e.clientX-drag.x,dt=performance.now()-drag.started;
 if(drag.move){
 suppress=Date.now()+320;rail.classList.remove('dragging');
 if(e.type==='pointerup'&&(Math.abs(dx)>Math.min(68,innerWidth*.125)||Math.abs(dx)>23&&dt<275))go(current-Math.sign(dx));else position()
 }drag=null
}
window.addEventListener('pointerup',finish);window.addEventListener('pointercancel',finish);
document.addEventListener('keydown',e=>{if(all.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(current+(e.key==='ArrowRight'?1:-1))}
});
window.addEventListener('hashchange',()=>{hydrate();update(false)});
function layout(){rail.classList.add('instant');position();rail.offsetWidth;rail.classList.remove('instant')}
window.addEventListener('resize',layout);layout();update(false);
