export const groups=['早餐','午餐','下午茶','晚餐','宵夜','飲料']
export const crops={番茄:'🍅',草莓:'🍓',胡蘿蔔:'🥕',玉米:'🌽'}
const rows=[
 ['🍳','煎蛋吐司','番茄','煎蛋'],['🥞','鬆餅','草莓','煎鬆餅'],['🥪','三明治','番茄','組裝'],['🥐','可頌','草莓','烘烤'],
 ['🍳','番茄蛋包飯','番茄','翻炒'],['🍝','義大利麵','番茄','拌麵'],['🍛','咖哩飯','胡蘿蔔','燉煮'],['🍚','炒飯','玉米','翻炒'],
 ['🍰','草莓蛋糕','草莓','抹奶油'],['🍮','布丁','草莓','淋焦糖'],['🍩','甜甜圈','草莓','淋糖霜'],['🍪','餅乾','玉米','烘烤'],
 ['🥩','牛排','胡蘿蔔','煎牛排'],['🐟','鮭魚排','玉米','香煎'],['🥘','燉飯','番茄','燉煮'],['🍲','火鍋','玉米','煮湯'],
 ['🍜','拉麵','胡蘿蔔','煮麵'],['🍙','飯糰','玉米','捏飯糰'],['🥛','熱牛奶','','溫牛奶'],
 ['☕','咖啡','','萃取咖啡'],['🧋','奶茶','','調製奶茶'],['🍹','果汁','草莓','打果汁'],['🍫','可可','','調製可可']
]
export const recipes=rows.map(([icon,name,ingredient,verb],i)=>({icon,name,ingredient,verb,group:i>=19?5:Math.floor(i/4),slot:i>=18?'coffee':'meal'}))
export const findDish=name=>recipes.find(r=>r.name===name)
export function initialize(s){
 const g=s.garden
 g.seed??='番茄'
 g.stockByName??={番茄:g.stock||0,草莓:0,胡蘿蔔:0,玉米:0}
 s.favorites??=[];s.lastDish??={}
 for(const k of ['meal','coffee'])if(s.food[k]&&findDish(s.food[k])?.slot!==k)s.food[k]=k==='meal'?'番茄蛋包飯':'咖啡'
}
export function specialty(s){return ['牛排','煎蛋吐司','可可','草莓蛋糕','咖哩飯','鮭魚排','飯糰','火鍋'][s.trait]}
export function recommend(s,slot,phase){
 const group=Math.max(0,phase-1)
 const choices=recipes.filter(r=>r.slot===slot&&r.name!==s.lastDish[slot])
 const bag=choices.flatMap(r=>{
  const seasonal=slot==='meal'?r.group===group:[19,19,21,20,22,18][phase]===recipes.indexOf(r)
  const score=1+(seasonal?12:0)+(s.garden.stockByName[r.ingredient]?4:0)+(s.favorites.includes(r.name)?7:0)+(specialty(s)===r.name?4:0)
  return Array(score).fill(r)
 })
 return bag[Math.floor(Math.random()*bag.length)]
}

