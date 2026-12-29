'use strict';
const pictures=Object.fromEntries(['doc','assist','clinic'].flatMap((prefix,i)=>{
 const ids=[[1,2,3,4,5,6,7,8,9],[1,2,3,4,5,6],[24,25,26,27,30]][i];
 return ids.map(n=>[prefix+'-'+n,'media/'+prefix+'-'+n+'.webp']);
}));

const origPics={...pictures};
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
// Initial portrait framing, independently adjustable in the local demo editor.
const framing=[
 [[116,48,5],[107,58,4],[109,50,5],[110,49,6],[164,72,3],[140,52,15],[110,49,6],[123,48,14],[110,56,4]],
 [[163,65,33],[162,61,37],[144,57,20],[119,53,11],[121,48,16],[195,67,30]]
];
staff.forEach((group,i)=>group.forEach((p,j)=>{
 [p.base,p.cx,p.cy]=framing[i][j];
 p.scale=p.base;
}));
function portraitStyle(person,scale=person.scale,src=pictures[person.img]){
 const origin=src===origPics[person.img]?person.cx+'% '+person.cy+'%':'50% 28%';
 return 'scale:'+scale/100+';transform-origin:'+origin;
}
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
// Make a request with the visitor's preferred time. This demo never reserves a slot.
const opening=[
 {days:[1,2,3,4,5,6],short:'Пн–сб',lat:48.53191,lon:135.08739},
 {days:[2,4],short:'Вт и чт',lat:48.487988,lon:135.053395}
];
const clinicDay=new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Vladivostok',day:'numeric',month:'long',weekday:'short'});
const clinicClock=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Vladivostok',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function book(choice='',which=0){
 show('<div class="booking"><h2 id="detailTitle">Запись на приём</h2>'+
 (choice?'<p class="selection">'+choice+'</p>':'')+
 '<fieldset><legend>Выберите филиал</legend>'+
 branches.map((b,i)=>'<label><input type="radio" name="branch" value="'+i+'" '+(which===i?'checked':'')+'><span>'+b.street+'<small>'+opening[i].short+' · 09:00–20:00</small></span></label>').join('')+
 '</fieldset><div class="preferences"><label class="picker">Желаемая дата<select id="visitDay"></select></label>'+
 '<label class="picker">Время в Хабаровске<select id="visitTime"></select></label></div>'+
 '<small class="visitNotice">Это пожелания к записи. Администратор проверит расписание и подтвердит время в чате.</small>'+
 '<div class="dialogBtns"><a class="btn" target="_blank" rel="noopener noreferrer" id="chat">'+icon('bubble')+'Продолжить в WhatsApp</a><a class="inline" id="ring"></a></div>'+
 '<small class="destination">Откроется чат клиники с готовым текстом. Сообщение отправляете вы.</small></div>');
 const date=$('#visitDay'),time=$('#visitTime');
 const selectedBranch=()=>Number($('.booking input:checked').value);
 const now=Object.fromEntries(clinicClock.formatToParts(new Date()).map(p=>[p.type,+p.value]));
 const midnight=Date.UTC(now.year,now.month-1,now.day);
 function updateLink(){
  const b=branches[selectedBranch()];
  const day=date.value?date.selectedOptions[0].textContent.split(', ').pop():'в ближайший рабочий день';
  const when=day+(time.value?' в '+time.value:' в любое время');
  const text='Здравствуйте! Хочу записаться на приём в «ОскарМед» ('+b.street+').'+(choice?'\n'+choice+'.':'')+'\nМне удобно '+when+'. Подскажите, пожалуйста, есть ли запись?';
  $('#chat').href='https://wa.me/'+b.phone+'?text='+encodeURIComponent(text);
  $('#ring').href='tel:+74212260590';
  $('#ring').innerHTML=icon('phone')+'Позвонить в клинику';
 }
 function updateTimes(){
  const old=time.value;
  time.replaceChildren(new Option('Любое',''));
  const earliest=date.value==='0'?Math.max(9,now.hour+1):9;
  for(let n=earliest;n<20;n++){
   const h=String(n).padStart(2,'0')+':00';
   time.add(new Option(h,h));
  }
  if([...time.options].some(o=>o.value===old))time.value=old;
  updateLink();
 }
 function updateDays(){
  const old=date.value;
  date.replaceChildren(new Option('Ближайшая',''));
  for(let n=0;n<45;n++){
   const d=new Date(midnight+n*86400000);
   if(!opening[selectedBranch()].days.includes(d.getUTCDay())||(n===0&&now.hour>=19))continue;
   date.add(new Option(clinicDay.format(d),String(n)));
  }
  if([...date.options].some(o=>o.value===old))date.value=old;
  else time.value='';
  updateTimes();
 }
 all('.booking input[name=branch]').forEach(el=>el.onchange=updateDays);
 date.onchange=updateTimes;time.onchange=updateLink;
 updateDays();
}
function service(i){
 const [title,desc,url]=services[i];
 show((i<4?'<div class="detailVisual" data-service="'+i+'"><span class="object"></span></div>':'')+
  '<h2 id="detailTitle">'+title+'</h2><p>'+desc+'</p><div class="dialogBtns"><button class="btn" data-book="'+title+'">'+icon('cal')+'Записаться на приём</button>'+
  (i===5?'<a class="inline" href="#prices" data-close data-calc="1">Рассчитать стоимость</a>':i===0?'<a class="inline" href="#prices" data-close data-calc="0">Сравнить цены</a>':'<a class="inline" href="https://oskar-med.ru/'+url+'" target="_blank" rel="noopener">Подробнее об услуге</a>')+'</div>');
 suggestDoctors(i);
}
$('#extra').innerHTML=services.slice(4).map(([name],i)=>'<button data-service="'+(i+4)+'">'+name+icon('plus')+'</button>').join('');
$('.expand').onclick=e=>{
 const open=$('#extra').hidden;
 $('#extra').hidden=!open;
 e.currentTarget.setAttribute('aria-expanded',String(open));
 $('.expand span').textContent=open?'Свернуть':'Все услуги';
};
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
 show('<div class="portraitMask"><img style="'+portraitStyle(p)+'" src="'+pictures[p.img]+'" class="headshot" alt=""></div><h2 id="detailTitle">'+p.name+'</h2><p>'+p.role+(p.since?' · Опыт с '+p.since+' года':'')+'</p>'+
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
  card.innerHTML='<img width="600" height="800" draggable="false" loading="lazy" style="'+portraitStyle(p)+'" src="'+pictures[p.img]+'" alt="">';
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
 photo.src=pictures['clinic-'+id];
 photo.alt=title;syncGallery();$('#caption').textContent=title;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)photo.animate([{opacity:.45},{opacity:1}],{duration:300});
}
$('#scene').draggable=false;
all('[data-photo]').forEach(btn=>btn.onclick=()=>slide(Number(btn.dataset.photo)));
enableGestures($('.gallery'),slide);


