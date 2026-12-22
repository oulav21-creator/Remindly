const $=s=>document.querySelector(s),m=$('main'),dlg=$('dialog'),id=()=>crypto.randomUUID(),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),day=t=>new Date(t).toDateString(),norm=s=>s.trim().toLowerCase(),now=()=>Date.now()
let db,P=0,group='',timer,stack=[],seq=0,actions={},B={words:[],groups:[],states:{},logs:[],skip:[],prefs:{limit:10,vlimit:3,goal:30,ret:90,vret:90,smart:true,reverse:true,widget:true,motion:true,savePhotos:true,ttl:1,font:22,backup:now()}},cfg=B.prefs
function toast(s){$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3500)}
function io(type,key,value){return new Promise((ok,no)=>{const t=db.transaction('data',type==='get'?'readonly':'readwrite'),o=t.objectStore('data'),r=type==='get'?o.get(key):o.put(value,key);t.oncomplete=()=>ok(r.result);t.onabort=()=>no(t.error)})}
const save=()=>io('put','base',B),mediaSave=()=>io('put','media',{photos,books})
window.addEventListener('unhandledrejection',e=>{console.error(e.reason);alert('Ошибка: '+e.reason.message+' Проверьте соединение и место в хранилище.')})
async function start(){
let req=indexedDB.open('remindly-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('data');req.onerror=()=>m.textContent='Разрешите хранение данных в браузере.'
req.onsuccess=async()=>{db=req.result;Object.assign(B,await io('get','base'));cfg=B.prefs;Object.assign(cfg,{backup:cfg.backup||now()});let files=await io('get','media');if(files)({photos,books}=files)
B.words=B.words.filter(w=>!w.deleted||now()-w.deleted<7*DAY);await save();purge();setInterval(purge,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)purge()})
$('#prefs').innerHTML=ic(5);$('#prefs').onclick=()=>go(5)
go(0);let params=new URLSearchParams(location.search),text=params.get('text')||params.get('title');if(text){history.replaceState(null,'',location.pathname);edit(null,text)}
if(location.protocol==='https:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').then(r=>r.addEventListener('updatefound',()=>{let u=r.installing;u.onstatechange=()=>{if(u.state==='installed'&&navigator.serviceWorker.controller)toast('Обновлено. Откройте приложение заново.')}})).catch(console.warn)
}}
const paths=['M3 10L12 3 21 10V21H15V14H9V21H3Z','M7 6V3H21V17H18M3 7H17V21H3Z','M3 8V3H8M16 3H21V8M21 16V21H16M8 21H3V16M3 12H21','M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21','M2 9V15M5 6V18M19 6V18M22 9V15M5 12H19','M4 7H8M12 7H20M4 17H13M17 17H20M8 4H12V10H8ZM13 14H17V20H13Z','M3 12H21M14 5L21 12L14 19','M5 20V12M12 20V4M19 20V9']
const ic=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'
function act(f){actions[++seq]=f;return ' onclick="actions['+seq+']()"'}
const btn=(t,f,c='soft')=>'<button class="'+c+'"'+act(f)+'>'+t+'</button>',cta=(t,f)=>btn(t+'<span class=arrow>'+ic(6)+'</span>',f,'cta'),row=(a,b)=>'<div class=row>'+a+b+'</div>',tools=(...a)=>'<div class=tools>'+a.join('')+'</div>',line=(t,s,f,right='›')=>btn('<span><b>'+esc(t)+'</b><small>'+esc(s)+'</small></span>'+right,f,'line'),head=t=>'<h1>'+esc(t)+'</h1>',back=(f=()=>go(P))=>btn('← Назад',f,''),empty=t=>'<p>'+t+'</p>',field=(key,ph,v='')=>'<input id="'+key+'" placeholder="'+ph+'" value="'+esc(v)+'">',val=k=>$('#'+k).value.trim()
function modal(t,html){dlg.innerHTML=row('<h2>'+esc(t)+'</h2>',btn('✕',()=>dlg.close(),''))+html;dlg.showModal()}
function theme(){document.body.className=(cfg.dark?'dark ':'')+(cfg.plain?'plain ':'')+(cfg.motion?'':'off')}
function render(html,c=''){dlg.close();m.className=c;m.innerHTML=html;m.scrollTop=0;window.scrollTo(0,0);if(cfg.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches)m.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:170})}
function go(i){P=i;actions={};group='';stack=[];theme();$('nav').innerHTML=['Главная','Словарь','Добавить','Книги','Практика'].map((t,j)=>j===2?'<button class=plus aria-label="Добавить"'+act(addMenu)+'>＋</button>':btn(ic(j)+t,()=>go(j),j===i?'on':'')).join('');[home,dict,scan,shelf,training,settings,stats][i]()}
const live=()=>B.words.filter(w=>!w.deleted),members=g=>live().filter(w=>!g||w.groups.includes(g)),today=()=>B.logs.filter(l=>day(l.t)===day(now())),verbKey=k=>k.startsWith('v:'),base=k=>k.split(':')[1]
function queue(v=false,g='',include=()=>true){
let due=[],fresh=[],newToday=new Set(today().filter(l=>l.first&&verbKey(l.k)===v).map(l=>base(l.k))),left=(v?cfg.vlimit:cfg.limit)-newToday.size
let list=v?verbs.map((a,i)=>String(i)).filter(i=>include(i)&&!B.skip.includes(i)&&(!g||Math.floor(+i/30)===g-1||g===3&&+i>=60)):members(g).map(w=>w.id)
for(let i of list){
let keys=v?['v:'+i+':1','v:'+i+':2']:['w:'+i+':0',...(cfg.reverse?['w:'+i+':1']:[])]
let unseen=keys.every(k=>!B.states[k])
if(unseen&&!newToday.has(i)&&left--<=0)continue
for(let k of keys){let s=B.states[k];if(!s)fresh.push(k);else if(s.due<=now())due.push(k)}
}
return due.sort((a,b)=>B.states[a].due-B.states[b].due).concat(fresh.filter(k=>!k.endsWith(':2')&&(v||k.endsWith(':0'))),fresh.filter(k=>v?k.endsWith(':2'):k.endsWith(':1')))
}
function digits(n){
let glyph=['7555557','2622227','7117447','7117117','5557111','7447117','7447557','7111222','7557557','7557117'],s=String(n)
return '<svg viewBox="0 0 '+(s.length*4-1)+' 7">'+[...s].map((c,j)=>[...glyph[c]].map((r,y)=>[4,2,1].map((bit,x)=>r&bit?'<circle cx="'+(j*4+x+.5)+'" cy="'+(y+.5)+'" r=".43" fill="currentColor"/>':'').join('')).join('')).join('')+'</svg>'
}
function groupList(limit){return B.groups.slice(0,limit).map(g=>{let ws=members(g.id),n=ws.filter(w=>B.states['w:'+w.id+':0']?.s>=21).length,p=Math.round(100*n/(ws.length||1));return line(g.name,ws.length+' слов · освоено '+n,()=>collection(g.id),'<span class=tiny><i style="width:'+p+'%"></i></span>'+p+'% ›')}).join('')||line('Создать коллекцию','Например, English A2',()=>rename())}
function addMenu(){
 function pick(camera){let dest=group;go(2);group=dest;filePick('image/*',photo,camera)}
 modal('Добавить',line('Слово или фразу','Ввести вручную',()=>edit())+line('Сделать фото','Распознать текст',()=>pick(true))+line('Выбрать снимок','Из фото на устройстве',()=>pick(false))+line('Галерея сканера','Сохранённые снимки',()=>{go(2);gallery()})+line('Вставить список','Из буфера обмена',()=>{imports();$('#source').focus()})+line('Импорт файла','TXT, CSV, TSV, JSON',imports))
}
function weekView(){
 const days=Array.from({length:7},(_,i)=>{
  let d=new Date()
  d.setDate(d.getDate()+i-6)
  return [day(d),{label:i===6?'Сегодня':d.toLocaleDateString('ru-RU',{weekday:'short',day:'numeric'}),words:new Set()}]
 })
 const byDay=new Map(days)
 for(let log of B.logs)if(!verbKey(log.k))byDay.get(day(log.t))?.words.add(base(log.k))
 return btn('<b>За неделю<small>Слов за день</small></b>'+days.map(([,d])=>'<span><small>'+esc(d.label)+'</small>'+d.words.size+'</span>').join(''),()=>go(6),'week')
}
function home(){
 let n=new Set(today().filter(l=>!verbKey(l.k)).map(l=>base(l.k))).size,q=queue(),w=daily()
 let days=new Set(B.logs.map(l=>day(l.t))),d=new Date(),count=0
 if(!days.has(day(d)))d.setDate(d.getDate()-1)
 while(days.has(day(d))){count++;d.setDate(d.getDate()-1)}
 let first=!live().length
 let title=first?'Добавить первое слово':q.length?n?'Продолжить':'Начать занятие':'Повторить ещё'
 let intro=first?'Добавьте слово, и Remindly подскажет, когда его повторить.':q.length?'Карточек на сегодня · '+q.length:'На сегодня всё. Можно потренироваться ещё.'
 render('<div class="home dashboard"><section>'+row(head('Сегодня'),btn((count?count+' дн. подряд':'Прогресс')+ic(7),()=>go(6),''))+'<div class=digits>'+digits(n)+'<b>из '+cfg.goal+'<br>слов</b></div><div class=track>'+Array.from({length:24},(_,j)=>'<i class="'+(j<Math.round(24*n/cfg.goal)?'f':'')+'"></i>').join('')+'</div><small>'+intro+'</small>'+cta(title,()=>first?addMenu():q.length?study(q):drillWords(live()))+'</section>'+(cfg.widget?'<section>'+dailyView(w)+'</section>':'')+weekView()+'</div>')
}
function drillWords(ws){
 let list=ws.map(w=>'w:'+w.id+':0')
 study(shuffle(list).slice(0,10),'word',true)
}
function shuffle(list){
 for(let i=list.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 return list
}
function rename(g){modal(g?'Коллекция':'Новая коллекция',field('name','Название',g?.name)+cta('Сохранить',()=>{let name=val('name');if(!name)return;if(g)g.name=name;else B.groups.push({name,id:id()});save();go(1)})+(g?btn('Удалить коллекцию',()=>{if(confirm('Удалить коллекцию? Слова останутся в словаре.')){B.groups=B.groups.filter(x=>x!==g);B.words.forEach(w=>w.groups=w.groups.filter(x=>x!==g.id));save();go(1)}},'red'):''))}
function dict(){
 function more(){modal('Словарь',line('Импорт','Из файла или текста',imports)+line('Экспорт','Сохранить все слова',()=>share(live()))+line('Корзина','Хранение 7 дней',()=>collection('trash')))}
 render(row(head('Словарь'),btn('•••',more))+field('search','Найти слово или перевод')+'<div id=matches></div><div id=folders>'+line('Все слова',live().length,()=>collection(''))+row('<h2>Коллекции</h2>',btn('＋ Создать',()=>rename(),''))+(B.groups.length?groupList():empty('Соберите слова по теме или уровню.'))+(cfg.smart?'<details><summary>Умные коллекции</summary>'+line('Трудные слова','Забыли или вспомнили с трудом',()=>collection('hard'))+line('Недавние','За 7 дней',()=>collection('recent'))+'</details>':'')+'</div>','narrow')
 $('#search').oninput=()=>{let s=norm(val('search'));$('#folders').hidden=!!s;$('#matches').innerHTML=s?rows(live().filter(w=>norm(w.a+' '+w.b).includes(s))):''}
}
function rows(ws){return ws.map(w=>line(w.a,w.b,()=>w.deleted?(delete w.deleted,save(),collection('trash')):edit(w),w.deleted?'Вернуть':'›')).join('')||empty('Здесь пока нет слов.')}
function collection(g){group=g;let obj=B.groups.find(x=>x.id===g),ws=g==='trash'?B.words.filter(w=>w.deleted):g==='recent'?live().filter(w=>now()-w.time<7*DAY):g==='hard'?live().filter(w=>[0,1].some(j=>B.states['w:'+w.id+':'+j]?.g<=2)):members(g)
let q=queue().filter(k=>ws.some(w=>w.id===base(k)));if(obj)q=queue(false,g)
function more(){modal('Действия',line('Добавить слово','',()=>edit())+line('Импорт','',imports)+line('Экспорт','',()=>share(ws,obj?.name))+(obj?line('Изменить коллекцию','Переименовать или удалить',()=>rename(obj)):'')+(ws.length?line('Свободная практика','Без изменения расписания',()=>drillWords(ws)) :''))}
let trash=g==='trash'
render(row(back(),trash?'':btn('•••',more))+head(obj?.name||({hard:'Трудные',recent:'Недавние',trash:'Корзина'}[g]||'Все слова'))+(trash?'':empty('Слов в коллекции · '+ws.length)+(ws.length?cta(q.length?'Учить · '+q.length:'Свободная практика',()=>q.length?study(q):drillWords(ws)):cta('Добавить слова',addMenu)))+(ws.length?field('filter','Поиск'):'')+'<div id=matches>'+rows(ws)+'</div>','narrow')
if($('#filter'))$('#filter').oninput=()=>$('#matches').innerHTML=rows(ws.filter(w=>norm(w.a+' '+w.b).includes(norm(val('filter')))))
}
function insert(a,b,groups=[],context=''){let w=live().find(w=>norm(w.a)===norm(a)&&norm(w.b)===norm(b));if(w){w.groups=[...new Set([...w.groups,...groups])];return w}
w={a,b,groups:[...groups],context,id:id(),time:now()};B.words.push(w);return w}
function edit(w,a='',b='',context='',auto=true){
let pic=w?.pic;modal(w?'Карточка':'Новое слово',field('en','English',w?.a||a)+tools(btn('Перевести',()=>translate()),btn('Слушать',()=>say(val('en'))))+field('ru','Перевод',w?.b||b)+'<textarea id=ctx placeholder="Пример или заметка">'+esc(w?.context||context)+'</textarea>'+'<div id=art></div>'+ (B.groups.length?'<details><summary>Коллекции</summary>'+B.groups.map(g=>'<label class=row>'+esc(g.name)+'<input type=checkbox value="'+esc(g.id)+'" '+((w?.groups||[group]).includes(g.id)?'checked':'')+'></label>').join('')+'</details>':'')+cta('Сохранить',()=>{
let a=val('en'),b=val('ru'),groups=[...dlg.querySelectorAll(':checked')].map(e=>e.value)
if(!a||!b)return alert('Укажите слово и перевод')
let old=live().find(x=>x!==w&&norm(x.a)===norm(a)&&norm(x.b)===norm(b));if(old){if(confirm('Уже есть в словаре. Открыть карточку?'))edit(old);return}
if(w)Object.assign(w,{a,b,groups,context:val('ctx')});else w=insert(a,b,groups,val('ctx'));w.pic=pic
save();dlg.close();if(P===1&&group)collection(group);else if(P!==2&&P!==3)go(P);toast('Сохранено')})+(w?btn('В корзину',()=>{w.deleted=now();save();go(1)},'red'):''))
function preview(){showArt(pic,x=>{pic=x;preview()})};preview();$('#en').oninput=()=>{dlg.querySelector('.speaker')?.remove();requestId++;$('#ru').value='';$('#ru').placeholder='Перевод'}
$('#ru').oninput=()=>requestId++
if(auto&&a&&!b)translate()
}
function showArt(pic,change){
 let box=$('#art')
 box.innerHTML=tools(btn(pic&&pic!=='off'?'Заменить фото':'＋ Фото',()=>filePick('image/*',async f=>{
 try{
  let bitmap=await createImageBitmap(f),canvas=document.createElement('canvas'),r=Math.min(1,800/Math.max(bitmap.width,bitmap.height))
  canvas.width=bitmap.width*r;canvas.height=bitmap.height*r
  canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
  if(box.isConnected)change(canvas.toDataURL('image/jpeg',.72))
 }catch{alert('Не удалось открыть фото.')}
 })),btn(pic==='off'?'Автофото':'Без фото',()=>change(pic==='off'?undefined:'off')))
 if(pic&&pic!=='off')box.insertAdjacentHTML('beforeend','<img class=mini src="'+esc(pic)+'">')
 else if(!pic)box.innerHTML+=btn('Подобрать фото',async()=>{
  let a=val('en')
  if(!a)return alert('Введите английское слово')
  if(!confirm('Найти фото для «'+a+'» в Википедии?'))return
  let src=await picture(a,true)
  if(src&&box.isConnected&&val('en')===a)change(src)
  else if(box.isConnected)alert('Фото не найдено. Можно выбрать своё.')
 },'')
}
function allowPictures(){
 if(!cfg.pictures&&!confirm('Автоматически искать иллюстрации для карточек? Английские слова будут отправляться в Википедию. Отключить можно в настройках обучения.'))return false
 cfg.pictures=true;save();return true
}
async function picture(a,once=false){
 if(!once&&!cfg.pictures||!a||a.length>60)return
 try{
  let url='https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(a[0].toUpperCase()+a.slice(1).replaceAll(' ','_'))
  let cache=await caches.open('word-pictures-v1')
  let hit=await cache.match(url)
  if(hit)return (await hit.text())||undefined
  let res=await fetch(url,{referrerPolicy:'no-referrer'})
  if(!res.ok)return
  let data=await res.json(),src=data.thumbnail?.source
  if(data.type==='disambiguation'||!src?.startsWith('https://upload.wikimedia.org/'))return
  let img=await fetch(src,{referrerPolicy:'no-referrer'})
  if(!img.ok)return
  let blob=await img.blob()
  if(!blob.type.startsWith('image/')||blob.size>1500000)return
  let reader=new FileReader(),value=await new Promise((ok,no)=>{reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(blob)})
  await cache.put(url,new Response(value))
  return value
 }catch{}
}
function paintPhoto(w){
 let node=$('.study')
 if(!node||w.pic==='off')return
 function draw(src){
  if(!src||!node.isConnected||!/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(src))return
  node.style.backgroundImage='linear-gradient(#0009,#000a),url("'+src+'")'
  node.classList.add('pictured')
 }
 if(w.pic)draw(w.pic)
 else picture(w.a).then(draw)
}
function formDetails(i){
 return verbs[i].slice(0,3).map((a,j)=>{
  let [en,ru]=examples(i)[j]
  return '<section class=example><small>'+['Начальная форма','Past Simple','Past Participle'][j]+'</small>'+line(a,en,()=>say(en),'▶')+'<small>'+ru+'</small></section>'
 }).join('')
}
function study(source,mode='word',practice=false){
 if(!source.length)return modal('Нет карточек',empty('Выберите другую группу или верните глаголы в обучение.'))
 let keys=[...source],history=[],retry=new Set(),pos=0,v=verbKey(keys[0]),kind=v?'verbs':'words'
 let exit=()=>P===1?collection(group):go(P)
 function grade(k,g){
  let t=now(),old=B.states[k]
  history.push({k,old,g,length:keys.length,retry:[...retry]})
  if(practice){
   B.practice??={}
   B.practice[kind]=(B.practice[kind]||0)+1
  }else{
   B.logs.push({k,t,g,first:!old})
   B.states[k]=schedule(old,g,v?cfg.vret:cfg.ret,t)
   if(g===1)retry.add(k)
  }
  save();pos++;show()
 }
 function undo(){
  let h=history.pop()
  if(practice)B.practice[kind]--
  else{
   B.logs.pop()
   if(h.old)B.states[h.k]=h.old
   else delete B.states[h.k]
  }
  keys.length=h.length;retry=new Set(h.retry);pos--;save();show()
 }
 function show(open=false){
  for(let key of retry)if(B.states[key].due<=now()){keys.push(key);retry.delete(key)}
  let k=keys[pos],top=row(btn('← Выйти',exit,''),'<small>'+(practice?'Практика · ':'')+Math.min(pos+1,keys.length)+' / '+keys.length+'</small>'+(pos?btn('↶ Отмена',undo,''):''))
  if(!k){
   let bad=[...new Set(history.filter(h=>h.g<3).map(h=>h.k))]
   if(v&&!practice){B.lastVerbs=[...new Set(source)];save()}
   return render(top+'<section>'+head('Готово!')+empty('Ответов · '+pos+'　Сложных карточек · '+bad.length)+(retry.size?empty('Забытые карточки вернутся через минуту.'):'')+cta('Завершить',exit)+(bad.length?btn('Повторить сложные',()=>study(bad,mode,true)):'')+btn('Пройти заново',()=>study(source,mode,true),'')+'<small>Повторная практика не меняет расписание.</small></section>','center session result')
  }
  let i=base(k),j=+k.split(':')[2],w=v?verbs[i]:B.words.find(x=>x.id===i)
  let a=v?w[0]:j?w.b:w.a,b=v?w[j]:j?w.a:w.b
  let [en,ru]=v?examples(i)[j]:['','']
  let gap=v?en.replace(new RegExp('\\b('+b.replaceAll('/','|')+')\\b','i'),'___'):''
  let title=v?(j===1?'Past Simple':'Past Participle')+' · '+w[3]:open?(j?'По-английски':'Перевод'):j?'Вспомните по-английски':'Вспомните перевод'
  let audio=v&&mode==='audio'&&!open
  let prompt=audio?'•••':v&&mode==='context'&&!open?gap:a
  let spoken=v?(open?(w[0]==='read'?en:b.replaceAll('/',', ')):a):w.a
  let content='<small>'+esc(title)+'</small><strong>'+esc(open?b:prompt)+'</strong>'
  if(open)content+='<div class=original>'+esc(a)+'</div>'
  if(v||!j||open)content+=listen(()=>spoken)

  if(v){
   if(open)content+=btn(en+' ▶',()=>say(en),'sentence')+'<small>'+ru+'</small>'+btn('Все формы',()=>modal(w[0],formDetails(i)),'')
   else if(mode!=='context')content+='<div>'+gap+'</div>'
   else content+='<small>'+esc(a)+'</small>'
  }else if(open&&w.context)content+='<div>'+esc(w.context)+'</div>'
  let controls=open?tools(...['Забыл','Трудно','Знаю','Легко'].map((l,x)=>btn(l,()=>grade(k,x+1)))):cta('Показать ответ',()=>show(true))
  render(top+'<progress value="'+pos+'" max="'+keys.length+'"></progress><section class=study>'+content+'</section>'+controls,'center session')
  if(!v&&!!j!==open)paintPhoto(w)
  if(audio)say(a)
 }
 show()
}
function training(){
 let g=0,mode=0
 const modes=['По слову','На слух','В предложении'],keys=['form','audio','context'],groups=['Все 100','Базовые · 30','Частые · 30','Дополнительные · 40','Все формы совпадают','Вторая и третья совпадают','Остальные']
 function allowed(i){
  let [a,b,c]=verbs[i]
  return !B.skip.includes(String(i))&&(!g||g<4&&Math.min(3,1+Math.floor(+i/30))===g||g===4&&a===b&&b===c||g===5&&a!==b&&b===c||g===6&&b!==c)
 }
 function menu(){
  let q=queue(true,0,allowed)
  let all=verbs.flatMap((_,i)=>allowed(i)?['v:'+i+':1','v:'+i+':2']:[])
  let bad=all.filter(k=>B.states[k]?.g<=2),last=(B.lastVerbs||[]).filter(k=>all.includes(k))
  function run(list,free=true){study(list,keys[mode],free)}
  function options(){modal('Тренировка','<label>Группа<select id=range>'+groups.map((x,i)=>'<option '+(i===g?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>Режим<select id=mode>'+modes.map((x,i)=>'<option '+(i===mode?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'+cta('Готово',()=>{mode=$('#mode').selectedIndex;g=$('#range').selectedIndex;menu()}))}
  function free(){modal('Свободная практика',empty('Расписание повторений не изменится.')+(last.length?line('Последнее занятие','',()=>run(last)):'')+line('Случайные формы','До 10 карточек',()=>run(shuffle([...all]).slice(0,10)))+(bad.length?line('Повторить сложные',bad.length,()=>run(bad)):'')+line('Пройти всю группу',all.length,()=>run(all)))}
  render('<div class=verbs>'+row(head('Практика'),btn(ic(7)+' Прогресс',()=>stats(true),''))+'<section class=practice><small>НЕПРАВИЛЬНЫЕ ГЛАГОЛЫ</small><div class=digits>'+digits(q.length)+'</div>'+empty(q.length?'Форм на сегодня':'На сегодня всё готово')+cta(q.length?'Начать занятие':'Тренироваться ещё',()=>q.length?run(q,false):free())+'</section><section>'+(q.length?line('Свободная практика','Без изменения расписания',free):'')+line('Режим',modes[mode]+' · '+groups[g],options)+line('Все глаголы','100 глаголов с примерами',catalog)+'</section></div>')
 }
 function catalog(){
  render(row(back(menu),head('Глаголы'))+field('find','Поиск по 100 глаголам')+'<div id=list></div>','narrow')
  $('#find').oninput=refresh;refresh()
 }
 function refresh(){
  $('#list').innerHTML=verbs.map((w,i)=>{
   let ix=String(i),known=B.skip.includes(ix)
   return norm(w.join(' ')).includes(norm(val('find')))?line(w.slice(0,3).join(' · '),w[3],()=>modal(w[0],formDetails(i)+btn(known?'Вернуть в обучение':'Уже знаю',()=>{B.skip=known?B.skip.filter(x=>x!==ix):B.skip.concat(ix);save();dlg.close();refresh()})),known?'✓':'›'):''
  }).join('')
 }
 menu()
}
function stats(v=false){let logs=B.logs.filter(l=>verbKey(l.k)===v),days=new Set(logs.map(l=>day(l.t))),streak=0,date=new Date();if(!days.has(day(date)))date.setDate(date.getDate()-1);while(days.has(day(date))){streak++;date.setDate(date.getDate()-1)}
let practice=B.practice?.[v?'verbs':'words']||0;let acc=ls=>ls.length?Math.round(100*ls.filter(l=>l.g>1).length/ls.length)+'%':'—'
render(back(()=>go(v?4:0))+head(v?'Глаголы · статистика':'Статистика слов')+empty('Дней подряд: '+streak+' · Ответов: '+logs.length+' · Точность: '+acc(logs))+[1,2].map(j=>'<div class=line>'+ (v?['Past Simple','Past Participle']:['EN → RU','RU → EN'])[j-1]+'<b>'+acc(logs.filter(l=>l.k.endsWith(':'+(v?j:j-1))))+'</b></div>').join('')+empty('Ответов в свободной практике · '+practice)+'<h2>Последние 7 дней</h2>'+Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-i);let n=logs.filter(l=>day(l.t)===day(d)).length;return '<div class=line>'+d.toLocaleDateString()+'<progress style="width:50%" value="'+n+'" max="'+Math.max(cfg.goal,n)+'"></progress>'+n+'</div>'}).join('')+btn(v?'Статистика слов':'Статистика глаголов',()=>stats(!v)))}
const packs=[
'breakfast:завтрак|hungry:голодный|kitchen:кухня|often:часто|outside:снаружи|behind:позади|tomorrow:завтра|quiet:тихий|cheap:дешёвый|near:рядом|tired:уставший|together:вместе|ticket:билет|busy:занятый|always:всегда',
'borrow:взять взаймы:Can I borrow your charger?|receipt:чек:Could I have a receipt?|instead:вместо этого:Let’s walk instead.|miss:пропустить:Don’t miss the last bus.|available:свободный:Is this seat available?|appointment:запись на приём:I have a dentist’s appointment.|neighbour:сосед:My neighbour has a dog.|enough:достаточно:Do we have enough time?|suggest:предложить:What do you suggest?|look after:присматривать:Could you look after my cat?|pick up:забрать:I’ll pick you up at six.|return:вернуть:Can I return this shirt?|crowded:многолюдный:The train was crowded.|agree:соглашаться:I agree with you.|decide:решить:We decided to stay.|arrive:прибывать:What time does it arrive?|order:заказывать:Can we order now?|turn down:убавить:Please turn down the music.|fit:подходить по размеру:These shoes fit me.|repair:ремонтировать:Can you repair my bike?|directions:указания пути:Let’s ask for directions.|lend:дать взаймы:Can you lend me a pen?|abroad:за границей:She studies abroad.|away:на расстоянии:It’s ten minutes away.|prefer:предпочитать:I prefer tea to coffee.|improve:улучшить:I want to improve my English.|worry:беспокоиться:Don’t worry about it.|spend:тратить:How much did you spend?|pay for:платить за:I’ll pay for lunch.|wait for:ждать:Wait for me here.|find out:выяснить:Let’s find out together.',
'afford:позволить себе|avoid:избегать|manage to:суметь|reliable:надёжный|deal with:справляться с|run out of:израсходовать|complain:жаловаться|require:требовать|aware:осведомлённый|likely:вероятный|consider:рассматривать|recommend:рекомендовать|opportunity:возможность|depend on:зависеть от|postpone:откладывать',
'overcome:преодолеть|affect:влиять|outcome:результат|convince:убедить|estimate:оценивать|assume:предполагать|put up with:мириться с|emphasize:подчёркивать|maintain:поддерживать|reasonable:разумный|challenge:испытание|benefit:выгода',
'feasible:осуществимый|reluctant:неохотный|undermine:подрывать|thorough:тщательный|scope:масштаб|ambiguous:неоднозначный|compelling:убедительный|subtle:тонкий|account for:объяснять|inherent:присущий',
'conundrum:головоломка|elusive:неуловимый|scrutinize:тщательно изучать|meticulous:скрупулёзный|pervasive:повсеместный|plausible:правдоподобный|discrepancy:расхождение|tentative:предварительный']
packs[1]+='|afford:позволить себе:I can’t afford a new phone.|avoid:избегать:Try to avoid this road.|cancel:отменить:Can I cancel my order?|charge:заряжать:I need to charge my phone.|accept:принимать:Do you accept cards?|look forward to:ждать с нетерпением:I look forward to seeing you.|run out of:израсходовать:We’ve run out of milk.|get along:ладить:Do you get along with your neighbours?|depend on:зависеть от:It depends on the weather.|take off:снимать:Please take off your shoes.|fill in:заполнить:Please fill in this form.|on purpose:нарочно:I didn’t do it on purpose.|by mistake:по ошибке:I took your bag by mistake.|at least:по крайней мере:Wait at least five minutes.|in a hurry:в спешке:Sorry, I’m in a hurry.|keep in touch:поддерживать связь:Let’s keep in touch.|take care of:позаботиться о:I’ll take care of it.'
const levels=['A1','A2','B1','B2','C1','C2'],level=()=>cfg.level??1
function levelSelect(){return '<label>Уровень английского<select onchange="cfg.level=+this.value;save();if(P===0)go(0)">'+levels.map((x,i)=>'<option value="'+i+'" '+(i===level()?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'}
function daily(){
let skip=new Set([...(B.known||[]),...live().map(x=>norm(x.a))]),list=packs[level()].split('|'),d=new Date(),start=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY)%list.length
return list.slice(start).concat(list.slice(0,start)).map(x=>x.split(':')).find(x=>!skip.has(x[0]))}
function dailyView(w){
let change=()=>modal('Слово дня',levelSelect()+btn('Сбросить «Уже знаю»',()=>{B.known=[];save();go(0)}))
return '<div class=note>'+row('<small>СЛОВО ДНЯ</small>',btn(levels[level()]+' ⌄',change,''))+(w?'<h3>'+esc(w[0])+'</h3><div class=meaning>'+esc(w[1])+'</div>'+(w[2]?empty(esc(w[2])):'')+tools(btn('Слушать',()=>say(w[0])),btn('Уже знаю',()=>{(B.known??=[]).push(w[0]);save();go(0)}),btn('Добавить',()=>edit(null,w[0],w[1],w[2]))):empty('Подборка изучена. Выберите другой уровень.'))+'</div>'}
