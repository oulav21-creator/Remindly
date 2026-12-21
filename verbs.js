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