// Local demonstration: changes stay in this document until the page is reloaded.

const staffFor=[[0],[3,6,7],[1,4],[0],[2],[5],[0,7],[0]];
function suggestDoctors(index){
 const later=$('#panel .dialogBtns');
 const box=document.createElement('div');
 box.className='recommend';
 box.innerHTML='<strong>'+(staffFor[index].length>1?'Выберите специалиста':'Приём ведёт')+'</strong>';
 for (let j of staffFor[index]){
  const p=staff[0][j];
  const el=document.createElement('button');
  el.innerHTML='<img class="miniDoc" alt="" src="'+pictures[p.img]+'"><span>'+p.name+'<small>'+p.role+'</small></span>'+icon('next');
  el.onclick=()=>{
   dialog.close();selected[0]=j;initGroup(0);
   $('#team').scrollIntoView({block:'start'});
   stage.focus({preventScroll:true});
  };
  box.append(el);
 }
 later.before(box);
}
const edits={};
const docTemplates=['Договор на оказание платных услуг','Выписка об аккредитации'];
const hints=['Договор.pdf','Выписка.pdf'];
const examples=['Договор_2027.pdf','Выписка_2027.pdf'];
let editorMode=0;
function showEditor(mode=0,member=current()){
 editorMode=mode;
 const allStaff=staff.flat();
 const portrait=mode===0;
 const index=mode-1;
 const key=mode===1?'contract':'cert-'+member.img;
 const hasMember=mode!==1;
 const previous=edits[key];
 const name=portrait?'Карточка сотрудника':docTemplates[index];
 const optionList=allStaff;

 const personSelect=hasMember?'<label class="picker">Сотрудник<select id="chooseMember">'+optionList.map((p,i)=>'<option value="'+i+'" '+(member===p?'selected':'')+'>'+p.name+'</option>').join('')+'</select></label>':'';
 let pending=portrait?pictures[member.img]:null;
 let pendingFile;
 const mock=portrait?
 '<div class="editPhoto"><div class="crop"><img alt="Предпросмотр портрета" id="editingPortrait" src="'+pending+'"></div><div><b>'+member.name+'</b><p>'+member.role+'</p><button class="link browse">Заменить фото</button><label class="cropper">Масштаб<input id="zoom" type="range" min="100" max="255" value="'+(member.scale||100)+'"></label></div></div>':
 '<div class="docScreen"><div class="docLine"><i>PDF</i><div><span>Текущий файл</span><strong id="existingFile"></strong></div></div><div class="uploadLine"><button class="browse">Выбрать PDF</button><button id="sampleFile">Взять пример</button></div><strong id="nextFile" aria-live="polite"></strong></div>';
 show('<div class="adminSample"><span class="demoNote">Демо для клиники</span><h2 id="detailTitle">Управление сайтом</h2><div class="editTabs">'+['Фото','Договор','Аккредитация'].map((t,i)=>'<button data-mode="'+i+'" aria-pressed="'+(i===mode)+'">'+t+'</button>').join('')+'</div><h3>'+name+'</h3>'+personSelect+mock+
 '<input id="tryFile" type="file" hidden accept="'+(portrait?'image/png,image/jpeg,image/webp':'application/pdf')+'"><small id="issue" role="alert" hidden></small>'+
 '<div class="editControls"><button class="btn" id="applyEdit">'+(portrait?'Показать на сайте':'Обновить документ')+'</button><button class="link" id="restore">Сбросить</button></div><small>Пробная правка видна только вам до перезагрузки. Файлы остаются на вашем устройстве.</small></div>');
 all('[data-mode]').forEach(x=>x.onclick=()=>showEditor(Number(x.dataset.mode),member));
 if(hasMember)$('#chooseMember').onchange=e=>showEditor(mode,optionList[e.target.value]);
 const apply=$('#applyEdit'),upload=$('#tryFile'),issue=$('#issue');
 $('.browse').onclick=()=>upload.click();
 if(portrait){
  const pic=$('#editingPortrait'), zoom=$('#zoom');
  zoom.oninput=()=>pic.style.cssText=portraitStyle(member,Number(zoom.value),pending);
  zoom.oninput();
 }else{
  $('#existingFile').textContent=previous?.name||hints[index];
  apply.disabled=true;
  $('#sampleFile').onclick=()=>useFile({name:examples[index],mock:true});
 }
 function useFile(file){
  pendingFile=file;
  $('#nextFile').textContent='Новая версия · '+file.name;
  apply.disabled=false;issue.hidden=true;
 }
 upload.onchange=async()=>{
  const f=upload.files[0];if(!f)return;
  issue.hidden=true;
  const fail=msg=>{issue.textContent=msg;issue.hidden=false;upload.value=''};
  if(f.size>12*1024*1024)return fail('Выберите файл меньше 12 МБ.');
  if(!portrait){
   const sig=await f.slice(0,5).text(); if(!upload.isConnected)return; if(sig!=='%PDF-')return fail('Нужен документ в формате PDF.');
   useFile(f);return;
  }
  if(!['image/jpeg','image/webp','image/png'].includes(f.type))return fail('Выберите фото JPG, PNG или WebP.');
  let img=new Image(),url=URL.createObjectURL(f);img.src=url;
  try{await img.decode()}catch{URL.revokeObjectURL(url);return fail('Не удалось открыть фото. Выберите другой файл.')}
  if(!upload.isConnected){URL.revokeObjectURL(url);return}
  pending=url;$('#editingPortrait').src=url;$('#zoom').value=100;$('#zoom').oninput();
 };
 function refreshTeam(){
  const grp=staff[0].includes(member)?0:1;
  selected[grp]=staff[grp].indexOf(member);
  all('[data-avatar]').forEach(x=>x.src=pictures[x.dataset.avatar]);
  initGroup(grp);
 }
 $('#restore').onclick=()=>{
  if(portrait){pictures[member.img]=origPics[member.img];member.scale=member.base;refreshTeam()}
  else {delete edits[key];paintFiles()}
  showEditor(mode,member);
 };
 apply.onclick=()=>{
  if(portrait){
   member.scale=Number($('#zoom').value);pictures[member.img]=pending;
   refreshTeam();dialog.close();$('#team').scrollIntoView();return;
  }
  if(!pendingFile)return;
  edits[key]={name:pendingFile.name,owner:member,mode,title:name,href:pendingFile.mock?null:URL.createObjectURL(pendingFile)};
  paintFiles();dialog.close();$('#demoFiles').scrollIntoView({block:'center'});
 };
}
function paintFiles(){
 const zone=$('#demoFiles');
 zone.replaceChildren();zone.hidden=!Object.keys(edits).length;
 if(zone.hidden)return;
 zone.innerHTML='<span class="demoNote">Предпросмотр</span><h2>Документы</h2>';
 Object.values(edits).forEach(item=>{
  const card=document.createElement('div');card.className='fileRow';
  const info=document.createElement('div');
  const title=document.createElement('b');
  title.textContent=item.title+(item.mode===2?' · '+item.owner.name:'');
  const sub=document.createElement(item.href?'a':'span');
  if(item.href){sub.href=item.href;sub.download=item.name;sub.textContent='Скачать · '+item.name}
  else sub.textContent='Пример · '+item.name;
  const edit=document.createElement('button');edit.className='link';edit.textContent='Изменить';edit.onclick=()=>showEditor(item.mode,item.owner);
  info.append(title,sub);card.append(info,edit);zone.append(card);
 });
}
$('.openPanel').onclick=()=>showEditor(editorMode);
$('#demoEdit').onclick=()=>showEditor(0);
const tray=$('.miniGallery');
photos.forEach(([id,title],n)=>{
 const el=document.createElement('button');
 el.innerHTML='<img alt="" src="'+pictures['clinic-'+id]+'">';
 el.setAttribute('aria-label',title);
 el.onclick=()=>slide(n-slideIndex);
 tray.append(el);
});
function syncGallery(){
 all('.miniGallery button').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===slideIndex)));
 if(dialog.open && $('#fullClinic')){
  $('#fullClinic').src=pictures['clinic-'+photos[slideIndex][0]];
  $('#fullClinic').alt=photos[slideIndex][1];
  $('#detailTitle').textContent=photos[slideIndex][1];
  $('.photoCount').textContent=(slideIndex+1)+' / '+photos.length;
 }
}
syncGallery();
$('.zoomPhoto').onclick=()=>{
 show('<div class="fullAlbum"><img id="fullClinic" alt=""><div class="albumBar"><div><span class="photoCount"></span><h2 id="detailTitle" aria-live="polite"></h2></div><button class="circle showPrev" aria-label="Предыдущее фото">'+icon('prev')+'</button><button class="circle showNext" aria-label="Следующее фото">'+icon('next')+'</button></div></div>');
 $('.showPrev').onclick=()=>slide(-1);
 $('.showNext').onclick=()=>slide(1);
 enableGestures($('.fullAlbum'),slide);
 syncGallery();
};
$('#scene').onclick=()=>$('.zoomPhoto').click();


