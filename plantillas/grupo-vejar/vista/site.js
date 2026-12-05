(function(){
  // Mega menu
  const menu=document.getElementById('megamenu');
  const toggles=[...document.querySelectorAll('.mm-btn,.burger,.mini-nav')];
  function setMenu(open){if(!menu)return;menu.hidden=!open;toggles.forEach(t=>t.setAttribute('aria-expanded',open))}
  toggles.forEach(t=>t.addEventListener('click',e=>{e.stopPropagation();setMenu(menu.hidden)}));
  document.addEventListener('click',e=>{if(menu&&!menu.hidden&&!e.target.closest('.nav-wrap'))setMenu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
  if(menu)menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));

  // Nav: transparent at the top of the page, pill once scrolled
  const navWrap=document.querySelector('.nav-wrap');
  if(navWrap){
    const upd=()=>navWrap.classList.toggle('clear',window.scrollY<40&&(!menu||menu.hidden));
    addEventListener('scroll',upd,{passive:true});upd();
    toggles.forEach(t=>t.addEventListener('click',()=>setTimeout(upd,0)));
    document.addEventListener('click',()=>setTimeout(upd,0));
  }

  // Copy buttons
  async function copy(text,btn,node){const old=btn.textContent;try{await navigator.clipboard.writeText(text);btn.textContent='Copiado'}catch(e){const r=document.createRange();r.selectNodeContents(node||btn.previousElementSibling);const s=getSelection();s.removeAllRanges();s.addRange(r);btn.textContent='Selecciona y copia'}setTimeout(()=>btn.textContent=old,1800)}
  document.querySelectorAll('.copy').forEach(b=>b.addEventListener('click',()=>copy(b.dataset.copy,b)));

  const ARROW='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9.5M8.5 3.8 12.7 8l-4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const PLUS='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

  // Cinematic environments: home selector + company page heroes
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SAVE=(navigator.connection&&(navigator.connection.saveData||/2g/.test(navigator.connection.effectiveType||'')))||false;
  function loadVideo(v){
    if(!v||v.dataset.state||RM||SAVE)return;
    v.dataset.state='loading';
    v.addEventListener('canplay',()=>{v.dataset.state='ready';v.closest('.cs,.phero')&&v.closest('.cs,.phero').classList.add('vid');},{once:true});
    v.addEventListener('error',()=>{v.dataset.state='error';},{once:true});
    v.src=(v.dataset.webm&&!v.canPlayType('video/mp4; codecs="avc1.640028"'))?v.dataset.webm:v.dataset.src;v.load();
  }
  function play(v){if(!v||RM||SAVE)return;loadVideo(v);const p=v.play();if(p&&p.catch)p.catch(()=>{});}
  function pause(v){if(v&&!v.paused)v.pause();}

  // company page hero video
  const ph=document.querySelector('.phero');
  if(ph){const v=ph.querySelector('video');if(v){if('IntersectionObserver' in window){new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?play(v):pause(v)),{threshold:.15}).observe(ph)}else play(v)}}

  if(window.CINE){
    const C=window.CINE,cine=document.getElementById('cine'),scenes=[...document.querySelectorAll('#cstage .cs')];
    const home=document.getElementById('cc-home'),co=document.getElementById('cc-co'),sels=[...document.querySelectorAll('.hsel-i')];
    const idx=document.getElementById('cine-idx'),prog=document.getElementById('cine-prog');
    const SVC={'azx':'s-door','sonora-logistics':'s-terrestre','aavsa':'s-aduana','aceros-de-sonora':'s-almacen','seisa':'s-supervision','macove':'s-buque','seopsa':'s-maritimo'};
    let cur=0,visible=true,lock=false;
    function warm(k){const s=scenes[k];if(!s)return;const i=s.querySelector('img');if(i&&i.loading==='lazy')i.loading='eager';loadVideo(s.querySelector('video'));}
    function show(k,focusSel){
      if(k===cur||lock)return;lock=true;setTimeout(()=>lock=false,RM?0:450);
      const prev=scenes[cur],next=scenes[k];
      warm(k);
      next.classList.add('in');void next.offsetWidth;
      prev.classList.remove('on');prev.classList.add('out');next.classList.add('on');next.classList.remove('in');
      setTimeout(()=>{prev.classList.remove('out');pause(prev.querySelector('video'))},RM?0:1300);
      if(visible)play(next.querySelector('video'));
      cur=k;
      sels.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===k));
      if(prog)prog.style.width=(k/7*100)+'%';
      if(k===0){
        co.classList.remove('on');setTimeout(()=>{if(cur===0){co.hidden=true;home.hidden=false;requestAnimationFrame(()=>home.classList.add('on'))}},RM?0:320);
        if(idx)idx.textContent='Grupo Vejar';
      }else{
        const c=C[k-1];
        home.classList.remove('on');
        const html='<p class="co-idx">'+String(c.n).padStart(2,'0')+' / 07 &nbsp;&middot;&nbsp; '+c.area+'</p><h2 class="co-name">'+c.short+'</h2><p class="co-desc">'+c.card+'</p><ul class="co-svc">'+c.items.map(x=>'<li>'+x+'</li>').join('')+'</ul>'+
          '<div class="row"><a class="pill pill-red" href="'+c.slug+'.html"><span>Conoce '+c.short+'</span><i>'+ARROW+'</i></a><a class="pill pill-glass" href="#cotizar" data-svc="'+c.slug+'"><span>Cotizar</span><i>'+ARROW+'</i></a></div>'+
          '<button class="co-back" type="button">Volver a Grupo Vejar</button>';
        co.classList.remove('on');
        setTimeout(()=>{home.hidden=true;co.innerHTML=html;co.hidden=false;
          co.querySelector('.co-back').addEventListener('click',()=>show(0));
          co.querySelector('[data-svc]').addEventListener('click',()=>{const cb=document.getElementById(SVC[c.slug]);if(cb)cb.checked=true});
          requestAnimationFrame(()=>co.classList.add('on'));},RM?0:300);
        if(idx)idx.textContent=c.short;
      }
      warm(k===7?0:k+1);
      if(focusSel){const t=sels.find(b=>+b.dataset.i===k);t&&t.scrollIntoView({block:'nearest',inline:'nearest',behavior:RM?'auto':'smooth'})}
    }
    sels.forEach(b=>{
      b.addEventListener('click',()=>show(+b.dataset.i===cur?0:+b.dataset.i,true));
      b.addEventListener('mouseenter',()=>warm(+b.dataset.i));
      b.addEventListener('focus',()=>warm(+b.dataset.i));
      b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const i=sels.indexOf(b),n=sels[(i+(e.key==='ArrowRight'?1:sels.length-1))%sels.length];n.focus();show(+n.dataset.i,true)}});
    });
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cur!==0)show(0)});
    // swipe on touch
    let sx=null;cine.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
    cine.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>60)show(dx<0?(cur+1)%8:(cur+7)%8,true)},{passive:true});
    // pause off-screen, start when visible
    if('IntersectionObserver' in window)new IntersectionObserver(es=>es.forEach(e=>{visible=e.isIntersecting;const v=scenes[cur].querySelector('video');visible?play(v):pause(v)}),{threshold:.1}).observe(cine);
    // first scene video after the poster is painted
    addEventListener('load',()=>{play(scenes[0].querySelector('video'));setTimeout(()=>warm(1),2500)});
    // deep link #c-slug selects company? (quote form handles); support #e-slug for environments
    const h=(location.hash||'').slice(1);if(h.indexOf('e-')===0){const k=C.findIndex(c=>c.slug===h.slice(2));if(k>=0)show(k+1)}
    // subtle parallax on desktop
    if(!RM&&matchMedia('(pointer:fine)').matches){
      const st=document.getElementById('cstage');
      cine.addEventListener('pointermove',e=>{const r=cine.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;st.style.transform='translate3d('+(-x*12)+'px,'+(-y*8)+'px,0)'});
      cine.addEventListener('pointerleave',()=>{st.style.transform=''});
    }
  }


  // Hero de scroll cinematogr\u00e1fico: secuencia de cuadros dirigida por el scroll
  const sx=document.querySelector('.sx');
  if(sx){
    const N=+sx.dataset.frames||0,cv=document.getElementById('sxcv'),ctx=cv.getContext('2d');
    const pts=[...sx.querySelectorAll('.sx-pt')];
    function splitWords(root){let k=0;const walk=n=>{[...n.childNodes].forEach(c=>{
      if(c.nodeType===3){const parts=c.textContent.split(/(\s+)/);const frag=document.createDocumentFragment();
        parts.forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){frag.appendChild(document.createTextNode(' '));return}
          const s=document.createElement('span');s.className='bw';s.style.setProperty('--k',k++);s.textContent=t;frag.appendChild(s)});
        c.replaceWith(frag)}else if(c.nodeType===1&&c.tagName!=='BR')walk(c)})};walk(root);return k}
    sx.querySelectorAll('[data-bw]').forEach(splitWords);
    pts.forEach(el=>splitWords(el.querySelector('a')));
    const endEl=sx.querySelector('[data-bw-scroll]');const endN=endEl?splitWords(endEl):0;const endW=endEl?[...endEl.querySelectorAll('.bw')]:[];
    const RMx=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const portrait=matchMedia('(max-aspect-ratio: 1/1)');
    const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),sm=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
    let set=portrait.matches?'m':'d',imgs=[],tgt=0,cur=0,p=0,raf=0;
    function load(){
      imgs=new Array(N);if(!N||RMx)return;
      const order=[];[16,8,4,2,1].forEach(s=>{for(let i=0;i<N;i+=s)if(!order.includes(i))order.push(i)});
      let k=0;const next=()=>{if(k>=order.length)return;const i=order[k++],im=new Image();im.decoding='async';
        im.onload=()=>{imgs[i]=im;if(i===0){sx.classList.add('ready');draw(true)}next()};im.onerror=next;
        im.src='media/sx/'+set+'/'+String(i+1).padStart(4,'0')+'.webp'};
      for(let c=0;c<4;c++)next();
    }
    function size(){const d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(cv.clientWidth*d);cv.height=Math.round(cv.clientHeight*d);draw(true)}
    function nearest(i){if(imgs[i])return imgs[i];for(let o=1;o<N;o++){if(imgs[i-o])return imgs[i-o];if(imgs[i+o])return imgs[i+o]}return null}
    let last=-1;
    function draw(force){if(!N)return;const i=cl(Math.round(cur),0,N-1);if(i===last&&!force)return;const im=nearest(i);if(!im)return;last=i;
      const W=cv.width,H=cv.height,s=Math.max(W/im.width,H/im.height),w=im.width*s,h=im.height*s;ctx.drawImage(im,(W-w)/2,(H-h)/2,w,h)}
    const mob=matchMedia('(max-width:860px)');const mini=document.querySelector('.mini-nav');
    function apply(){
      const st=sx.style;
      const h=sm(.04,.16,p);st.setProperty('--h-o',1-h);st.setProperty('--h-y',(-70*h)+'px');st.setProperty('--h-b',(10*h)+'px');st.setProperty('--h-s',1+.05*h);
      st.setProperty('--c-o',1-sm(0,.05,p));
      st.setProperty('--shade',1-sm(.62,.82,p));
      st.setProperty('--wh',sm(.85,.96,p));
      st.setProperty('--e-o',sm(.8,.82,p));st.setProperty('--e-y','0px');st.setProperty('--e-b','0px');endW.forEach((w,k)=>w.style.setProperty('--w',sm(.82+k*.012,.865+k*.012,p)));
      pts.forEach((el,i)=>{let v;
        if(mob.matches){const a=.17+i*.062;v=sm(a,a+.018,p)*(1-sm(a+.044,a+.062,p))}
        else{const a=.17+i*.045;v=sm(a,a+.06,p)*(1-sm(.58,.66,p))}
        el.style.setProperty('--o',v);el.style.setProperty('--y',(18*(1-v))+'px');el.style.setProperty('--b',(6*(1-v))+'px');
        el.style.visibility=v<.01?'hidden':'visible';if(v>.35)el.classList.add('in');else if(v<.02)el.classList.remove('in')});
      window.SXP=p;
      const ink=p>(mob.matches?.76:.64);
      if(navWrap){navWrap.classList.toggle('tone-ink',ink);navWrap.classList.toggle('tone-white',!ink)}
      const hide=p>.03&&p<.95&&(!menu||menu.hidden);
      if(navWrap)navWrap.classList.toggle('nav-hide',hide);
      if(mini){mini.classList.toggle('on',hide);mini.classList.toggle('ink',ink)}
    }
    function tick(){raf=0;cur+=(tgt-cur)*.18;if(Math.abs(tgt-cur)<.01)cur=tgt;draw();if(cur!==tgt)raf=requestAnimationFrame(tick)}
    function onScroll(){const r=sx.getBoundingClientRect(),run=sx.offsetHeight-innerHeight;p=cl(-r.top/run,0,1);tgt=cl(p/.92,0,1)*(N-1);apply();if(RMx){cur=tgt}if(!raf)raf=requestAnimationFrame(tick);navWrap&&navWrap.dispatchEvent(new Event('sx'))}
    addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',()=>{size();onScroll()});
    portrait.addEventListener('change',()=>{set=portrait.matches?'m':'d';last=-1;load()});
    size();load();onScroll();
    toggles.forEach(t=>t.addEventListener('click',()=>setTimeout(apply,0)));document.addEventListener('click',()=>setTimeout(apply,0));document.addEventListener('keydown',()=>setTimeout(apply,0));
  }

  // Coverage map
  const map=document.getElementById('map');
  if(map){
    const BR=[
     {n:"Guaymas, Sonora",lat:27.92,lon:-110.90,a:"Calle 23 N\u00fam. 30, Colonia Centro, C.P. 85400",t:"(622) 222 10 30",c:["AAVSA","SEOPSA","SEISA","MACOVE","Aceros de Sonora","Sonora Logistics"],dx:12,dy:-8},
     {n:"Nogales, Sonora",lat:31.31,lon:-110.94,a:"Calle San Miguel No. 17, Col. Buenavista, C.P. 84064",t:"(622) 222 10 30",c:["AAVSA"],dx:12,dy:5},
     {n:"Ensenada, Baja California",lat:31.87,lon:-116.60,a:"Blvd. Teniente Azueta N\u00fam. 130, int. 114 y 116, recinto portuario, C.P. 22800",t:"(646) 175 73 32",c:["AAVSA","SEOPSA","SEISA","MACOVE"],dx:12,dy:5},
     {n:"Topolobampo, Sinaloa",lat:25.60,lon:-109.05,a:"Domicilio conocido S/N, interior del recinto portuario, C.P. 81370",t:"(668) 862 05 95",c:["AAVSA","SEOPSA","SEISA","MACOVE"],dx:12,dy:5},
     {n:"Mazatl\u00e1n, Sinaloa",lat:23.22,lon:-106.42,a:"Av. Emilio Barrag\u00e1n N\u00fam. 353, Playas del Sur, C.P. 82040",t:"(669) 982 33 77",c:["AAVSA","SEOPSA"],dx:-12,dy:-10,anchor:"end"}
    ];
    const W=560,H=440,L0=-118.5,L1=-104.5,A0=22,A1=33.5,X=l=>(l-L0)/(L1-L0)*W,Y=a=>(A1-a)/(A1-A0)*H;
    let g='';
    for(let lon=-118;lon<=-105;lon+=2)g+='<line class="grat" x1="'+X(lon)+'" y1="0" x2="'+X(lon)+'" y2="'+H+'"/><text class="glab" x="'+(X(lon)+4)+'" y="'+(H-8)+'">'+Math.abs(lon)+'\u00b0O</text>';
    for(let lat=24;lat<=32;lat+=2)g+='<line class="grat" x1="0" y1="'+Y(lat)+'" x2="'+W+'" y2="'+Y(lat)+'"/><text class="glab" x="6" y="'+(Y(lat)-5)+'">'+lat+'\u00b0N</text>';
    g+='<text class="sea" x="'+X(-113.4)+'" y="'+Y(28.6)+'" transform="rotate(48 '+X(-113.4)+' '+Y(28.6)+')">Golfo de California</text><text class="sea" x="'+X(-117.6)+'" y="'+Y(25.4)+'">Oc\u00e9ano Pac\u00edfico</text>';
    BR.forEach((b,i)=>{const x=X(b.lon),y=Y(b.lat);g+='<g class="pin" data-i="'+i+'"><circle class="halo" cx="'+x+'" cy="'+y+'" r="15"/><circle cx="'+x+'" cy="'+y+'" r="7"/><text x="'+(x+b.dx)+'" y="'+(y+b.dy)+'" text-anchor="'+(b.anchor||'start')+'">'+b.n.split(',')[0]+'</text></g>'});
    map.insertAdjacentHTML('beforeend',g);
    document.getElementById('branches').innerHTML=BR.map((b,i)=>'<li data-i="'+i+'" tabindex="0"><h3>'+b.n+'</h3><address>'+b.a+'</address><span class="tel">Tel. '+b.t+'</span><div class="tags">'+b.c.map(c=>'<span>'+c+'</span>').join('')+'</div></li>').join('');
    const hl=i=>{map.querySelectorAll('.pin').forEach(p=>p.classList.toggle('on',+p.dataset.i===i));document.querySelectorAll('#branches li').forEach(l=>l.classList.toggle('on',+l.dataset.i===i))};
    document.querySelectorAll('#branches li,#map .pin').forEach(el=>{const i=+el.dataset.i;['mouseenter','focus','click'].forEach(ev=>el.addEventListener(ev,()=>hl(i)))});
    hl(0);
  }

  // Quote form
  const form=document.getElementById('qform');
  if(form){
    const AD=["Acapulco","Agua Prieta","Aguascalientes","AICM (Ciudad de M\u00e9xico)","Altamira","Canc\u00fan","CDMX","Chihuahua","Ciudad Acu\u00f1a","Ciudad Camargo","Ciudad del Carmen","Ciudad Hidalgo","Ciudad Ju\u00e1rez","Ciudad Miguel Alem\u00e1n","Ciudad Reynosa","Coatzacoalcos","Colombia","Dos Bocas","Ensenada","Guadalajara","Guanajuato","Guaymas","La Paz","L\u00e1zaro C\u00e1rdenas","Manzanillo","Matamoros","Mazatl\u00e1n","Mexicali","Monterrey","Naco","Nogales","Nuevo Laredo","Ojinaga","Piedras Negras","Progreso","Puebla","Puerto Palomas","Quer\u00e9taro","Salina Cruz","San Luis R\u00edo Colorado","Sonoyta","Subteniente L\u00f3pez","Tampico","Tecate","Tijuana","Toluca","Torre\u00f3n","Tuxpan","Veracruz"];
    document.getElementById('q-aduana').insertAdjacentHTML('beforeend',AD.map(a=>'<option>'+a+'</option>').join(''));
    const SVC={'azx':'s-door','sonora-logistics':'s-terrestre','aavsa':'s-aduana','aceros-de-sonora':'s-almacen','seisa':'s-supervision','macove':'s-buque','seopsa':'s-maritimo'};
    const h=(location.hash||'').slice(1);
    if(h.indexOf('c-')===0&&SVC[h.slice(2)]){document.getElementById(SVC[h.slice(2)]).checked=true;setTimeout(()=>document.getElementById('cotizar').scrollIntoView(),60)}
    const v=id=>document.getElementById(id).value.trim();
    const err=document.getElementById('q-err'),res=document.getElementById('q-result'),msg=document.getElementById('q-msg'),wa=document.querySelector('.q-wa');
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const svc=[...form.querySelectorAll('#q-svc input:checked')].map(c=>c.value);
      const miss=[];if(!v('q-nombre'))miss.push('nombre');if(!v('q-empresa'))miss.push('empresa');if(!v('q-tel'))miss.push('tel\u00e9fono');if(!svc.length)miss.push('al menos un servicio');
      if(miss.length){err.textContent='Falta: '+miss.join(', ')+'.';res.hidden=true;return}
      err.textContent='';
      const op=(form.querySelector('input[name="op"]:checked')||{}).value;
      const L=[['Nombre',v('q-nombre')],['Empresa',v('q-empresa')],['Tel\u00e9fono',v('q-tel')],['Correo',v('q-email')],['Servicios',svc.join(', ')],['Operaci\u00f3n',op],['Tipo de carga',v('q-carga')],['Peso o volumen',v('q-peso')],['Aduana',v('q-aduana')],['Origen',v('q-origen')],['Destino',v('q-destino')],['Mercanc\u00eda',v('q-desc')]].filter(x=>x[1]);
      const m='Hola, Grupo Vejar. Solicito una cotizaci\u00f3n.\n\n'+L.map(x=>x[0]+': '+x[1]).join('\n');
      msg.textContent=m;wa.href='https://wa.me/526221425053?text='+encodeURIComponent(m);res.hidden=false;
    });
    document.getElementById('q-copy').addEventListener('click',e=>{const b=e.currentTarget,s=b.querySelector('span');const old=s.textContent;navigator.clipboard.writeText(msg.textContent).then(()=>{s.textContent='Copiado'},()=>{const r=document.createRange();r.selectNodeContents(msg);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);s.textContent='Selecciona y copia'}).finally(()=>setTimeout(()=>s.textContent=old,1800))});
  }
})();
