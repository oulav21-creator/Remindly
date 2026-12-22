const verbs=`be was/were been быть
have had had иметь
do did done делать
say said said сказать
go went gone идти
get got got/gotten получать
make made made создавать
know knew known знать
think thought thought думать
take took taken брать
see saw seen видеть
come came come приходить
find found found находить
give gave given давать
tell told told рассказывать
feel felt felt чувствовать
become became become становиться
leave left left покидать
put put put класть
mean meant meant значить
keep kept kept хранить
let let let позволять
begin began begun начинать
show showed shown/showed показывать
hear heard heard слышать
run ran run бежать
bring brought brought приносить
write wrote written писать
sit sat sat сидеть
stand stood stood стоять
lose lost lost терять
pay paid paid платить
meet met met встречать
set set set устанавливать
learn learnt/learned learnt/learned учить
lead led led вести
understand understood understood понимать
speak spoke spoken говорить
read read read читать
spend spent spent тратить
grow grew grown расти
win won won побеждать
buy bought bought покупать
send sent sent отправлять
build built built строить
fall fell fallen падать
cut cut cut резать
sell sold sold продавать
break broke broken ломать
choose chose chosen выбирать
drive drove driven водить
wear wore worn носить
eat ate eaten есть
teach taught taught преподавать
catch caught caught ловить
draw drew drawn рисовать
deal dealt dealt иметь дело
fight fought fought сражаться
throw threw thrown бросать
hold held held держать
rise rose risen подниматься
forget forgot forgotten забывать
hit hit hit ударять
lie lay lain лежать
lay laid laid класть
sleep slept slept спать
shake shook shaken трясти
fly flew flown летать
drink drank drunk пить
sing sang sung петь
ride rode ridden ехать верхом
wake woke woken просыпаться
hide hid hidden прятать
beat beat beaten бить
hurt hurt hurt причинять боль
cost cost cost стоить
fit fit/fitted fit/fitted подходить
feed fed fed кормить
hang hung hung вешать
shut shut shut закрывать
spread spread spread распространять
stick stuck stuck приклеивать
strike struck struck ударять
blow blew blown дуть
swim swam swum плавать
ring rang rung звонить
bear bore borne/born нести
bend bent bent сгибать
bite bit bitten кусать
burn burnt/burned burnt/burned гореть
dream dreamt/dreamed dreamt/dreamed мечтать
lend lent lent одалживать
steal stole stolen красть
sweep swept swept подметать
tear tore torn рвать
forgive forgave forgiven прощать
freeze froze frozen замерзать
seek sought sought искать
quit quit quit бросать
shoot shot shot стрелять`.split('\n').map(x=>{let [a,b,c,...r]=x.split(' ');return [a,b,c,r.join(' ')]})
const DAY=86400000
// FSRS 4.5: stability in days, difficulty 1..10. Relearn steps are in minutes.
function schedule(prev,g,retention,now=Date.now()){
const w=[.4072,1.1829,3.1262,15.4722,7.2102,.5316,1.0651,.0234,1.616,-.1544,1.0824,1.9813,.0953,.2975,2.2042,.2407,2.9466]
let d=w[4]-(g-3)*w[5],s=w[g-1]
if(prev){
let {d:D,s:S,last}=prev,R=(1+19/81*Math.max(0,now-last)/DAY/S)**(-.5)
d=w[7]*w[4]+(1-w[7])*(D-w[6]*(g-3))
s=g===1?Math.min(S,w[11]*D**(-w[12])*((S+1)**w[13]-1)*Math.exp(w[14]*(1-R))):S*(1+Math.exp(w[8])*(11-D)*S**w[9]*Math.expm1(w[10]*(1-R))*(g===2?w[15]:g===4?w[16]:1))
}
let days=Math.max(1,Math.round(s*81/19*((retention/100)**(-2)-1)))
return {d:Math.min(10,Math.max(1,d)),s,last:now,due:now+(g===1?60000:!prev&&g===2?600000:days*DAY),g,n:(prev?.n||0)+1}
}