// An aligned 3D diagram, independent of patient data.
const model=$('#teethCompare'),reveal=$('#reveal'),after=$('.afterImage');
const stageNames=['До установки импланта','Опора под коронку','Коронка на импланте','Сравнение до и после'];
function drawReveal(){
 model.style.setProperty('--divide',reveal.value+'%');
 reveal.setAttribute('aria-valuetext','До — '+reveal.value+'%, после — '+(100-reveal.value)+'%');
}
function modelState(i){
 all('[data-step]').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)));
 const split=i===3;
 model.classList.toggle('still',!split);
 reveal.disabled=!split;
 after.src='media/'+(i===1?'abutment':'after')+'.webp';
 after.alt=i===1?'Модель опоры на импланте':'Модель с коронкой на импланте';
 after.hidden=i===0;
 $('.beforeImage').hidden=i===1||i===2;
 $('#modelHint').textContent='3D-модель имплантации. '+(split?'Двигайте ползунок, чтобы сравнить два состояния.':stageNames[i]+'.');
 if(split){reveal.value=45;drawReveal()}
}
reveal.oninput=drawReveal;
all('[data-step]').forEach((b,i)=>b.onclick=()=>modelState(i));
modelState(3);

// Prices for the illustrated options. Extended price lists are linked next to the estimate.
const options=[
 {label:'Имплантация',intro:'Один имплант с коронкой из диоксида циркония',page:'implant',list:[
  ['NeoDent',65000,'Бразилия · Отсроченная нагрузка'],
  ['Osstem',75000,'Южная Корея · Отсроченная нагрузка'],
  ['Straumann',88000,'Швейцария · Моментальная нагрузка']
 ]},
 {label:'Гигиена',intro:'Профессиональная гигиена всей полости рта',page:'uslugi',list:[
  ['Через 6 месяцев',4000,'Между процедурами прошло полгода'],
  ['Более 6 месяцев',6000,'После перерыва больше полугода'],
  ['С брекетами',7000,'Во время лечения или после снятия брекетов']
 ]},
 {label:'Отбеливание',intro:'Зона улыбки на обеих челюстях',page:'uslugi',list:[
  ['Opalescence',20000,'Профессиональное отбеливание'],
  ['ZOOM 4',30000,'Аппаратное отбеливание'],
  ['ZOOM 4 + гигиена',36000,'Комплекс из двух процедур']
 ]}
];
const money=amount=>amount.toLocaleString('ru-RU')+' ₽';
let kind=0,qty=1,showAll=false;
const serviceChoice=[0,0,0];
const compare=$('.compare'),systems=$('#systems');
function updateTotal(){
 const line=options[kind].list[serviceChoice[kind]],n=kind===0?qty:1;
 $('#quantity').textContent=n;
 $('#subtract').disabled=n===1;$('#add').disabled=n>=12;
 $('#sum').textContent=money(line[1]*n);
 $('#discuss').onclick=()=>book('Интересует услуга «'+options[kind].label+'» ('+line[0]+(kind===0?', количество — '+n:'')+'). Предварительный расчёт на сайте — '+money(line[1]*n));
}
function selectItem(i){
 serviceChoice[kind]=i;
 all('#systems button').forEach((btn,k)=>btn.setAttribute('aria-pressed',String(k===i)));
 updateTotal();
}
function renderCalculator(i){
 kind=i;
 all('[data-kind]').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===kind)));
 const cat=options[kind];
 $('#unitDetails').textContent=cat.intro;
 $('#priceSource').href='https://oskar-med.ru/'+cat.page;
 $('.countWrap').hidden=kind!==0;
 $('.treatmentModel').hidden=kind!==0;
 $('.consultPhoto').hidden=kind===0;
 systems.innerHTML=cat.list.map(([label,price,details])=>'<button><span><b>'+label+'</b><small>'+details+'</small></span><strong>'+money(price)+'</strong></button>').join('');
 all('#systems button').forEach((btn,k)=>btn.onclick=()=>selectItem(k));
 selectItem(serviceChoice[i]);
}
compare.onclick=()=>{
 showAll=!showAll;
 compare.setAttribute('aria-expanded',String(showAll));
 compare.textContent=showAll?'Скрыть подробности':'Сравнить все варианты';
 systems.classList.toggle('expanded',showAll);
};
all('[data-kind]').forEach((el,i)=>el.onclick=()=>renderCalculator(i));
document.addEventListener('click',e=>{
 const go=e.target.closest('a[data-calc]');
 if(go)renderCalculator(Number(go.dataset.calc));
});
$('#add').onclick=()=>{qty=Math.min(qty+1,12);updateTotal()};
$('#subtract').onclick=()=>{qty=Math.max(qty-1,1);updateTotal()};
renderCalculator(0);

