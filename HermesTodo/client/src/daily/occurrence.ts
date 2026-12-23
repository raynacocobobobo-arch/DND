import { initialOccurrence,type RecurringInput } from '../cloud/checkins';
const DAY=86400000,OFFSET=8*3600000;
function monthInstant(year:number,month:number,day:number,time:number){
 const last=new Date(Date.UTC(year,month+1,0)).getUTCDate();
 return Date.UTC(year,month,Math.min(day,last))+time-OFFSET;
}
/** Direct calendar arithmetic for Shanghai schedules; never replay the task's history. */
export function cycleAtInstant(task:RecurringInput,now:Date):string|null {
 if(task.repeatInterval==='none')return null;
 const first=initialOccurrence(task),start=first.getTime(),end=now.getTime();
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<start)return null;
 const customWeekly=/^每周[一二三四五六日]$/.test(task.repeatRule);
 const customMonthly=/^每月(\d{1,2})日$/.exec(task.repeatRule);
 let instant=start;
 if(task.repeatInterval==='daily'||task.repeatInterval==='weekly'||task.repeatInterval==='custom'&&customWeekly){
  const span=(task.repeatInterval==='daily'?1:7)*DAY;
  instant=start+Math.floor((end-start)/span)*span;
 }else if(task.repeatInterval==='monthly'||task.repeatInterval==='yearly'||customMonthly){
  const a=new Date(start+OFFSET),b=new Date(end+OFFSET);
  const time=((start+OFFSET)%DAY+DAY)%DAY;
  const targetDay=customMonthly?Number(customMonthly[1]):a.getUTCDate();
  if(task.repeatInterval==='yearly'){
   let year=b.getUTCFullYear();
   instant=monthInstant(year,a.getUTCMonth(),targetDay,time);
   if(instant>end)instant=monthInstant(--year,a.getUTCMonth(),targetDay,time);
  }else{
   let monthIndex=b.getUTCFullYear()*12+b.getUTCMonth();
   const candidate=()=>monthInstant(Math.floor(monthIndex/12),monthIndex%12,targetDay,time);
   instant=candidate();if(instant>end){monthIndex--;instant=candidate();}
  }
 }
 return instant>=start?new Date(instant).toISOString():null;
}
