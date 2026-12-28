export const icons=[
 {value:'stairs',label:'阶梯'}, {value:'tavern',label:'酒馆'}, {value:'harbor',label:'港湾'}, {value:'camp',label:'营地'},
 {value:'mushroom',label:'巨菇'}, {value:'tree',label:'古树'}, {value:'cavern',label:'洞窟'}, {value:'island',label:'浮岛'},
 {value:'dragon',label:'巨龙'}, {value:'bridge',label:'吊桥'}, {value:'sanctuary',label:'神殿'}, {value:'portal',label:'月门'}
];
const legacy:Record<string,string>={treasure:'cavern',purse:'tavern',book:'sanctuary',compass:'harbor',potion:'mushroom',helm:'stairs',egg:'dragon',swords:'bridge',d20:'portal',pack:'camp',crystals:'island',tankard:'tavern',lion:'stairs',fleur:'portal',crown:'sanctuary',scroll:'sanctuary',briefcase:'bridge',house:'tavern'};
export const sceneKey=(key:string)=>icons.find(i=>i.value===key)?.value??(Object.hasOwn(legacy,key)?legacy[key]:'stairs');
export function SceneMark({name,size}:{name:string;size:number}){
 const value=sceneKey(name);
 return <img data-crest={value} className="scene-illustration" alt="" width={size} height={size} src={import.meta.env.BASE_URL+'art/scenes/'+value+'.webp'}/>;
}
