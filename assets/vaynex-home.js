const contactModal=document.getElementById('contactModal');
function openContact(){contactModal.hidden=false;contactModal.setAttribute('aria-hidden','false');document.body.classList.add('modal-open');const close=contactModal.querySelector('.contact-modal-close');if(close)close.focus()}
function closeContact(){contactModal.hidden=true;contactModal.setAttribute('aria-hidden','true');document.body.classList.remove('modal-open')}
document.querySelectorAll('a[href="#contact"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openContact()}));
contactModal.querySelectorAll('[data-close-contact]').forEach(el=>el.addEventListener('click',closeContact));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!contactModal.hidden)closeContact()});


const consultationModal=document.getElementById('consultationModal');
let widgetId;
function loadVerification(){
  if(widgetId !== undefined || document.getElementById('turnstile-loader')) return;
  const status=document.getElementById('consultationStatus');
  const script=document.createElement('script');
  script.id='turnstile-loader';
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.onerror=()=>{script.remove();status.textContent='Verification unavailable. Reopen this form or email vaynex.online@gmail.com.'};
  script.onload=()=>{
    widgetId=window.turnstile.render('#consultCheck',{
      sitekey:'0x4AAAAAAHLTfo_Yi1kXPI3h',action:'consultation',theme:'dark',
      size:document.getElementById('consultCheck').clientWidth<300?'compact':'flexible',
      callback:()=>{if(!status.textContent.startsWith('Thank you') && !status.style.color)status.textContent='Verified. You can send your request.'},
      'error-callback':()=>{status.textContent='Verification failed. Retry or email vaynex.online@gmail.com.'}
    });
  };
  document.head.append(script);
}
function openConsultation(){consultationModal.hidden=false;loadVerification();consultationModal.setAttribute('aria-hidden','false');document.body.classList.add('modal-open');const first=consultationModal.querySelector('input');if(first)first.focus()}
function closeConsultation(){consultationModal.hidden=true;consultationModal.setAttribute('aria-hidden','true');document.body.classList.remove('modal-open')}
document.querySelectorAll('[data-open-consultation]').forEach(el=>el.addEventListener('click',openConsultation));
consultationModal.querySelectorAll('[data-close-consultation]').forEach(el=>el.addEventListener('click',closeConsultation));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!consultationModal.hidden)closeConsultation()});
const consultDate=document.getElementById('consultDate');
consultDate.min=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
function localDateValue(offset){const date=new Date();date.setHours(12,0,0,0);date.setDate(date.getDate()+offset);return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
consultDate.value=localDateValue(0);
document.querySelectorAll('[data-date-offset]').forEach(button=>button.addEventListener('click',()=>{consultDate.value=localDateValue(Number(button.dataset.dateOffset));consultDate.dispatchEvent(new Event('change',{bubbles:true}))}));
document.getElementById('consultationForm').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget;const button=form.querySelector('[type="submit"]');const status=document.getElementById('consultationStatus');const data=Object.fromEntries(new FormData(form).entries());if(!data['cf-turnstile-response']){loadVerification();status.textContent='Please complete verification or email vaynex.online@gmail.com.';return}button.disabled=true;button.querySelector('span').textContent='…';status.textContent='Sending your request securely…';status.style.color='#cfc3e4';try{const response=await fetch('/api/consultation',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||'We could not send your request. Please try again.');status.textContent='Thank you! Your consultation request has been sent. VAYNEX will contact you by email to confirm your time.';status.style.color='#9be7bd';form.reset();consultDate.value=localDateValue(0)}catch(error){status.textContent=error.message||'Something went wrong. Please try again or email vaynex.online@gmail.com.';status.style.color='#ffb4b4'}finally{button.disabled=false;if(widgetId!==undefined)window.turnstile.reset(widgetId);button.querySelector('span').textContent='↗'}});


// VAYNEX logo: return to the top with a smooth scroll animation.
document.querySelectorAll('a.logo[href="#home"]').forEach(logo=>{
  logo.addEventListener('click',event=>{
    event.preventDefault();
    window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});
    history.replaceState(null,'',location.pathname+location.search);
    nav.classList.remove('open');
    if(menu){menu.classList.remove('is-open');menu.setAttribute('aria-expanded','false')}
  });
});

const header=document.getElementById('header');const nav=document.getElementById('navlinks');const menu=document.getElementById('menu');const glow=document.getElementById('glow');const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
window.addEventListener('scroll',()=>header.classList.toggle('scrolled',scrollY>30),{passive:true});
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.classList.toggle('is-open',open);menu.setAttribute('aria-expanded',String(open))});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.textContent='☰';menu.setAttribute('aria-expanded','false')}));
document.getElementById('year').textContent=new Date().getFullYear();
if(!reduce&&matchMedia('(pointer:fine)').matches){window.addEventListener('pointermove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px'},{passive:true})}
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');observer.unobserve(e.target)}}),{threshold:0,rootMargin:'0px 0px -24px 0px'});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));document.documentElement.classList.add('reveal-ready');}
document.getElementById('enquiryForm').addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.currentTarget);const subject=encodeURIComponent('VAYNEX project enquiry — '+(d.get('business')||d.get('name')));const body=encodeURIComponent('Name: '+d.get('name')+'\nBusiness: '+d.get('business')+'\nEmail: '+d.get('email')+'\nService: '+d.get('service')+'\n\nProject details:\n'+d.get('message'));location.href='mailto:vaynex.online@gmail.com?subject='+subject+'&body='+body});
if(!reduce&&window.innerWidth>680){const stage=document.querySelector('.orb-stage');const orb=document.querySelector('.orb-fallback');stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5;const y=(e.clientY-r.top)/r.height-.5;orb.style.translate=(x*22)+'px '+(y*22)+'px';});stage.addEventListener('pointerleave',()=>orb.style.translate='')}
