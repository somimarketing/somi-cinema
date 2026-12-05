/* Grupo Vejar · Capa "Atardecer": entradas al hacer scroll (va al final, después de site.js) */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;

  // Titulares palabra por palabra, igual que el héroe
  function split(root){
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
  }
  const once=(els,cls,threshold)=>{
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold,rootMargin:'0px 0px -6% 0px'});
    els.forEach(el=>{el.classList.add(cls);io.observe(el)});
  };

  const heads=[...document.querySelectorAll('main h2:not(.sr),.foot-claim')].filter(h=>!h.closest('.vi,.sx'));
  heads.forEach(split);
  once(heads,'rv',.35);
  once([...document.querySelectorAll('.wel-side,.tiles,.band,.about-sec .split>div,.cards3,.ind,.cov,.quote form,.jobs .pill,.foot-grid')],'rvb',.12);
  once([...document.querySelectorAll('.wel-truck')],'rvt',.2);
})();