// Faithful summaries, without patient names or photographs.
const patientNotes=[
 [0,7,'7 ноября 2026','Внимание к деталям','Приём начался точно в назначенное время. Пациентка отметила, как слаженно работали врач и медсестра.'],
 [1,0,'22 сентября 2026','Десять лет всей семьёй','Семья посещает клинику уже десять лет. Особенно ценят работу Дениса Александровича и уютные зоны ожидания с аквариумами.'],
 [1,1,'15 января 2026','На приёме с дочкой','Врач заранее объясняла каждый шаг и отвечала на вопросы. Девочке предложили самой выбрать мультфильм на время приёма.']
];
const reviewsUrl=['79604-stomatologiya-oskarmed-na-kola-beldy','38742-klinika-oskar'];
$('.reviewList').innerHTML=patientNotes.map(([b,id,date,title,body])=>{
 const p=staff[0][id];
 const url='https://prodoctorov.ru/habarovsk/lpu/'+reviewsUrl[b]+'/otzivi/';
 return '<article><div class="ratingRow"><span aria-label="5 из 5">★★★★★</span>'+date+'</div><h3>'+title+'</h3><p>'+body+'</p><button class="noteDoctor" data-person="'+id+'"><img src="'+pictures[p.img]+'" data-avatar="'+p.img+'" alt="" loading="lazy"><span>'+p.name+'<small>'+branches[b].street+'</small></span>'+icon('next')+'</button><a href="'+url+'" rel="noopener noreferrer" target="_blank">Отзывы на ПроДокторов <span aria-hidden="true">↗</span></a></article>';
}).join('');
all('[data-person]').forEach(el=>el.onclick=()=>{
 selected[0]=Number(el.dataset.person);initGroup(0);$('#team').scrollIntoView();stage.focus({preventScroll:true});
});

