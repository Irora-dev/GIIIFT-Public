// Each mockup pairs the studio's two-sided hanger proof with a worn back.
const looks=[
    ['hare','Last Rep'],['cat','Mirror Set'],['panda','Light Work'],['iron','Iron Tide'],['club','Heavy Habits']
  ];

const photo=id=>'./house-heavy-'+id+'.webp?v=ink-4';

// Retry transient local/CDN image failures with a fresh request, including
// duplicated images sharing the same file on the shelf and in the carousel.
function source(img,id,fallback){
  const url=photo(id);
  if(img.dataset.photo===id)return;
  img.dataset.photo=id;
  let attempt=0;
  img.onload=()=>img.classList.add('decoded');
  img.onerror=()=>{
    if(attempt++<2){
      setTimeout(()=>{if(img.isConnected&&img.dataset.photo===id)img.src=url+'&retry='+attempt},attempt*260);
    }else if(fallback){
      img.onerror=null;img.src=photo(fallback);img.classList.add('alternate');
    }else img.classList.add('missing');
  };
  img.classList.remove('decoded','alternate','missing');
  img.src=url;
}
// The studio presentation pairs have a footer across both garments.
function hangerView(el,parent,id){
  const hanger=el('span',parent,'hh-stone');
  if(['cat','bass-line','iron-belle','second-wind'].includes(id))hanger.classList.add('studio-pair');
  // Keep both aligned sides ready for a crossfade without moving the hanger.
  const sides=['back','front'].map(side=>{
    const face=el('span',hanger,'hh-face hh-'+side);
    const img=el('img',face);
    img.draggable=false;img.alt='';img.decoding='async';
    if(parent.classList.contains('hh-shot'))img.loading='lazy';
    return img;
  });
  return variant=>{
    const alternate=looks.some(([key])=>variant===key)?id+'-fit':variant+'-model-back';
    for(const image of sides)source(image,variant+'-stone',alternate);
  };
}
function lettering(el,parent,id,alt=''){
  const img=el('img',parent,'hh-title');
  if(alt)parent.setAttribute('aria-label',alt);
  img.alt=alt;img.width=960;img.height=320;
  source(img,'title-'+id);
  return img;
}

