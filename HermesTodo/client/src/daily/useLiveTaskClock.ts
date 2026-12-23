import { useEffect,useRef,useState } from 'react';
import type { TaskRecord } from '../hooks/useTasks';
import { cycleAtInstant } from './occurrence';
import { dayKey,flattenTasks } from './model';

/** Recheck after midnight, schedule boundaries, and returning from a suspended mobile tab. */
export function useLiveTaskClock(query:{data?:TaskRecord[];refetch:()=>Promise<unknown>}):Date {
 const [now,setNow]=useState(()=>new Date());
 const latest=useRef(query);latest.current=query;
 const previousDay=useRef(dayKey(now));
 useEffect(()=>{
  let refreshing=false,active=true;
  function tick(){
   const at=new Date();if(active)setNow(at);
   const changedDay=dayKey(at)!==previousDay.current;previousDay.current=dayKey(at);
   const stale=flattenTasks(latest.current.data??[]).some(({task,schedule})=>{
    if(schedule.repeatInterval==='none'||task.cycleAt===undefined)return false;
    const current=cycleAtInstant(schedule,at);
    return (current?Date.parse(current):null)!==(task.cycleAt?Date.parse(task.cycleAt):null);
   });
   if((changedDay||stale)&&!refreshing){refreshing=true;void latest.current.refetch().catch(()=>undefined).finally(()=>{refreshing=false;});}
  }
  function visible(){if(document.visibilityState==='visible')tick();}
  const timer=setInterval(tick,30000);
  document.addEventListener('visibilitychange',visible);
  return()=>{active=false;clearInterval(timer);document.removeEventListener('visibilitychange',visible);};
 },[]);
 return now;
}