// Self-hosted vector map with two fixed locations. No geolocation request.
const mapHolder=$('.locationMap'), mapLayer=$('.panMap'), markers=all('.mapPin');
$('#addresses').innerHTML=branches.map((b,i)=>{
 const o=opening[i],route='https://yandex.ru/maps/?rtext=~'+o.lat+'%2C'+o.lon+'&rtt=auto';
 return '<article class="branch"><button class="focusBranch" aria-pressed="false"><span>'+(i+1)+'</span>'+b.street+icon('pin')+'</button><p>'+o.short+' · 09:00–20:00</p><div class="callBranch"><a href="tel:+'+b.phone+'">'+icon('phone')+b.shown+'</a><a href="https://wa.me/'+b.phone+'" rel="noopener noreferrer" target="_blank">'+icon('bubble')+'WhatsApp</a></div><div class="branchBtns"><button class="btn" data-book data-branch="'+i+'">Записаться</button><a class="link" href="'+route+'" target="_blank" rel="noopener noreferrer">'+icon('map')+'Маршрут</a></div></article>';
}).join('');
const addresses=all('.focusBranch'),zoomIn=$('.zoomMap button'),zoomOut=$('.zoomMap button:last-child');
let zoom=1,center=[.5,.5],focusIndex=-1;
const clamp=(x,low,high)=>Math.max(low,Math.min(x,high));
function positionMap(){
 const w=mapHolder.clientWidth,h=mapHolder.clientHeight;
 const size=Math.max(w,h)*zoom;
 const x=clamp(w/2-size*center[0],w-size,0);
 const y=clamp(h/2-size*center[1],h-size,0);
 center=[(w/2-x)/size,(h/2-y)/size];
 mapLayer.style.width=size+'px';mapLayer.style.height=size+'px';
 mapLayer.style.transform='translate3d('+x+'px,'+y+'px,0)';
 mapHolder.classList.toggle('zoomed',zoom>1);
 zoomIn.disabled=zoom>=2.6;zoomOut.disabled=zoom<=1;
}
function focusBranch(i){
 focusIndex=i;
 const pin=markers[i];
 center=pin?[parseFloat(pin.style.left)/100,parseFloat(pin.style.top)/100]:[.5,.5];
 zoom=pin?2.12:1;
 addresses.forEach((b,j)=>{
  b.setAttribute('aria-pressed',String(i===j));b.closest('.branch').classList.toggle('chosen',i===j);
  markers[j].setAttribute('aria-pressed',String(i===j));
 });
 positionMap();
}
addresses.forEach((el,i)=>el.onclick=()=>{
 focusBranch(focusIndex===i?-1:i);
 if(innerWidth<=730)mapHolder.scrollIntoView({block:'center'});
});
markers.forEach((el,i)=>el.onclick=()=>focusBranch(focusIndex===i?-1:i));
$('.allPoints').onclick=()=>focusBranch(-1);
zoomIn.onclick=()=>{zoom=Math.min(2.6,zoom+.4);positionMap()};
zoomOut.onclick=()=>{zoom=Math.max(1,zoom-.4);if(zoom===1)focusBranch(-1);else positionMap()};
let dragOrigin;
mapHolder.addEventListener('pointerdown',e=>{
 if(e.target.closest('button,a')||e.button!==0||!e.isPrimary||zoom===1)return;
 dragOrigin=[e.clientX,e.clientY,...center,e.pointerId];
 mapHolder.setPointerCapture(e.pointerId);mapHolder.classList.add('dragging');
});
mapHolder.addEventListener('pointermove',e=>{
 if(!dragOrigin||dragOrigin[4]!==e.pointerId)return;
 const side=Math.max(mapHolder.clientWidth,mapHolder.clientHeight)*zoom;
 center=[dragOrigin[2]+(dragOrigin[0]-e.clientX)/side,dragOrigin[3]+(dragOrigin[1]-e.clientY)/side];
 positionMap();
});
mapHolder.addEventListener('lostpointercapture',()=>{dragOrigin=null;mapHolder.classList.remove('dragging')});
new ResizeObserver(positionMap).observe(mapHolder);
focusBranch(-1);
