'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const ru=document.documentElement.lang==='ru',off=!!window.pictures;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const veil=$('.veil'),full='polygon(50% -160%, 240% 150%, -140% 150%)',dot='polygon(50% 50%, 50% 50%, 50% 50%)';
let destroy=()=>{},routing=false;
function tunnel(arrival){
 
 
 all('.fly i').forEach((el,i)=>el.animate([
  {transform:'translateZ(-680px)',opacity:0},{opacity:.84,offset:.43},{transform:'translateZ(430px)',opacity:0}
 ],{duration:680,delay:(arrival?-400:0)+i*74,easing:'ease-in'}))
}
function reveal(){
 if(!reduce.matches){tunnel(true);veil.animate([{clipPath:full},{clipPath:dot}],{duration:510,easing:'cubic-bezier(.7,0,.2,1)'});}
}
function mount(slug){
 if(!document.getElementById('page-'+slug))slug='index';
 destroy();
 const clone=document.getElementById('page-'+slug).content.cloneNode(true);
 clone.querySelectorAll('img').forEach(el=>{el.loading='eager';el.src=window.pictures[el.getAttribute('src').split('/').pop()]});
 $('main')?.remove();veil.after(clone);document.title=slug==='index'?(ru?'ALETHEIA · AI и кибербезопасность':'ALETHEIA · AI & cybersecurity'):$('h1').textContent+' · ALETHEIA';
 scrollTo({top:0,behavior:'instant'});start();
}
function route(){
 let [slug,part]=location.hash.slice(1).split('/');
 if(!slug)slug='index';
 if(!document.getElementById('page-'+slug)){part=slug;slug=$('main')?.dataset.slug||'index'}
 if(slug==='index'&&['demo','process','price','faq'].includes(part))slug='agents';
 if($('main')?.dataset.slug!==slug){const first=!$('main');mount(slug);if(!first)reveal()}
 if(part)document.getElementById(part)?.scrollIntoView({behavior:'instant'});
 else scrollTo({top:0,behavior:'instant'});
}
document.addEventListener('click',async e=>{
 const link=e.target.closest('a');
 if(!link||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0)return;
 const href=link.getAttribute('href');
 if(href.startsWith('#')){
  e.preventDefault();const id=href.slice(1);
  const key=off?'#'+$('main').dataset.slug+'/'+id:href;
  if(location.hash!==key)history.pushState(null,'',key);
  document.getElementById(id)?.scrollIntoView({behavior:reduce.matches?'instant':'smooth'});return;
 }
 if(!/^[a-z]+\.html$/.test(href))return;
 e.preventDefault();if(routing)return;routing=true;
 if(!reduce.matches){
   tunnel(false);const transition=veil.animate([{clipPath:dot},{clipPath:full}],{duration:435,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'});
   await transition.finished;
   if(off)transition.cancel();else addEventListener('pageshow',()=>transition.cancel(),{once:true});
 }
 if(off&&$('main').dataset.slug===href.slice(0,-5)){routing=false;reveal();scrollTo({top:0,behavior:'instant'});return}
 if(off){history.pushState(null,'','#'+href.slice(0,-5));route();routing=false}
 else{try{sessionStorage.setItem('al-transition',String(Date.now()))}catch{}location.assign(href)}
});
if(off){history.scrollRestoration='manual';addEventListener('popstate',route)}
addEventListener('pageshow',()=>{routing=false});
function start(){
 const controller=new AbortController(),on=(type,fn)=>window.addEventListener(type,fn,{signal:controller.signal,passive:true});
 const menu=$('.drawer'),open=$('.open');
 function toggle(v){menu.hidden=!v;open.setAttribute('aria-expanded',String(v));if(v)$('.close').focus();else open.focus({preventScroll:true})}
 open.onclick=()=>toggle(menu.hidden);menu.onclick=e=>{if(e.target.closest('a,button'))toggle(false)};
 on('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)toggle(false)});
 on('pointerdown',e=>{if(!menu.hidden&&!menu.contains(e.target)&&!open.contains(e.target))toggle(false)});
 const choices=all('.choices button'),panels=all('.choice');
 choices.forEach((b,j)=>b.onclick=()=>{
  choices.forEach((el,k)=>el.setAttribute('aria-pressed',String(k===j)));
  panels.forEach((el,k)=>el.hidden=k!==j);
  if(innerWidth<=850&&panels[j].getBoundingClientRect().bottom>innerHeight)
   panels[j].scrollIntoView({block:'end',behavior:reduce.matches?'instant':'smooth'});
 });
 all('.sourceLink').forEach(button=>{
  const modal=button.nextElementSibling;
  button.onclick=()=>modal.showModal();
  modal.querySelector('button').onclick=()=>modal.close();
 });
 const runs=all('.run');
 function play(el){if(!el)return;el.classList.remove('play');void el.offsetHeight;el.classList.add('play')}
 all('.tabs button').forEach((btn,i)=>btn.onclick=()=>{
  all('.tabs button').forEach(b=>b.setAttribute('aria-pressed',b===btn));runs.forEach((r,j)=>r.hidden=j!==i);play(runs[i]);
 });
 all('.replay').forEach(b=>b.onclick=()=>play(b.closest('.run')));
 let syncReading=null;
 // Local examples. No uploads, model calls or messaging.
 const fmt=n=>n.toLocaleString(ru?'ru-RU':'en-US');
 const moneyLabel=n=>ru?fmt(n)+' ₽':'AED '+fmt(n);
 const days=n=>ru?n+([11,12,13,14].includes(n%100)?' дней':n%10===1?' день':[2,3,4].includes(n%10)?' дня':' дней'):n+' days';
 let surplus=false;const readings=[];
 all('.trial').forEach((el,k)=>{
  const q=s=>el.querySelector(s),cells=[...el.querySelectorAll('[data-num]')],slider=q('input'),answer=q('.answer'),edit=q('.draft'),open=q('.inspect'),note=q('[role=status]'),field=q('textarea');
  const number=[moneyLabel,days,fmt][k];
  const openLabel=open.textContent;
  function collapse(){edit.hidden=true;open.textContent=openLabel;open.setAttribute('aria-expanded','false');note.textContent=''}
  function calculate(){
   const nums=cells.map(td=>Number(td.dataset.num));
   nums[k===1?1:3]=+slider.value;
   cells.forEach((td,i)=>td.textContent=number(nums[i]));
   slider.setAttribute('aria-valuetext',number(+slider.value));
   const [a,b,c,d]=nums,left=k===1?a:a+c,right=k===1?b:b+d,diff=right-left,delta=number(Math.abs(diff));
   const zero=ru?['Суммы совпадают.','Срок оплаты совпадает с шаблоном.','Все обращения получили ответ.']:['Both tills match.','The payment term matches the template.','All inquiries have a reply.'];
   const result=ru?[
    'Точка 02. В кассе на '+delta+(diff<0?' меньше':' больше')+', чем в отчёте. '+(diff<0?'Проверьте возвраты за смену.':'Проверьте, все ли продажи попали в отчёт.'),
    'В пункте 4.1 срок оплаты '+(diff>0?'увеличился':'сократился')+' на '+delta+'. Срок приёмки не изменился.',
    'Без ответа по почте — '+Math.abs(diff)+'. На сайте ответили всем.'
   ]:[
    'Store 02 has '+delta+(diff<0?' less':' more')+' in the till than reported. '+(diff<0?'Check the shift’s refunds.':'Check whether all sales were included in the report.'),
    'Clause 4.1 gives the payer '+delta+(diff>0?' more':' less')+'. The review period is unchanged.',
    'Unanswered emails — '+Math.abs(diff)+'. All website inquiries have replies.'
   ];
   answer.textContent=diff?result[k]:zero[k];collapse();open.hidden=!diff;
   field.value=k===0&&diff>0?(ru?'Проверьте, все ли продажи второй точки попали в отчёт за смену.':'Check that every sale from store 02 is included in the shift report.'):field.defaultValue;
   if(k===0)surplus=diff>0;
   readings[k]=[number(left),number(right),(k===1&&diff?(diff>0?'+':'−'):'')+delta];
   if(typeof syncReading==='function')syncReading(k)
  }
  open.onclick=()=>{if(!edit.hidden)return collapse();edit.hidden=false;open.textContent=ru?'Скрыть черновик　↑':'Hide draft　↑';open.setAttribute('aria-expanded','true');field.focus({preventScroll:true});edit.scrollIntoView({block:'nearest',behavior:reduce.matches?'instant':'smooth'})};
  q('.accept').onclick=()=>{if(!field.value.trim()){note.textContent=ru?'Введите текст черновика.':'Enter draft text.';field.focus();return}note.textContent=ru?'В примере черновик согласован. Ничего не отправлено.':'Approved in this example. Nothing was sent.'};
  q('.reject').onclick=()=>note.textContent=ru?'Черновик отклонён. Ничего не отправлено.':'Draft rejected. Nothing was sent.';
  field.oninput=()=>note.textContent='';
  slider.oninput=calculate;q('.replay').onclick=()=>{slider.value=slider.defaultValue;calculate();play(el)};calculate()
 });
 const video=$('.passage video'),toggleFilm=$('.filmToggle');
 if(off)video.poster=window.cover[video.dataset.reel];
 let filmPaused=false,inView=false;
 function filmStatus(){
  toggleFilm.textContent=video.ended?'↻':video.paused?'▷':'Ⅱ';
  toggleFilm.setAttribute('aria-label',video.paused?(ru?'Воспроизвести видео':'Play video'):(ru?'Пауза':'Pause video'))
 }
 function playFilm(){
  if(!video.hasAttribute('src'))video.src=off?window.passage[video.dataset.reel]:'assets/'+video.dataset.reel+'.mp4';
  video.muted=true;video.play().catch(filmStatus)
 }
 video.onplay=video.onpause=video.onended=filmStatus;
 video.onerror=()=>{toggleFilm.hidden=true};
 toggleFilm.onclick=()=>{filmPaused=!video.paused;if(filmPaused)video.pause();else playFilm()};
 function visibility(){
  if(!inView||document.hidden||reduce.matches)video.pause();
  else if(!filmPaused&&!video.ended&&!navigator.connection?.saveData)playFilm()
 }
 const cinema=new IntersectionObserver(([e])=>{inView=e.isIntersecting;visibility()},{threshold:.17});cinema.observe(video);
 document.addEventListener('visibilitychange',visibility,{signal:controller.signal});
 reduce.addEventListener('change',visibility,{signal:controller.signal});
 controller.signal.addEventListener('abort',()=>{cinema.disconnect();video.pause()});
 let lastBrief='';const form=$('form');
 const plans=all('.rate'),months=$('.total select');
 if(months){
  const hour=$('.threshold input'),info=$('.hours'),initialInfo=info.textContent;
  function compare(){
   const plan=$('.rate[aria-pressed=true]').dataset,period=+months.value;
   if(!hour.value||!hour.validity.valid){info.textContent=!hour.value?initialInfo:(ru?'Укажите ставку от 1 до 10 000 000.':'Enter a rate between 1 and 10,000,000.');return}
   const time=fmt(Math.ceil((+plan.fee+plan.month*period)/period/hour.value*10)/10);
   info.textContent=ru?'По этой ставке бюджет за выбранный период равен примерно '+time+' ч работы в месяц. Это ориентир для сравнения. Фактическую экономию проверьте на своих задачах.':'At this rate, the selected budget is equivalent to about '+time+' work hours per month. Measure actual time saved during your trial.'
  }
  hour.oninput=compare;
  function cost(){
   if(lastBrief){
     if(form)form.elements.task.value=form.elements.task.value.replace(lastBrief,'').trim();
     $('.fallback').hidden=true;lastBrief=''
   }
   const d=$('.rate[aria-pressed=true]').dataset,f=+d.fee,m=+d.month;
   const arr=[f,f-Number($('.total').dataset.credit),m,f+m*Number(months.value)];
   all('.total output').forEach((o,i)=>{o.textContent=ru?'от '+arr[i].toLocaleString('ru-RU')+' ₽':'from $'+arr[i].toLocaleString('en-US');if(!reduce.matches)o.animate([{opacity:.25},{opacity:1}],{duration:400})});
   compare();
  }
  plans.forEach(btn=>btn.onclick=()=>{plans.forEach(b=>b.setAttribute('aria-pressed',b===btn));cost()});
  months.onchange=cost;cost();
 }
 const slider=$('.money input');
 if(slider){
  slider.oninput=()=>{
   const value=+slider.value,left=800000-value;
   const money=v=>Math.abs(v).toLocaleString('ru-RU')+' ₽';
   $('.money output').textContent=money(value);
   $('.money p').textContent=(left<0?'Не хватит ':'Останется ')+money(left);
   $('.bars b').style.width=Math.min(100,value/8000)+'%';
   $('.bars b+b').style.width=Math.max(0,left/8000)+'%';
  };slider.oninput();
 }
 if(form){
  const {client,task,channel,reply,website}=form.elements,send=form.querySelector('button'),notice=form.querySelector('.receipt');
  let busy=false;
  function adjust(clear){
   if(clear){reply.value='';notice.textContent=''}
   const key=channel.value,phone=key==='phone'||key==='whatsapp';
   reply.type=phone?'tel':key==='email'?'email':'text';
   reply.autocomplete=phone?'tel':key==='email'?'email':'off';
   reply.placeholder=phone?(ru?'+7 900 123-45-67':'+971 50 123 4567'):key==='email'?'name@example.com':'@username';
   form.querySelector('.reach').textContent=phone?(key==='whatsapp'?'WhatsApp':ru?'Номер для звонка':'Phone number'):key==='email'?(ru?'Адрес почты':'Email address'):(ru?'Имя пользователя в Telegram':'Telegram username');
   reply.setCustomValidity('')
  }
  channel.onchange=()=>adjust(true);adjust(false);
  form.oninput=e=>{e.target.setCustomValidity('');notice.textContent=''};
  form.onsubmit=async e=>{
   e.preventDefault();if(busy||website.value)return;
   const key=channel.value,value=reply.value.trim();
   if(!client.value.trim())client.setCustomValidity(ru?'Введите имя.':'Enter your name.');
   if(key==='telegram'&&!/^@?[a-zA-Z][a-zA-Z0-9_]{3,31}$/.test(value))reply.setCustomValidity(ru?'Укажите имя в формате @username.':'Enter your @username.');
   if(key==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))reply.setCustomValidity(ru?'Проверьте адрес почты.':'Check the email address.');
   if(['phone','whatsapp'].includes(key)&&(!/^\+?[\d ()-]+$/.test(value)||!/^\d{7,15}$/.test(value.replace(/\D/g,''))))reply.setCustomValidity(ru?'Укажите номер с кодом страны.':'Include the country code.');
   if(!form.reportValidity())return;
   const title=$('h1').textContent;
   const data={_subject:(ru?'Заявка с сайта — ':'Website enquiry — ')+title,_template:'table',_captcha:'false'};
   for(const [a,b,v] of [['Страница','Page',title],['Имя','Name',client.value.trim()],['Канал','Channel',key],['Контакт','Contact',value],['Задача','Task',task.value.trim()]])data[ru?a:b]=v;
   busy=true;send.disabled=true;notice.textContent=ru?'Отправляем…':'Sending…';
   const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),15000);
   controller.signal.addEventListener('abort',()=>ac.abort(),{once:true});
   try{
    const response=await fetch(form.action,{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify(data),signal:ac.signal});
    const result=await response.json();
    if(!response.ok||String(result.success)!=='true')throw Error();
    notice.textContent=ru?'Сервис принял заявку. Для ответа указан канал «'+channel.selectedOptions[0].textContent+'».':'Your enquiry was accepted. Reply method: '+channel.selectedOptions[0].textContent+'.';
    form.reset();adjust(false);lastBrief='';
   }catch{
    notice.textContent=ru?'Отправку подтвердить не удалось. Данные остались в форме. Напишите нам в Telegram или по почте.':'We could not confirm delivery. Your details are still here. Please contact us on WhatsApp or Telegram.'
   }finally{clearTimeout(timer);busy=false;send.disabled=false}
  }
 }
 function handoff(message){
  if(form){
   const e=form.elements.task;
   let rest=e.value.replace(lastBrief,'').trim();
   const next=[rest,message].filter(Boolean).join(' ');
   if(next.length<=e.maxLength){e.value=next;e.setCustomValidity('');lastBrief=message}
   else{e.setCustomValidity(ru?'Сократите текст, чтобы добавить выбранные параметры.':'Please shorten your note to include the selection.');e.reportValidity();return}
  }
  $('#contact').scrollIntoView({behavior:reduce.matches?'instant':'smooth'})
 }
 if($('.consult'))$('.consult').onclick=()=>{
  const plan=$('.rate[aria-pressed=true] span').firstChild.textContent;
  const sum=all('.total output').at(-1).textContent;
  handoff(ru?'Хочу обсудить AI-сотрудника. Вариант «'+plan+'», сопровождение на '+months.value+' мес. Предварительный расчёт '+sum+'.':'I would like to discuss the '+plan+' plan with '+months.value+(months.value==='1'?' month':' months')+' of support. Estimate '+sum+'.')
 };
 const scope=$('.scope');
 if(scope){
  const selected=()=>all('.scope input:checked').map(el=>el.value);
  const reset=()=>{const n=selected().length;$('.scope p').textContent=ru?'Выбрано объектов: '+n:'Selected: '+n;$('.fallback').hidden=true;if(form&&lastBrief)form.elements.task.value=form.elements.task.value.replace(lastBrief,'').trim()};
  scope.onchange=reset;reset();
  $('.prepare').onclick=()=>{
   if(!selected().length){$('.scope p').textContent=ru?'Отметьте хотя бы один объект.':'Select at least one item.';return}
   const msg=(ru?'Прошу оценить объём проверки. Объекты: ':'Please estimate the scope of testing for: ')+selected().join(', ')+'.';
   handoff(msg);
  }
 }
 // A separate projected particle field, not a video download.
 const canvas=$('canvas'),ctx=canvas.getContext('2d',{alpha:true}),hero=$('.hero'),photo=$('.still'),kind=$('main').dataset.art;
 let zoom=1,W,H,D,x=0,y=0,tx=0,ty=0,frame,last=0,active=true;
 const seed=Array.from({length:115},(_,i)=>[Math.sin(i*52.31)*.5,Math.cos(i*72.11)*.45,(i*.618)%1,i%3]);
 function resize(){W=canvas.clientWidth;H=canvas.clientHeight;D=Math.min(1.6,devicePixelRatio);canvas.width=W*D;canvas.height=H*D;ctx.setTransform(D,0,0,D,0,0)}
 const ro=new ResizeObserver(()=>{resize();still()});ro.observe(hero);resize();
 hero.onpointermove=e=>{tx=(e.clientX/W-.5)*2;ty=(e.clientY/H-.5)*2};hero.onpointerleave=()=>{tx=ty=0};
 const step=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n)};
 // Orthographic side-hinged vault. Axial coordinate z points towards the viewer.
 function vault(t,ctx,D){
  const c=ctx, TAU=2*Math.PI;
  const turn=step((t-2.36)/1.57),lock=step((t-3.58)/.72);
  const a=1.27*(1-step((t-.36)/1.94)),ca=Math.cos(a),sa=Math.sin(a);
  const spin=turn*Math.PI*.81, pivot=-76;
  c.save();c.globalCompositeOperation='source-over';c.translate(282.35,112.55);
  const circle=(r,color,x=0,y=0)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill()};
  const ring=(r,color,w=.24)=>{c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle=color;c.lineWidth=w;c.stroke()};
  function grade(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
  function steel(angle=0,dim=1){
   const g=c.createConicGradient?c.createConicGradient(angle,0,0):c.createLinearGradient(-65,-65,65,65);
   const stops=[38,63,155,87,51,36,30,50,68,78,43,34,38,66,108,175,116,68,47,34,27,44,72,58,38];
   return grade(g,stops.map(n=>'rgb('+[n*dim,n*dim,n*dim+3].map(Math.round).join(',')+')'))
  }
  const glint=grade(c.createLinearGradient(0,-3,0,3),['#111115','#757478','#fcf9f2','#716e71','#252427','#09090b']);
  // Recess, machined rim and sockets.
  circle(76.25,'#060709');circle(75.6,steel(-1.22,.83));circle(72.5,'#090a0d');
  if(a>.001){
   const well=grade(c.createRadialGradient(8,0,6,6,0,68),['#44444a','#1e1f25','#0c0e13','#020304']);
   circle(71.6,well);
   c.save();c.beginPath();c.arc(0,0,72,0,TAU);c.clip();
   for(let i=0;i<7;i++){
    c.save();c.translate(3*i,-i*.45);ring(70-i*6,'#c9c9d12a',.6);ring(69-i*6,'#02030888',1);c.restore()
   }
   for(let i=0;i<12;i++){
    c.rotate(TAU/12);c.fillStyle='#05060a';c.fillRect(36,-4,38,8);c.fillStyle='#afb0b442';c.fillRect(36,4,38,.45)
   }
   c.restore();ring(71.9,'#e2dbcf88',.55)
  }
  // Each cylindrical body projects to two end ellipses and a ruled side surface.
  function slab(r,back,front,paint){
   const cx=z=>pivot+(0-pivot)*ca-z*sa;
   const left=cx(front),right=cx(back);
   if(sa>.001){
    const side=grade(c.createLinearGradient(0,-r,0,r),['#17171a','#99999d','#48484a','#191a20','#4c4d50','#121316','#07080a']);
    c.fillStyle=side;c.beginPath();c.ellipse(right,0,r*ca,r,0,-Math.PI/2,Math.PI/2);
    c.lineTo(left,r);c.ellipse(left,0,r*ca,r,0,Math.PI/2,Math.PI*1.5);c.closePath();c.fill();
    c.strokeStyle='#08090b';c.lineWidth=.5;c.stroke();
    for(let j=0;j<2;j++){c.strokeStyle=j?'#e4e4e547':'#050506';c.beginPath();c.ellipse(right-(j+1)*sa*1.7,0,r*ca,r,0,-1.57,1.57);c.stroke()}
   }
   c.save();c.translate(left,0);c.scale(ca,1);paint();c.restore()
  }
  slab(71.5,-17,0,()=>{
   circle(71.5,steel(a-.68));ring(71.2,'#eee9e077',.5);circle(68.8,'#070709');
   circle(67.4,steel(a+.3,.5));circle(64,'#131419');
   ring(63.5,'#000',1.2);ring(60.2,'#77767a',.17);
   for(let i=0;i<12;i++){
    c.rotate(TAU/12);c.fillStyle='#030406';c.fillRect(42,-5.5,27,11);
    c.fillStyle=glint;c.fillRect(43+lock*10,-3,19,6);
    for(let pos of [51,56+lock*10]){c.fillStyle=glint;c.fillRect(pos,-4,3,8);c.fillStyle='#121317';c.fillRect(pos,-4,.42,8)}
    c.fillStyle='#050508';c.fillRect(68.7,-3.4,2.8,6.8);c.fillStyle=glint;c.fillRect(58+lock*10,-2.9,4+lock*1.45,5.8)
   }
  });
  slab(50.7,0,3.5,()=>{
   circle(50.7,steel(a-.2,.8));ring(50.4,'#f1ece064',.48);
   for(let i=0;i<12;i++){c.rotate(TAU/12);circle(1.65,'#101014',46,0);circle(1.34,steel(i*.91),46,0);c.fillStyle='#151517';c.fillRect(45,-.19,2,.38)}
   circle(42.1,'#08090c');ring(41.4,'#aba9a9',.27);
   for(let i=0;i<120;i++){c.rotate(TAU/120);c.fillStyle=i%10?'#99999c7a':'#eae5da';c.fillRect(38.7,-.14,i%10?1.2:2.3,.28)}
  });
  slab(37.5,3.5,6,()=>{
   circle(37.5,steel(-1.53+a*.74+spin*.19,1.12));
   for(let i=0;i<65;i++)ring(12+i*.38,i%2?'#ffffff0b':'#00000013',.16);
   ring(36.4,'#f0eee981',.35);ring(34.7,'#060608',.33);
   c.rotate(spin);
   for(let i=0;i<3;i++){
    c.rotate(TAU/3);c.fillStyle='#03040788';c.fillRect(9,-2,24,6);c.fillStyle=glint;c.fillRect(9,-2.6,23,5.2);
    circle(3.7,'#161719',30,0);circle(3.1,steel(-spin+2*i),30,0)
   }
  });
  slab(13,6,10,()=>{circle(13,steel(a+spin));ring(12.7,'#eee9',.42);ring(10.6,'#111',.35);
   c.rotate(spin);c.fillStyle='#131316';c.fillRect(-1,-9,2,6);c.fillStyle='#f9f1dc';c.fillRect(-.45,-9,.9,5)});
  const flare=Math.sin(Math.PI*step((t-4.2)/1.05));
  if(flare>0){
   c.shadowColor='#fff4da';c.shadowBlur=9*D;c.strokeStyle='rgba(255,245,228,'+flare*.9+')';c.lineWidth=.68;
   c.beginPath();c.arc(0,0,73.6,-Math.PI/2,-Math.PI/2+TAU*step((t-4.2)/.83));c.stroke()
  }
  c.restore()
 }
 function light(t,layer){
  const layerInfo=layer||{ctx,W,H,D,kind,photo};
  renderArtwork(t,layerInfo,!!layer)
 }
 function renderArtwork(t,{ctx,W,H,D,kind,photo,u:positionX,v:positionY},secondary){
  ctx.clearRect(0,0,W,H);
  const cx=W*(kind==='security'?.68:.5)+x*20,cy=H*(W<850?.41:.5)+y*12;
  ctx.globalCompositeOperation='screen';
  if(!secondary){x+=(tx-x)*.065;y+=(ty-y)*.065}
  const r=Math.min(W,H)*(.27+.08*Math.sin(t*1.24)),g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);
  g.addColorStop(0,'rgba(255,245,234,.17)');g.addColorStop(1,'rgba(230,227,245,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  for(let [a,b,c,k] of seed){
   const z=1.25-((t*(.052+.006*k)+c)%1);
   const X=cx+(a*W+x*14)/z,Y=cy+(b*H-9*Math.sin(t+c*64))/z;
   if(X<0||X>W||Y<0||Y>H)continue;
   ctx.fillStyle='rgba(255,248,237,'+(.45*Math.sin((1.25-z)*Math.PI)**2)+')';
   ctx.beginPath();ctx.arc(X,Y,(.36+k*.27)/z,0,2*Math.PI);ctx.fill();
  }
  const mobile=W<=850,pw=photo.offsetWidth,ph=photo.offsetHeight,s=Math.max(pw/420,ph/236);
  const u=secondary?positionX:mobile?(kind==='security'?.68:kind==='finance'?.65:.5):.5;
  const v=secondary?positionY:mobile?(u===.5?0:.5):.42;
  ctx.save();ctx.translate(pw*.5,(secondary?0:photo.offsetTop)+ph*.57);if(!secondary)ctx.scale(zoom,zoom);
  ctx.translate((pw-420*s)*u-pw*.5,(ph-236*s)*v-ph*.57);ctx.scale(s,s);
  const beam=(a,b,c,d,q,len=.26)=>{
   if(q<0||q>1+len)return;
   const x=a+(c-a)*q,y=b+(d-b)*q;
   const g=ctx.createLinearGradient(x-(c-a)*len,y-(d-b)*len,x,y);
   g.addColorStop(0,'#ffffff00');g.addColorStop(.88,'#fff9edec');g.addColorStop(1,'#ffffff00');
   ctx.strokeStyle=g;ctx.lineWidth=.52;ctx.shadowColor='#fff4db';ctx.shadowBlur=7*D;
   ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()
  };
  const flare=(x,y,r,intensity)=>{
   const grad=ctx.createRadialGradient(x,y,0,x,y,r);
   grad.addColorStop(0,'rgba(255,244,226,'+intensity+')');grad.addColorStop(1,'rgba(235,228,217,0)');
   ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2)
  };
  const path=(coords,tint,width,fill)=>{
   ctx.beginPath();for(const [x,y] of coords)ctx.lineTo(x,y);
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   ctx.strokeStyle=tint;ctx.lineWidth=width;ctx.stroke()
  };
  if(kind==='end'){
   // Mist rolls across the horizon. A reflection widens towards the viewer.
   const a=Math.sin(Math.PI*step(t/6.18));
   for(let i=0;i<7;i++){
    ctx.save();
    ctx.translate(200+Math.sin(i*5+1.1*t)*84,148+Math.sin(i*27+t)*6);
    ctx.scale(10+i,1);flare(0,0,7,.14*a);ctx.restore()
   }
   for(let i=0;i<34;i++){
    const q=((i*.618+t*.17)%1),cy=153+q*q*42;
    const cx=208+Math.cos(i*18+t*1.4)*(13+q*36);
    const span=(.5+q*6)*(1+Math.sin(i+t*2)*.5);
    path([[cx-span,cy],[cx+span,cy]],'rgba(255,242,226,'+(.45*a*Math.sin(q*Math.PI))+')',.38)
   }
   for(let [x0,x1] of [[5,125],[415,294]])beam(x0,195,x1,0,(t-.4)/2.8,.48);
   const q=step((t-.8)/3.36);
   beam(270,195,216,152,q*1.4,.45);
   beam(341,195,216,152,q*1.4,.45);
   flare(216,152,56,.55*Math.sin(Math.PI*step((t-2.18)/3.94)));
  }else if(kind==='portal'){
   const q=(t-.25)/2;
   for(let a of [108,313])beam(a,182,210.6,27,q,.42);
   flare(210.6,27,27,.7*Math.sin(Math.PI*step((t-1.9)/1.4)));
   ctx.save();ctx.beginPath();ctx.moveTo(210.5,58);ctx.lineTo(285,183);ctx.lineTo(136,183);ctx.clip();
   for(let i=0;i<4;i++){
    const f=step((t-1.98-.42*i)/2.84),k=.02+1.34*f;
    const tip=174-116*k,base=174+9*k;
    path([[210-75*k,base],[210,tip],[210+75*k,base]],'rgba(255,249,235,'+(.8*Math.sin(f*Math.PI))+')',.42)
   }
   ctx.restore();
  }else if(kind==='agents'){
   // A spatial sound wave converges on the head and resolves into a pulse.
   const env=Math.sin(Math.PI*step((t-.48)/5.1));
   ctx.save();ctx.shadowColor='#f8efe3';ctx.shadowBlur=D*4;
   for(let j=-2;j<=2;j++){
    let points=[];
    for(let i=-157;i<=157;i++){
     let v=Math.abs(i),d=v-125+34*t;
     let h=(.55+.45*Math.sin(.066*v+t*3))*Math.sin(d*.23+j*.32)+.25*Math.sin(d*.53+t*3);
     let amp=Math.exp(-Math.pow((v-134+28*t)/51,2))*17;
     const level=104+Math.sin(i*.023+j*.51+t)*3+amp*h+j*.9;
     const Y=mobile?level+47-6*Math.cos(i/25):level-8*Math.sin(i/53)-.001*i*i;
     if(v<(mobile?16:52)){if(points.length){path(points,'rgba(248,242,235,'+env*(j===0?.76:.22)+')',.4);points=[]}continue}
     points.push([210+i,Y])
    }
    path(points,'rgba(248,242,235,'+env*(j===0?.76:.22)+')',.4)
   }
   ctx.restore();
   for(let i=0;i<8;i++){
    const q=step((t-1.24-.22*i)/1.85);
    const profile=[[170,79,276,67],[163,88,281,76],[152,98,282,86],[154,104,280,96],[157,115,276,107],[156,125,274,115],[160,138,262,128],[171,146,256,137]][i];
    const [a,b,c,d]=profile;
    ctx.save();ctx.translate(a,b);
    const s=ctx.createLinearGradient(0,0,c-a,0);
    for(let n of [0,.18,.38,1])s.addColorStop(n,'rgba(255,248,240,'+(n===.18?.9:0)*Math.sin(Math.PI*q)+')');
    const offset=(q*1.35-.35)*(c-a);
    ctx.translate(offset,0);ctx.strokeStyle=s;ctx.shadowColor="#fff3df";ctx.shadowBlur=5*D;ctx.lineWidth=.88;ctx.beginPath();ctx.moveTo(-offset,0);
    ctx.bezierCurveTo(21-offset,-8,60-offset,5,c-a-offset,d-b);ctx.stroke();ctx.restore()
   }
  }else if(kind==='resident'){
   const q=step((t-.35)/2.36),h=100+75*q;
   ctx.save();ctx.shadowColor='#fff';ctx.shadowBlur=7*D;
   const alpha=Math.sin(q*Math.PI);
   path([[155,h],[210,h-18*(1-q)],[265,h],[210,h+12*(1-q)],[155,h]],'rgba(255,255,255,'+alpha+')',.78,'rgba(244,246,255,'+.33*alpha+')');
   ctx.restore();
   for(let i=0;i<6;i++){
    const f=step((t-i*.19-1.55)/2.05),w=13-4*f;
    const a=210+Math.cos(i*2.4+t*.5)*(43-33*f),b=86+i*12+(53-i*9)*f;
    const intensity=Math.sin(Math.PI*f);
    ctx.save();ctx.globalAlpha=intensity*.9;ctx.translate(a,b);ctx.transform(1,.28*Math.sin(t+i),0,1,0,0);
    ctx.fillStyle='#e8effb55';ctx.fillRect(-w,-w*1.3,w*2,w*2.6);ctx.strokeStyle='#fff';ctx.lineWidth=.5;ctx.strokeRect(-w,-w*1.3,w*2,w*2.6);
    for(let j=0;j<5;j++)ctx.fillRect(-w*.67,w*(j*.36-.77),w*(j===4?.8:1.35),.6);
    ctx.restore()
   }
   for(let a of [155,265]){
    beam(a,176,a,100,(t-3.65)/.78,.55);beam(a,100,210,82,(t-4.44)/.78,.52)
   }
   flare(210,82,34,.65*Math.sin(Math.PI*step((t-4.85)/1.2)))
  }else if(kind==='finance'){
   const bars=[[158,169],[174,164],[192,154],[210,144],[231,133],[255,119],[281,100],[310,77],[346,39]];
   bars.forEach(([a,b],i)=>{
    const v=t-i*.33-.38,q=step(v/.87),intensity=Math.sin(Math.PI*step(v/2.4));
    if(!intensity)return;
    const top=181+(b-181)*q;
    beam(a,181,a,b,v/.87,.4);
    flare(a,top,11,.83*intensity);
    ctx.fillStyle='rgba(255,244,234,'+.18*intensity+')';ctx.fillRect(a,top,[4,5,6,7,8,9,11,13,20][i],181-top);
    if(i<bars.length-1){
     const [dx,dy]=bars[i+1],k=step((v-.8)/.33);
     path([[a,b-8],[a+(dx-a)*k,b-8+(dy-b)*k]],'rgba(250,245,236,'+.87*intensity+')',.56)
    }
   })
  }else if(kind==='security')vault(t,ctx,D);
  ctx.restore();
 }
 const control=$('.motion'),duration=kind==='security'?5.45:6.2;
 let running=true,elapsed=0,prior=0,ready=false;
 function status(){
  const state=elapsed>=duration?'restart':running?'pause':'resume';
  const label={restart:ru?'Повторить анимацию':'Replay animation',pause:ru?'Приостановить анимацию':'Pause animation',resume:ru?'Продолжить анимацию':'Resume animation'}[state];
  control.dataset.mode=state;control.title=label;control.setAttribute('aria-label',label)
 }
 function still(){
  if(!ready||reduce.matches)return;
  light(elapsed);control.style.setProperty('--run',elapsed/duration*360+'deg')
 }
 function loop(now){
  if(!active||!ready||!running||document.hidden||reduce.matches)return;
  if(now-last>=1000/50){
   if(prior)elapsed=Math.min(duration,elapsed+Math.min(110,now-prior)/1000);
   prior=last=now;still();
   if(elapsed>=duration){running=false;status();return}
  }
  frame=requestAnimationFrame(loop)
 }
 function update(){
  cancelAnimationFrame(frame);prior=0;last=0;
  if(reduce.matches){ctx.clearRect(0,0,W,H);photo.style.transform='';return}
  if(ready&&active){still();loop(performance.now())}
 }
 control.onclick=()=>{
  if(elapsed>=duration){elapsed=0;running=true}else running=!running;
  status();update()
 };
 const splash=new IntersectionObserver(([e])=>{active=e.isIntersecting;update()});
 splash.observe(hero);
 document.addEventListener('visibilitychange',update,{signal:controller.signal});
 reduce.addEventListener('change',update,{signal:controller.signal});
 photo.decode().then(()=>{if(!controller.signal.aborted){ready=true;status();update()}}).catch(()=>control.hidden=true);
 // One shared scheduler for all other appearances of the artwork.
 const layers=new Map(),playing=new Set();
 let animator=0;
 function finish(l){
  playing.delete(l);l.time=0;l.prev=0;l.ready=false;
  l.canvas.width=l.canvas.height=1;
 }
 function material(l,t){
  const {ctx:c,W:w,H:h,photo:img}=l;
  c.clearRect(0,0,w,h);c.save();c.drawImage(img,0,0,w,h);
  c.globalCompositeOperation='source-in';
  const pos=-w*.52+1.96*w*step(t/2.15);
  const g=c.createLinearGradient(pos,0,pos+w*.39,h*.1);
  g.addColorStop(0,'#fff0');g.addColorStop(.39,'#fff6');g.addColorStop(.53,'#fffffff0');g.addColorStop(1,'#fff0');
  c.fillStyle=g;c.fillRect(0,0,w,h);c.restore()
 }
 function drawLayer(l){
  if(l.logo)material(l,l.time);
  else light(l.time*6.2/l.length,l)
 }
 function fit(l){
  if(!l.seen||!l.photo.naturalWidth||reduce.matches)return;
  const w=l.photo.offsetWidth,h=l.photo.offsetHeight;
  if(!w||!h)return;
  l.W=w;l.H=h;l.D=Math.min(devicePixelRatio,1.55,1700/w);
  l.canvas.width=w*l.D;l.canvas.height=h*l.D;
  l.ctx.setTransform(l.D,0,0,l.D,0,0);
  const [px,py]=getComputedStyle(l.photo).objectPosition.split(' ');
  l.u=parseFloat(px)/100;l.v=parseFloat(py)/100;
  l.ready=true;drawLayer(l);
  if(l.time<l.length){playing.add(l);schedule()}
 }
 function schedule(){
  if(!animator&&playing.size&&!document.hidden&&!reduce.matches)animator=requestAnimationFrame(animateLayers)
 }
 function animateLayers(now){
  animator=0;
  if(document.hidden||reduce.matches)return;
  for(const l of playing){
   if(!l.ready||now-l.prev<31)continue;
   if(l.prev)l.time=Math.min(l.length,l.time+Math.min(.09,(now-l.prev)*.001));
   l.prev=now;drawLayer(l);
   if(l.time>=l.length)playing.delete(l)
  }
  schedule()
 }
 const see=new IntersectionObserver(entries=>{
  for(const e of entries){
   const l=layers.get(e.target.matches(".choice")?e.target.querySelector("img"):e.target);
   if(!l)continue;
   if(e.intersectionRatio>=.12&&!l.seen){l.seen=true;if(!l.photo.complete)l.photo.loading='eager';fit(l)}
   else if(!e.isIntersecting&&l.seen){l.seen=false;finish(l)}
  }
 },{threshold:[0,.12]});
 choices.forEach((b,j)=>b.addEventListener('click',()=>{
  const img=panels[j].querySelector('img');
  img.loading='eager';
  const l=layers.get(img);
  if(l){l.time=l.prev=0;const rect=img.getBoundingClientRect();if(rect.bottom>0&&rect.top<innerHeight){l.seen=true;fit(l)}}
 }));
 const sizes=new ResizeObserver(entries=>entries.forEach(e=>{const l=layers.get(e.target);if(l)fit(l)}));
 all('main img:not(.still)').forEach(img=>{
  const kind=img.dataset.image,logo=kind==='mark'||kind==='lockup';
  const canvas=document.createElement('canvas');canvas.className='effects';canvas.setAttribute('aria-hidden','true');
  img.after(canvas);
  const l={kind,photo:img,canvas,ctx:canvas.getContext('2d'),logo,seen:false,time:0,prev:0,ready:false,length:logo?2.15:img.closest('.poster')?3.55:4.85};
  layers.set(img,l);see.observe(img.closest(".choice")||img);sizes.observe(img);
  img.addEventListener('load',()=>fit(l),{signal:controller.signal});
  function again(){if(l.seen&&!playing.has(l)&&!reduce.matches){l.time=l.prev=0;fit(l)}}
  for(const event of ['pointerenter','focusin'])img.parentElement.addEventListener(event,again,{signal:controller.signal})
 });
 reduce.addEventListener('change',()=>{for(const l of layers.values()){if(reduce.matches)finish(l);else fit(l)}},{signal:controller.signal});
 document.addEventListener('visibilitychange',()=>{playing.forEach(l=>l.prev=0);schedule()},{signal:controller.signal});
 function disposeLayers(){cancelAnimationFrame(animator);see.disconnect();sizes.disconnect();playing.clear();layers.clear()}
 const watch=new IntersectionObserver(rows=>{for(const e of rows)if(e.isIntersecting){
  if(e.target.classList.contains('sample'))play(runs.find(z=>!z.hidden));else e.target.classList.add('shown');
  watch.unobserve(e.target)
 }},{threshold:.16});
 all('.sample,.block>div:first-child,.poster span,.outro .split,article').forEach(el=>watch.observe(el));
 const steps=all('article'),links=all('.bar a').slice(0,-1),sections=links.map(a=>$(a.getAttribute('href'))),bar=$('.bar'),scene=$('.scene img');
 let disposed=false,idx=-1,tick=false;
 // Three-dimensional strands around the selected example.
 const dial=$('.instrument');
 let paint=()=>{},release=()=>{},example=0;
 if(dial){
  const wheel=dial.querySelector('canvas'),pen=wheel.getContext('2d'),read=$('.reading');
  const samples=ru?[
   [['Продажи','428 000 ₽','По отчёту'],['Касса','425 000 ₽','За ту же смену'],['Расхождение','3 000 ₽','Проверить возвраты']],
   [['Шаблон','10 дней','Срок оплаты'],['Проект','15 дней','Срок оплаты'],['Изменение','+5 дней','Решение за вами']],
   [['Обращения','18','За день'],['Ответы','15','За тот же день'],['Без ответа','3','Проверить очередь']]
  ]:[
   [['Sales report','AED 42,800','Daily sales'],['Till total','AED 42,500','Same shift'],['Difference','AED 300','Check refunds']],
   [['Template','10 days','Payment term'],['Draft','15 days','Payment term'],['Change','+5 days','Your approval']],
   [['Inquiries','18','Received today'],['Replies','15','Sent today'],['Waiting','3','Review inbox']]
  ];
  let w,h,dpr,raf,seen=false,prev=0,phase=0,target=0,force=0;
  function render(time){
   if(!seen)return;
   if(!reduce.matches)raf=requestAnimationFrame(render);
   if(time-prev<32&&!force)return;
   prev=time;force=0;
   phase+=reduce.matches?target-phase:(target-phase)*.09;
   const t=reduce.matches?0:time*.00048;
   const size=Math.min(w*.354,h*.354),turn=Math.PI*2;
   pen.clearRect(0,0,w,h);pen.save();pen.translate(w/2,h*.51);
   pen.globalCompositeOperation='lighter';
   const twist=t*.73+phase*1.8;
   for(let j=0;j<68;j++){
    const a=j*turn/68;
    pen.beginPath();
    for(let k=0;k<=192;k++){
     const u=k*turn/192, v=a+u*2+twist+.72*Math.sin(3*u-t+phase)+.85*Math.cos(a+2*u+t);
     const radius=size*(1+.146*Math.cos(v)+.083*Math.sin(4*u+t+a)+.06*Math.cos(3*u-t+phase));
     const z=size*.22*Math.sin(v),y=radius*Math.sin(u);
     const tilt=.34*Math.sin(t+phase),depth=1+(.27*(y*Math.sin(tilt)+z*Math.cos(tilt))/size);
     const X=radius*Math.cos(u)*depth,Y=(y*Math.cos(tilt)-z*Math.sin(tilt))*depth;
     pen.lineTo(X,Y)
    }
    pen.closePath();pen.lineWidth=j%9===0?1.15:.62;
    pen.strokeStyle=j%9===0?'#fff9ed93':'rgba(203,198,216,'+(.16+.11*Math.cos(a+t))+')';pen.stroke()
   }
   for(let k=0;k<430;k++){
    const angle=k*2.39996+t*(1+k%4)*.38+phase,r=size*(1.04+.62*((k*17%431)/431)**2+.11*Math.sin(angle*3+t));
    pen.fillStyle='rgba(245,241,235,'+(.38+.36*Math.sin(t*4+k))+')';
    const side=k%13===0?1.9:.88;pen.fillRect(Math.cos(angle)*r,Math.sin(angle)*r,side,side)
   }
   pen.restore();
  }
  function redraw(){cancelAnimationFrame(raf);force=1;render(performance.now())}
  const sizing=new ResizeObserver(()=>{w=wheel.clientWidth;h=wheel.clientHeight;dpr=Math.min(devicePixelRatio,2);wheel.width=w*dpr;wheel.height=h*dpr;pen.setTransform(dpr,0,0,dpr,0,0);redraw()});
  sizing.observe(wheel);
  const visible=new IntersectionObserver(([e])=>{seen=e.isIntersecting;redraw()});visible.observe(dial);
  syncReading=k=>{if(k===example)paint(idx)};
  paint=n=>{
   target=n;
   Array.from(read.children).forEach((el,k)=>el.textContent=k===1?readings[example][n]:k===2&&n===2&&readings[example][2].match(/^(0 |0$|AED 0)/)?(ru?'Совпадает':'Match'):example===0&&n===2&&k===2&&surplus?(ru?'Сверить продажи':'Check sales'):samples[example][n][k]);
   $('.advance span').textContent='0'+(n+1)+' / 03';
   read.classList.remove('swap');void read.offsetWidth;read.classList.add('swap');redraw()
  };
  all('.tabs button').forEach((b,j)=>b.addEventListener('click',()=>{example=j;paint(idx)}));
  function seek(j){
   if(innerHeight<=620){paint(j);idx=j;steps.forEach((el,i)=>el.classList.toggle('active',i===j));return}
   const pos=steps[j].getBoundingClientRect().top+scrollY;
   const line=focusLine();
   scrollTo({top:pos-line+24,behavior:reduce.matches?'instant':'smooth'});
  }
  $('.advance').onclick=()=>seek((idx+1)%3);
  steps.forEach((el,j)=>el.onclick=()=>seek(j));
  release=()=>{seen=false;cancelAnimationFrame(raf);visible.disconnect();sizing.disconnect()};
 }
 function focusLine(){
  if(dial&&innerWidth<=850&&innerHeight>620)return 54+$('.scene').offsetHeight+Math.max(60,(innerHeight-54-$('.scene').offsetHeight)*.38);
  return innerHeight*.5
 }
 function scrub(){
  tick=false;if(disposed)return;
  const k=Math.max(0,Math.min(1,-hero.getBoundingClientRect().top/hero.offsetHeight));
  if(!reduce.matches&&zoom!==1+k*.32){zoom=1+k*.32;photo.style.transform='scale('+zoom+')';if(active)still()}
  let n=0;steps.forEach((a,j)=>{if(a.getBoundingClientRect().top<focusLine())n=j});
  if(dial&&innerHeight<=620&&idx>=0)n=idx;
  if(idx!==n){steps.forEach((a,j)=>a.classList.toggle('active',j===n));idx=n;paint(n);if(scene&&!reduce.matches){scene.style.transform=scene.nextElementSibling.style.transform='scale('+(1+.09*n)+')'}}
  let current=-1;sections.forEach((el,j)=>{if(el.getBoundingClientRect().top<innerHeight*.43)current=j});
  links.forEach((a,j)=>a.classList.toggle('active',j===current));
  bar.style.setProperty('--progress',100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%');
 }
 on('resize',scrub);on('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(scrub)}});scrub();
 destroy=()=>{disposed=true;disposeLayers();release();controller.abort();active=false;cancelAnimationFrame(frame);splash.disconnect();watch.disconnect();ro.disconnect()};
}
if(off)route();else if($('main').dataset.slug==='index'&&['#demo','#process','#price','#faq'].includes(location.hash)){
 location.replace('agents.html'+location.hash)
}else if($('main').dataset.slug==='index'&& (ru?['agents','security','rezident','uchti']:['agents','security','resident']).includes(location.hash.slice(1))){
 location.replace(location.hash.slice(1)+'.html');
}else{
 start();try{if(Date.now()-Number(sessionStorage.getItem('al-transition'))<4000)reveal();sessionStorage.removeItem('al-transition')}catch{}
}
