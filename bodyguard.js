/* Isolated bodyguard rules, not loaded by production game. */
const Bodyguard=(()=>{
const cards={
tsubaki:{name:'抜刀・椿',rarity:'R',cost:1,drawSword:'tsubaki',exhaust:true},
tsubakiFall:{name:'椿落とし',rarity:'N',cost:1,sword:'tsubaki',damage:12},
redTsubaki:{name:'紅椿',rarity:'R',cost:1,sword:'tsubaki',petals:1,damage:15,clearGuard:true},
fallenFlower:{name:'奥義・落花',rarity:'SR',cost:2,sword:'tsubaki',petals:'all',perPetal:16},
fuji:{name:'抜刀・藤',rarity:'R',cost:1,drawSword:'fuji',exhaust:true},
fujiRain:{name:'藤時雨',rarity:'N',cost:1,sword:'fuji',damage:3,hits:3},
fujiBind:{name:'藤絡み',rarity:'R',cost:1,sword:'fuji',petals:1,damage:4,hits:2,weak:2},
fujiDance:{name:'奥義・藤乱舞',rarity:'SR',cost:2,sword:'fuji',petals:'all',damage:4,hitsPerPetal:2,random:true},
sakura:{name:'抜刀・桜',rarity:'N',cost:1,drawSword:'sakura',exhaust:true},
slash:{name:'斬り払い',rarity:'N',cost:1,damage:9},
double:{name:'二連斬',rarity:'N',cost:1,damage:5,hits:2},
diagonal:{name:'袈裟斬り',rarity:'N',cost:2,damage:20},
sweep:{name:'薙ぎ払い',rarity:'N',cost:1,damage:6,all:true},
returncut:{name:'切り返し',rarity:'N',cost:1,damage:6,block:4},
thrust:{name:'突き',rarity:'N',cost:1,damage:7,pierce:true},
parry:{name:'受け流し',rarity:'R',cost:1,block:7,counter:5},
swift:{name:'疾風斬',rarity:'R',cost:0,damage:5},
scatter:{name:'花散らし',rarity:'N',cost:0,petals:1,damage:10},
mist:{name:'花霞',rarity:'N',cost:0,petals:1,block:8},
storm:{name:'花吹雪',rarity:'R',cost:1,petals:2,damage:16,all:true},
shower:{name:'花時雨',rarity:'R',cost:1,petals:1,damage:5,hits:4},
garden:{name:'枯山水',rarity:'SR',cost:1,petals:'all',perPetal:12},
remain:{name:'残花',rarity:'N',cost:1,restore:2,support:true},
sheathe:{name:'納刀',rarity:'N',cost:0,sheathe:true,draw:2,support:true},
care:{exhaust:true,name:'刀の手入れ',rarity:'R',cost:1,boost:3,support:true},
knowledge:{name:'抜刀の心得',rarity:'R',cost:1,drawEnergy:1,support:true},
bloom:{name:'開花',rarity:'SR',cost:1,restore:'max',exhaust:true,support:true},
cycle:{exhaust:true,name:'花の巡り',rarity:'SR',cost:2,discount:1,support:true},
line:{name:'桜一文字',rarity:'N',cost:1,sword:'sakura',petals:1,damage:13,lastDamage:18},
dance:{name:'桜舞',rarity:'R',cost:1,sword:'sakura',restore:1,block:6},
night:{name:'奥義・夜桜',rarity:'SR',cost:2,sword:'sakura',exact:5,petals:'all',damage:30,all:true}
};
const swords={sakura:{name:'桜',max:5},tsubaki:{name:'椿',max:3,singleBonus:5},fuji:{name:'藤',max:4,laterHitBonus:2}};
const starter=['bg_sakura','bg_sakura','bg_slash','bg_slash','bg_slash','cut','cut','guard','guard','guard','heal'];
const init=()=>({sword:null,petals:0,boost:0,drawEnergy:0,discount:0,used:false});
const has=(s,n)=>s.charms?.includes(n);const sheathe=s=>{s.sword=null;s.petals=0;s.extraMax=0};const max=s=>swords[s.sword].max+(s.extraMax||0);const zeroReward=s=>{if(!s.zeroRewardUsed&&has(s,'形見の髪飾り')){s.zeroRewardUsed=true;return 1}return 0};
const tick=s=>{s.used=false;s.charmTechnique=false;s.charmSpent=false;if(s.sword&&--s.petals<=0){sheathe(s);return zeroReward(s)}return 0};
const technique=c=>!c.support&&!c.drawSword;
const cost=(s,c)=>c.drawSword&&!s.drawn&&has(s,'剣豪の腕輪')?0:Math.max(0,c.cost-(technique(c)&&!s.used?s.discount:0));
function allowed(s,c,energy){return !!c&&energy>=cost(s,c)&&(!technique(c)||!!s.sword)&&(!c.sword||s.sword===c.sword)&&(!c.restore||!!s.sword)&&(!c.sheathe||!!s.sword)&&(c.exact==null||s.petals>=c.exact)&&(typeof c.petals!=='number'||s.petals>=c.petals)}
function resolve(s,c,energy){if(!allowed(s,c,energy))return null;const paid=cost(s,c),before=s.petals;const spent=c.petals==='all'?before:c.petals||0;const damage=c.perPetal?spent*c.perPetal:c.lastDamage&&before===1?c.lastDamage:c.damage||0;const hits=c.hitsPerPetal?spent*c.hitsPerPetal:c.hits||1;const sword=swords[s.sword];const base=damage?damage+s.boost+(technique(c)&&!s.charmTechnique&&has(s,'古びた目貫')?3:0)+(hits===1&&paid>=2&&has(s,'鉄の鍔')?5:0)+(hits===1?(sword?.singleBonus||0):0):0;const hitDamage=Array.from({length:hits},(_,i)=>base+(damage&&i>0?(sword?.laterHitBonus||0):0)+(damage&&i>=2&&has(s,'白絹の手袋')?1:0));const out={paid,damage:base,hits,hitDamage,all:!!c.all,random:!!c.random,clearGuard:!!c.clearGuard,weak:c.weak||0,pierce:!!c.pierce,block:c.block||0,counter:c.counter||0,draw:c.draw||0,energy:0,exhaust:!!c.exhaust,spent};if(technique(c)){s.used=true;s.charmTechnique=true}if(spent&&!s.charmSpent&&has(s,'緋色の組紐')){s.charmSpent=true;out.draw++}if(c.drawSword){s.extraMax=(c.extraPetal||0)+(!s.drawn&&has(s,'花飾りの根付')?1:0);s.drawn=true;s.sword=c.drawSword;s.petals=max(s);out.energy=s.drawEnergy;if(has(s,'漆塗りの鞘'))out.block+=5}else{s.petals-=spent;const prior=s.petals;if(c.restore){s.petals=c.restore==='max'?max(s):Math.min(max(s),s.petals+c.restore);if(s.petals>prior&&has(s,'花弁の香袋'))out.block+=3}if(c.sheathe||s.petals===0){if(spent&&s.petals===0)out.energy+=zeroReward(s);sheathe(s)}}s.boost+=c.boost||0;s.drawEnergy+=c.drawEnergy||0;s.discount+=c.discount||0;return out}
function opening(deck,hand){if(hand.some(id=>cards[id.replace(/^bg_/,'')]?.drawSword))return;const i=deck.findIndex(id=>id.startsWith('bg_')&&cards[id.slice(3)]?.drawSword);if(i>=0&&hand.length){deck.push(hand.pop());hand.push(...deck.splice(i,1))}}
// Replacement for the two pesticide shop slots. Sample once per shop inventory.
function shopSwordSlots(rng=Math.random,pool=cards){const other=Object.keys(pool).filter(id=>id!=='sakura'&&pool[id].drawSword);return ['bg_sakura',other.length?'bg_'+other[Math.floor(rng()*other.length)]:'bg_sakura']}
return {cards,swords,starter,init,tick,cost,allowed,resolve,opening,shopSwordSlots};
})();
if(typeof module!=='undefined')module.exports=Bodyguard;
