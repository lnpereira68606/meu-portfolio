const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
navToggle.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
  navToggle.innerHTML = mobileMenu.classList.contains('open') ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
});
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  mobileMenu.classList.remove('open');
  navToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
}));

document.querySelectorAll('.faq-item').forEach(item => {
  const question = item.querySelector('.faq-q');
  const answer = item.querySelector('.faq-a');
  question.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(other => {
      other.classList.remove('open');
      other.querySelector('.faq-a').style.maxHeight = null;
    });
    if (!isOpen) { item.classList.add('open'); answer.style.maxHeight = answer.scrollHeight + 'px'; }
  });
});

gsap.registerPlugin(ScrollTrigger);
const isSmall = window.matchMedia('(max-width: 640px)').matches;
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReduced) {
  gsap.to('.hero .reveal', { opacity:1, y:0, duration:0.8, ease:'power3.out', stagger:isSmall ? 0.06 : 0.12, delay:0.1 });
  gsap.utils.toArray('.sec-head.reveal').forEach((element, index) => {
    gsap.set(element, { x:index % 2 === 0 ? -36 : 36, y:0 });
    gsap.to(element, { opacity:1, x:0, duration:isSmall ? 0.55 : 0.75, ease:'power3.out', scrollTrigger:{trigger:element, start:'top 88%', once:true} });
  });
  gsap.utils.toArray('.reveal:not(.hero .reveal):not(.sec-head.reveal)').forEach(element => {
    gsap.to(element, { opacity:1, y:0, duration:isSmall ? 0.5 : 0.7, ease:'power2.out', scrollTrigger:{trigger:element, start:'top 88%', once:true} });
  });
  if (!isSmall) {
    ['.grid-3','.stats','.skills-groups'].forEach(selector => {
      const container = document.querySelector(selector);
      if (!container) return;
      gsap.utils.toArray(selector + ' > *').forEach((element, index) => {
        gsap.set(element, { opacity:0, y:20 });
        gsap.to(element, { opacity:1, y:0, duration:0.6, ease:'power2.out', delay:index*0.08, scrollTrigger:{trigger:container, start:'top 85%', once:true} });
      });
    });
  } else {
    gsap.utils.toArray('.grid-3 > *, .stats > *, .skills-groups > *').forEach(element => gsap.set(element, { opacity:1, y:0 }));
  }
} else {
  document.querySelectorAll('.reveal').forEach(element => { element.style.opacity=1; element.style.transform='none'; });
}

