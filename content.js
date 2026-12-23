// Each group shares a sentence frame. Only exact headwords and matching senses qualify.
const lexicon=new Map()
function register(a,b,en='',extra={}){
 let key=norm(a)
 if(!lexicon.has(key))lexicon.set(key,[])
 lexicon.get(key).push({a:key,b,en,...extra})
}
function material(w){
 let entries=lexicon.get(norm(w.a))||[]
 let senses=t=>norm(t).split(/[,;/]/).map(s=>s.trim()).filter(Boolean)
 let entry=entries.find(x=>x.en&&senses(x.b).some(b=>senses(w.b).includes(b)))
 let original=String(w.context||'').trim()
 let custom=original.length<260&&original.split(/\s+/).length>2&&wordPattern(w.a).test(original)&&!/[а-яё]/i.test(original)
 return {...entry,en:custom?original:entry?.en||'',original:entry?.en||''}
}
function wordPattern(a){
 return new RegExp('(?<![a-z])'+a.trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![a-z])','i')
}
function gapText(text,a){return text.replace(new RegExp(wordPattern(a).source,'gi'),'_____')}
function buildContent(){
 for(let [i,pack] of packs.entries())for(let row of pack.split('|')){
  let [a,b,en]=row.split(':');register(a,b,en,{level:i})
 }
 verbs.forEach(([a,b,c,ru],i)=>{
  let ex=examples(i)
  for(let [j,f] of [a,b,c].entries())for(let variant of f.split('/'))if(wordPattern(variant).test(ex[j][0]))register(variant,ru,ex[j][0],{ru:ex[j][1],forms:[a,b,c]})
 })
 for(let row of frames.split('\n')){
  let [template,...pairs]=row.split('|')
  for(let entry of pairs){let [a,b]=entry.split('=');register(a,b,template.replace('~',a))}
 }
 for(let row of scenes2.split('\n')){
  let [a,b,en,ru,situation,question,reply,other,why,phrase]=row.split('|')
  let item={a,b,en,ru,situation,question,reply,other,why,phrase}
  if(!lexicon.has(a))lexicon.set(a,[])
  lexicon.get(a).unshift(item)
 }
}
const scenes2=`borrow|брать взаймы,брать на время,взять взаймы,одолжить|Can I borrow your charger?|Можно взять твою зарядку на время?|Телефон разрядился. Попроси у коллеги зарядку на час.|Do you need a pen?|Yes, can I borrow yours?|lend|Borrow — взять у другого человека. Lend — дать другому.|borrow something from a friend
lend|давать взаймы,дать взаймы,одалживать|I can lend you my bike.|Я могу дать тебе велосипед на время.|Друг хочет доехать до парка. Предложи ему свой велосипед на время.|Can I use your phone?|Sure, I can lend it to you.|borrow|Когда вещь отдаёшь ты, используй lend. Получатель может её borrow.|lend someone a hand
actually|на самом деле,вообще-то|I actually live in Berlin.|Вообще-то я живу в Берлине.|Тебя приняли за туриста. Мягко поправь собеседника и скажи, что живёшь здесь.|Is this your first visit?|Actually, I live here.|currently|Actually вводит уточнение. Currently значит «в настоящее время».|actually quite easy
currently|в настоящее время,сейчас|We are currently closed.|Сейчас мы закрыты.|Клиент спрашивает, работает ли магазин в данный момент. Сообщи, что он пока закрыт.|Where do you work?|I am currently looking for a job.|actually|Currently указывает на текущее время. Actually уточняет факт.|currently available
decide|решать,решить,принимать решение|We need to decide today.|Нам нужно решить сегодня.|Вы выбираете между двумя квартирами. Скажи, что сегодня нужно сделать выбор.|Which one do you want?|I can't decide yet.|decision|После can нужен глагол decide. Decision — существительное.|decide to do something
decision|решение|It was a difficult decision.|Это было трудное решение.|Расскажи о непростом выборе, который ты сделал вчера.|Are you ready to choose?|I need time to make a decision.|decide|После артикля a нужно существительное decision.|make a decision
probably|вероятно,скорее всего,наверное|I'll probably be late.|Я, скорее всего, опоздаю.|Автобус задерживается. Предупреди друга, что, скорее всего, опоздаешь.|Will it rain?|It will probably rain tonight.|possible|Probably описывает вероятность действия. Possible — прилагательное.|will probably need
enough|достаточно,хватит|We have enough time.|У нас достаточно времени.|До поезда ещё час. Успокой друга, времени хватает.|Should we buy more bread?|No, we have enough bread.|too|Enough перед существительным означает достаточное количество.|enough time
improve|улучшать,улучшить,совершенствовать|I want to improve my English.|Я хочу улучшить свой английский.|Расскажи другу, какой навык ты хочешь развить в этом году.|Why do you practise every day?|I want to improve my pronunciation.|improvement|После want to нужен глагол. Improvement означает улучшение.|improve your skills
available|доступный,свободный,в наличии|Are you available on Friday?|Ты свободен в пятницу?|Хочешь назначить встречу. Уточни, свободен ли коллега завтра.|Can we book this room?|Yes, it is available now.|availability|После is здесь нужно прилагательное. Availability — доступность.|available for a meeting
need|нуждаться,нуждаться в,нужно,нужен|I need your help.|Мне нужна твоя помощь.|Не можешь поднять коробку. Скажи другу, что тебе нужна помощь.|Are you ready?|I need five more minutes.|necessary|После I здесь нужен глагол. Necessary — необходимый.|need to leave
say|сказать,говорить|What did you say?|Что ты сказал?|Ты не расслышал слова друга. Спроси, что он сказал.|Did she agree?|She didn't say anything.|tell|Say something. С tell обычно указывают, кому говорят.|say hello
tell|рассказывать,сказать|Please tell me the truth.|Пожалуйста, скажи мне правду.|У тебя нет часов. Спроси прохожего, который час.|Do you know the way?|Can you tell me how to get there?|say|Tell me — сказать мне. С say перед me нужен to.|tell someone a story
hear|слышать,услышать|Can you hear me?|Ты меня слышишь?|Звонок прерывается. Проверь, слышит ли тебя собеседник.|Is the sound on?|I can't hear anything.|listen|Hear — воспринимать звук. Listen to — намеренно слушать.|hear a noise
listen|слушать|I listen to music on the bus.|Я слушаю музыку в автобусе.|Расскажи, что любишь слушать музыку по дороге на работу.|What do you do on the train?|I listen to podcasts.|hear|Перед объектом после listen ставится to.|listen to music
remember|помнить,вспоминать,вспомнить|I remember your name.|Я помню твоё имя.|Скажи знакомому, что помнишь вашу первую встречу.|Do you know the address?|I remember the street but not the number.|remind|Remember — помнить самому. Remind — напоминать другому.|remember to call
remind|напоминать,напомнить|Please remind me to call Mum.|Напомни мне позвонить маме.|Боишься забыть о встрече. Попроси друга напомнить тебе о ней.|Will you buy milk?|Please remind me after work.|remember|Remind me — напомни мне. Remember — помнить самому.|remind someone to do something
make|делать,создавать,сделать|Let's make a plan.|Давай составим план.|Предложи вместе составить план на неделю.|What should we do first?|Let's make a list.|do|Со списком, планом и решением употребляют make.|make a mistake
do|делать,сделать|I do my homework after dinner.|Я делаю уроки после ужина.|Скажи, что перед прогулкой тебе нужно сделать уроки.|Can you come out?|I have to do my homework first.|make|Устойчивое сочетание — do homework.|do the dishes
miss|пропустить,опоздать на|Don't miss the last bus.|Не пропусти последний автобус.|Предупреди друга, что он рискует не успеть на последний автобус.|Why are you running?|I don't want to miss my train.|lose|Miss a train — не успеть на поезд. Lose — потерять вещь.|miss a flight
lose|терять,потерять|Don't lose your ticket.|Не потеряй билет.|Друг кладёт билет в открытый карман. Попроси его не потерять билет.|Why take a photo of the ticket?|I might lose it.|miss|Lose — перестать иметь вещь. Miss — пропустить событие.|lose your keys
bring|приносить,принести|Can you bring some water?|Принесёшь немного воды?|Ты дома. Попроси гостя принести с собой хлеб.|Do we need anything for dinner?|Please bring some bread here.|take|Bring описывает движение сюда. Take — отсюда в другое место.|bring a friend
take|брать,взять,отнести|Please take this to the office.|Отнеси это в офис.|Попроси друга забрать пакет отсюда и отнести в офис.|Where should this go?|Please take it away from here.|bring|Take away — унести отсюда. Bring — принести сюда.|take a break
advice|совет,советы|I need some advice.|Мне нужен совет.|Ты выбираешь ноутбук. Попроси друга дать совет.|Can I help?|I need some advice about laptops.|advise|Advice — неисчисляемое существительное. Advise — глагол.|a piece of advice
advise|советовать,посоветовать|What do you advise?|Что ты советуешь?|Попроси опытного коллегу посоветовать тебе, как поступить.|Should I wait?|I would advise you to wait.|advice|После would нужен глагол advise.|advise someone to wait
quiet|тихий,тихо|This street is quiet.|На этой улице тихо.|Ты ищешь спокойное место для работы. Опиши, какая комната нужна.|Where can I study?|The library is quiet.|quite|Quiet описывает тишину. Quite означает «довольно».|a quiet place
quite|довольно,вполне|It's quite cold today.|Сегодня довольно холодно.|Расскажи другу, что сегодня довольно прохладно.|Is it expensive?|It's quite expensive.|quiet|Quite усиливает прилагательное. Quiet — тихий.|quite good
receipt|чек,квитанция|Can I have a receipt?|Можно чек?|Ты уже оплатил покупку. Попроси подтверждение оплаты.|Have you paid?|Yes, here's the receipt.|bill|Receipt подтверждает оплату. Bill показывает сумму к оплате.|keep the receipt
bill|счёт,счет|Could we have the bill?|Можно нам счёт?|Ты закончил ужин и хочешь оплатить заказ. Обратись к официанту.|Have you paid yet?|No, I'm waiting for the bill.|receipt|Bill приносят перед оплатой. Receipt выдают после неё.|pay the bill
afford|позволить себе|I can't afford a car.|Мне не по карману машина.|Объясни, что не можешь позволить себе новый телефон.|Why keep your old bike?|I can't afford a new one.|expensive|После can't нужен глагол. Expensive описывает цену.|afford to travel`
const frames=`Can we meet at the ~?|airport=аэропорт|station=станция|entrance=вход|exit=выход|corner=угол|crossroads=перекрёсток|bridge=мост|bus stop=автобусная остановка|platform=платформа|reception desk=стойка регистрации|ticket office=билетная касса|harbour=гавань|gate=ворота|fountain=фонтан
Is there a ~ nearby?|pharmacy=аптека|bank=банк|museum=музей|theatre=театр|cinema=кинотеатр|supermarket=супермаркет|market=рынок|bakery=пекарня|hospital=больница|clinic=клиника|hotel=отель|restaurant=ресторан|café=кафе|library=библиотека|gym=спортзал|park=парк|beach=пляж|pool=бассейн|playground=детская площадка|post office=почта|shop=магазин|garage=гараж|petrol station=заправка|car park=парковка
We walked past the ~.|river=река|lake=озеро|forest=лес|hill=холм|church=церковь|castle=замок|square=площадь|tower=башня|school=школа|university=университет|factory=завод|stadium=стадион|office=офис|garden=сад|building=здание|village=деревня|palace=дворец|farm=ферма|stadium entrance=вход на стадион
I left my ~ at home.|umbrella=зонт|charger=зарядка|wallet=кошелёк|passport=паспорт|ticket=билет|backpack=рюкзак|suitcase=чемодан|luggage=багаж|phone=телефон|laptop=ноутбук|camera=фотоаппарат|watch=часы|ring=кольцо|card=карта|notebook=блокнот|dictionary=словарь|key=ключ|glasses=очки|headphones=наушники|pen=ручка|pencil=карандаш|bottle=бутылка|bag=сумка|towel=полотенце|map=карта|book=книга|tablet=планшет|password=пароль|driving licence=водительские права
I bought a new ~ yesterday.|coat=пальто|dress=платье|hat=шляпа|scarf=шарф|shirt=рубашка|skirt=юбка|sweater=свитер|jacket=куртка|belt=ремень|uniform=форма|suit=костюм|bike=велосипед|car=машина|chair=стул|desk=письменный стол|table=стол|mirror=зеркало|lamp=лампа|sofa=диван|fridge=холодильник|blanket=одеяло|pillow=подушка|brush=щётка|shelf=полка|carpet=ковёр|clock=часы|battery=батарейка
Would you like some ~?|water=вода|coffee=кофе|tea=чай|milk=молоко|juice=сок|soup=суп|sugar=сахар|salt=соль|pepper=перец|honey=мёд|cheese=сыр|bread=хлеб|chicken=курица|meat=мясо|fish=рыба|fruit=фрукты|salad=салат|rice=рис|butter=сливочное масло|cake=торт|chocolate=шоколад|ice cream=мороженое|jam=варенье|yoghurt=йогурт|cream=сливки|pasta=паста|lemonade=лимонад|vegetables=овощи|grapes=виноград|strawberries=клубника
Can you pass me the ~?|fork=вилка|knife=нож|spoon=ложка|plate=тарелка|cup=чашка|glass=стакан|bowl=миска|menu=меню|napkin=салфетка|kettle=чайник|pan=сковорода|apple=яблоко|orange=апельсин|banana=банан|sandwich=бутерброд|egg=яйцо|lemon=лимон|tomato=помидор|onion=лук|carrot=морковь|potato=картофель
My sister is a ~.|doctor=врач|nurse=медсестра|teacher=учитель|driver=водитель|manager=менеджер|developer=разработчик|designer=дизайнер|lawyer=юрист|chef=шеф-повар|photographer=фотограф|journalist=журналист|writer=писатель|singer=певица|student=студентка|pilot=пилот|scientist=учёный|dentist=стоматолог|guide=гид|mechanic=механик|musician=музыкант|waiter=официант|programmer=программист
I sent a message to my ~.|friend=друг|neighbour=сосед|colleague=коллега|boss=начальник|cousin=двоюродный брат|brother=брат|sister=сестра|parents=родители|father=отец|mother=мать|husband=муж|wife=жена|son=сын|daughter=дочь|uncle=дядя|aunt=тётя|grandmother=бабушка|grandfather=дедушка|partner=партнёр|customer=клиент|classmate=одноклассник|coach=тренер
Let's talk about the ~ tomorrow.|project=проект|plan=план|problem=проблема|solution=решение|mistake=ошибка|meeting=встреча|schedule=расписание|price=цена|discount=скидка|offer=предложение|order=заказ|delivery=доставка|contract=договор|budget=бюджет|salary=зарплата|interview=собеседование|job=работа|company=компания|team=команда|report=отчёт|result=результат|idea=идея|question=вопрос|answer=ответ|example=пример|reason=причина|difference=разница|choice=выбор|change=изменение|task=задача|rule=правило|test=тест|course=курс|lesson=урок|exam=экзамен|topic=тема|story=история|article=статья|message=сообщение|email=электронное письмо|news=новости|event=событие|competition=соревнование|journey=путешествие|trip=поездка|flight=рейс|holiday=отпуск|party=вечеринка|wedding=свадьба|concert=концерт|show=шоу|film=фильм|match=матч|game=игра|weather=погода
I feel ~ today.|tired=уставший|happy=счастливый|sad=грустный|excited=взволнованный|nervous=нервный|hungry=голодный|thirsty=испытывающий жажду|sick=больной|ill=больной|lonely=одинокий|confident=уверенный|strong=сильный|weak=слабый|angry=сердитый|bored=скучающий|relaxed=расслабленный|worried=обеспокоенный|better=лучше|worse=хуже|great=отлично|comfortable=комфортно|sleepy=сонный|calm=спокойный|lucky=удачливый
The room was very ~.|clean=чистый|dirty=грязный|bright=светлый|dark=тёмный|small=маленький|large=большой|hot=жаркий|cold=холодный|warm=тёплый|cool=прохладный|noisy=шумный|crowded=переполненный|cheap=дешёвый|expensive=дорогой|modern=современный|old=старый|beautiful=красивый|dry=сухой|tidy=аккуратный|messy=неопрятный|unusual=необычный
That sounds ~.|interesting=интересный|boring=скучный|easy=лёгкий|difficult=трудный|strange=странный|important=важный|useful=полезный|dangerous=опасный|safe=безопасный|funny=смешной|amazing=удивительный|wonderful=замечательный|terrible=ужасный|perfect=идеальный|reasonable=разумный|possible=возможный|impossible=невозможный|simple=простой|complicated=сложный|serious=серьёзный|familiar=знакомый|fair=справедливый|unfair=несправедливый|necessary=необходимый
Please ~ the file.|open=открыть|close=закрыть|save=сохранить|delete=удалить|download=скачать|upload=загрузить|share=поделиться|check=проверить|print=распечатать|copy=копировать|rename=переименовать|move=переместить|update=обновить|edit=редактировать|attach=прикрепить|create=создать|select=выбрать|remove=убрать
Can you ~ this for me?|explain=объяснить|translate=перевести|repeat=повторить|describe=описать|fix=исправить|repair=ремонтировать|carry=нести|hold=держать|prepare=подготовить|book=забронировать|confirm=подтвердить|cancel=отменить|arrange=организовать|collect=забрать|deliver=доставить|wrap=завернуть|sign=подписать|complete=завершить|finish=закончить|solve=решить|replace=заменить
We can ~ together.|travel=путешествовать|study=учиться|work=работать|practise=практиковаться|cook=готовить|dance=танцевать|walk=гулять|play=играть|talk=разговаривать|chat=болтать|relax=расслабиться|rest=отдыхать|exercise=тренироваться|train=тренироваться|shop=делать покупки|paint=рисовать красками|wait=ждать|start=начинать|continue=продолжать|try=попробовать|help=помогать
I ~ go there after work.|often=часто|usually=обычно|rarely=редко|sometimes=иногда|always=всегда|never=никогда|still=всё ещё|also=тоже|almost always=почти всегда|hardly ever=почти никогда
I'll call you ~.|soon=скоро|later=позже|tonight=сегодня вечером|tomorrow=завтра|next week=на следующей неделе|in a minute=через минуту|after lunch=после обеда|right away=сразу|again=снова|on Monday=в понедельник
I found it in the ~.|kitchen=кухня|bathroom=ванная|bedroom=спальня|living room=гостиная|hall=холл|box=коробка|drawer=ящик|cupboard=шкаф|basement=подвал|attic=чердак|bin=мусорное ведро|newspaper=газета|magazine=журнал|guidebook=путеводитель|textbook=учебник
I need more ~.|time=время|money=деньги|space=место|information=информация|practice=практика|experience=опыт|support=поддержка|patience=терпение|energy=энергия|sleep=сон|training=обучение|freedom=свобода|details=подробности|light=свет|food=еда|help=помощь|attention=внимание
It's ~ outside.|sunny=солнечно|cloudy=облачно|windy=ветрено|rainy=дождливо|snowing=идёт снег|foggy=туманно|freezing=очень холодно|wet=мокро|raining=идёт дождь|getting dark=темнеет`
buildContent()
