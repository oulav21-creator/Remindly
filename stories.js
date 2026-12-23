// Pick a coherent authored scene by recent vocabulary hits, then adapt length.
const narratives=[
 ['One more minute','My phone is dead. I need to call my sister. “Can I borrow your charger?” I ask Max. “Of course,” he says.','I only have five minutes before my train leaves. Luckily, that is enough time to send a message.','Actually, my sister is already on the platform. She waves at me as soon as I step out of the café.','What do I ask Max for?','A charger','A ticket','Why do I need my phone?','To call my sister','To buy a bike'],
 ['A small habit','I want to improve my English. I decide to read on the bus. I start with one page a day.','I never have enough time at home. On the bus, I can read a short story and listen to a song.','I will probably finish my book this month. Actually, the best part is telling my friends about it afterwards.','Where do I read?','On the bus','In the kitchen','What do I want to improve?','My English','My cooking'],
 ['A table for two','We meet at a café. “Is this table available?” I ask. The waiter smiles and gives us a menu.','I order soup and my friend asks for a sandwich. We share a piece of cake and ask for the bill.','I pay by card and keep the receipt. Outside, we find a quiet place to sit and make plans for next week.','Where do we meet?','At a café','At a bank','Who gives us the menu?','The waiter','A friend'],
 ['The missing key','I cannot find my key. I look in my bag and check my coat. The key is on the kitchen table!','My brother is at home. I ask him to bring it to the office after lunch.','He agrees, but asks me to remind him in an hour. I set an alarm so that neither of us will forget.','Where is the key?','On the table','In my bag','What do I check?','My coat','My desk'],
 ['A new job','Mia has a job interview today. She feels nervous. Her friend calls her and offers some advice.','“Remember to give an example when you talk about your skills,” he says. Mia writes a few notes.','During the interview, the manager asks about a difficult project. Mia explains how her team found a solution.','How does Mia feel?','Nervous','Bored','Who calls her?','A friend','Her manager'],
 ['The last train','We are at the station. Our train leaves soon. “Do not lose your ticket,” I tell Ben.','We run to the wrong platform. A woman helps us find the right one. We just manage to catch the train.','We decide to arrive earlier next time. I never want to miss the last train home.','Where are we?','At the station','At the airport','What must Ben keep safe?','His ticket','His phone'],
 ['A bike for Sunday','My bike is broken. My neighbour can lend me a bike. I ride to the park with my friends.','We stop at the lake and take a photo. It is warm enough to swim, but I have no towel.','On the way back I buy some bread for my neighbour. It is a small way to say thank you.','Who helps me?','My neighbour','My teacher','Where do I go?','To the park','To the office'],
 ['Working from home','My laptop is slow today. I need to finish a report. I save the file and call a colleague.','“Can you share your screen?” she asks. We close three programs and try again. It works!','Before the meeting I send an email to my team. We agree to update the software tomorrow.','What is slow?','My laptop','My train','What do I save?','A file','A seat'],
 ['A rainy morning','It is raining outside. I take my umbrella and walk to the shop. I need milk and bread.','At the corner I see a small dog. It looks cold and wet. I wait with it under a tree.','Its owner arrives a minute later. She is happy to see her dog again and offers to buy me a coffee.','What is the weather like?','Rainy','Sunny','Where am I going?','To the shop','To school'],
 ['A call from home','My mother calls me. “Can you hear me?” she asks. I go to a quiet room and listen.','She wants to visit me next week. We need to choose a day when we are both free.','We finally agree on Friday. I promise to meet her at the airport and help her carry her suitcase.','Who calls me?','My mother','My boss','Where do I go?','To a quiet room','To a noisy street'],
 ['A birthday plan','My sister loves music. I want to buy her a concert ticket. It is too expensive.','I cannot afford two tickets, so I ask a friend to help me make a different plan.','We invite a local musician to play in the garden. My sister says it is the best present she has ever had.','What does my sister love?','Music','Sport','What costs too much?','A ticket','A book'],
 ['A night away','We arrive at a hotel. Our room is small but clean. There is a big mirror by the door.','I put my bag on the chair and open the window. We can see the sea and a beautiful beach.','We decide to stay an extra night. Fortunately, the room is available and the price includes breakfast.','Where do we stay?','At a hotel','At a farm','What is by the door?','A mirror','A table']
]
function storyText(i,l){return narratives[i].slice(1,l===0?2:l===1?3:4).join(' ')}
function storyFor(words,exit=practiceHub){
 let l=level(),ranks=narratives.map((_,i)=>{
  let text=storyText(i,l),hits=words.filter(w=>wordPattern(w.a).test(text))
  return {i,l,hits:hits.map(w=>w.a),t:now()}
 })
 let pick=ranks.sort((a,b)=>b.hits.length-a.hits.length||((B.stories||[]).find(x=>x.i===a.i)?.t||0)-((B.stories||[]).find(x=>x.i===b.i)?.t||0))[0]
 B.stories=[pick,...(B.stories||[]).filter(s=>s.i!==pick.i)].slice(0,12);save()
 openStory(pick,exit)
}
function stories(){
 let recent=live().filter(w=>historyOf(w).length||B.states['w:'+w.id+':0']).sort((a,b)=>(historyOf(b).at(-1)?.t||0)-(historyOf(a).at(-1)?.t||0)).slice(0,30)
 render(back(()=>go(P))+head('Истории')+cta('Подобрать историю',()=>storyFor(recent,stories))+(B.stories||[]).map(s=>line(narratives[s.i][0],s.hits.join(' · ')||'Для чтения',()=>openStory(s,stories))).join(''),'narrow')
}
function openStory(s,exit){
 let data=narratives[s.i],text=storyText(s.i,s.l)
 function question(index){
  if(index>7)return modal('Своими словами',empty('Перескажи историю. '+(s.hits.length?'Попробуй использовать '+esc(s.hits.join(', '))+'.':''))+cta('Готово',exit))
  let correct=data[index+1]
  function answer(v){modal(v===correct?'Верно':'Сверь ответ',empty(data[index])+head(correct)+empty(data[1])+cta(index===4?'Дальше':'Пересказать',()=>question(index+3)))}
  modal(data[index],shuffle(data.slice(index+1,index+3)).map(x=>line(x,'',()=>answer(x))).join(''))
 }
 function paint(){
  let article=$('.reader')
  let spans=[...article.querySelectorAll('span')]
  for(let a of s.hits){
   let parts=norm(a).split(/\s+/)
   spans.forEach((span,i)=>{if(parts.every((part,k)=>norm(spans[i+k]?.textContent||'')===part))spans.slice(i,i+parts.length).forEach(x=>x.classList.add('learned'))})
  }
 }
 render(row(back(exit),btn('Вопросы',()=>question(4)))+head(data[0])+empty(s.hits.length?'Из занятия · '+esc(s.hits.join(', ')):'История для чтения')+tools(btn('Слушать',()=>say(text)),btn('Скрыть текст',()=>{let el=$('.reader');el.hidden=!el.hidden;$('.story .tools button:nth-child(2)').textContent=el.hidden?'Показать текст':'Скрыть текст'}),s.hits.length?btn('Выделение',()=>m.classList.toggle('noMark')):'')+passage(text),'narrow story')
 paint();bindText()
}