export function lookbook({area,el,button,icon}){
  const store=teeStore({area,el,button,icon});
  const n=looks.length,mod=x=>((x%n)+n)%n;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  area.className='hh-reel';
  area.tabIndex=0;
  area.setAttribute('role','region');
  area.setAttribute('aria-roledescription','carousel');
  area.setAttribute('aria-label','Heavy Habits tee previews. Use left and right arrows to browse.');
  const track=el('div',area,'hh-track');
  const controls=el('div',area,'hh-controls');
  const prev=button(controls,'hh-turn','',()=>go(-1));prev.setAttribute('aria-label','Previous tee');icon(prev,'back');
  const current=el('div',controls,'hh-caption');current.setAttribute('aria-live','polite');current.setAttribute('aria-atomic','true');
  const heading=el('h2',current);
  const name=el('span',heading,'market-sr');
  const titles=looks.map(([id])=>lettering(el,heading,id));
  const details=button(current,'hh-open','View tee',()=>store.open(looks[mod(target)][0],{front}));
  icon(details,'arrow');
  const number=el('small',current);
  const next=button(controls,'hh-turn','',()=>go(1));next.setAttribute('aria-label','Next tee');icon(next,'arrow');
  const nav=el('div',area,'hh-pages');
  const selected=new URLSearchParams(location.search).get('look');
  const first=Math.max(0,looks.findIndex(([id])=>id===selected));
  let position=first,target=first,frame=0,last=0,speed=0,drag=null,blockClick=false,front=false,shown=-1;
  let model=-1,wheelTimer=0,stride=0;
  const sides=button(area,'hh-side','',()=>{front=!front;model=-1;updateSide()});
  icon(sides,'flip');
  const sideLabel=el('span',sides);
  const cards=looks.map(([id,title],i)=>{
    const card=button(track,'hh-slide','',e=>{
      if(blockClick)return;
      if(i!==mod(target))go(distance(i,target));
      else if(e.detail===0||e.pointerType==='touch'||matchMedia('(hover:none)').matches){
        model=model===i?-1:i;updateSide();
      }else enlarge();
    });
    function hover(e){
      if(e.pointerType!=='mouse'||e.buttons||drag||frame||wheelTimer||model===i)return;
      model=i;updateSide();
    }
    card.onpointerenter=hover;
    card.onpointermove=hover;
    card.onpointerleave=e=>{
      if(e.pointerType==='mouse'&&model===i){model=-1;updateSide()}
    };
    card.tabIndex=-1;
    const panel=el('span',card,'hh-panel');
    hangerView(el,panel,id)(id);
    const fit=el('img',panel);
    fit.draggable=false;fit.alt='';fit.fetchPriority='low';source(fit,id+'-fit');
    const dot=button(nav,'','',()=>{if(i!==mod(target))go(distance(i,target))});
    dot.setAttribute('aria-label','Show '+title);
    return {card,dot,title};
  });
  function updateSide(){
    sideLabel.textContent=front?'View back':'View front';
    sides.setAttribute('aria-label',sides.textContent+' on hanger');
    cards.forEach(({card,title},i)=>{
      const active=i===mod(target);
      card.classList.toggle('show-front',active&&front);
      const worn=model===i;
      card.classList.toggle('on-model',worn);
      card.setAttribute('aria-label',active?title+(worn?' · Show hanger':' · Show on model'):'Show '+title);
      card.setAttribute('aria-pressed',String(active&&worn));
    });
  }
  function distance(index,from){return mod(index-from+n/2)-n/2}
  function announce(){
    const at=mod(target);
    if(shown===at)return;
    shown=at;front=false;model=-1;
    name.textContent=looks[at][1];
    details.setAttribute('aria-label','View '+looks[at][1]+' tee details');
    titles.forEach((img,i)=>img.classList.toggle('is-current',i===at));
    number.textContent='Tee preview   '+String(at+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');
    cards.forEach(({card,dot},i)=>{
      dot.setAttribute('aria-pressed',String(i===at));card.tabIndex=i===at?0:-1;
    });
    updateSide();

  }
  // Wrap offstage, not through the middle. Every card stays mounted and decoded.
  function measure(){
    const width=cards[0].card.getBoundingClientRect().width;
    const cut=parseFloat(getComputedStyle(track).getPropertyValue('--cut'))/100;
    stride=width*(1-cut)+Math.min(7,Math.max(3,width*.011));
    draw();
  }
  function draw(){
    for(let i=0;i<n;i++){
      const d=distance(i,position),depth=Math.abs(d);
      const card=cards[i].card;
      card.style.transform='translate3d(calc(-50% + '+(d*stride)+'px),-50%,0)';
      card.style.zIndex=String(20-Math.round(8*depth));
      card.style.setProperty('--shade',Math.min(.48,.235*depth).toFixed(3));
      card.dataset.center=String(depth<.5);
    }
  }
  function tick(now){
    const elapsed=last?Math.min(50,now-last):16;last=now;
    // Critically damped motion keeps its momentum on repeated key presses.
    const delta=position-target,rate=.017,decay=Math.exp(-rate*elapsed);
    const travel=(speed+delta*rate)*elapsed;
    position=target+(delta+travel)*decay;
    speed=(speed-travel*rate)*decay;
    if(Math.abs(position-target)<.0015&&Math.abs(speed)<.0001){position=target;last=frame=speed=0}
    else frame=requestAnimationFrame(tick);
    draw();
  }
  function move(to){
    clearTimeout(wheelTimer);wheelTimer=0;
    target=to;announce();
    if(reduced.matches){cancelAnimationFrame(frame);frame=last=speed=0;position=target;draw()}
    else if(!frame)frame=requestAnimationFrame(tick);
  }
  function go(step){
    if(drag)return;
    const focused=track.contains(document.activeElement);
    move(target+step);
    if(focused)cards[mod(target)].card.focus({preventScroll:true});
  }
  function enlarge(){
    const id=looks[mod(target)][0];
    store.open(id,{front,worn:model===mod(target)});
  }
  // Match horizontal trackpad motion one-to-one, then settle on the closest tee.
  // Leave ordinary vertical scrolling and pinch-to-zoom to the browser.
  track.addEventListener('wheel',e=>{
    if(drag||e.ctrlKey||!stride)return;
    const x=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX;
    if(!x||(!e.shiftKey&&Math.abs(x)<=Math.abs(e.deltaY)))return;
    e.preventDefault();
    cancelAnimationFrame(frame);frame=last=speed=0;
    if(model!==-1){model=-1;updateSide()}
    position+=x*(e.deltaMode===1?16:e.deltaMode===2?stride:1)/stride;
    draw();
    clearTimeout(wheelTimer);
    wheelTimer=setTimeout(()=>go(Math.round(position)-target),120);
  },{passive:false});
  track.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||drag)return;
    if(wheelTimer)go(Math.round(position)-target);
    blockClick=false;
    drag={id:e.pointerId,x:e.clientX,at:position,t:e.timeStamp,last:e.clientX,speed:0,active:false};
  });
  track.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x;
    if(!drag.active&&Math.abs(dx)<6)return;
    if(!drag.active){
      drag.active=true;blockClick=true;model=-1;updateSide();
      track.setPointerCapture(e.pointerId);track.classList.add('grabbing');
      cancelAnimationFrame(frame);frame=last=speed=0;
    }
    const dt=e.timeStamp-drag.t;
    if(dt>0)drag.speed=(e.clientX-drag.last)/dt;
    drag.last=e.clientX;drag.t=e.timeStamp;
    position=drag.at-dx/stride;draw();
  });
  function finish(e){
    // Touch starts with implicit capture on a child. Moving capture to the
    // track releases that child before the swipe has actually ended.
    if(e.type==='lostpointercapture'&&e.target!==track)return;
    if(!drag||drag.id!==e.pointerId)return;
    const d=drag;drag=null;
    if(!d.active)return;
    track.classList.remove('grabbing');
    const velocity=e.type==='pointerup'&&e.timeStamp-d.t<100?d.speed:0;
    const delta=position-d.at;
    const flick=Math.abs(velocity)>.36||Math.abs(delta)>.14;
    const steps=flick&&Math.abs(delta)<.5?Math.sign(delta||-velocity):Math.round(delta);
    move(Math.round(d.at)+steps);
    setTimeout(()=>blockClick=false,0);
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,finish);
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||document.querySelector('dialog[open]')||
       e.target.closest('input,textarea,select,[contenteditable=true]'))return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      const r=area.getBoundingClientRect();
      if(r.bottom<0||r.top>innerHeight)return;
      e.preventDefault();go(e.key==='ArrowRight'?1:-1);
    }
  });
  new ResizeObserver(measure).observe(track);
  announce();measure();
  if(selected&&looks[first][0]===selected)area.scrollIntoView({block:'center',behavior:'instant'});
  collection({el,button,icon,store,stage:area.closest('.hh-stage')});
}
const scenes=[
  ['hare-fit','Last Rep','Working the heavy bag'],
  ['social-cat','Mirror Set','Front print on the way out'],
  ['panda-fit','Light Work','Catching a breath on the bench'],
  ['club-fit','Heavy Habits','Stretching at the pull-up bar'],
  ['iron-fit','Iron Tide','Running by the sea'],
  ['social-kit','Iron Tide','Kit on the locker room bench'],
  ['social-red','Mirror Set','Lacing up in the red edition'],
  ['social-gloves','Last Rep','Wrapping hands before boxing'],
  ['social-chalk','Light Work','Sled push'],
  ['cat-fit','Mirror Set','Resting on the ropes']
];

