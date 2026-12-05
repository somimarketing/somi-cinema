/* Grupo Vejar · Intro "Atardecer" (va después de site.js)
   Secuencia de cuadros dirigida por el scroll, mismo patrón que el héroe actual. */
(function(){
  const vi=document.querySelector('.vi');
  if(!vi)return;
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N=+vi.dataset.frames||0;
  const BASE=vi.dataset.src||'intro/frames/';
  const HZ=.76;                                   // horizonte dentro del cuadro 16:9
  const navWrap=document.querySelector('.nav-wrap');
  const mini=document.querySelector('.mini-nav');
  const menu=document.getElementById('megamenu');
  const poster=vi.querySelector('.vi-poster');
  const cv=vi.querySelector('.vi-cv');
  const ctx=cv&&cv.getContext('2d');
  const h1=vi.querySelector('.vi-h');
  const l2=vi.querySelector('.vi-l2');

  // Palabras (mismo patrón que el héroe del sitio)
  function split(root){
    if(!root)return [];
    let k=0;
    const walk=n=>{[...n.childNodes].forEach(c=>{
      if(c.nodeType===3){
        const frag=document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(t=>{
          if(!t)return;
          if(/^\s+$/.test(t)){frag.appendChild(document.createTextNode(' '));return}
          const s=document.createElement('span');s.className='bw';s.style.setProperty('--k',k++);s.textContent=t;frag.appendChild(s);
        });
        c.replaceWith(frag);
      }else if(c.nodeType===1&&c.tagName!=='BR')walk(c);
    })};
    walk(root);
    return [...root.querySelectorAll('.bw')];
  }
  split(h1);
  const words2=split(l2);

  // Encendido cuando el póster está listo
  let started=false;
  const go=()=>{if(started)return;started=true;requestAnimationFrame(()=>vi.classList.add('is-in'))};
  if(poster&&poster.complete&&poster.naturalWidth)go();
  else if(poster){poster.addEventListener('load',go,{once:true});poster.addEventListener('error',go,{once:true})}
  setTimeout(go,2600);
  if(RM||!N||!ctx){go();return}

  const portrait=matchMedia('(max-aspect-ratio: 1/1)');
  const cl=(v,a,b)=>Math.min(b,Math.max(a,v));
  const sm=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
  const set=portrait.matches?'m':'d';
  let imgs=new Array(N),cols=null,p=0,q=0,tgt=0,cur=0,raf=0,last=-1,lastK=-1;

  fetch(BASE+'colors.json').then(r=>r.json()).then(c=>{cols=c;draw(true)}).catch(()=>{});

  // Carga progresiva: primero cada 16, luego 8, 4, 2, 1.
  // Revisión 4 dic 2026: los cuadros ya no compiten con la primera pantalla.
  //  1) Mientras carga la página solo baja el póster (se ve igual que el cuadro 1).
  //  2) Después del evento load, en un momento libre: la pasada gruesa (1 de cada 16, 12 cuadros).
  //  3) El resto en cuanto el visitante empieza a desplazarse, o tras 6 s en la página
  //     (con Ahorro de datos o en 2G espera al scroll). Ya cargada, la toma se ve igual que antes.
  (function load(){
    const order=[],seen=new Set();
    [16,8,4,2,1].forEach(s=>{for(let i=0;i<N;i+=s)if(!seen.has(i)){seen.add(i);order.push(i)}});
    const coarse=Math.ceil(N/16);
    let k=0,limit=0,active=0,rest=false;
    const pump=()=>{
      while(active<4&&k<limit){
        const i=order[k++],im=new Image();active++;
        im.decoding='async';
        im.onload=()=>{imgs[i]=im;active--;if(i===0){vi.classList.add('cv-on');draw(true)}pump()};
        im.onerror=()=>{active--;pump()};
        im.src=BASE+set+'/'+String(i+1).padStart(4,'0')+'.webp';
      }
    };
    const allow=n=>{if(n>limit){limit=n;pump()}};
    const intent=['scroll','wheel','touchmove','keydown'];
    const more=()=>{if(rest)return;rest=true;intent.forEach(t=>removeEventListener(t,more));allow(order.length)};
    const conn=navigator.connection||{};
    const frugal=!!conn.saveData||/(^|-)2g$/.test(conn.effectiveType||'');
    const start=()=>{
      allow(coarse);
      intent.forEach(t=>addEventListener(t,more,{passive:true}));
      if(scrollY>0)more();
      else if(!frugal)setTimeout(more,6000);
    };
    const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:1500}):f=>setTimeout(f,200);
    if(document.readyState==='complete')idle(start);
    else addEventListener('load',()=>idle(start),{once:true});
  })();

  function size(){
    const d=Math.min(devicePixelRatio||1,2);
    cv.width=Math.round(cv.clientWidth*d);cv.height=Math.round(cv.clientHeight*d);
    draw(true);
  }
  function nearest(i){
    if(imgs[i])return imgs[i];
    for(let o=1;o<N;o++){if(imgs[i-o])return imgs[i-o];if(imgs[i+o])return imgs[i+o]}
    return null;
  }
  const rgb=(a,o,f)=>'rgb('+Math.round(a[o]*f)+','+Math.round(a[o+1]*f)+','+Math.round(a[o+2]*f)+')';
  const rgba=(a,o,al)=>'rgba('+a[o]+','+a[o+1]+','+a[o+2]+','+al+')';

  // Dónde está el camión dentro del cuadro (0..1) a lo largo de la toma,
  // para que el recorte vertical lo siga.
  const FX=[[0,.3],[.5,.32],[.66,.4],[.83,.5],[1,.5]];
  function fxAt(t){
    for(let j=1;j<FX.length;j++){const a=FX[j-1],b=FX[j];if(t<=b[0]){const u=(t-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*u}}
    return FX[FX.length-1][1];
  }

  // Encuadre: arranca igual que el póster (cuadro completo, horizonte fijo)
  // y crece mientras la cámara sube. En horizontal termina cubriendo la pantalla;
  // en vertical termina en una franja ancha que sigue al camión.
  function draw(force){
    const i=cl(Math.round(cur),0,N-1);
    const k=sm(.05,.5,p);
    if(i===last&&k===lastK&&!force)return;
    const im=nearest(i);if(!im)return;
    last=i;lastK=k;
    const W=cv.width,H=cv.height,port=portrait.matches;
    const pw0=Math.min(W,H*2.116),ph0=pw0*.5625,hz=H*(port?.58:.66);
    const x0=(W-pw0)/2,y0=hz-ph0*HZ;
    const cover=Math.max(W,H/.5625);
    const w1=port?Math.min(cover,W*2.1):cover,h1=w1*.5625;
    const y1=port?H*.42-h1*.5:(H-h1)/2;
    const w=pw0+(w1-pw0)*k,h=ph0+(h1-ph0)*k,y=y0+(y1-y0)*k;
    const zoom=cl((w1/W-1)/1.1,0,1);
    const fx=.5+(fxAt(i/(N-1))-.5)*k*zoom;
    let x=W/2-fx*w;
    if(w>=W)x=cl(x,W-w,0);
    const c=cols&&(cols[i]||cols[cols.length-1]);
    ctx.fillStyle='#030100';ctx.fillRect(0,0,W,H);
    if(c&&y>0){const g=ctx.createLinearGradient(0,0,0,y);g.addColorStop(0,rgb(c,0,.8));g.addColorStop(1,rgb(c,0,1));ctx.fillStyle=g;ctx.fillRect(0,0,W,Math.ceil(y)+1)}
    if(c&&y+h<H){ctx.fillStyle=rgb(c,3,1);ctx.fillRect(0,Math.floor(y+h)-1,W,H-y-h+2)}
    if(x>0){ctx.drawImage(im,0,0,2,im.height,0,y,Math.ceil(x)+1,h);ctx.drawImage(im,im.width-2,0,2,im.height,Math.floor(x+w)-1,y,W-x-w+2,h)}
    ctx.drawImage(im,x,y,w,h);
    if(c&&y>0){const f=h*.1,g=ctx.createLinearGradient(0,y,0,y+f);g.addColorStop(0,rgba(c,0,1));g.addColorStop(1,rgba(c,0,0));ctx.fillStyle=g;ctx.fillRect(0,y,W,f)}
    if(c&&y+h<H){const f=h*.08,g=ctx.createLinearGradient(0,y+h-f,0,y+h);g.addColorStop(0,rgba(c,3,0));g.addColorStop(1,rgba(c,3,1));ctx.fillStyle=g;ctx.fillRect(0,y+h-f,W,f)}
  }

  function apply(){
    const st=vi.style;
    st.setProperty('--c-o',(1-sm(0,.03,p)).toFixed(3));
    const h=sm(.03,.14,p);
    st.setProperty('--h-o',(1-h).toFixed(3));
    st.setProperty('--h-y',(-56*h).toFixed(1)+'px');
    st.setProperty('--h-b',(10*h).toFixed(2)+'px');
    st.setProperty('--sh',sm(.55,.72,p).toFixed(3));
    words2.forEach((w,k)=>w.style.setProperty('--w',sm(.62+k*.03,.74+k*.03,p).toFixed(3)));
    st.setProperty('--q',q.toFixed(4));
  }
  function nav(s,vh){
    const end=3.6*vh,open=menu&&!menu.hidden;
    const hide=s>40&&s<end-80&&!open,ink=s>end-140;
    if(navWrap){navWrap.classList.toggle('nav-hide',hide);navWrap.classList.toggle('tone-ink',ink);navWrap.classList.toggle('tone-white',!ink)}
    if(mini){mini.classList.toggle('on',hide);mini.classList.toggle('ink',ink)}
  }
  function tick(){
    raf=0;
    cur+=(tgt-cur)*.18;if(Math.abs(tgt-cur)<.02)cur=tgt;
    draw();
    if(cur!==tgt)raf=requestAnimationFrame(tick);
  }
  function onScroll(){
    const vh=innerHeight,s=-vi.getBoundingClientRect().top;
    p=cl(s/(3*vh),0,1);            // video: 300vh de recorrido
    q=cl((s-2.6*vh)/vh,0,1);       // la hoja blanca sube en los últimos 100vh
    tgt=p*(N-1);
    apply();nav(s,vh);
    if(!raf)raf=requestAnimationFrame(tick);
  }
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',()=>{size();onScroll()});
  if(menu)new MutationObserver(onScroll).observe(menu,{attributes:true,attributeFilter:['hidden']});
  size();onScroll();
})();
