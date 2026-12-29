'use strict';
const staff = [
 [
  {
   "name": "Добрычев Денис Александрович",
   "role": "Главный врач, стоматолог-ортопед, хирург-имплантолог",
   "since": "2001",
   "link": "https://oskar-med.ru/dobrichev",
   "img": "doc-1"
  },
  {
   "name": "Алёшина Яна Юрьевна",
   "role": "Стоматолог-ортодонт",
   "since": "2014",
   "link": "https://oskar-med.ru/aleshina",
   "img": "doc-2"
  },
  {
   "name": "Бондаренко Юлия Александровна",
   "role": "Детский стоматолог",
   "since": "2010",
   "link": "https://oskar-med.ru/bondarenko",
   "img": "doc-3"
  },
  {
   "name": "Деркаченко Екатерина Павловна",
   "role": "Стоматолог-терапевт",
   "since": "2009",
   "link": "https://oskar-med.ru/derkachenko",
   "img": "doc-4"
  },
  {
   "name": "Саломова Ольга Александровна",
   "role": "Стоматолог-ортодонт",
   "since": "2020",
   "link": "https://oskar-med.ru/solomova",
   "img": "doc-5"
  },
  {
   "name": "Рыковская Тамара Анатольевна",
   "role": "Стоматологический гигиенист",
   "since": "2023",
   "link": "https://oskar-med.ru/rykovskaya",
   "img": "doc-6"
  },
  {
   "name": "Яценко Анастасия Сергеевна",
   "role": "Стоматолог-терапевт",
   "since": "2016",
   "link": "https://oskar-med.ru/yacenko",
   "img": "doc-7"
  },
  {
   "name": "Харина Селена Борисовна",
   "role": "Стоматолог-терапевт, хирург",
   "since": "1993",
   "link": "https://oskar-med.ru/harina",
   "img": "doc-8"
  },
  {
   "name": "Чернорай Анна Михайловна",
   "role": "Стоматолог общей практики",
   "since": "2021",
   "link": "https://oskar-med.ru/chernoray",
   "img": "doc-9"
  }
 ],
 [
  {
   "name": "Калинина Юлия Андреевна",
   "role": "Ассистент",
   "img": "assist-1"
  },
  {
   "name": "Касумова Суджаят",
   "role": "Ассистент",
   "img": "assist-2"
  },
  {
   "name": "Семёнов Михаил Денисович",
   "role": "Ассистент",
   "img": "assist-3"
  },
  {
   "name": "Добрычев Михаил Денисович",
   "role": "Ассистент",
   "img": "assist-4"
  },
  {
   "name": "Септо Людмила Викторовна",
   "role": "Медицинская сестра ЦСО",
   "img": "assist-5"
  },
  {
   "name": "Мажуга Дарья Александровна",
   "role": "Ассистент",
   "img": "assist-6"
  }
 ]
];
const services = [
 ['Имплантация','Восстановление зуба с помощью импланта и коронки. На консультации врач обсудит с вами план лечения, сроки и выбор системы.','implant'],
 ['Лечение зубов','Осмотр, диагностика и лечение кариеса. Если нужно лечение каналов, в клинике используют дентальный микроскоп.','lechenie'],
 ['Ортодонтия','Исправление прикуса и выравнивание зубов. Врач объяснит, как проходит лечение и какой вариант подойдёт вам или вашему ребёнку.','prikus'],
 ['Протезирование','Восстановление формы зубов и жевательной функции. На консультации ортопед расскажет о подходящих конструкциях и материалах.','protez'],
 ['Детская стоматология','Знакомство с врачом, профилактика, лечение молочных и постоянных зубов. Администратор подскажет, как подготовить ребёнка к первому посещению.','detstvo'],
 ['Профессиональная гигиена','Удаление налёта и зубного камня. Гигиенист поможет подобрать средства для ежедневного ухода за зубами.','gigiena'],
 ['Хирургия','Консультация стоматолога-хирурга и удаление зубов, в том числе зубов мудрости.','udalenie-zubov'],
 ['Коронки','Подбор коронки с учётом формы, оттенка зубов и пожеланий пациента.','koronki']
];
const branches=[
 {street:'ул. Кола Бельды, 1',phone:'79141580321',shown:'+7 (914) 158-03-21'},
 {street:'ул. Советская, 32',phone:'79141580266',shown:'+7 (914) 158-02-66'}
];
const $=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const mod=(n,length)=>((n%length)+length)%length;
const dialog=$('#detail'), panel=$('#panel');
const menu=$('#nav'), burger=$('.burger');
function setMenu(visible){
 menu.classList.toggle('open',visible);
 burger.setAttribute('aria-expanded',String(visible));
 burger.setAttribute('aria-label',visible?'Закрыть меню':'Открыть меню');
}
burger.onclick=()=>setMenu(!menu.classList.contains('open'));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape' && menu.classList.contains('open')){setMenu(false);burger.focus()}
});
document.addEventListener('click',e=>{
 if(!burger.contains(e.target))setMenu(false);
});
const setShadow=()=>$('#header').classList.toggle('shadow',window.scrollY>5);
window.addEventListener('scroll',setShadow,{passive:true});
setShadow();
function show(html){
 panel.innerHTML=html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
 $('.close').focus({preventScroll:true});
}
dialog.addEventListener('click',e=>{
 if(e.target===dialog || e.target.closest('[data-close]'))dialog.close();
});
function book(choice='',which=0){
 show('<h2 id="detailTitle">Запись на приём</h2>'+
 (choice?'<p class="selection">'+choice+'</p>':'')+
 '<fieldset><legend>Какой филиал вам удобнее?</legend>'+
 branches.map((b,i)=>'<label><input type="radio" name="branch" value="'+i+'" '+(which===i?'checked':'')+'>'+b.street+'</label>').join('')+
 '</fieldset><div class="dialogBtns"><a class="btn" target="_blank" rel="noopener" id="chat">'+icon('bubble')+'Написать в WhatsApp</a><a class="btn outline" id="ring"></a></div>'+
 '<small>Откроется чат с клиникой. Сообщение можно изменить до отправки. Дату и время подтвердит администратор.</small>');
 function update(){
  const b=branches[Number($('#panel input:checked').value)];
  const text='Здравствуйте! Хочу записаться на приём в «ОскарМед» ('+b.street+').'+(choice?'\n'+choice+'.':'')+'\nПодскажите, пожалуйста, ближайшее свободное время.';
  $('#chat').href='https://wa.me/'+b.phone+'?text='+encodeURIComponent(text);
  $('#ring').href='tel:+'+b.phone;
  $('#ring').innerHTML=icon('phone')+b.shown;
 }
 all('#panel input').forEach(el=>el.onchange=update);
 update();
}
function service(i){
 const [title,desc,url]=services[i];
 show((i<4?'<div class="detailVisual" data-service="'+i+'"><span class="object"></span></div>':'')+
  '<h2 id="detailTitle">'+title+'</h2><p>'+desc+'</p><div class="dialogBtns"><button class="btn" data-book="'+title+'">'+icon('cal')+'Записаться на приём</button>'+
  (i===0?'<a class="inline" href="#prices" data-close>Сравнить цены</a>':'<a class="inline" href="https://oskar-med.ru/'+url+'" target="_blank" rel="noopener">Подробнее об услуге</a>')+'</div>');
}
$('#extra').innerHTML=services.slice(4).map(([name],i)=>'<button data-service="'+(i+4)+'">'+name+icon('plus')+'</button>').join('');
$('.expand').onclick=e=>{
 const open=$('#extra').hidden;
 $('#extra').hidden=!open;
 e.currentTarget.setAttribute('aria-expanded',String(open));
 $('.expand span').textContent=open?'Свернуть':'Все услуги';
};
$('#addresses').innerHTML=branches.map((b,i)=>{
 const map='https://yandex.ru/maps/?text='+encodeURIComponent('Хабаровск, '+b.street+', стоматология ОскарМед');
 return '<article class="branch"><h3>'+b.street+'</h3><p><a href="tel:+'+b.phone+'">'+icon('phone')+b.shown+'</a><a target="_blank" rel="noopener" href="https://wa.me/'+b.phone+'">'+icon('bubble')+'WhatsApp</a></p><div class="branchBtns"><button class="btn" data-book data-branch="'+i+'">Записаться</button><a class="link" href="'+map+'" target="_blank" rel="noopener">'+icon('map')+'Открыть карту</a></div></article>';
}).join('');
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-book],button[data-service]');
 if(!action)return;
 if(action.hasAttribute('data-book'))book(action.dataset.book,Number(action.dataset.branch||0));
 else service(Number(action.dataset.service));
});

