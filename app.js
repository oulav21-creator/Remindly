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
function theme(){document.body.className=(cfg.dark?'dark ':'')+(cfg.motion?'':'off')}
function render(html,c=''){dlg.close();m.className=c;m.innerHTML=html;m.scrollTop=0;window.scrollTo(0,0);if(cfg.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches)m.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:170})}
function go(i){P=i;actions={};group='';stack=[];theme();$('nav').innerHTML=['Главная','Словарь','Сканер','Читалка','Глаголы'].map((t,j)=>btn(ic(j)+t,()=>go(j),j===i?'on':'')).join('');[home,dict,scan,shelf,training,settings,stats][i]()}
const live=()=>B.words.filter(w=>!w.deleted),members=g=>live().filter(w=>!g||w.groups.includes(g)),today=()=>B.logs.filter(l=>day(l.t)===day(now())),verbKey=k=>k.startsWith('v:'),base=k=>k.split(':')[1]
function queue(v=false,g=''){
let due=[],fresh=[],newToday=new Set(today().filter(l=>l.first&&verbKey(l.k)===v).map(l=>base(l.k))),left=(v?cfg.vlimit:cfg.limit)-newToday.size
let list=v?verbs.map((a,i)=>String(i)).filter(i=>!B.skip.includes(i)&&(!g||Math.floor(+i/30)===g-1||g===3&&+i>=60)):members(g).map(w=>w.id)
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
function home(){
let n=new Set(today().filter(l=>!verbKey(l.k)).map(l=>base(l.k))).size,q=queue(),v=queue(true),w=daily()
render('<div class="home dashboard"><section>'+row(head('Сегодня'),btn(ic(7)+' Статистика',()=>go(6),''))+'<div class=digits>'+digits(n)+'<b>/ '+cfg.goal+'<br>слов</b></div><div class=track>'+Array.from({length:24},(_,j)=>'<i class="'+(j<Math.round(24*n/cfg.goal)?'f':'')+'" style="animation-delay:'+j*18+'ms"></i>').join('')+'</div>'+cta(q.length?'Продолжить · '+q.length:live().length?'Добавить ещё слово':'Добавить слово',()=>q.length?study(q):edit())+tools(btn('Сканер',()=>go(2)),q.length?btn('＋ Слово',()=>edit()):btn('Словарь',()=>go(1)),btn('Импорт',()=>imports()))+'</section><section>'+line('Неправильные глаголы',v.filter(k=>B.states[k]).length+' на повторение · '+v.filter(k=>!B.states[k]).length+' новых форм',()=>go(4))+line('Мои коллекции',B.groups.length?'Открыть все · '+B.groups.length:'Создать первую',()=>B.groups.length?go(1):rename())+'<div class=preview>'+ (B.groups.length?groupList(2):'')+'</div>'+ (cfg.widget?dailyView(w):'')+(now()-cfg.backup>7*DAY?btn('Сохранить копию',backup,'reminder'):'')+'</section></div>')
}
function rename(g){modal(g?'Коллекция':'Новая коллекция',field('name','Название',g?.name)+cta('Сохранить',()=>{let name=val('name');if(!name)return;if(g)g.name=name;else B.groups.push({name,id:id()});save();go(1)})+(g?btn('Удалить коллекцию',()=>{if(confirm('Удалить коллекцию? Слова останутся в словаре.')){B.groups=B.groups.filter(x=>x!==g);B.words.forEach(w=>w.groups=w.groups.filter(x=>x!==g.id));save();go(1)}},'red'):''))}
function dict(){render(row(head('Словарь'),btn('＋ Слово',()=>edit()))+field('search','Найти слово или перевод')+'<div id=matches></div>'+row('<h2>Коллекции</h2>',btn('＋ Создать',()=>rename()))+groupList()+line('Все слова',live().length,()=>collection(''))+(cfg.smart?'<h2>Умные коллекции</h2>'+line('Трудные слова','Последняя оценка 1 или 2',()=>collection('hard'))+line('Недавно добавленные','За 7 дней',()=>collection('recent')):'')+line('Корзина','Хранение 7 дней',()=>collection('trash')))
$('#search').oninput=()=>$('#matches').innerHTML=val('search')?rows(live().filter(w=>norm(w.a+' '+w.b).includes(norm(val('search'))))):''}
function rows(ws){return ws.map(w=>line(w.a,w.b,()=>w.deleted?(delete w.deleted,save(),collection('trash')):edit(w),w.deleted?'Вернуть':'›')).join('')||empty('Здесь пока нет слов.')}
function collection(g){group=g;let obj=B.groups.find(x=>x.id===g),ws=g==='trash'?B.words.filter(w=>w.deleted):g==='recent'?live().filter(w=>now()-w.time<7*DAY):g==='hard'?live().filter(w=>[0,1].some(j=>B.states['w:'+w.id+':'+j]?.g<=2)):members(g)
let q=queue().filter(k=>ws.some(w=>w.id===base(k)));if(obj)q=queue(false,g)
render(row(back(),obj?btn('Изменить',()=>rename(obj)):'')+head(obj?.name||({hard:'Трудные',recent:'Недавние',trash:'Корзина'}[g]||'Все слова'))+(g==='trash'?'':cta('Учить · '+q.length,()=>study(q))+tools(q.length?btn('＋ Слово',()=>edit()):btn('Словарь',()=>go(1)),btn('Импорт',()=>imports()),btn('Экспорт',()=>share(ws,obj?.name))))+rows(ws))}
function insert(a,b,groups=[],context=''){let w=live().find(w=>norm(w.a)===norm(a)&&norm(w.b)===norm(b));if(w){w.groups=[...new Set([...w.groups,...groups])];return w}
w={a,b,groups:[...groups],context,id:id(),time:now()};B.words.push(w);return w}
function edit(w,a='',b='',context='',auto=true){
modal(w?'Карточка':'Новое слово',field('en','English',w?.a||a)+tools(btn('Перевести',()=>translate()))+listen(()=>val('en'))+field('ru','Перевод',w?.b||b)+'<textarea id=ctx placeholder="Пример или заметка">'+esc(w?.context||context)+'</textarea>'+B.groups.map(g=>'<label class=row>'+esc(g.name)+'<input type=checkbox value="'+esc(g.id)+'" '+((w?.groups||[group]).includes(g.id)?'checked':'')+'></label>').join('')+cta('Сохранить',()=>{
let a=val('en'),b=val('ru'),groups=[...dlg.querySelectorAll(':checked')].map(e=>e.value)
if(!a||!b)return alert('Укажите слово и перевод')
let old=live().find(x=>x!==w&&norm(x.a)===norm(a)&&norm(x.b)===norm(b));if(old){if(confirm('Уже есть в словаре. Открыть карточку?'))edit(old);return}
if(w)Object.assign(w,{a,b,groups,context:val('ctx')});else insert(a,b,groups,val('ctx'))
save();dlg.close();if(P===1&&group)collection(group);else if(P!==2&&P!==3)go(P);toast('Сохранено')})+(w?btn('В корзину',()=>{w.deleted=now();save();go(1)},'red'):''))
$('#en').oninput=()=>{dlg.querySelector('.speaker')?.remove();requestId++;$('#ru').value='';$('#ru').placeholder='Перевод'}
$('#ru').oninput=()=>requestId++
if(auto&&a&&!b)translate()
}
function study(keys,mode='write'){
if(!keys.length)return toast('Нет заданий на сейчас')
stack=[];let pos=0
function show(open=false){
let k=keys[pos],undo=stack.length?btn('↶ Отменить',()=>{let [key,old]=stack.pop();if(old)B.states[key]=old;else delete B.states[key];B.logs.pop();pos--;save();show()}):''
if(!k)return render(head('Готово!')+empty('Ответов: '+pos)+cta('Завершить',()=>go(P))+undo,'center')
let v=verbKey(k),i=base(k),j=+k.split(':')[2],w=v?verbs[i]:B.words.find(x=>x.id===i),a=v?w[0]:j?w.b:w.a,b=v?w[j]:j?w.a:w.b,t=now(),input=$('#typed')?.value||'',ok=norm(b).split('/').includes(norm(input)),audio=v&&mode==='audio',context=v&&mode==='context'
let hint=v?(j===1?'Past Simple':'Past Participle')+' · '+w[3]:'Вспомните перевод'
let prompt=context?(j===1?'Yesterday they ___':'They have ___')+' ('+a+')':a
render(row(back(),'<small>'+(pos+1)+' / '+keys.length+'</small>'+undo)+'<progress value="'+pos+'" max="'+keys.length+'"></progress><section class=study><small>'+esc(hint)+'</small><strong>'+esc(audio&&!open?'•••':prompt)+'</strong>'+listen(()=>v?w[0]:w.a)+(open?'<div><h2>'+esc(b)+'</h2>'+empty(esc(v?w.slice(0,3).join(' · '):w.context||''))+(input?empty((ok?'✓ ':'✕ ')+esc(input)):'')+'</div>':'')+'</section>'+(open?tools(...['Не помню','Трудно','Помню','Легко'].map((l,x)=>{
let next=schedule(B.states[k],x+1,v?cfg.vret:cfg.ret,t),dt=next.due-t
return btn('<span>'+l+'<br><small>'+Math.round(dt/(dt<DAY?60000:DAY))+(dt<DAY?' мин':' дн')+'</small></span>',()=>{stack.push([k,B.states[k]]);B.logs.push({k,t,g:x+1,first:!B.states[k]});B.states[k]=next;save();pos++;show()})})):((v?field('typed','Введите форму'):'')+cta('Показать ответ',()=>show(true)))),'center')
if(!open&&audio)say(a)
if($('#typed')){$('#typed').autocomplete='off';$('#typed').onkeydown=e=>{if(e.key==='Enter')show(true)}}
}
show()}
function training(){
let q=queue(true),logs=B.logs.filter(l=>verbKey(l.k)),done=verbs.filter((_,i)=>[1,2].every(j=>B.states['v:'+i+':'+j]?.s>=21)).length
const modes=['Ввод формы','На слух','В предложении'],keys=['write','audio','context'],groups=['Все 100','Базовые · 30','Частые · 30','Дополнительные · 40']
let g=0,mode=0
function menu(){
q=queue(true,g)
let due=q.filter(k=>B.states[k]).length,bad=Object.keys(B.states).filter(k=>verbKey(k)&&B.states[k].g<=2&&!B.skip.includes(base(k))&&(!g||Math.min(3,1+Math.floor(+base(k)/30))===g))
function options(){modal('Тренировка','<label>Группа<select id=range>'+groups.map((x,i)=>'<option '+(i===g?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>Режим<select id=mode>'+modes.map((x,i)=>'<option '+(i===mode?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'+cta('Готово',()=>{mode=$('#mode').selectedIndex;g=$('#range').selectedIndex;menu()}))}
render('<div class=verbs>'+row(head('Глаголы'),btn(ic(7)+' Статистика',()=>stats(true),''))+'<section class=practice><small>СЕГОДНЯ · ФОРМЫ</small><div class=digits>'+digits(q.length)+'</div>'+empty(due+' на повторение · '+(q.length-due)+' новых')+(q.length?cta('Тренироваться',()=>study(q,keys[mode])):empty('На сегодня всё готово'))+'</section><section>'+line('Режим',modes[mode]+' · '+groups[g],options)+line('Все глаголы','Освоено '+done+' из 100',catalog)+(bad.length?line('Разобрать ошибки','Форм: '+bad.length,()=>study(bad,keys[mode])):'')+'</section></div>')}
function catalog(){render(row(back(menu),head('Все глаголы'))+field('find','Поиск по 100 глаголам')+'<div id=list></div>');$('#find').oninput=refresh;refresh()}
function refresh(){let g=0
$('#list').innerHTML=verbs.map((w,i)=>{let ix=String(i),known=B.skip.includes(ix);return (!g||Math.min(3,1+Math.floor(i/30))===g)&&norm(w.join(' ')).includes(norm(val('find')))?line(w.slice(0,3).join(' · '),w[3],()=>modal(w[0],empty(w[3])+w.slice(0,3).map((a,j)=>line(a,j?B.states['v:'+ix+':'+j]?'Повторение '+new Date(B.states['v:'+ix+':'+j].due).toLocaleString():'Новая форма':'Infinitive',()=>say(a.replaceAll('/ ', ', ').replaceAll('/',', ')),'▶')).join('')+btn(known?'Вернуть в обучение':'Уже знаю',()=>{B.skip=known?B.skip.filter(x=>x!==ix):B.skip.concat(ix);save();dlg.close();refresh()})),known?'✓':'›'):''}).join('')}
menu()}
function stats(v=false){let logs=B.logs.filter(l=>verbKey(l.k)===v),days=new Set(logs.map(l=>day(l.t))),streak=0,date=new Date();if(!days.has(day(date)))date.setDate(date.getDate()-1);while(days.has(day(date))){streak++;date.setDate(date.getDate()-1)}
let acc=ls=>ls.length?Math.round(100*ls.filter(l=>l.g>1).length/ls.length)+'%':'—'
render(back(()=>go(v?4:0))+head(v?'Глаголы · статистика':'Статистика слов')+empty('Дней подряд: '+streak+' · Ответов: '+logs.length+' · Точность: '+acc(logs))+[1,2].map(j=>'<div class=line>'+ (v?['Past Simple','Past Participle']:['EN → RU','RU → EN'])[j-1]+'<b>'+acc(logs.filter(l=>l.k.endsWith(':'+(v?j:j-1))))+'</b></div>').join('')+'<h2>Последние 7 дней</h2>'+Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()-i);let n=logs.filter(l=>day(l.t)===day(d)).length;return '<div class=line>'+d.toLocaleDateString()+'<progress style="width:50%" value="'+n+'" max="'+Math.max(cfg.goal,n)+'"></progress>'+n+'</div>'}).join('')+btn(v?'Статистика слов':'Статистика глаголов',()=>stats(!v)))}
const packs=[
'breakfast:завтрак|hungry:голодный|kitchen:кухня|often:часто|outside:снаружи|behind:позади|tomorrow:завтра|quiet:тихий|cheap:дешёвый|near:рядом|tired:уставший|together:вместе|ticket:билет|busy:занятый|always:всегда',
'borrow:взять взаймы:Can I borrow your charger?|receipt:чек:Could I have a receipt?|instead:вместо этого:Let’s walk instead.|miss:пропустить:Don’t miss the last bus.|available:свободный:Is this seat available?|appointment:запись на приём:I have a dentist’s appointment.|neighbour:сосед:My neighbour has a dog.|enough:достаточно:Do we have enough time?|suggest:предложить:What do you suggest?|look after:присматривать:Could you look after my cat?|pick up:забрать:I’ll pick you up at six.|return:вернуть:Can I return this shirt?|crowded:многолюдный:The train was crowded.|agree:соглашаться:I agree with you.|decide:решить:We decided to stay.|arrive:прибывать:What time does it arrive?|order:заказывать:Can we order now?|turn down:убавить:Please turn down the music.|fit:подходить по размеру:These shoes fit me.|repair:ремонтировать:Can you repair my bike?|directions:указания пути:Let’s ask for directions.|lend:дать взаймы:Can you lend me a pen?|abroad:за границей:She studies abroad.|away:на расстоянии:It’s ten minutes away.|prefer:предпочитать:I prefer tea to coffee.|improve:улучшить:I want to improve my English.|worry:беспокоиться:Don’t worry about it.|spend:тратить:How much did you spend?|pay for:платить за:I’ll pay for lunch.|wait for:ждать:Wait for me here.|find out:выяснить:Let’s find out together.',
'afford:позволить себе|avoid:избегать|manage to:суметь|reliable:надёжный|deal with:справляться с|run out of:израсходовать|complain:жаловаться|require:требовать|aware:осведомлённый|likely:вероятный|consider:рассматривать|recommend:рекомендовать|opportunity:возможность|depend on:зависеть от|postpone:откладывать',
'overcome:преодолеть|affect:влиять|outcome:результат|convince:убедить|estimate:оценивать|assume:предполагать|put up with:мириться с|emphasize:подчёркивать|maintain:поддерживать|reasonable:разумный|challenge:испытание|benefit:выгода',
'feasible:осуществимый|reluctant:неохотный|undermine:подрывать|thorough:тщательный|scope:масштаб|ambiguous:неоднозначный|compelling:убедительный|subtle:тонкий|account for:объяснять|inherent:присущий',
'conundrum:головоломка|elusive:неуловимый|scrutinize:тщательно изучать|meticulous:скрупулёзный|pervasive:повсеместный|plausible:правдоподобный|discrepancy:расхождение|tentative:предварительный']
const levels=['A1','A2','B1','B2','C1','C2'],level=()=>cfg.level??1
function levelSelect(){return '<label>Уровень английского<select onchange="cfg.level=+this.value;save();if(P===0)go(0)">'+levels.map((x,i)=>'<option value="'+i+'" '+(i===level()?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'}
function daily(){
let skip=new Set([...(B.known||[]),...live().map(x=>norm(x.a))]),list=packs[level()].split('|'),d=new Date(),start=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY)%list.length
return list.slice(start).concat(list.slice(0,start)).map(x=>x.split(':')).find(x=>!skip.has(x[0]))}
function dailyView(w){
let change=()=>modal('Слово дня',levelSelect()+btn('Сбросить «Уже знаю»',()=>{B.known=[];save();go(0)}))
return '<div class=note>'+row('<small>СЛОВО ДНЯ</small>',btn(levels[level()]+' ⌄',change,''))+(w?'<h3>'+esc(w[0])+' · '+esc(w[1])+'</h3>'+(w[2]?empty(esc(w[2])):'')+tools(btn('Слушать',()=>say(w[0])),btn('Уже знаю',()=>{(B.known??=[]).push(w[0]);save();go(0)}),btn('＋ Слово',()=>edit(null,w[0],w[1],w[2]))):empty('Подборка изучена. Выберите другой уровень.'))+'</div>'}
