import {Vault,Coins,BookMarked,Map,FlaskRound,Castle,Egg,Shield, Dices,Backpack,Gem,Beer} from 'lucide-react';
export const icons=[
 {value:'treasure',label:'宝藏箱',Icon:Vault},{value:'purse',label:'金币袋',Icon:Coins},
 {value:'book',label:'魔法书',Icon:BookMarked},{value:'compass',label:'藏宝图',Icon:Map},
 {value:'potion',label:'治疗药水',Icon:FlaskRound},{value:'helm',label:'骑士头盔',Icon:Castle},
 {value:'egg',label:'龙蛋',Icon:Egg},{value:'swords',label:'剑与盾',Icon:Shield},
 {value:'d20',label:'二十面骰',Icon:Dices},{value:'pack',label:'背包',Icon:Backpack},
 {value:'crystals',label:'水晶簇',Icon:Gem},{value:'tankard',label:'酒馆木杯',Icon:Beer}
];
const legacy:Record<string,string>={tree:'pack',lion:'helm',fleur:'treasure',crown:'purse',scroll:'book',briefcase:'helm',house:'pack'};
export const sceneKey=(key:string)=>icons.find(i=>i.value===key)?.value??legacy[key]??'compass';
export function SceneMark({name,size}:{name:string;size:number}){
 const {Icon,value}=icons.find(i=>i.value===sceneKey(name))!;
 return <Icon data-crest={value} size={size} strokeWidth={1.35} aria-hidden="true"/>;
}
