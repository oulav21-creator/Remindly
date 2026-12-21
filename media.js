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
function choose(a){a=a.trim();if(!a)return;let text=article.innerText,i=text.indexOf(a);pick.innerHTML=row('<b>'+esc(a.slice(0,60))+'</b>',btn('Перевести и добавить',()=>edit(null,a,'',text.slice(Math.max(0,i-60),i+a.length+80))))}
article.onclick=e=>{let s=getSelection().toString();if(s)return choose(s);if(e.target.tagName!=='SPAN')return
let list=[...article.querySelectorAll('span')],n=list.indexOf(e.target),start=first??n,l=Math.min(start,n),r=Math.max(start,n);list.forEach((x,i)=>x.classList.toggle('selected',i>=l&&i<=r));first=first===null?n:null;choose(list.slice(l,r+1).map(x=>x.textContent).join(' '))}
article.onmouseup=()=>choose(getSelection().toString());article.ontouchend=()=>setTimeout(()=>choose(getSelection().toString()),150)}
function shelf(){render(row(head('Читалка'),'<small>'+books.length+' / 3</small>')+(books.length<3?cta('Загрузить книгу',()=>filePick('.txt,.epub,.fb2,.pdf',bookFile)):'')+empty('EPUB · PDF с текстом · FB2 · TXT')+books.map(b=>line(b.name,'Страница '+(b.pos+1)+' / '+b.pages.length,()=>read(b))+btn('Удалить',()=>{if(confirm('Удалить книгу? Карточки останутся.')){books=books.filter(x=>x!==b);mediaSave();shelf()}},'red')).join(''))}
async function bookFile(f){render(head('Читаю книгу…'));try{
let txt='',ext=f.name.split('.').pop().toLowerCase(),xml=s=>new DOMParser().parseFromString(s,'application/xml'),body=d=>[...d.querySelectorAll('p,h1,h2,h3,li')].map(x=>x.textContent).join('\n\n')||d.documentElement.textContent
if(ext==='pdf'){let root='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/',pdf=await import(root+'pdf.min.mjs');pdf.GlobalWorkerOptions.workerSrc=root+'pdf.worker.min.mjs';let doc=await pdf.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise;for(let i=1;i<=doc.numPages;i++){let p=await doc.getPage(i);txt+=(await p.getTextContent()).items.map(x=>x.str).join(' ')+'\n\n'}await doc.destroy()}
else if(ext==='epub'){await load('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js','JSZip');let zip=await JSZip.loadAsync(f),get=path=>zip.file(path).async('string'),opf=xml(await get('META-INF/container.xml')).querySelector('rootfile').getAttribute('full-path'),doc=xml(await get(opf));for(let item of doc.querySelectorAll('itemref')){let href=doc.getElementById(item.getAttribute('idref'))?.getAttribute('href');if(href){let path=decodeURIComponent(new URL(href,'https://book/'+opf).pathname.slice(1));txt+=body(xml((await get(path)).replaceAll('&nbsp;',' ')))+'\n\n'}}}
else if(ext==='fb2')txt=body(xml(await f.text()));else if(ext==='txt')txt=await f.text()
if(!txt.trim())throw Error();let pages=[];while(txt.length>1600){let n=txt.lastIndexOf(' ',1600);if(n<800)n=1600;pages.push(txt.slice(0,n));txt=txt.slice(n)}pages.push(txt)
let b={name:f.name,pos:0,pages};books.push(b);await mediaSave();if(P===3)read(b)
}catch{alert('Не удалось извлечь текст. Проверьте формат, защиту книги и доступ к сети.');if(P===3)shelf()}}
let requestId=0,utterance,player,speechId=0
const synth=window.speechSynthesis
synth?.getVoices()
async function say(s){
s=s.trim()
if(!s)return alert('Сначала введите слово')
const token=++speechId
player?.pause()
let started=false,failed=false
async function fallback(){
if(failed||started||token!==speechId)return
failed=true
synth?.cancel()
if(!/^[a-z'-]+$/i.test(s))return alert('Для фраз нужен системный английский голос. Проверьте голоса и звук устройства.')
if(!cfg.audioNet){if(!confirm('Системный голос не запустился. Разрешить поиск аудиозаписи слова через dictionaryapi.dev?'))return;cfg.audioNet=true;save()}
try{
let r=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(norm(s)))
let link=(await r.json()).flatMap(x=>x.phonetics).find(x=>x.audio?.startsWith('https://api.dictionaryapi.dev/'))?.audio
if(!link)throw Error()
if(token!==speechId)return
player=new Audio(link);player.volume=1
try{await player.play()}catch{if(confirm('Запись готова. Воспроизвести?'))await player.play()}
}catch{if(token===speechId)alert('Запись недоступна. Проверьте интернет и английские голоса устройства.')}
}
if(!synth||!window.SpeechSynthesisUtterance)return fallback()
try{
if(synth.speaking||synth.pending)synth.cancel()
synth.resume()
let voices=synth.getVoices().filter(v=>/^en([-_]|$)/i.test(v.lang)),voice=voices.find(v=>v.localService&&v.lang==='en-US')||voices.find(v=>v.localService)||voices[0]
let u=utterance=new SpeechSynthesisUtterance(s)
if(voice)u.voice=voice
u.lang=voice?.lang||'en-US';u.rate=.88;u.volume=1
u.onstart=()=>{started=true}
u.onerror=()=>{started=false;fallback()}
synth.speak(u)
setTimeout(fallback,3000)
}catch{fallback()}
}
let currentRead=null
function read(b){
currentRead=b
const sections=b.pages
if(!Number.isInteger(b.offset))b.offset=0
function font(delta){cfg.font=Math.min(36,Math.max(14,cfg.font+delta));save();read(b)}
function bookmarks(){modal('Закладка',btn('Сохранить это место',()=>{b.mark=b.pos;b.markOffset=b.offset;mediaSave();dlg.close()})+(b.mark!=null?btn('Перейти к закладке',()=>{b.pos=b.mark;b.offset=b.markOffset||0;read(b)}):''))}
render('<div class=booktop>'+back()+btn('A−',()=>font(-2))+btn('A+',()=>font(2))+btn('Закладка',bookmarks)+'</div><div class=bookname>'+esc(b.name)+'</div><div id=paper></div><div id=foot></div>','reading')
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
let pick=$('#pick');pick.firstChild.textContent='Выберите слово или фразу'
foot.innerHTML=row(btn('←',()=>turn(-1)),btn((b.pos+1)+' / '+sections.length+' · '+(pageIndex+1)+' из '+ranges.length,()=>{let n=Number(prompt('Номер раздела (1–'+sections.length+')'));if(Number.isInteger(n)&&n>=1&&n<=sections.length){b.pos=n-1;b.offset=0;layout()}}),btn('→',()=>turn(1)))
mediaSave()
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
window.addEventListener('keydown',e=>{if(!dlg.open&&m.classList.contains('reading')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();currentRead.turn(e.key==='ArrowRight'?1:-1)}})
let resizeTimer
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(m.classList.contains('reading'))currentRead.layout()},100)})
