let photos=[],books=[],activePhoto,localDict={hello:'привет',world:'мир',book:'книга',journey:'путешествие','give up':'сдаваться',never:'никогда',opportunity:'возможность',achieve:'достигать',word:'слово',home:'дом',friend:'друг',cat:'кот',dog:'собака',house:'дом',time:'время',love:'любовь',water:'вода',day:'день',work:'работа',learn:'учиться'}
function lookup(a){let x=norm(a);return live().find(w=>norm(w.a)===x)?.b||verbs.find(w=>w.slice(0,3).some(f=>f.split('/').includes(x)))?.[3]||localDict[x]}
async function translate(){
let ticket=++requestId,a=val('en'),out=$('#ru');if(!a)return
let b=lookup(a);if(b){out.value=b;return}
if(!cfg.online){if(!confirm('Разрешить отправку выбранных слов и фраз в MyMemory для перевода? Бесплатный сервис имеет лимиты. Отключается в настройках.'))return;cfg.online=true;save()}
out.placeholder='Перевожу…'
try{let r=await fetch('https://api.mymemory.translated.net/get?langpair=en%7Cru&q='+encodeURIComponent(a)),data=await r.json();if(+data.responseStatus!==200||!data.responseData?.translatedText)throw Error();if(ticket===requestId&&$('#ru')===out&&val('en')===a){out.value=data.responseData.translatedText;out.placeholder='Перевод'}}catch{if(ticket===requestId){out.placeholder='Перевод недоступен. Введите вручную';alert('Сервис перевода недоступен. Попробуйте ещё раз.')}} }
function load(src,key){if(window[key])return Promise.resolve();return new Promise((ok,no)=>{let s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('Не удалось загрузить библиотеку'));document.head.append(s)})}
function filePick(accept,cb,camera=false){let f=document.createElement('input');f.type='file';f.accept=accept;if(camera)f.capture='environment';f.onchange=()=>{if(f.files.length)cb(f.files[0])};f.click()}
function purge(){let old=photos.length;if(cfg.ttl)photos=photos.filter(p=>p.pin||now()-p.t<cfg.ttl*DAY);if(old!==photos.length){if(!photos.includes(activePhoto))activePhoto=null;mediaSave();if(P===2&&!dlg.open)scan()}}
function scan(){render('<div class=center>'+row(head('Сканер'),btn('Галерея · '+photos.length,gallery))+'<div class=frame>'+ic(2)+'</div>'+cta('Сделать фото',()=>filePick('image/*',photo,true))+btn('Выбрать фото',()=>filePick('image/*',photo))+empty('Выберите слово или фразу после распознавания.')+'</div>','scan')}
async function photo(f){try{let bm=await createImageBitmap(f),c=document.createElement('canvas'),r=Math.min(1,2000/Math.max(bm.width,bm.height));c.width=bm.width*r;c.height=bm.height*r;c.getContext('2d').drawImage(bm,0,0,c.width,c.height);bm.close();let p={url:c.toDataURL('image/jpeg',.84),t:now(),text:''}
if(cfg.savePhotos){photos.unshift(p);await mediaSave()}recognize(p)}catch(e){alert('Не удалось сохранить фото. Проверьте формат и память.')}}
async function recognize(p){activePhoto=p;render(back()+head('Распознавание')+'<div class="frame busy"><img src="'+esc(p.url)+'"></div><progress id=ocr></progress>','center')
try{await load('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js','Tesseract');let {data}=await Tesseract.recognize(p.url,'eng',{logger:x=>{if($('#ocr'))$('#ocr').value=x.progress}});p.text=data.text;await mediaSave()}catch{alert('OCR недоступно. Проверьте интернет или вставьте текст вручную.')}if(P===2&&$('#ocr'))photoText(p)}
function photoText(p){render(row(back(),btn('Повторить OCR',()=>recognize(p)))+'<div class=frame><img src="'+esc(p.url)+'"></div><textarea rows=4 id=raw>'+esc(p.text)+'</textarea>'+btn('Применить правки',()=>{p.text=val('raw');mediaSave();photoText(p)})+passage(p.text),'center');bindText()}
function gallery(){render(back()+head('Галерея')+empty(cfg.ttl?'Автоудаление через '+cfg.ttl+' дн. Закреплённые фото сохраняются.':'Автоудаление выключено')+'<div class=gallery>'+photos.map(p=>'<section><img src="'+esc(p.url)+'"'+act(()=>photoText(p))+'>'+tools(btn(p.pin?'Открепить':'Закрепить',()=>{p.pin=!p.pin;mediaSave();purge();gallery()}),btn('Удалить',()=>{if(confirm('Удалить фото из Remindly?')){photos=photos.filter(x=>x!==p);mediaSave();gallery()}}))+'</section>').join('')+'</div>')}
function passage(t){return '<article class=reader style="font-size:'+cfg.font+'px">'+t.split(/([a-zA-Z]+(?:[’'-][a-zA-Z]+)*)/g).map((w,i)=>i%2?'<span>'+esc(w)+'</span>':esc(w)).join('')+'</article><div id=pick class=sticky>Нажмите слово или выделите фразу</div>'}
function bindText(){let article=$('.reader'),pick=$('#pick'),first=null
function choose(a){
a=a.trim();if(!a)return
let text=article.innerText,i=text.indexOf(a),context=text.slice(Math.max(0,i-60),i+a.length+80),answer=''
function add(){edit(null,a,answer,context,false)}
function showTranslation(){
modal(a,'<output id=translation>Перевожу…</output>'+cta('Добавить',add))
let out=$('#translation')
answer=lookup(a)||''
if(answer){out.textContent=answer;return}
if(!cfg.online){if(!confirm('Отправлять выделенные слова и фразы в MyMemory для перевода?')){dlg.close();return}cfg.online=true;save()}
fetch('https://api.mymemory.translated.net/get?langpair=en%7Cru&q='+encodeURIComponent(a)).then(r=>r.json()).then(data=>{
if(+data.responseStatus!==200||!data.responseData?.translatedText)throw Error()
answer=data.responseData.translatedText;out.textContent=answer
}).catch(()=>out.textContent='Перевод недоступен. Попробуйте ещё раз.')
}
pick.innerHTML=tools(btn('Перевести',showTranslation),btn('Добавить',add,'addSelection'))
}
article.onclick=e=>{let s=getSelection().toString();if(s)return choose(s);if(e.target.tagName!=='SPAN')return
let list=[...article.querySelectorAll('span')],n=list.indexOf(e.target),start=first??n,l=Math.min(start,n),r=Math.max(start,n);list.forEach((x,i)=>x.classList.toggle('selected',i>=l&&i<=r));first=first===null?n:null;choose(list.slice(l,r+1).map(x=>x.textContent).join(' '))}
article.onmouseup=()=>choose(getSelection().toString());article.ontouchend=()=>setTimeout(()=>choose(getSelection().toString()),150)}
async function thumb(blob){
let img=await createImageBitmap(blob),canvas=document.createElement('canvas')
canvas.width=360;canvas.height=Math.min(720,Math.round(360*img.height/img.width))
canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.close()
return canvas.toDataURL('image/jpeg',.85)
}
const bookName=b=>b.title||b.name.replace(/\.(txt|epub|fb2|pdf)$/i,'')
function shelf(){
let add=()=>filePick('.txt,.epub,.fb2,.pdf',bookFile)
function manage(b){modal(bookName(b),btn('Выбрать обложку',()=>filePick('image/*',async f=>{b.cover=await thumb(f);await mediaSave();shelf()}))+btn('Удалить книгу',()=>{if(confirm('Удалить книгу? Карточки останутся.')){books=books.filter(x=>x!==b);mediaSave();shelf()}},'red'))}
render(row(head('Мои книги'),'<small>'+books.length+' / 3</small>')+'<div class=shelves>'+books.map((b,i)=>{
let title=esc(bookName(b)),percent=Math.floor(100*(b.pos+(b.offset||0)/Math.max(1,b.pages[b.pos].length))/b.pages.length)
return '<section>'+btn('<span class=cover>'+(String(b.cover).startsWith('data:image/jpeg;base64,')?'<img alt="" src="'+esc(b.cover)+'">':'<span>'+title+'</span>')+'</span><b>'+title+'</b>',()=>read(b),'volume')+row('<small>'+(percent?percent+'%':'Начало')+'</small>',btn('•••',()=>manage(b),''))+'</section>'}).join('')+(books.length<3?btn('<span class="cover blank">＋</span><b>Добавить книгу</b>',add,'volume'):'')+'</div>'+empty('EPUB · PDF с текстом · FB2 · TXT'),'library')}
async function bookFile(f){render(head('Читаю книгу…'));try{
let title='',cover='',txt='',ext=f.name.split('.').pop().toLowerCase(),xml=s=>new DOMParser().parseFromString(s,'application/xml'),body=d=>[...d.querySelectorAll('p,h1,h2,h3,li')].map(x=>x.textContent).join('\n\n')||d.documentElement.textContent
if(ext==='pdf'){let root='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/',pdf=await import(root+'pdf.min.mjs');pdf.GlobalWorkerOptions.workerSrc=root+'pdf.worker.min.mjs';let doc=await pdf.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise;try{
let page=await doc.getPage(1),viewport=page.getViewport({scale:360/page.getViewport({scale:1}).width}),canvas=document.createElement('canvas')
canvas.width=360;canvas.height=viewport.height;await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;cover=canvas.toDataURL('image/jpeg',.85)
title=(await doc.getMetadata()).info.Title||''
}catch{}
for(let i=1;i<=doc.numPages;i++){let p=await doc.getPage(i);txt+=(await p.getTextContent()).items.map(x=>x.str).join(' ')+'\n\n'}await doc.destroy()}
else if(ext==='epub'){await load('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js','JSZip');let zip=await JSZip.loadAsync(f),get=path=>zip.file(path).async('string'),opf=xml(await get('META-INF/container.xml')).querySelector('rootfile').getAttribute('full-path'),doc=xml(await get(opf));try{
title=doc.getElementsByTagNameNS('*','title')[0]?.textContent.trim()
let ref=doc.querySelector('meta[name=cover]')?.getAttribute('content'),image=doc.querySelector('item[properties~=cover-image]')||(ref&&doc.getElementById(ref))||doc.querySelector('item[media-type^="image/"][href*="cover" i]')
let path=decodeURIComponent(new URL(image.getAttribute('href'),'https://book/'+opf).pathname.slice(1));cover=await thumb(await zip.file(path).async('blob'))
}catch{}
for(let item of doc.querySelectorAll('itemref')){let href=doc.getElementById(item.getAttribute('idref'))?.getAttribute('href');if(href){let path=decodeURIComponent(new URL(href,'https://book/'+opf).pathname.slice(1));txt+=body(xml((await get(path)).replaceAll('&nbsp;',' ')))+'\n\n'}}}
else if(ext==='fb2'){let doc=xml(await f.text());txt=body(doc);title=doc.querySelector('book-title')?.textContent
try{let tag=doc.querySelector('coverpage image'),ref=tag.getAttribute('l:href')||tag.getAttribute('xlink:href')||tag.getAttribute('href'),raw=atob(doc.getElementById(ref.slice(1)).textContent);cover=await thumb(new Blob([Uint8Array.from(raw,x=>x.charCodeAt(0))]))}catch{}}else if(ext==='txt')txt=await f.text()
if(!txt.trim())throw Error();let pages=[];while(txt.length>1600){let n=txt.lastIndexOf(' ',1600);if(n<800)n=1600;pages.push(txt.slice(0,n));txt=txt.slice(n)}pages.push(txt)
let b={name:f.name,title,cover,pos:0,pages};books.push(b);await mediaSave();if(P===3)read(b)
}catch{alert('Не удалось извлечь текст. Проверьте формат, защиту книги и доступ к сети.');if(P===3)shelf()}}
let requestId=0,utterance,player,speechId=0
const synth=window.speechSynthesis
synth?.getVoices()
const recordings=new Map()
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
let context,sourceNode
function playback(){
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
}
function wave(tone=false){
let count=tone?16000:3200,buf=new ArrayBuffer(44+count*2),view=new DataView(buf)
function tag(i,s){for(let j=0;j<s.length;j++)view.setUint8(i+j,s.charCodeAt(j))}
tag(0,'RIFF');tag(8,'WAVEfmt ');tag(36,'data')
for(let [pos,n] of [[4,36+count*2],[16,16],[24,22050],[28,44100],[40,count*2]])view.setUint32(pos,n,true)
for(let [pos,n] of [[20,1],[22,1],[32,2],[34,16]])view.setUint16(pos,n,true)
if(tone)for(let i=0;i<count;i++)view.setInt16(44+2*i,7000*Math.sin(2*Math.PI*(i<8000?440:660)*i/22050)*Math.sin(Math.PI*(i%8000)/8000),true)
return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}))
}
const quiet=wave(),chime=wave(true)
function testSound(){
playback()
sourceNode?.stop();sourceNode=null;player?.pause();++speechId
let audio=player=new Audio(chime)
audio.controls=true
let box=$('#audioCheck')
box.replaceChildren(audio)
audio.play().catch(()=>toast('Нажмите ▶ на плеере'))
}
function unlock(){
playback()
try{
context??=new (window.AudioContext||window.webkitAudioContext)()
context.resume().catch(()=>{})
}catch{}
}
function listen(get){
return '<div class=listen>'+btn('Слушать',()=>ios?spoken(get()):say(get()))+btn(ios?'Голос iOS':'▶ Запись',()=>ios?say(get()):spoken(get()))+'</div>'
}
function spoken(raw){
let text=raw.trim()
if(!text)return alert('Сначала введите слово')
if(!cfg.googleVoice){
if(!confirm('Для озвучки отправить слово или фразу в Google Переводчик? Разрешение можно отключить в настройках. Кнопка «Голос» использует системную речь.'))return say(text)
cfg.googleVoice=true;save()
}
playback()
let token=++speechId
sourceNode?.stop();sourceNode=null;player?.pause();synth?.cancel()
document.querySelectorAll('.speaker').forEach(x=>x.remove())
let host=dlg.open?dlg:m,panel=document.createElement('div')
panel.className='speaker'
let audio=player=document.createElement('audio'),status=document.createElement('small')
status.textContent='Загрузка…'
audio.controls=true;audio.playsInline=true;audio.preload='auto'
panel.append(status,audio)
let target=host.querySelector('.listen')
if(target)target.after(panel);else host.prepend(panel)
let error=()=>{
if(token!==speechId||!panel.isConnected)return
status.textContent='Запись недоступна. Попробуйте системный голос.'
if(/^[a-z'-]+$/i.test(text)&&!panel.querySelector('button'))panel.insertAdjacentHTML('beforeend',btn('Запись из словаря',()=>recorded(text)))
}
audio.onerror=error
audio.onplaying=()=>status.textContent=text
audio.src='https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q='+encodeURIComponent(text)
audio.play().catch(e=>{if(e.name==='NotAllowedError')status.textContent='Нажмите ▶ на плеере';else error()})
}
async function recorded(raw){
let word=norm(raw)
if(!word)return alert('Сначала введите слово')
if(!/^[a-z'-]+$/.test(word))return alert('Для фраз используйте «Слушать». Записи доступны для отдельных слов.')
if(!cfg.audioNet){if(!confirm('Искать записи произношения на dictionaryapi.dev? Сервис получит выбранное слово. Доступ можно отключить в настройках.'))return;cfg.audioNet=true;save()}
let token=++speechId
synth?.cancel();sourceNode?.stop();sourceNode=null;player?.pause()
unlock()
let host=dlg.open?dlg:m
document.querySelectorAll('.speaker').forEach(x=>x.remove())
let panel=document.createElement('div')
panel.className='speaker'
panel.innerHTML='<small>Загружаю запись…</small>'
let target=host.querySelector('.listen')
if(target)target.after(panel);else host.prepend(panel)
let audio=player=document.createElement('audio')
audio.controls=true;audio.preload='auto';audio.playsInline=true;audio.muted=false
panel.append(audio)
let status=panel.firstChild
let current=()=>token===speechId&&panel.isConnected
function play(url){
audio.src=url
audio.onplaying=()=>status.textContent=word
audio.onerror=()=>{recordings.delete(word);status.textContent='Ошибка загрузки аудио. Проверьте сеть или нажмите «Слушать».'}
audio.play().catch(e=>{if(current())status.textContent=e.name==='NotAllowedError'?'Нажмите ▶ на плеере':'Не удалось запустить запись: '+e.name})
}
if(recordings.has(word))return play(recordings.get(word))
audio.src=quiet
let ready=audio.play().catch(()=>{})
try{
let ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),10000)
let response=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(word),{signal:ctrl.signal})
let data=await response.json()
clearTimeout(timeout)
let urls=data.flatMap(x=>x.phonetics||[]).map(x=>x.audio?.startsWith('//')?'https:'+x.audio:x.audio||'').filter(x=>x.startsWith('https://api.dictionaryapi.dev/'))
if(!urls.length)throw Error()
await ready
for(let url of new Set(urls)){
if(!current())return
try{
let ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),5000)
let mp3=await fetch(url,{signal:ctrl.signal})
if(!mp3.ok)continue
let bytes=await mp3.arrayBuffer()
clearTimeout(timeout)
let buffer=await context.decodeAudioData(bytes.slice(0))
if(!current())return
let local=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
if(recordings.size>=30){let key=recordings.keys().next().value;URL.revokeObjectURL(recordings.get(key));recordings.delete(key)}
recordings.set(word,local)
if(context.state!=='running')return play(local)
audio.src=local
let node=sourceNode=context.createBufferSource()
node.buffer=buffer;node.connect(context.destination);node.start()
status.textContent=word
node.onended=()=>{if(sourceNode===node)sourceNode=null}
return
}catch{}
}
for(let url of new Set(urls)){
if(!current())return
try{audio.src=url;await audio.play();status.textContent=word;return}
catch(e){if(e.name==='NotAllowedError'){status.textContent='Нажмите ▶ на плеере';return}}
}
throw Error()
}catch{if(current()){audio.remove();status.textContent='Запись не найдена или нет сети. Используйте «Слушать».'}}
}
function say(s){
s=s.trim()
if(!s)return alert('Сначала введите слово')
if(!synth||!window.SpeechSynthesisUtterance)return recorded(s)
let token=++speechId,started=false
playback()
sourceNode?.stop();sourceNode=null;player?.pause()
function failed(){
if(token!==speechId||started)return
started=true
if(cfg.audioNet&&/^[a-z'-]+$/i.test(s))recorded(s)
else alert('Голос не запустился. Для отдельного слова нажмите «▶ Запись».')
}
try{
if(synth.pending||synth.speaking)synth.cancel()
if(synth.paused)synth.resume()
if(ios){
let prime=player=new Audio(quiet)
prime.playsInline=true;prime.play().catch(()=>{})
}
let u=utterance=new SpeechSynthesisUtterance(s)
u.lang='en-US';u.rate=.9;u.volume=1
if(ios){let voices=synth.getVoices().filter(v=>/^en[-_]/i.test(v.lang));let v=voices.find(x=>x.lang==='en-US'&&x.localService)||voices[0];if(v){u.voice=v;u.lang=v.lang}}else{
let v=synth.getVoices().find(x=>x.localService&&x.lang==='en-US')
if(v)u.voice=v
}
u.onstart=()=>started=true
u.onerror=()=>{started=false;failed()}
synth.speak(u)
setTimeout(failed,3500)
}catch{failed()}
}
let currentRead=null
function read(b){
currentRead=b
const sections=b.pages
if(!Number.isInteger(b.offset))b.offset=0
const faces=['Georgia','Times New Roman','Arial','Verdana','Palatino','Системный']
const themes=['Система','Белый','Бумага','Серый','Ночь']
if(!Array.isArray(b.marks))b.marks=b.mark==null?[]:[{pos:b.mark,offset:b.markOffset||0}]
function appearance(){
m.style.setProperty('--face',cfg.face===5?'system-ui':(faces[cfg.face]||'Georgia')+', serif')
m.dataset.tone=themes[cfg.tone]?cfg.tone:0
}
function options(){
const anchor=b.offset
function apply(){b.offset=anchor;appearance();layout();save();sync()}
function sync(){
$('#sample').style.font=cfg.font+'px '+m.style.getPropertyValue('--face');$('#pts').textContent=cfg.font+' px'
$('#size').value=cfg.font
$('#minus').disabled=cfg.font<=14
$('#plus').disabled=cfg.font>=36
dlg.querySelectorAll('.swatch').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===(cfg.tone||0))))
}
function size(n){cfg.font=Math.min(36,Math.max(14,n));apply()}
modal('Вид страницы','<div class=appearance><div class=sizebar><button id=minus aria-label="Уменьшить шрифт">А−</button><output id=pts></output><button id=plus aria-label="Увеличить шрифт">А+</button></div><input id=size type=range aria-label="Размер шрифта" min=14 max=36 step=1><label>Шрифт<select id=face>'+faces.map((f,i)=>'<option value="'+i+'" '+(i===(cfg.face||0)?'selected':'')+'>'+f+'</option>').join('')+'</select></label><div>Фон</div><div class=tones>'+themes.map((t,i)=>btn('<i></i>'+t,()=>{cfg.tone=i;apply()},'swatch')).join('')+'</div><div id=sample>The quiet morning</div>'+btn('Готово',()=>dlg.close())+'</div>')
$('#minus').onclick=()=>size(cfg.font-1)
$('#plus').onclick=()=>size(cfg.font+1)
$('#size').oninput=e=>size(+e.target.value)
$('#face').onchange=e=>{cfg.face=+e.target.value;apply()}
sync()
}
function marksHere(){let [a,z]=ranges[pageIndex];return b.marks.filter(x=>x.pos===b.pos&&x.offset>=a&&x.offset<z)}
function paintMark(){
let on=marksHere().length>0,el=$('#ribbon')
el.setAttribute('aria-pressed',String(on));el.setAttribute('aria-label',on?'Снять закладку':'Добавить закладку')
}
function toggleMark(){
let hits=marksHere()
if(hits.length)b.marks=b.marks.filter(x=>!hits.includes(x))
else b.marks.push({pos:b.pos,offset:b.offset})
paintMark();mediaSave()
}
function bookmarks(){
modal('Закладки',b.marks.length?b.marks.slice().sort((x,y)=>x.pos-y.pos||x.offset-y.offset).map(x=>line((sections[x.pos]||'').slice(x.offset,x.offset+60).trim()+'…',Math.floor(100*(x.pos+x.offset/Math.max(1,sections[x.pos].length))/sections.length)+'%',()=>{b.pos=x.pos;b.offset=x.offset;dlg.close();layout()})).join(''):empty('Нажмите на ленту в правом верхнем углу, чтобы сохранить страницу.'))
}
render('<div class=booktop>'+btn('‹ Книги',shelf,'')+'<span>'+esc(bookName(b))+'</span>'+btn('Аа',options,'')+'<button aria-label="Все закладки"'+act(bookmarks)+'>'+ic(1)+'</button><button id=ribbon'+act(toggleMark)+'><svg viewBox="0 0 24 32"><path d="M3 2H21V29L12 22L3 29Z"/></svg></button></div><div id=paper></div><div id=foot></div>','reading')
appearance()
const paper=$('#paper'),foot=$('#foot')
let ranges=[],pageIndex=0,firstTouch
function layout(){
if(!paper.isConnected||!paper.clientHeight)return
let txt=sections[b.pos],start=0
paper.innerHTML='<article class=reader></article>'
let test=paper.firstChild;test.style.fontSize=cfg.font+'px'
ranges=[]
do{
let lo=start+1,hi=txt.length
while(lo<hi){let mid=Math.ceil((lo+hi)/2);test.innerHTML=passage(txt.slice(start,mid).trim()).split('</article>')[0].replace(/^<article[^>]*>/,'')
if(test.getBoundingClientRect().height>paper.clientHeight-5)hi=mid-1;else lo=mid}
let end=lo
if(end<txt.length&&!/\s/.test(txt[end])){let n=txt.slice(start,end).search(/\s+\S*$/);if(n>0)end=start+n}
while(end<txt.length&&/\s/.test(txt[end]))end++
while(end>start+1){
test.innerHTML=passage(txt.slice(start,end).trim()).split('</article>')[0].replace(/^<article[^>]*>/,'')
if(test.offsetHeight<=paper.clientHeight-3)break
let cut=txt.slice(start,end).trimEnd().lastIndexOf(' ')
end=cut>0?start+cut+1:end-1
}
ranges.push([start,end]);start=end
}while(start<txt.length)
pageIndex=b.offset===-1?ranges.length-1:Math.max(0,ranges.findIndex(([a,z])=>a<=b.offset&&b.offset<z));draw()
}
function draw(){
let [a,z]=ranges[pageIndex];b.offset=a
paper.innerHTML=passage(sections[b.pos].slice(a,z).trim())
bindText()
let pick=$('#pick');pick.replaceChildren()
foot.innerHTML=row(btn('←',()=>turn(-1)),btn(Math.round(100*(b.pos+z/Math.max(1,sections[b.pos].length))/sections.length)+'%',()=>{let n=Number(prompt('Номер раздела (1–'+sections.length+')'));if(Number.isInteger(n)&&n>=1&&n<=sections.length){b.pos=n-1;b.offset=0;layout()}}),btn('→',()=>turn(1)))
paintMark();mediaSave()
}
function turn(delta){
if(!ranges.length)return
let next=pageIndex+delta
if(next>=0&&next<ranges.length){pageIndex=next;draw();return}
let pos=b.pos+delta
if(pos<0||pos>=sections.length)return toast(delta>0?'Конец книги':'Начало книги')
b.pos=pos;b.offset=delta<0?-1:0;layout()
}
paper.ontouchstart=e=>{firstTouch=e.touches[0]}
paper.ontouchend=e=>{let t=e.changedTouches[0];if(firstTouch&&Math.abs(t.clientX-firstTouch.clientX)>55&&Math.abs(t.clientY-firstTouch.clientY)<50&&!getSelection().toString())turn(t.clientX<firstTouch.clientX?1:-1)}
currentRead={turn,layout}
layout()
}
window.addEventListener('keydown',e=>{if(!dlg.open&&m.classList.contains('reading')&&e.key==='Escape')return shelf();if(!dlg.open&&m.classList.contains('reading')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();currentRead.turn(e.key==='ArrowRight'?1:-1)}})
let resizeTimer
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(m.classList.contains('reading'))currentRead.layout()},100)})
