import { LOCAL_DATA_KEY, LOCAL_MODE_KEY, saveLocal } from "../local/backup";
export function seedInkPreview() {
  if (localStorage.getItem(LOCAL_DATA_KEY)) return;
  const now=new Date().toISOString(), today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const base={icon:"folder",color:"#555555",sortOrder:0,createdAt:now,updatedAt:now};
  const task=(id:string,title:string,contextId:string|null,more:Record<string,unknown>={})=>({id,title,contextId,notes:"",priority:"medium",dueAt:null,isCompleted:false,completedAt:null,parentTaskId:null,repeatInterval:"none",repeatRule:"",createdAt:now,updatedAt:now,...more});
  const due=new Date(today+"T10:00:00+08:00").toISOString();
  saveLocal({
    lists:[{...base,id:"work-list",name:"工作项目",icon:"bridge"},{...base,id:"travel-list",name:"出国旅行",icon:"harbor",sortOrder:1},{...base,id:"learn-list",name:"学习研究",icon:"sanctuary",sortOrder:2},{...base,id:"life-list",name:"日常生活",icon:"tree",sortOrder:3}],
    contexts:[{...base,id:"work",name:"项目制作",listId:"work-list"},{...base,id:"travel",name:"旅行准备",listId:"travel-list"},{...base,id:"learn",name:"读书学习",listId:"learn-list"},{...base,id:"life",name:"生活安排",listId:"life-list"}],
    tasks:[task("work1","整理项目拍摄方案","work",{dueAt:due}),task("work2","核对交付清单","work"),task("travel1","准备出行装备","travel"),task("learn1","整理今日阅读笔记","learn",{dueAt:due}),task("life1","完成日常整理","life",{dueAt:due,isCompleted:true,completedAt:now}),task("p1","完成新项目方案",null,{dueAt:due}),task("p1a","梳理需求与参考资料",null,{parentTaskId:"p1"}),task("p1b","整理执行清单",null,{parentTaskId:"p1"}),task("p2","准备下周工作计划",null),task("p3","个人学习计划",null)],
    checkins:[]
  });
  localStorage.setItem(LOCAL_MODE_KEY,"1");
}