(function(){
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const smallScreen = window.matchMedia('(max-width: 640px)').matches;

  function typeCode(){
    const element = document.getElementById('typedCode');
    if (!element) return;
    const segments = [
      {t:'const ',c:'k'},{t:'lucas',c:''},{t:' = {\n  ',c:''},{t:'nome',c:'k'},{t:': ',c:''},{t:'"Lucas Pereira"',c:'s'},{t:',\n  ',c:''},
      {t:'curso',c:'k'},{t:': ',c:''},{t:'"LEI - Licenciatura em Engenharia Informática"',c:'s'},{t:',\n  ',c:''},{t:'curso',c:'k'},{t:': ',c:''},{t:'"NOVA FCT"',c:'s'},{t:',\n  ',c:''},
      {t:'skills',c:'k'},{t:': [',c:''},{t:'"Java"',c:'s'},{t:', ',c:''},{t:'"Python"',c:'s'},{t:',\n    ',c:''},{t:'"SQL"',c:'s'},{t:', ',c:''},{t:'"Docker"',c:'s'},{t:'],\n  ',c:''},{t:'disponivel',c:'k'},{t:': ',c:''},{t:'true',c:'s'},{t:',\n};',c:''}
    ];
    if (reducedMotion) { element.innerHTML=segments.map(segment => segment.c ? `<span class="${segment.c}">${segment.t}</span>` : segment.t).join(''); return; }
    let segmentIndex=0, characterIndex=0;
    let currentSpan=document.createElement('span');
    if (segments[0].c) currentSpan.className=segments[0].c;
    element.appendChild(currentSpan);
    const speed=smallScreen ? 10 : 16;
    function step(){
      if (segmentIndex >= segments.length) { element.insertAdjacentHTML('beforeend','<span class="type-cursor">▍</span>'); return; }
      const segment=segments[segmentIndex];
      if (characterIndex===0 && currentSpan.className !== (segment.c || '')) { currentSpan=document.createElement('span'); if (segment.c) currentSpan.className=segment.c; element.appendChild(currentSpan); }
      currentSpan.textContent += segment.t[characterIndex++];
      if (characterIndex >= segment.t.length) { segmentIndex++; characterIndex=0; }
      setTimeout(step,speed);
    }
    setTimeout(step,900);
  }
  typeCode();

  document.querySelectorAll('.stat .num[data-target]').forEach(num => {
    const target=parseInt(num.getAttribute('data-target'),10);
    const suffix=num.getAttribute('data-suffix') || '';
    if (reducedMotion || typeof gsap==='undefined' || typeof ScrollTrigger==='undefined') { num.textContent=target+suffix; return; }
    const proxy={val:0};
    ScrollTrigger.create({trigger:num,start:'top 90%',once:true,onEnter:()=>gsap.to(proxy,{val:target,duration:1.6,ease:'power2.out',onUpdate:()=>{num.textContent=Math.round(proxy.val)+suffix;}})});
  });

  if (finePointer && !reducedMotion) {
    document.querySelectorAll('.card, .code-card, .quote-card').forEach(card => {
      card.style.transformStyle='preserve-3d'; card.style.willChange='transform'; let frame=null;
      card.addEventListener('mousemove', event => {
        const rect=card.getBoundingClientRect(); const x=(event.clientX-rect.left)/rect.width; const y=(event.clientY-rect.top)/rect.height;
        card.style.setProperty('--mx',x*100+'%'); card.style.setProperty('--my',y*100+'%');
        const rotationY=(x-0.5)*12; const rotationX=-(y-0.5)*12;
        if (frame) cancelAnimationFrame(frame);
        frame=requestAnimationFrame(()=>{ card.style.transition=''; card.style.transform=`perspective(700px) rotateX(${rotationX}deg) rotateY(${rotationY}deg) scale(1.015)`; });
      });
      card.addEventListener('mouseleave',()=>{card.style.transition='transform .5s cubic-bezier(0.16,1,0.3,1)';card.style.transform='perspective(700px) rotateX(0deg) rotateY(0deg) scale(1)';});
    });
  }

  if (finePointer && !reducedMotion) {
    document.body.classList.add('has-custom-cursor');
    const dot=document.createElement('div'); dot.id='cursor-dot'; const ring=document.createElement('div'); ring.id='cursor-ring'; document.body.appendChild(dot); document.body.appendChild(ring);
    let mouseX=innerWidth/2, mouseY=innerHeight/2, ringX=mouseX, ringY=mouseY;
    window.addEventListener('mousemove',event=>{mouseX=event.clientX;mouseY=event.clientY;dot.style.left=mouseX+'px';dot.style.top=mouseY+'px';});
    (function ringLoop(){ringX+=(mouseX-ringX)*0.18;ringY+=(mouseY-ringY)*0.18;ring.style.left=ringX+'px';ring.style.top=ringY+'px';requestAnimationFrame(ringLoop);})();
    document.querySelectorAll('.btn, .pill, a, .faq-q').forEach(element=>{element.addEventListener('mouseenter',()=>ring.classList.add('is-active'));element.addEventListener('mouseleave',()=>ring.classList.remove('is-active'));});
  }

  const navSections=['sobre','skills','percurso','faq','contacto'].map(id=>document.getElementById(id)).filter(Boolean);
  const navLinks=document.querySelectorAll('.nav-links a');
  if (navSections.length && 'IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if (!entry.isIntersecting) return;
      navLinks.forEach(link=>link.classList.remove('active'));
      const link=document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
      if (link) link.classList.add('active');
    }),{rootMargin:'-45% 0px -45% 0px'});
    navSections.forEach(section=>observer.observe(section));
  }
})();