// A short scene per verb. The same complement keeps the form change visible.
const scenes=`at home|дома|быть|был
a chance|шанс|иметь|имел
the dishes||мыть посуду|помыл посуду
hello||здороваться|поздоровался
to the bank|в банк|ходить|сходил
a message|сообщение|получать|получил
a plan|план|составлять|составил
the truth|правду|знать|знал
about it|об этом|думать|думал
a photo||фотографировать|сделал фото
that film|этот фильм|смотреть|посмотрел
here|сюда|приходить|пришёл
a job|работу|находить|нашёл
her flowers|ей цветы|дарить|подарил
a joke|шутку|рассказывать|рассказал
this way|так|чувствовать себя|чувствовал себя
a coach|тренером|становиться|стал
the office|из офиса|уходить|ушёл
the keys here|ключи сюда|класть|положил
it||говорить это всерьёз|говорил это всерьёз
my promise|обещание|держать|сдержал
him in|его внутрь|впускать|впустил
the lesson|урок|начинать|начал
my ticket|билет|показывать|показал
that sound|этот звук|слышать|слышал
a mile|милю|пробегать|пробежал
lunch|обед|приносить|принёс
a letter|письмо|писать|написал
by the window|у окна|сидеть|сидел
in line|в очереди|стоять|стоял
my keys|ключи|терять|потерял
the bill|счёт|оплачивать|оплатил
her|её|встречать|встретил
the alarm|будильник|ставить|поставил
a new word|новое слово|учить|выучил
the team|команду|возглавлять|возглавлял
the rules|правила|понимать|понял
to the manager|с менеджером|говорить|поговорил
the news|новости|читать|прочитал
a day here|здесь день|проводить|провёл
tomatoes|помидоры|выращивать|вырастил
the race|гонку|выигрывать|выиграл
a ticket|билет|покупать|купил
an email|письмо|отправлять|отправил
a house|дом|строить|построил
asleep||засыпать|заснул
the bread|хлеб|резать|нарезал
a car|машину|продавать|продал
a glass|стакан|разбивать|разбил
a seat|место|выбирать|выбрал
a truck|грузовик|водить|водил
this coat|это пальто|носить|носил
sushi|суши|есть|ел
English|английский|преподавать|преподавал
a fish|рыбу|ловить|поймал
a map|карту|рисовать|нарисовал
with this problem|с этой проблемой|справляться|справился
for my rights|за свои права|бороться|боролся
the ball|мяч|бросать|бросил
her hand|её за руку|держать|держал
early|рано|вставать|встал
my password|пароль|забывать|забыл
the target|в цель|попадать|попал
on the grass|на траве|лежать|лежал
the table||накрывать на стол|накрыл на стол
well||хорошо спать|хорошо спал
the bottle|бутылку|встряхивать|встряхнул
to Rome|в Рим|летать|летал
tea|чай|пить|пил
this song|эту песню|петь|пел
a horse|верхом|ездить|ездил
up early|рано|просыпаться|проснулся
the gift|подарок|прятать|спрятал
my record|свой рекорд|бить|побил
my knee|колено|ушибать|ушиб
ten dollars|десять долларов|стоить|стоил
me||подходить мне|подошёл мне
the cat|кота|кормить|покормил
a picture|картину|вешать|повесил
the door|дверь|закрывать|закрыл
the news|новость|распространять|распространил
a note on the fridge|записку на холодильник|приклеивать|приклеил
a match|спичку|зажигать|зажёг
out the candles|свечи|задувать|задул
in the sea|в море|плавать|плавал
the bell|в колокольчик|звонить|позвонил
the cost|расходы|нести|понёс
the wire|проволоку|сгибать|согнул
my lip|губу|кусать|прикусил
the toast||сжигать тост|сжёг тост
about Paris|о Париже|мечтать|мечтал
him money|ему денег|одалживать|одолжил
a bike|велосипед|красть|украл
the floor|пол|подметать|подмёл
my shirt|рубашку|рвать|порвал
him|его|прощать|простил
the soup|суп|замораживать|заморозил
help||обращаться за помощью|обратился за помощью
smoking||бросать курить|бросил курить
a video|видео|снимать|снял`.split('\n')
function examples(i){
 const [a,b,c]=verbs[i], [tail,ru,inf,past]=scenes[i].split('|')
 const custom={
 be:['I want to be a pilot.|Я хочу стать пилотом.','We were late.|Мы опоздали.','I have been here before.|Я здесь уже был.'],
 mean:['What does it mean?|Что это значит?','I meant every word.|Я говорил совершенно искренне.','You have always meant a lot to me.|Ты всегда много для меня значил.'],
 know:['Do you know her?|Ты её знаешь?','I knew the answer.|Я знал ответ.','We have known each other for years.|Мы знакомы много лет.'],
 cost:['How much does it cost?|Сколько это стоит?','It cost ten dollars.|Это стоило десять долларов.','The trip has cost us a lot.|Поездка дорого нам обошлась.'],
 fit:['Will it fit me?|Это мне подойдёт?','The jacket fit me well.|Куртка хорошо на мне сидела.','These shoes have always fit me.|Эти туфли мне всегда подходили.'],
 steal:['Do not steal my fries!|Не кради мою картошку!','Someone stole my bag.|Кто-то украл мою сумку.','My bike has been stolen.|Мой велосипед украли.'],
 forget:['Do not forget your keys.|Не забудь ключи.','I forgot her name.|Я забыл её имя.','I have forgotten my password.|Я забыл пароль.'],
 hurt:['Does it hurt?|Больно?','I hurt my knee.|Я ушиб колено.','I have hurt my hand.|Я повредил руку.'],
 go:['We can go by bus.|Мы можем поехать на автобусе.','I went to the bank.|Я сходил в банк.','She has gone home.|Она ушла домой.'],
 become:['I want to become a doctor.|Я хочу стать врачом.','He became a coach.|Он стал тренером.','It has become colder.|Стало холоднее.'],
 lie:['I need to lie down.|Мне нужно прилечь.','The cat lay in the sun.|Кот лежал на солнце.','The book has lain here for years.|Книга лежит здесь уже много лет.'],
 burn:['Dry leaves burn fast.|Сухие листья быстро горят.','The fire burnt all night.|Огонь горел всю ночь.','I have burnt the toast.|Я сжёг тост.'],
 bear:['I cannot bear the heat.|Я не выношу жару.','She bore the cost alone.|Она одна оплатила расходы.','I was born in May.|Я родился в мае.'],
 read:['I read every day.|Я читаю каждый день.','Yesterday I read the news.|Вчера я прочитал новости.','I have read this book twice.|Я дважды прочитал эту книгу.']
 }
 if(custom[a])return custom[a].map(x=>x.split('|'))
 let r=ru?' '+ru:''
 return [starters[a],[`Yesterday I ${b.split('/')[0]} ${tail}.`,`Вчера я ${past}${r}.`],[`I have already ${c.split('/')[0]} ${tail}.`,`Я уже ${past}${r}.`]]
}
const starters=`have|Can I have some water?|Можно мне воды?
do|What do you do after work?|Что ты делаешь после работы?
say|Please say that again.|Повтори это, пожалуйста.
get|Did you get my message?|Ты получил моё сообщение?
make|Let’s make dinner together.|Давай приготовим ужин вместе.
think|What do you think about it?|Что ты об этом думаешь?
take|Can you take a photo of us?|Можешь нас сфотографировать?
see|Can you see the sea?|Видишь море?
come|Please come in.|Заходите, пожалуйста.
find|I can’t find my keys.|Я не могу найти ключи.
give|Can you give me a hand?|Можешь мне помочь?
tell|Tell me a story.|Расскажи мне историю.
feel|How do you feel today?|Как ты себя сегодня чувствуешь?
leave|What time do we leave?|Во сколько мы уезжаем?
put|Put your bag here.|Положи сумку сюда.
keep|You can keep the change.|Сдачу оставьте себе.
let|Let me help you.|Позволь мне помочь.
begin|When does the film begin?|Когда начинается фильм?
show|Can you show me the way?|Можешь показать мне дорогу?
hear|Can you hear me?|Ты меня слышишь?
run|I run before breakfast.|Я бегаю до завтрака.
bring|Please bring a towel.|Возьми с собой полотенце.
write|Write your name here.|Напиши здесь своё имя.
sit|May I sit here?|Можно здесь сесть?
stand|Please stand still.|Стой спокойно, пожалуйста.
lose|Don’t lose your ticket.|Не потеряй билет.
pay|Can I pay by card?|Можно заплатить картой?
meet|Let’s meet at six.|Встретимся в шесть.
set|Please set the alarm for seven.|Поставь будильник на семь.
learn|I want to learn Spanish.|Я хочу выучить испанский.
lead|Can you lead the way?|Можешь показать дорогу?
understand|I don’t understand the question.|Я не понимаю вопрос.
speak|Do you speak English?|Ты говоришь по-английски?
spend|How do you spend your weekends?|Как ты проводишь выходные?
grow|We grow our own food.|Мы сами выращиваем еду.
win|I hope we win.|Надеюсь, мы победим.
buy|Where can I buy tickets?|Где можно купить билеты?
send|Please send me the address.|Пришли мне адрес, пожалуйста.
build|Let’s build a tree house.|Давай построим домик на дереве.
fall|Be careful or you might fall.|Осторожно, можешь упасть.
cut|Cut the apple in half.|Разрежь яблоко пополам.
sell|Do you sell stamps?|У вас продаются марки?
break|Don’t break the glass.|Не разбей стакан.
choose|Choose a number.|Выбери число.
drive|Can you drive me home?|Можешь отвезти меня домой?
wear|What should I wear?|Что мне надеть?
eat|Let’s eat outside.|Давай поедим на улице.
teach|Can you teach me to swim?|Научишь меня плавать?
catch|Hurry up to catch the bus.|Поторопись, чтобы успеть на автобус.
draw|Can you draw a horse?|Можешь нарисовать лошадь?
deal|I can deal with it.|Я с этим справлюсь.
fight|I don’t want to fight.|Я не хочу драться.
throw|Throw me the ball.|Брось мне мяч.
hold|Hold my hand.|Возьми меня за руку.
rise|What time does the sun rise?|Во сколько встаёт солнце?
hit|Try to hit the ball.|Попробуй ударить по мячу.
lay|Please lay the table.|Накрой на стол, пожалуйста.
sleep|Did you sleep well?|Ты хорошо спал?
shake|Shake the bottle first.|Сначала встряхни бутылку.
fly|Can penguins fly?|Пингвины умеют летать?
drink|I drink water with lunch.|За обедом я пью воду.
sing|Can you sing this song?|Можешь спеть эту песню?
ride|I ride my bike to school.|Я езжу в школу на велосипеде.
wake|Please wake me up at six.|Разбуди меня в шесть, пожалуйста.
hide|Where can we hide?|Где нам спрятаться?
beat|Can you beat my score?|Сможешь побить мой рекорд?
feed|Please feed the dog.|Покорми собаку, пожалуйста.
hang|Where can I hang my coat?|Куда повесить пальто?
shut|Please shut the window.|Закрой окно, пожалуйста.
spread|Spread the butter on the bread.|Намажь масло на хлеб.
stick|Stick the stamp here.|Наклей марку сюда.
strike|Can you strike a match?|Можешь зажечь спичку?
blow|Blow out the candles.|Задуй свечи.
swim|Can you swim?|Ты умеешь плавать?
ring|Ring the bell twice.|Позвони в звонок дважды.
bend|Bend your knees.|Согни колени.
bite|Does your dog bite?|Твоя собака кусается?
dream|I dream of travelling.|Я мечтаю путешествовать.
lend|Can you lend me a pen?|Можешь одолжить ручку?
sweep|I sweep the kitchen every day.|Я каждый день подметаю кухню.
tear|Don’t tear the page.|Не порви страницу.
forgive|Can you forgive me?|Ты можешь меня простить?
freeze|Can we freeze the soup?|Можно заморозить суп?
seek|You can seek help here.|Здесь можно обратиться за помощью.
quit|I want to quit my job.|Я хочу уволиться.
shoot|Let’s shoot a short video.|Давай снимем короткое видео.`.split('\n').reduce((out,line)=>{let [a,...pair]=line.split('|');out[a]=pair;return out},{})