// Five positions on the arc, with an independent selection for each group.
const stage=$('.stage'),strip=$('.portraits'),bio=$('.teamBio'),dots=$('.teamDots');
let group=0, selected=[0,0], cards=[], indicators=[];
const current=()=>staff[group][selected[group]];
const isMobile=matchMedia('(max-width:730px)');
function profile(){
 const p=current();
 show('<img src="media/'+p.img+'.webp" class="headshot" alt=""><h2 id="detailTitle">'+p.name+'</h2><p>'+p.role+(p.since?' · Опыт с '+p.since+' года':'')+'</p>'+
 '<div class="dialogBtns">'+(group===0?'<button class="btn" data-book="Врач — '+p.name+'">Записаться к врачу</button><a class="inline" target="_blank" rel="noopener" href="'+p.link+'">Подробнее о враче</a>':'<button class="btn" data-close>Вернуться к команде</button>')+'</div>');
}
function showPerson(index,animate=true){
 const len=staff[group].length;
 const active=selected[group]=mod(index,len);
 const p=current(),parts=p.name.split(' ');
 cards.forEach((card,i)=>{
  let delta=mod(i-active,len);
  if(delta>len/2)delta-=len;
  const place=Math.max(-3,Math.min(3,delta));
  const visible=Math.abs(delta)<=(isMobile.matches?0:2);
  if(Math.abs(place-Number(card.dataset.pos))>4) {
   card.style.transition='none';
   card.dataset.pos=String(place);
   void card.offsetWidth;
   card.style.transition='';
  }
  card.dataset.pos=String(place);
  card.tabIndex=visible?0:-1;
  card.setAttribute('aria-hidden',String(!visible));
  card.setAttribute('aria-label',(delta===0?'Открыть карточку. ':'Выбрать. ')+staff[group][i].name);
  if(visible)card.querySelector('img').loading='eager';
  indicators[i].setAttribute('aria-pressed',String(i===active));
 });
 bio.innerHTML='<h3><em>'+parts.shift()+'</em> '+parts.join(' ')+'</h3><p>'+p.role+(p.since?'<span>Опыт с '+p.since+' года</span>':'')+'</p>'+
 (group===0?'<div class="bioBtns"><button class="btn" data-book="Врач — '+p.name+'">Записаться к врачу</button><a class="inline" href="'+p.link+'" target="_blank" rel="noopener">О враче</a></div>':'');
 if(animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  bio.animate([{opacity:.3,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'ease-out'});
}
function initGroup(g){
 group=g;
 strip.classList.add('prep');
 all('[data-group]').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===g)));
 strip.replaceChildren();dots.replaceChildren();cards=[];indicators=[];
 staff[g].forEach((p,i)=>{
  const card=document.createElement('button');
  card.className='person';
  card.innerHTML='<img width="600" height="800" draggable="false" loading="lazy" src="media/'+p.img+'.webp" alt="">';
  card.onclick=()=>i===selected[group]?profile():showPerson(i);
  cards.push(card);strip.append(card);
  const dot=document.createElement('button');
  dot.setAttribute('aria-label',p.name);
  dot.onclick=()=>showPerson(i);
  dots.append(dot);indicators.push(dot);
 });
 showPerson(selected[g],false);
 void strip.offsetWidth;
 strip.classList.remove('prep');
}
const turn=n=>showPerson(selected[group]+n);
all('[data-group]').forEach(el=>el.onclick=()=>initGroup(Number(el.dataset.group)));
all('[data-turn]').forEach(el=>el.onclick=()=>turn(Number(el.dataset.turn)));
isMobile.addEventListener('change',()=>showPerson(selected[group],false));
initGroup(0);
function enableGestures(node,change){
 let start,blockClick=false;
 node.addEventListener('pointerdown',e=>{
  blockClick=false;
  if(!e.isPrimary || e.button!==0 || e.target.closest('.circle'))return;
  start={x:e.clientX,y:e.clientY,id:e.pointerId};
  if(e.target.setPointerCapture)e.target.setPointerCapture(e.pointerId);
 });
 node.addEventListener('pointercancel',()=>start=null);
 node.addEventListener('pointerup',e=>{
  if(!start||start.id!==e.pointerId)return;
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  start=null;
  if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.25){
   change(dx<0?1:-1);
   blockClick=true;
   setTimeout(()=>blockClick=false,250);
  }
 });
 node.addEventListener('click',e=>{if(blockClick){e.preventDefault();e.stopImmediatePropagation();blockClick=false}},true);
 node.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();change(e.key==='ArrowRight'?1:-1);
   if(node===stage && e.target.closest('.person'))cards[selected[group]].focus({preventScroll:true});
  }
 });
}
enableGestures(stage,turn);
const photos=[[27,'Команда клиники'],[24,'Ресепшен'],[26,'Зона ожидания'],[25,'Кабинет врача'],[30,'Дентальный микроскоп']];
let slideIndex=0;
function slide(n){
 slideIndex=mod(slideIndex+n,photos.length);
 const [id,title]=photos[slideIndex];
 const photo=$('#scene');
 photo.src='media/clinic-'+id+'.webp';
 photo.alt=title;$('#caption').textContent=title;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)photo.animate([{opacity:.45},{opacity:1}],{duration:300});
}
$('#scene').draggable=false;
all('[data-photo]').forEach(btn=>btn.onclick=()=>slide(Number(btn.dataset.photo)));
enableGestures($('.gallery'),slide);

