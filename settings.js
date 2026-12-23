function settings(){
function toggle(k,t){return '<label class=line>'+t+'<input type=checkbox '+(cfg[k]?'checked':'')+act(()=>{cfg[k]=!cfg[k];save();theme()})+'></label>'}
function number(k,t,min,max){return '<label>'+t+'<input type=number min="'+min+'" max="'+max+'" value="'+cfg[k]+'" onchange="this.value=cfg.'+k+'=Math.max('+min+',Math.min('+max+',Math.round(+this.value)));save()"></label>'}
function page(name,html){modal(name,html)}
function storage(){page('Хранилище',toggle('savePhotos','Сохранять снимки в галерею')+'<label>Автоудаление<select id=ttl>'+[1,3,7,30,0].map(n=>'<option value="'+n+'" '+(cfg.ttl===n?'selected':'')+'>'+(n?n+' дн.':'Никогда')+'</option>').join('')+'</select></label>'+[B.words,B.logs,books,photos].map((x,i)=>'<div class=line>'+['Слова','Повторения','Книги','Фото'][i]+'<small>≈ '+(new Blob([JSON.stringify(x)]).size/1048576).toFixed(2)+' МБ</small></div>').join('')+btn('Очистить незакреплённые фото',()=>{if(confirm('Удалить все незакреплённые фото Remindly?')){photos=photos.filter(p=>p.pin);mediaSave();settings()}},'soft cleanup'))
$('#ttl').onchange=e=>{let n=+e.target.value;if(n===0&&!confirm('Без автоудаления фотографии могут заполнить память браузера. Отключить?')||n&&photos.some(p=>!p.pin&&now()-p.t>=n*DAY)&&!confirm('Удалить фото старше выбранного срока?'))return storage();cfg.ttl=n;save();purge();storage()}}

function learning(){page('Обучение',number('minutes','Занятие, минут',3,60)+number('limit','Новых слов в день',0,200)+number('goal','Цель в словах',1,999)+number('vlimit','Новых глаголов в день',0,100)+toggle('silent','Без звука')+toggle('reverse','Обратные карточки')+toggle('smart','Умные коллекции'))}
render(back(()=>go(0))+head('Настройки')+
line('Оформление','',()=>page('Оформление',toggle('dark','Тёмная тема')+toggle('motion','Анимации')+toggle('widget','Слово дня')+toggle('plain','Однотонный фон')))+
line('Уровень английского',levels[level()],()=>{page('Уровень',levelSelect());dlg.querySelector('select').addEventListener('change',settings)})+
line('Обучение','',learning)+
line('Произношение','',()=>page('Произношение',empty('Системный английский голос')+listen(()=> 'Welcome to Remindly.')))+
line('Хранилище','',storage)+
line('Резервная копия',now()-cfg.backup>7*DAY?'Пора сохранить данные':'',()=>page('Копия',cta('Резервная копия',backup)+btn('Восстановить или объединить',()=>filePick('.remindly',restore))+empty('Данные хранятся в этом браузере. Сохраните копию перед очисткой или сменой устройства.')))+
line('Дополнительно','',()=>page('Дополнительно',empty('Расписание повторений · FSRS 4.5')+number('ret','Удержание слов, %',70,97)+number('vret','Удержание форм, %',70,97)))+'<footer class=credit>Remindly 2.0 · tg @nu6to6</footer>','narrow')
}
function download(name,data){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);dlg.close()}
function backup(){modal('Резервная копия','<label class=row>Включить книги и фотографии<input type=checkbox id=files></label>'+cta('Скачать',()=>{cfg.backup=now();save();download('Remindly-'+now()+'.remindly',JSON.stringify({version:2,base:B,...($('#files').checked?{photos,books}:{})}))}))}
function share(ws,name='Словарь'){let items=ws.map(({a,b,context})=>({a,b,context})),quote=x=>'"'+(/^[=+@-]/.test(x)?"'":'')+x.replaceAll('"','""')+'"'
modal('Поделиться',empty('Без статистики и истории повторений. Примеры и заметки включены в JSON.')+tools(btn('JSON',()=>download('collection.json',JSON.stringify({name,items}))),btn('CSV',()=>download('words.csv','\ufeff'+items.map(w=>[w.a,w.b].map(quote).join(';')).join('\n')))))}
function parseImport(src){
src=src.trim()
if(/^[{\[]/.test(src)){let data=JSON.parse(src);return data.items||data}
return src.split(/\r\n?|\n/).filter(x=>x.trim()).map(x=>{
let sep=/\t|\s+[—–-]\s+/.exec(x)||/[;,](?=(?:[^"]*"[^"]*")*[^"]*$)/.exec(x)
let clean=t=>t.trim().replace(/^"|"$/g,'').replaceAll('""','"')
let a=clean(sep?x.slice(0,sep.index):x),b=sep?clean(x.slice(sep.index+sep[0].length)):lookup(a)
return {a,b}
})}
function mergeImport(items,dest){
let byPair=new Map(),count=0
let key=(a,b)=>JSON.stringify([norm(a),norm(b)])
for(let w of live()){byPair.set(key(w.a,w.b),w)}
for(let item of items){
let a=item.a.trim(),b=item.b.trim(),k=key(a,b),w=byPair.get(k)
if(!w){w={a,b,id:id(),time:now(),context:String(item.context||''),groups:[]};B.words.push(w);count++}
if(dest&&!w.groups.includes(dest))w.groups.push(dest)
byPair.set(k,w)
}
return count}
function imports(){
modal('Импорт слов','<label>Коллекция<select id=dest><option value="">Без коллекции</option>'+B.groups.map(g=>'<option value="'+esc(g.id)+'" '+(g.id===group?'selected':'')+'>'+esc(g.name)+'</option>').join('')+'</select></label><label>TXT, CSV, TSV или JSON<input type=file id=wordfile></label><textarea id=source rows=4 placeholder="Или вставьте слова сюда"></textarea><div id=summary></div><button id=importNow class=cta disabled>Импортировать</button>')
let source=$('#source'),dest=$('#dest'),summary=$('#summary'),button=$('#importNow'),file=$('#wordfile'),items=[]
function preview(){
button.disabled=true
try{
let rows=parseImport(source.value)
items=rows.filter(w=>typeof w?.a==='string'&&typeof w.b==='string'&&w.a.trim()&&w.b.trim())
summary.textContent='Готово: '+items.length+' · Пропущено: '+(rows.length-items.length)
button.textContent='Импортировать · '+items.length
button.disabled=!items.length
}catch{summary.textContent='Не удалось разобрать файл. Проверьте формат.'}}
source.oninput=preview
file.onchange=async()=>{let f=file.files[0];if(!f)return
button.disabled=true;summary.textContent='Читаю файл…'
try{source.value=await f.text();preview()}catch{summary.textContent='Не удалось прочитать файл. Попробуйте вставить текст.'}}
button.onclick=async()=>{
let target=dest.value,old=B.words
button.disabled=true
try{B.words=old.map(w=>({...w,groups:[...w.groups]}))
let count=mergeImport(items,target)
await save()
dlg.close();go(1);collection(target);toast('Новых карточек: '+count+' · Всего: '+members(target).length)
}catch(e){B.words=old;button.disabled=false;summary.textContent='Ошибка импорта: '+e.message}}
}
function combine(x){
let ids=new Map()
for(let g of x.groups){let found=B.groups.find(h=>h.id===g.id||h.name===g.name);if(!found)B.groups.push(g);ids.set(g.id,found?.id||g.id)}
let remap={}
for(let w of x.words){if(w.deleted)continue;let existing=B.words.find(t=>t.id===w.id)||live().find(t=>norm(t.a)===norm(w.a)&&norm(t.b)===norm(w.b)),gs=w.groups.map(i=>ids.get(i)).filter(Boolean);if(existing){existing.groups=[...new Set([...existing.groups,...gs])];if(w.attempts){let rows=[...historyOf(existing),...w.attempts];existing.attempts=[...new Map(rows.map(r=>[r.t,r])).values()].sort((a,b)=>a.t-b.t).slice(-100)}existing.personal??=w.personal;remap[w.id]=existing.id}else B.words.push({...w,groups:gs})}
function map(k){return !verbKey(k)&&remap[base(k)]?k.replace(base(k),remap[base(k)]):k}
for(let [k,s] of Object.entries(x.states)){let key=map(k);if(!B.states[key]||s.last>B.states[key].last)B.states[key]=s}
let set=new Set(B.logs.map(l=>l.k+l.t));for(let l of x.logs){let k=map(l.k);if(!set.has(k+l.t))B.logs.push({...l,k})}
}
async function restore(f){let data;try{data=JSON.parse(await f.text());let x=data.base;if(x.words.some(w=>w.attempts&&(!Array.isArray(w.attempts)||w.attempts.some(r=>!Number.isFinite(r.t)||!Object.hasOwn(skillFor,r.mode)||![1,2,3,4].includes(r.g))))||data.base.stories?.some(r=>!Number.isInteger(r.i)||!narratives[r.i]||!Array.isArray(r.hits)||r.hits.some(a=>typeof a!=='string'))||![1,2].includes(data.version)||!Array.isArray(x.logs)||!Array.isArray(x.skip)||!x.states||!x.prefs||!x.words.every(w=>typeof w.a==='string'&&typeof w.b==='string'&&Array.isArray(w.groups))||!x.groups.every(g=>typeof g.name==='string')||Object.keys(x.states).some(k=>!/^([vw]):[0-9a-f-]+:[012]$/.test(k))||Object.values(x.prefs).some(v=>!['boolean','number'].includes(typeof v))||data.books?.some(b=>!Array.isArray(b.pages)||!Number.isInteger(b.pos))||data.photos?.some(p=>!p.url.startsWith('data:image/jpeg;base64,')))throw Error()}catch{return alert('Некорректная копия')}
modal('Восстановление',empty('Объединение добавляет слова и историю, оставляет местные настройки и файлы. При совпадении берётся более свежее расписание.')+btn('Объединить',async()=>{combine(data.base);await save();go(0)})+btn('Заменить данные',async()=>{if(!confirm('Перезаписать словарь, настройки и прогресс'+(data.books?' и файлы':'')+'?'))return
let tx=db.transaction('data','readwrite'),o=tx.objectStore('data');o.put(data.base,baseKey);if(data.books)o.put({books:data.books,photos:data.photos},filesKey);tx.oncomplete=()=>location.reload();tx.onabort=()=>alert('Ошибка восстановления. Проверьте память.')},'red'))}
