const abilities=['Понимание','На слух','Вспоминание','Применение']
const stages=['Новое','Изучаю','Понимаю','Вспоминаю','Активное']
const labels={read:'Вспомни перевод',audio:'Что ты слышишь?',recall:'Вспомни по-английски',gap:'Закончи фразу',scene:'Вспомни по ситуации',dialogue:'Ответь собеседнику',contrast:'Выбери слово',error:'Исправь ошибку',own:'Скажи сам',speed:'Быстрый ответ',intro:'Знакомство'}
const skillFor={read:0,audio:1,recall:2,gap:2,scene:2,dialogue:2,contrast:2,error:2,own:3,speed:2}
function historyOf(w){return w.attempts||[]}
function mastery(w){
 const h=historyOf(w),skills=abilities.map((_,i)=>h.filter(r=>skillFor[r.mode]===i).slice(-5))
 let scores=skills.map(rows=>rows.length?rows.reduce((s,r)=>s+(r.g>=3&&!r.hint?1:r.g===2 ? .35 : 0),0)/rows.length:0)
 let level=0
 if(h.length||B.states['w:'+w.id+':0'])level=1
 if(scores[0]>=.6&&scores[1]>=.6)level=2
 if(level===2&&scores[2]>=.65)level=3
 const independent=skills[3].filter(r=>r.g>=3&&!r.hint)
 if(level===3&&scores[3]>=.75&&new Set(independent.map(x=>day(x.t))).size>=3&&new Set(independent.map(x=>x.prompt)).size>=2)level=4
 return {level,scores,skills}
}
function wordInfo(w){
 let data=material(w),s=mastery(w)
 let content=Array.from(new Set([data.en,data.original,data.reply,w.personal,w.context].filter(Boolean)))
 modal(w.a,empty(esc(w.b)+' · '+stages[s.level])+listen(()=>w.a)+content.map(t=>line(t,t===data.original?data.ru:'',()=>say(t),'▶')).join('')+
 (data.phrase?empty(esc(data.phrase))+empty(esc(data.why)):'')+
 (data.forms?empty(esc(data.forms.join(' · '))):'')+
 '<details><summary>Мой прогресс</summary>'+abilities.map((a,i)=>row(a,'<small>'+s.skills[i].filter(r=>r.g>=3&&!r.hint).length+' из '+s.skills[i].length+'</small>')).join('')+empty('Самостоятельные ответы за последние пять попыток в каждом навыке. Устная речь оценивается самостоятельно.')+'</details>'+
 cta('Потренироваться',()=>lesson([], 'mix',[w]))+btn('Изменить',()=>edit(w)))
}
function vocabularyStats(){
 let counts=stages.map(()=>0)
 for(let w of live())counts[mastery(w).level]++
 return '<details><summary>Активный словарь · '+counts[4]+' из '+live().length+'</summary>'+stages.map((s,i)=>row(s,'<b>'+counts[i]+'</b>')).join('')+empty('Для активного слова нужны понимание, аудирование, вспоминание и самостоятельные примеры в разных ситуациях минимум в три дня.')+'</details>'
}
function optionsFor(w){
 let d=material(w),all=['read','recall','own','speed']
 if(!cfg.silent)all.push('audio')
 if(d.en&&wordPattern(w.a).test(d.en))all.push('gap')
 if(d.situation)all.push('scene','dialogue')
 if(d.other)all.push('contrast','error')
 return all
}
function selectMode(w,direction,previous,exclude=[]){
 let h=historyOf(w),s=mastery(w)
 let pool=optionsFor(w).filter(x=>x!=='speed'&&!exclude.includes(x))
 if(direction===0)pool=pool.filter(x=>skillFor[x]<2)
 if(direction===1)pool=pool.filter(x=>skillFor[x]===2)
 if(!h.length&&pool.includes('read'))return 'read'
 if(!pool.length)return direction===0?'read':'recall'
 function priority(x){
  let skill=skillFor[x],last=h.filter(r=>r.mode===x).at(-1)
  return s.scores[skill]+(x===previous ? .55 : 0)+(last?.g>=3 ? .22 : 0)+(last?.ms>12000?-.12:0)+(x===h.at(-1)?.mode ? .9 : 0)+(skill===3&&!s.skills[2].length?2:0)
 }
 return shuffle(pool).sort((a,b)=>priority(a)-priority(b))[0]
}
function planLesson(source){
 const byId=new Map(live().map(w=>[w.id,w])),tasks=[],seen=new Set(),second=[]
 let budget=(cfg.minutes||15)*60
 let delayed=[]
 for(let k of source){
  let w=byId.get(base(k))
  if(!w)continue
  if(seen.has(w.id)){second.push(k);continue}
  let fresh=!B.states[k]&&!historyOf(w).length&&!B.states['w:'+w.id+':0']
  let cost=fresh?45:24
  if(budget<cost&&tasks.length)break
  budget-=cost;seen.add(w.id)
  if(fresh){tasks.push({w,mode:'intro'});delayed.push({w,k,mode:'read'})}
  else tasks.push({w,k})
  if(delayed.length>=3)tasks.push(delayed.shift())
 }
 tasks.push(...delayed)
 for(let k of second){
  if(budget<24)break
  tasks.push({w:byId.get(base(k)),k});budget-=24
 }
 let words=[...seen].map(i=>byId.get(i))
 if(words.length&&budget>=24&&!cfg.silent){
  let w=words.find(w=>historyOf(w).every(x=>x.mode!=='audio'))||words[0]
  tasks.push({w,mode:'audio',bonus:true});budget-=24
 }
 for(let w of words.slice(0,Math.min(5,Math.ceil(words.length/2)))){
  if(budget<30)break
  let d=material(w),modes=d.other?['scene','dialogue','contrast','error']:d.situation?['scene','dialogue']:optionsFor(w).includes('gap')?['gap']:[]
  if(modes.length){tasks.push({w,mode:modes[historyOf(w).filter(x=>modes.includes(x.mode)).length%modes.length],bonus:true});budget-=30}
 }
 for(let w of words.sort((a,b)=>mastery(a).scores[3]-mastery(b).scores[3]).slice(0,3)){
  if(budget<45)break
  tasks.push({w,mode:'own',bonus:true});budget-=45
 }
 for(let i=1;i<tasks.length;i++)if(tasks[i].w===tasks[i-1].w){
  let index=tasks.findIndex((t,j)=>j>i&&t.w!==tasks[i].w&&t.mode!=='intro'&&tasks.findIndex(a=>a.w===t.w)<i)
  if(index>i)tasks.splice(i,0,tasks.splice(index,1)[0])
 }
 return tasks
}
function missionLeft(){
 let used=live().filter(w=>historyOf(w).some(r=>r.mode==='own'&&day(r.t)===day(now())&&r.g>=3&&!r.hint))
 return Math.max(0,Math.min(3,live().length)-used.length)
}
function practiceHub(){
 let ws=live(),left=missionLeft()
 function run(mode){
  let list=ws.filter(w=>mode==='mix'||optionsFor(w).includes(mode))
  if(mode==='own')list=list.filter(w=>!left||!historyOf(w).some(r=>r.mode==='own'&&day(r.t)===day(now())&&r.g>=3&&!r.hint))
  if(!list.length)return starter(mode)
  lesson([],mode,shuffle(list).slice(0,mode==='own'?left||3:10))
 }
 const types=['audio','scene','gap','dialogue','contrast','error','speed','recall']
 render(row(head('Практика'),btn(ic(7)+' Прогресс',()=>go(6),''))+
 (ws.length?cta('Свободная практика',()=>run('mix')):cta('Выбрать первые слова',()=>starter('mix')))+
 line('Неправильные глаголы','Отдельное расписание и статистика',training)+
 line('Скажи сам',!ws.length?'Свои предложения':left?'Цель на сегодня · осталось '+left:'Цель выполнена',()=>run('own'))+
 line('Истории','Чтение и вопросы',stories)+
 '<details><summary>Выбрать упражнение</summary>'+types.map(x=>line(labels[x],x==='audio'&&cfg.silent?'Сейчас без звука':'',()=>{if(x==='audio'&&cfg.silent){cfg.silent=false;save()}run(x)})).join('')+'</details>'+
 (ws.length?line('Слова для практики','Добавить в словарь',()=>starter('mix')):''),'narrow')
}
function starter(mode){
 const ws=scenes2.split('\n').map(s=>s.split('|'))
 if(!['error','contrast'].includes(mode))for(let list of lexicon.values()){let x=list.find(x=>x.situation&&!x.other);if(x)ws.push([x.a,x.b])}
 let missing=ws.filter(([a,b])=>!live().some(w=>norm(w.a)===a&&material(w).situation))
 if(!missing.length)return modal('Слова для практики',empty('Все слова этой подборки уже есть в словаре.'))
 modal('Слова для практики',empty('Выбери слова с готовыми сценами и диалогами. Они добавятся в словарь.')+
 '<div class=choices>'+missing.map(([a,b],i)=>'<label class=line>'+a+' · '+b.split(',')[0]+'<input type=checkbox value="'+i+'" '+(i<5?'checked':'')+'></label>').join('')+'</div>'+
 cta('Добавить выбранные',async()=>{
 let list=[...dlg.querySelectorAll('input:checked')].map(x=>{let [a,b]=missing[x.value];return insert(a,b.split(',')[0])})
 if(!list.length)return alert('Выбери хотя бы одно слово')
 await save()
 if(mode==='mix'){go(0);let ids=new Set(list.map(w=>w.id));let q=queue(false,'',i=>ids.has(i));if(q.length)lesson(q);else lesson([],'mix',list)}
 else lesson([],mode,list)
 }))
}
let closeMic=()=>{},closeMicRecording=()=>{}
function bindRecorder(){
 let target=$('#micro'),rec,stream,url,alive=true
 if(!target||!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return
 function stop(){stream?.getTracks().forEach(t=>t.stop())}
 closeMic=()=>{if(!alive)return;alive=false;closeMicRecording=()=>{};if(rec?.state==='recording')rec.stop();stop();if(url)URL.revokeObjectURL(url)}
 function ready(){
 target.innerHTML=btn(url?'Записать ещё':'Записать голос',async()=>{
  target.textContent='Доступ к микрофону…'
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true})
   if(!alive||document.hidden)return stop()
   let chunks=[],r=rec=new MediaRecorder(stream)
   r.ondataavailable=e=>chunks.push(e.data)
   r.onstop=()=>{stop();if(!alive)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}));ready()}
   closeMicRecording=()=>{if(r.state==="recording")r.stop()};r.start();target.innerHTML=btn('Остановить',()=>{if(r.state==='recording')r.stop()},'red')
   setTimeout(()=>{if(r.state==='recording')r.stop()},30000)
  }catch{stop();target.textContent='Запись недоступна. Можно сказать вслух или написать.'}
 })
 if(url){let audio=document.createElement('audio');audio.controls=true;audio.src=url;target.append(audio)}
 }
 ready()
}
window.addEventListener('pagehide',()=>closeMic())
document.addEventListener?.('visibilitychange',()=>{if(document.hidden)closeMicRecording()})
const ownPrompts=['Составь вопрос со словом','Расскажи о себе со словом','Придумай реплику для друга со словом','Составь фразу о завтрашнем дне со словом']
function lesson(source=[],kind='mix',words=[]){
 let free=!source.length,start=now(),exit=()=>P===1?collection(group):go(P)
 let tasks=free?words.map(w=>({w,mode:kind==='mix'?null:kind})):planLesson(source)
 if(!tasks.length)return starter('mix')
 let pos=0,steps=[],waiting=new Set(),deadline=start+(cfg.minutes||15)*60000
 function undo(){
  let item=steps.pop()
  if(item.record){
   let {w,k}=item.task
   w.attempts=item.previous;w.personal=item.personal
   if(k){if(item.state)B.states[k]=item.state;else delete B.states[k];B.logs.pop()}
   if(free)B.practice.words--
  }
  pos=item.pos;item.task.undo=true;tasks.length=item.length;waiting=item.waiting;save();show()
 }
 function top(){
  return row(btn('← Выйти',exit,''),'<small>'+Math.min(pos+1,tasks.length)+' / '+tasks.length+'</small>'+ (steps.length?btn('↶ Отмена',undo,''):''))+'<progress value="'+pos+'" max="'+tasks.length+'"></progress>'
 }
 function finish(){
  let answers=steps.filter(s=>s.record),bad=[...new Set(answers.filter(x=>x.record.g<3).map(x=>x.task.w))]
  let used=[...new Set(answers.map(x=>x.task.w))]
  let n=used.filter(w=>mastery(w).level===4).length
  let weak=abilities.map((a,i)=>({a,n:answers.filter(x=>skillFor[x.record.mode]===i&&x.record.g<3).length})).sort((a,b)=>b.n-a.n)[0]
  let summary=empty((free?'Свободная практика · ':'')+Math.max(1,Math.round((now()-start)/60000))+' мин · Ответов '+answers.length)+empty('Разных слов · '+used.length+'　Сложных · '+bad.length)+(n?empty('Активных в занятии · '+n):'')+(weak.n?empty('Стоит повторить · '+weak.a):'')
  render(row(btn('← Выйти',exit,''),steps.length?btn('↶ Отмена',undo,''):'')+'<section>'+head('Готово!')+summary+(waiting.size?empty('Забытые слова вернутся в следующих повторениях.'):'')+(used.length?cta('История дня',()=>storyFor(used,finish)):'')+(bad.length?btn('Повторить сложные',()=>lesson([],'mix',bad)):'')+btn('Завершить',exit,'')+'</section>','center session result')
 }
 function show(){
  closeMic()
  if(!free&&now()<deadline)for(let k of waiting)if(B.states[k]?.due<=now()){tasks.push({w:tasks.find(t=>t.k===k).w,k});waiting.delete(k)}
  if(pos>=tasks.length||(!free&&now()>=deadline&&steps.some(s=>s.record)&&!tasks[pos]?.undo))return finish()
  let task=tasks[pos],{w,k}=task,d=material(w)
  let blocked=tasks.filter(t=>t.w===w&&t!==task&&t.mode).map(t=>t.mode)
  let mode=task.mode??=selectMode(w,k?+k.split(':')[2]:null,steps.at(-1)?.task.mode,blocked)
  if(task.bonus&&mode!=='own'&&steps.some(s=>s.task.w===w&&s.task.mode===mode)){
   let other=optionsFor(w).find(x=>!blocked.includes(x)&&!['speed','own',mode].includes(x))
   if(other)mode=task.mode=other
  }
  if(cfg.silent&&mode==='audio')mode=task.mode='read'
  let time=now(),hint=0,checked=null,typed='',done=false,answer=w.a
  let prompt=historyOf(w).filter(x=>x.mode==='own').length%ownPrompts.length
  let entry={pos,task,state:B.states[k],previous:w.attempts,personal:w.personal,length:tasks.length,waiting:new Set(waiting)}
  function grade(g){
   if(done)return
   done=true
   if(mode!=='intro'){
    if(hint)g=Math.min(g,2)
    if(checked===false)g=1
    
    if(mode==='own'&&typed&&(!wordPattern(w.a).test(typed)||norm(typed)===norm(w.a)))g=Math.min(g,2)
    let t=now()
    entry.record={t,mode,g,hint,ms:task.ms??t-time,prompt:mode==='own'?prompt:undefined,free,answer:typed.slice(0,200)}
    w.attempts=[...historyOf(w),entry.record].slice(-100)
    if(mode==='own'&&g>=3&&typed&&wordPattern(w.a).test(typed))w.personal=typed
    if(free){B.practice??={};B.practice.words=(B.practice.words||0)+1}
    if(k){
     B.logs.push({k,t,g,first:!entry.state,mode})
     B.states[k]=schedule(entry.state,g,cfg.ret,t)
     if(g===1)waiting.add(k)
    }
    save()
   }
   steps.push(entry);pos++;show()
  }
  let full=d.en||w.a
  let sentence=mode==='dialogue'||mode==='contrast'||mode==='error'?d.reply:full
  let q=({read:w.a,recall:w.b,speed:w.b,scene:d.situation,gap:gapText(full,w.a),dialogue:d.question,contrast:d.question,error:d.question,own:w.a,intro:w.a})[mode]||''
  let cloze=['dialogue','contrast','error'].includes(mode)
  let title=mode==='own'?ownPrompts[prompt]:labels[mode]
  let card='<small>'+esc(title)+'</small>'
  if(mode==='audio')card+=btn('▶ Слушать',()=>say(full),'hear')+empty('Вспомни смысл услышанного.')+btn('Без звука',()=>{cfg.silent=true;save();task.mode='read';show()},'')
  else card+='<strong class="'+(q.length>22?'long':'')+'">'+esc(q)+'</strong>'
  if(mode==='intro')card+=empty(esc(w.b))+(d.en?'<div class=phrase>'+esc(d.en)+'</div>':'')+(d.ru&&d.en===d.original?'<small>'+esc(d.ru)+'</small>':'')
  if(['read','intro'].includes(mode)&&!cfg.silent)card+=listen(()=>mode==='intro'?full:w.a)
  if(cloze)card+='<div class=phrase>'+esc(mode==='error'?sentence.replace(wordPattern(w.a),d.other):gapText(sentence,w.a))+'</div>'
  if(mode==='error')card+=empty('Замени одно неверное слово.')
  let fill=['gap','dialogue','error','recall','scene','speed'].includes(mode)
  if(fill)card+='<input id=response lang=en autocomplete=off autocorrect=off autocapitalize=none spellcheck=false placeholder="Введи слово или ответь устно">'
  if(mode==='own')card+=empty(esc(w.b))+'<textarea id=response rows=2 maxlength=240 placeholder="Напиши фразу или скажи вслух"></textarea>'+(cfg.silent?'':'<div id=micro></div>')
  if(mode==='contrast')card+=tools(...shuffle([w.a,d.other]).map(x=>btn(esc(x),()=>reveal(x))))
  if(fill)card+='<div id=hint></div>'+btn('Подсказка',()=>{
   hint=Math.min(3,hint+1)
   $('#hint').textContent=hint===3&&d.en?gapText(d.en,w.a):w.a.slice(0,hint)+'·'.repeat(Math.max(0,w.a.length-hint))
  },'')
  let next=mode==='intro'?cta('Дальше',()=>grade(0)):mode==='contrast'?btn('Не помню',()=>reveal(''),''):cta(mode==='own'?(d.en?'Сравнить с примером':'Оценить ответ'):fill?'Проверить':'Показать ответ',()=>reveal($('#response')?.value.trim()||''))
  render(top()+'<section class="study drill">'+card+'</section>'+next,'center session')
  if(mode==='own')bindRecorder()
  if(mode==='audio')say(full)
  if(mode==='recall'||mode==='speed')paintPhoto(w)
  if(fill)$('#response').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)reveal(val('response'))}
  function reveal(input){
   if(done||!$('.drill'))return
   task.ms=now()-time;typed=input
   if(mode==='contrast'||(fill&&typed))checked=norm(input).replace(/[.!?]+$/,'')===norm(answer)
   let info=mode==='own'?(typed?(wordPattern(w.a).test(typed)?'Слово есть. Проверь смысл и грамматику сам.':'Точное слово не найдено. Проверь форму и смысл.'):'Сравни свою фразу с примером.') : checked===true?'Верно':checked===false?'Вариант карточки': 'Сверь ответ'
   if(mode==='speed')info+=' · '+(task.ms/1000).toFixed(1)+' с'
   let body='<small>'+info+'</small><strong>'+esc(w.a)+'</strong><div>'+esc(w.b)+'</div>'
   if(typed&&checked!==true)body+=empty('Твой ответ · '+esc(typed))
   if(sentence!==w.a)body+='<div class=phrase>'+esc(sentence)+'</div>'
   if(d.ru&&sentence===d.original)body+='<small>'+esc(d.ru)+'</small>'
   if(d.why&&(cloze||checked===false))body+=empty(esc(d.why))
   if(checked===false&&!d.why)body+=empty('Это упражнение проверяет слово из карточки. Другой вариант тоже может подходить.')
   if(mode==='own'&&sentence===w.a)body+=empty('Готового примера нет. Оцени, удалось ли тебе использовать слово.')
   if(!cfg.silent)body+=listen(()=>sentence)
   if(mode==='own'){
    if($("#micro .red")){closeMicRecording();return toast("Прослушай запись и нажми ещё раз")}
    let audio=$('#micro audio')
    closeMicRecording()
    if(audio)audio.remove()
    $('.drill').innerHTML=body
    if(audio)$('.drill').append(audio)
   }else $('.drill').innerHTML=body
   $('.drill').classList.remove('pictured')
   $('.drill').style.backgroundImage=''
   if(mode==='read'||mode==='audio')paintPhoto(w)
   $('.drill').scrollTop=0
   let controls=checked===false&&mode==='contrast'?cta('Повторить позже',()=>grade(1)):checked===false?tools(btn('Повторить позже',()=>grade(1)),btn('Мой вариант подходит',()=>{checked=null;grade(3)})):
   checked===true?cta(hint?'Дальше · с подсказкой':'Дальше',()=>grade(3)):
   tools(...['Забыл','Трудно','Знаю','Легко'].slice(0,hint?2:4).map((text,index)=>btn(text,()=>grade(index+1))))
   m.lastElementChild.outerHTML=controls
   if(!cfg.silent&&['gap','dialogue','contrast','error'].includes(mode))say(sentence)
  }
 }
 show()
}
