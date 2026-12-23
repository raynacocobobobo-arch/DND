import { formatInTimeZone } from 'date-fns-tz';
import { cycleAtInstant } from './occurrence';
import { readExecution } from '../../../shared/execution';
import type { TaskRecord } from '../hooks/useTasks';
import type { ContextRecord } from '../hooks/useContexts';
export const zone = 'Asia/Shanghai';
export const dayKey = (value: string | Date) => formatInTimeZone(value, zone, 'yyyy-MM-dd');
export function shiftDay(day: string, count: number): string {
  const date = new Date(day + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate()+count);
  return date.toISOString().slice(0,10);
}
export type TaskEntry = {task:TaskRecord; parent?:TaskRecord; contextId:string|null; path:string; schedule:TaskRecord};
export function flattenTasks(roots:TaskRecord[],contexts:Pick<ContextRecord,'id'|'name'>[]=[]):TaskEntry[] {
  const rows:TaskEntry[]=[];
  for (const task of roots) {
    const context=contexts.find(c=>c.id===task.contextId);
    const path=context?.name ?? '待办清单';
    rows.push({task,contextId:task.contextId,path,schedule:task});
    for(const child of task.subtasks??[])rows.push({task:child,parent:task,contextId:task.contextId,
      path:path+' / '+task.title,
      schedule:child.repeatInterval==='none' && task.repeatInterval!=='none' ? task :
        child.dueAt ? child : {...child,dueAt:task.dueAt}});
  }
  return rows;
}
export const searchTasks = (entries:TaskEntry[],search:string) => {
  const term=search.trim().normalize('NFKC').toLocaleLowerCase();
  return entries.filter(({task,path})=>(task.title+' '+task.notes+' '+path).normalize('NFKC').toLocaleLowerCase().includes(term));
};
export type DayRow = TaskEntry & {completed:boolean; scheduled:boolean; completionOnDay:boolean;targetCycleAt?:string|null};
export function dayRows(roots:TaskRecord[],day:string,contexts:ContextRecord[]=[]):DayRow[] {
  return flattenTasks(roots,contexts).filter(x=>!x.task.subtasks?.length).flatMap(entry=>{
    const {task,schedule}=entry;
    let scheduled=false,completed=false,completionOnDay=false,targetCycleAt:string|null=null;
    if(schedule.repeatInterval!=='none') {
      const end=new Date(day+'T23:59:59.999+08:00');
      const history=(task.checkins??[]).filter(x=>Date.parse(x.completedAt)<=end.getTime());
      targetCycleAt=cycleAtInstant(schedule,end);
      scheduled=!!targetCycleAt && dayKey(targetCycleAt)===day;
      completionOnDay=(task.checkins??[]).some(x=>dayKey(x.completedAt)===day);
      completed=scheduled?history.some(x=>Date.parse(x.cycleAt)===Date.parse(targetCycleAt!)):completionOnDay;
    }else{
      scheduled=!!schedule.dueAt && dayKey(schedule.dueAt)===day;
      completionOnDay=task.isCompleted && !!task.completedAt && dayKey(task.completedAt)===day;
      completed=task.isCompleted && !!task.completedAt && dayKey(task.completedAt)<=day;
    }
    return scheduled||completionOnDay ? [{...entry,scheduled,completed,completionOnDay,targetCycleAt}] : [];
  });
}
export function minutesForDay(roots:TaskRecord[],day:string):number {
  return flattenTasks(roots).reduce((total,{task})=>total+readExecution(task.execution).workLog
    .filter(x=>x.day===day).reduce((sum,x)=>sum+x.minutes,0),0);
}
export function unfinishedDependencies(task:TaskRecord,entries:TaskEntry[]):string[] {
  return readExecution(task.execution).dependencyIds.filter(id=>!entries.find(x=>x.task.id===id)?.task.isCompleted)
    .map(id=>entries.find(x=>x.task.id===id)?.task.title ?? '已删除或不可用的前置任务');
}

/** Only the active cached cycle may be toggled; an upcoming row must never undo yesterday. */
export function canToggleDayRow(row:TaskEntry & Partial<DayRow>,now:Date=new Date()):boolean {
  if(row.schedule.repeatInterval==='none')return true;
  const current=cycleAtInstant(row.schedule,now);
  const cached=row.task.cycleAt;
  if(!current||!cached||Date.parse(current)!==Date.parse(cached))return false;
  return row.targetCycleAt===undefined || (!!row.targetCycleAt && Date.parse(row.targetCycleAt)===Date.parse(current));
}