function collection({el,button,icon,store,stage}){
  const mount=el('section',null,'hh-collection');
  stage.after(mount);
  const title=el('div',mount,'hh-heading');
  el('h2',title,'','The collection');
  const top=el('div',mount,'hh-grid');
  title.id='collection';
  const journal=el('section',mount,'hh-journal');
  journal.id='between-sets';
  title.before(journal);
  lettering(el,el('h2',journal),'sets','Between Sets');
  const wall=el('div',journal,'hh-wall');
  const styles=tees;
  function modal(label){
    const panel=el('dialog',mount,'hh-zoom');
    panel.setAttribute('aria-label',label);
    const close=button(panel,'circle','',()=>panel.close());icon(close,'close');
    close.setAttribute('aria-label','Close preview');
    panel.onclick=e=>{if(e.target===panel)panel.close()};
    panel.onclose=()=>panel.remove();
    return panel;
  }
  const cards=styles.map(([id,name])=>{
    const article=el('article',null,'hh-product');
    const view=()=>store.open(id,{front,variant});
    const tile=button(article,'hh-shot','',view);
    const setHanger=hangerView(el,tile,id);
    const line=el('div',article,'hh-line');
    const label=el('div',line);
    const detail=button(el('h3',label),'hh-link','',view);
    lettering(el,detail,id,name);
    const flip=button(line,'hh-flip','',()=>{front=!front;paint()});
    icon(flip,'flip');
    const text=el('span',flip);
    let front=false,variant=id,colour='';
    function paint(){
      tile.classList.toggle('show-front',front);
      tile.setAttribute('aria-label','View details for '+name+' '+colour+' '+(front?'front':'back'));
      text.textContent=front?'View back':'View front';
      flip.setAttribute('aria-label',flip.textContent+' of '+name);
      setHanger(variant);
    }
    if(id==='cat'){
      const chips=el('div',label,'hh-colours');
      for(const [key,tone,ink] of inks){
        const toggle=button(chips,'','',()=>{
          variant=key;colour=tone;
          for(const node of chips.children)node.setAttribute('aria-pressed',String(node===toggle));
          paint();
        });
        toggle.setAttribute('aria-label',name+' in '+tone);toggle.setAttribute('aria-pressed',String(key===id));
        toggle.style.setProperty('--swatch',ink);
      }
      colour='Turquoise';
    }
    const actions=el('div',article,'hh-shopline');
    el('b',actions,'',price(1));
    icon(button(actions,'hh-open','View tee',view),'arrow');
    paint();return article;
  });
  top.append(...cards);
  function openScene(index){
    const panel=modal('Between sets');
    const image=el('img',panel,'hh-photo');
    const bar=el('div',panel,'hh-scene-bar');
    const prev=button(bar,'hh-turn','',()=>show(index-1));icon(prev,'back');prev.setAttribute('aria-label','Previous photo');
    const caption=el('span',bar);caption.setAttribute('aria-live','polite');
    const next=button(bar,'hh-turn','',()=>show(index+1));icon(next,'arrow');next.setAttribute('aria-label','Next photo');
    function show(i){
      index=(i+scenes.length)%scenes.length;
      const [asset,tee,alt]=scenes[index];
      image.alt=alt;source(image,asset);
      caption.textContent=tee+' · '+String(index+1).padStart(2,'0')+' / '+scenes.length;
    }
    panel.onkeydown=e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}
    };
    show(index);panel.showModal();
  }
  scenes.forEach(([asset,tee,alt],i)=>{
    const tile=button(wall,'','',()=>openScene(i));
    const img=el('img',tile);
    img.alt=tee+' · '+alt;img.loading='lazy';img.decoding='async';source(img,asset);
  });
}
const inks=[['cat','Turquoise','#298a89'],['cat-red','Red','#c93728'],['cat-purple','Purple','#9665bf']];
const tees=[looks[0],looks[1],looks[2],['bass-line','Bass Line'],looks[3],['iron-belle','Iron Belle'],looks[4],['second-wind','Second Wind']];
const stories={
  hare:'One last rep. A gold headband, a pair of loaded plates and a single red rose frame the Heavy Habits rabbit.',
  cat:'A kettlebell in one hand, a phone in the other. Choose the ink for the roses, wrist wraps and sun behind our gym regular.',
  panda:'All that muscle for one tiny pink dumbbell. Our sweating panda takes centre stage against a wall of flames.',
  'bass-line':'Headphones on, bubblegum out. A weight plate and plum roses finish this rabbit pin-up.',
  iron:'A saltwater sailor in a red watch cap, with a ship riding a curl of blue-green ink beneath his beard.',
  'iron-belle':'A polka-dot scarf, a curl of the dumbbell and two deep green roses. An old-school pin-up on an oversized black tee.',
  club:'The original training partner. Our rabbit grips the bar above a bold cream and red Heavy Habits wordmark.',
  'second-wind':'Red gloves up for the next round. A moonlit fox in a boxing stance, framed by crimson roses.'
};
const sizes=['S','M','L','XL','2XL'];
const price=qty=>'$'+(24*qty).toFixed(2);
const studioKey='hh.sampleBasket.v1';
// Preview selections are deliberately separate from checkout, payment and fulfilment.
function teeStore({area,el,button,icon}){
  let items=[];
  try{
    const saved=JSON.parse(sessionStorage.getItem(studioKey));
    if(Array.isArray(saved))items=saved.filter(r=>tees.some(([id])=>id===r.id)&&sizes.includes(r.size)&&
      (r.id==='cat'?inks.some(([v])=>v===r.variant):r.variant===r.id)&&Number.isInteger(r.qty)&&r.qty>0&&r.qty<=99);
  }catch{}
  const host=area.closest('main');
  const cart=button(document.querySelector('header .tools')||host,'hh-bag','',basket);
  icon(cart,'bag');const count=el('span',cart);
  function refresh(){
    const n=items.reduce((sum,r)=>sum+r.qty,0);
    count.textContent=n;count.hidden=!n;cart.setAttribute('aria-label','View basket, '+n+' items');
    try{sessionStorage.setItem(studioKey,JSON.stringify(items))}catch{}
  }
  refresh();
  function popup(title,kind){
    const box=el('dialog',host,'hh-modal '+kind);
    box.setAttribute('aria-label',title);
    const close=button(box,'hh-dismiss','',()=>box.close());close.setAttribute('aria-label','Close preview');icon(close,'close');
    box.onclick=e=>{if(e.target===box)box.close()};
    box.onclose=()=>box.remove();return box;
  }
  function basket(){
    const box=popup('Your basket','hh-basket');
    const body=el('section',box,'hh-bag-body');
    function list(){
      body.replaceChildren();
      el('h2',body,'','Your basket');
      if(!items.length)el('p',body,'','Your basket is empty.');
      items.forEach((item,index)=>{
        const title=tees.find(([k])=>k===item.id)[1],row=el('div',body,'hh-entry');
        const art=button(row,'hh-mini','',()=>{box.close();open(item.id,item)});
        art.setAttribute('aria-label','View '+title);hangerView(el,art,item.id)(item.variant);
        const info=el('div',row);
        el('b',info,'',title);
        el('small',info,'',['Black',inks.find(([k])=>k===item.variant)?.[1],item.size].filter(Boolean).join(' · '));
        const step=el('div',info,'hh-step');
        function change(by){
          item.qty+=by;if(!item.qty)items.splice(index,1);
          refresh();list();
        }
        button(step,'','−',()=>change(-1)).setAttribute('aria-label','Decrease '+title);
        el('span',step,'',String(item.qty));
        const inc=button(step,'','+',()=>change(1));inc.disabled=item.qty>=99;inc.setAttribute('aria-label','Increase '+title);
        const cost=el('div',row);
        el('strong',cost,'',price(item.qty));button(cost,'hh-remove','Remove',()=>change(-item.qty));
      });
      if(items.length){
        const bill=el('div',body,'hh-total');el('span',bill,'','Subtotal');el('b',bill,'',price(items.reduce((sum,r)=>sum+r.qty,0)));
      }
      el('small',body,'hh-fine','Preview basket · Prices and sizes are provisional. Orders are closed.');
      button(body,'hh-primary','Continue browsing',()=>box.close());
    }
    list();box.showModal();
  }
  function open(id,{front=false,variant=id,worn=false,size=''}={}){
    const name=tees.find(([k])=>k===id)[1];
    const box=popup(name+' tee','hh-tee');
    const sheet=el('div',box,'hh-sheet');
    const gallery=el('div',sheet,'hh-gallery');
    const stage=button(gallery,'hh-focus','',()=>stage.classList.toggle('magnified'));
    stage.setAttribute('aria-label','Zoom product photo');
    const prev=button(gallery,'hh-prev','',()=>show(at-1));
    icon(prev,'back');prev.setAttribute('aria-label','Previous photo');
    const next=button(gallery,'hh-next','',()=>show(at+1));
    icon(next,'arrow');next.setAttribute('aria-label','Next photo');
    const rail=el('div',gallery,'hh-thumbs');
    const meta=el('section',sheet,'hh-meta');
    el('div',meta,'hh-eyebrow','Heavy Habits   /   Oversized tee');
    lettering(el,el('h2',meta),id,name);
    el('strong',meta,'hh-cost',price(1));
    el('p',meta,'',stories[id]+' Small chest print, full back graphic.');
    let at=worn?2:front?1:0,photos;
    function frame(parent,[asset,description]){
      parent.replaceChildren();parent.classList.remove('magnified');
      if(asset==='back'||asset==='front'){
        const layer=el('span',parent,'hh-layer'+(asset==='front'?' show-front':''));
        hangerView(el,layer,id)(variant);
      }else{
        const img=el('img',parent,asset.includes('-model-')?'hh-model':'');
        img.alt=name+' · '+description;img.draggable=false;source(img,asset);
      }
    }
    function show(i){
      at=(i+photos.length)%photos.length;frame(stage,photos[at]);
      stage.setAttribute('aria-label',photos[at][1]+' · Toggle zoom');
      Array.from(rail.children,(b,j)=>b.setAttribute('aria-pressed',String(at===j)));
    }
    function populate(){
      photos=[['back','On hanger · Back'],['front','On hanger · Front']];
      if(id==='cat'||!looks.some(([k])=>id===k)){
        photos.push([variant+'-model-back','On model · Back'],[variant+'-model-front','On model · Front']);
      }
      if(id!=='cat')photos.push(...scenes.filter(s=>s[1]===name).map(([k,,desc])=>[k,desc]));
      rail.replaceChildren();
      photos.forEach((entry,i)=>{
        const b=button(rail,'hh-mini','',()=>show(i));b.setAttribute('aria-label',entry[1]);frame(b,entry);
      });
      show(at);
    }
    populate();
    let from;
    stage.ontouchstart=e=>{from=e.touches[0].clientX};
    stage.ontouchend=e=>{const delta=from-e.changedTouches[0].clientX;if(Math.abs(delta)>42)show(at+Math.sign(delta))};
    box.onkeydown=e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(at+(e.key==='ArrowRight'?1:-1))}
    };
    const fabric=el('div',meta,'hh-fabric');el('span',fabric,'','Tee colour');el('b',fabric,'','Black');
    function group(label,values,selected,change){
      const field=el('fieldset',meta,'hh-select');el('legend',field,'',label);
      for(const [key,text,ink] of values){
        const b=button(field,'',text,()=>{
          for(const node of field.querySelectorAll('button'))node.setAttribute('aria-pressed',String(node===b));
          change(key);
        });
        if(ink)b.style.setProperty('--tone',ink);
        b.setAttribute('aria-pressed',String(key===selected));
      }
    }
    if(id==='cat')group('Print colour',inks,variant,key=>{variant=key;populate()});
    group('Size',sizes.map(v=>[v,v]),size,key=>{size=key;add.disabled=false;caption.textContent='Add to basket'});
    const add=button(meta,'hh-primary','',()=>{
      if(!size)return;
      const item=items.find(r=>r.id===id&&r.variant===variant&&r.size===size);
      if(!item)items.push({id,variant,size,qty:1});
      else item.qty=Math.min(99,item.qty+1);
      refresh();box.close();basket();
    });
    icon(add,'bag');const caption=el('span',add,'',size?'Add to basket':'Choose a size');add.disabled=!size;
    el('small',meta,'hh-fine','Preview only · Price and sizes are provisional.');
    box.showModal();
  }
  return {open};
}

