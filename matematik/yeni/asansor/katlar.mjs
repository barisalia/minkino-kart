// start: asansörün durduğu kat, jump: okun gösterdiği kat sayısı, sum: paketteki toplama
export const easy=[
 [{start:1,goal:4},{start:2,jump:2},{start:1,goal:3}],
 [{start:1,goal:3},{start:3,jump:2},{start:4,goal:2}],
 [{start:1,goal:5},{start:4,jump:-1},{start:2,goal:5}]
]
export const hard=[
 [{start:1,sum:[4,3]},{start:3,goal:8},{start:1,goal:5}],
 [{start:1,sum:[6,3]},{start:5,goal:9},{start:2,goal:6}],
 [{start:1,sum:[3,5]},{start:4,goal:7},{start:5,goal:4}]
]

export function teslimat(big,game,index,en=false){
 const eski=(big?hard:easy)[game]
 const sira=en?eski:[
  big?{start:1,goal:10}:easy[game][0],
  big?{start:6+game,jump:game===1?-1:2}:easy[game][1],
  big?{start:7,goal:4}:easy[game][2],
  big?hard[game][0]:{start:1,sum:[2,3]},
  big?hard[game][1]:{start:2,goal:5},
  big?hard[game][2]:{start:1,goal:4}
 ]
 const c=sira[index]
 const steps=en&&big||index===5&&big?[3,-2]:index===5?[2,-1]:[1,-1]
 return {...c,act:index%3+1,steps,goal:c.goal??(c.jump?c.start+c.jump:c.sum[0]+c.sum[1])}
}

export function yardim(config,floor,floors){
 if(config.act<3)return config.act===2&&!config.jump?(floors===10?5:3)-(config.goal-floor):floors-config.goal
 const {steps}=config, seen=new Set([floor])
 let line=[[floor,2]]
 while(line.length){
  const next=[]
  for(const [at,first] of line){
   if(at===config.goal)return first
   steps.forEach((s,i)=>{
    const to=at+s
    if(to<1||to>floors||seen.has(to))return
    seen.add(to)
    next.push([to,first===2?i:first])
   })
  }
  line=next
 }
 return 2
}