// Reuse the same curtain of light as the GIIIFT sky. A visit never waits
// on the canvas or takes focus away from a link, product or scroll target.
window.revealShop = hero => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let cancel;
  function play(){
    if(reduced.matches || location.hash || new URLSearchParams(location.search).has('product') ||
        scrollY > hero.offsetHeight || document.querySelector('dialog[open]'))return;
    cancel?.();
    const sky = document.createElement('canvas');
    sky.className = 'arrival-sky';
    sky.setAttribute('aria-hidden','true');
    const crimson=hero.dataset.house==='heavy';
    const lights = import('./aurora.js?v=1').then(({aurora})=>
      aurora(sky,crimson?['126,3,18','236,18,32','255,98,80']:undefined)).catch(()=>null);
    const images = Array.from(hero.querySelectorAll('.house-view,.house-logo,.flagship img,.show-piece img'));
    let frame, start, timeout;
    function finish(){
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      sky.remove();
      hero.classList.remove('opening','sky-ready');
      reduced.removeEventListener('change',finish);
      window.removeEventListener('pagehide',finish);
      hero.removeEventListener('focusin',finish);
      hero.removeEventListener('pointerdown',finish);
    }
    cancel = finish;
    hero.classList.add('opening');
    hero.append(sky);
    reduced.addEventListener('change',finish);
    window.addEventListener('pagehide',finish);
    hero.addEventListener('focusin',finish);
    hero.addEventListener('pointerdown',finish);
    timeout = setTimeout(finish,2150);
    function begin(){
      if(!sky.isConnected || start !== undefined)return;
      start = performance.now();
      hero.classList.add('sky-ready');
      lights.then(draw=>{
        if(!draw)return;
        function drift(now){
          if(!sky.isConnected || now-start > (crimson?2020:1450))return;
          draw(crimson?1.95+(now-start)*.00115:2.4+(now-start)*.0028);
          frame = requestAnimationFrame(drift);
        }
        drift(performance.now());
      });
    }
    const fallback = setTimeout(begin,350);
    Promise.allSettled(images.map(i=>i.decode())).then(()=>{clearTimeout(fallback);begin()});
  }
  play();
  window.addEventListener('pageshow',e=>{if(e.persisted)play()});
};

  const el = (tag, parent, cls = '', text) => {
    const x = document.createElement(tag);
    if (cls) x.className = cls;
    if (text !== undefined) x.textContent = text;
    if (parent) parent.append(x);
    return x;
  };
  const button = (parent, cls, text, run) => {
    const b = el('button',parent,cls,text);
    b.type = 'button'; b.onclick = run; return b;
  };
  const glyphs = {
    flip:'M3 11a9 9 0 0 1 15.4-5.3L21 8M21 3v5h-5M21 13a9 9 0 0 1-15.4 5.3L3 16M3 21v-5h5',
    quick:'M4 8H20L21 21H3L4 8ZM8 10V6A4 4 0 0 1 16 6V10M9 15H15M12 12V18',
    bag:'M4 8H20L21 21H3L4 8ZM8 10V6A4 4 0 0 1 16 6V10',
    share:'M12 15V2M7 7L12 2L17 7M5 10H3V21H21V10H19',
    plus:'M10 6V14M6 10H14M16 16L22 22M19 10A9 9 0 1 1 1 10A9 9 0 1 1 19 10',
    minus:'M6 10H14M16 16L22 22M19 10A9 9 0 1 1 1 10A9 9 0 1 1 19 10',
    heart:'M20 5C17 2 13 4 12 7C10 3 6 3 4 5C-1 10 5 16 12 21C19 16 25 10 20 5Z',
    search:'M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5ZM16 16L21 21',
    close:'M5 5L19 19M19 5L5 19', arrow:'M3 12H21M14 5L21 12L14 19',
    filter:'M3 7H8M12 7H21M3 17H13M17 17H21M8 5H12V9H8ZM13 15H17V19H13Z',
    gift:'M3 10V21H21V10M2 6.5H22V10H2ZM12 7V21M12 6C7-5 0 6 12 6C17-5 24 6 12 6Z',
    shop:'M4 10V21H20V10M2 9L5 3H19L22 9Q22 14 17 10Q14 14 12 10Q9 14 7 10Q2 14 2 9M9 21V15H15V21',
    moon:'M21 13A9 9 0 0 1 11 3A9 9 0 1 0 21 13ZM17 3V8M14.5 5.5H19.5',
    truck:'M4 17H2V5H15V17H8M15 9H19L22 13V17H20M15 17H16M8 17A2 2 0 1 1 4 17A2 2 0 1 1 8 17M20 17A2 2 0 1 1 16 17A2 2 0 1 1 20 17',
    chart:'M4 21V13H7V21ZM11 21V4H14V21ZM18 21V9H21V21Z',
    back:'M21 12H3M10 5L3 12L10 19', check:'M4 12L10 18L20 6',
  };
  function icon(parent,name,prepend=false) {
    const s = document.createElementNS('http://www.w3.org/2000/svg','svg');
    s.setAttribute('viewBox','0 0 24 24'); s.setAttribute('aria-hidden','true');
    s.setAttribute('class','icon');
    const p = document.createElementNS(s.namespaceURI,'path');
    p.setAttribute('d',glyphs[name]); s.append(p);
    if (prepend) parent.prepend(s); else parent.append(s);
    return s;
  }
const area=document.querySelector('#browse');
window.revealShop(document.querySelector('.hero'));
lookbook({area,el,button,icon});
const params=new URLSearchParams(location.search);
if(!params.has('look')&&['#collection','#between-sets'].includes(location.hash))document.querySelector(location.hash)?.scrollIntoView({behavior:'instant'});
