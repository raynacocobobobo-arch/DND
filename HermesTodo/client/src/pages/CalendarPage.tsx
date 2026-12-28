import { IllustrationBanner } from "../components/IllustrationBanner";
import { useLiveTaskClock } from "../daily/useLiveTaskClock";
import { useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import { useContexts } from '../hooks/useContexts';
import { TaskDetail } from '../components/TaskDetail';
import { DailyTaskBoard } from '../daily/DailyTaskBoard';
import { dayKey,dayRows,flattenTasks,minutesForDay } from '../daily/model';

export function CalendarPage(){
 const tasks=useTasks({sort:'dueDate'}),contexts=useContexts();
 const now=useLiveTaskClock(tasks),today=dayKey(now);
 const [selected,setSelected]=useState(today),[taskId,setTaskId]=useState<string>();
 const all=tasks.data??[],entries=flattenTasks(all,contexts.data??[]);
 const task=entries.find(x=>x.task.id===taskId)?.task;
 const rows=dayRows(all,selected,contexts.data??[]);
 const timedEntries=entries.filter(x=>x.task.execution?.workLog.some(log=>log.day===selected));
 const timedOnly=timedEntries.filter(x=>!rows.some(row=>row.task.id===x.task.id));
 const month=selected.slice(0,7);
 const first=new Date(month+'-01T12:00:00Z'),year=first.getUTCFullYear(),m=first.getUTCMonth();
 const total=new Date(Date.UTC(year,m+1,0)).getUTCDate(),offset=(first.getUTCDay()+6)%7;
 function moveMonth(delta:number){
   const last=new Date(Date.UTC(year,m+delta+1,0));
   last.setUTCDate(Math.min(Number(selected.slice(-2)),last.getUTCDate()));
   setSelected(last.toISOString().slice(0,10));
 }
 return <section className="daily-page calendar-page">
  <IllustrationBanner world="temple" />
  <header className="daily-heading"><h1>任务日历</h1><button onClick={()=>setSelected(today)}>今天</button></header>
  <div className="calendar-month"><button aria-label="上个月" onClick={()=>moveMonth(-1)}>‹</button><h2>{year}年{m+1}月</h2><button aria-label="下个月" onClick={()=>moveMonth(1)}>›</button></div>
  {tasks.isError||contexts.isError?<p role="alert">读取记录失败。<button onClick={()=>{void tasks.refetch();void contexts.refetch();}}>重试</button></p>:tasks.isLoading||contexts.isLoading?<p>正在读取记录…</p>:<>
   <div className="calendar-grid" role="group" aria-label="月历">
    {['一','二','三','四','五','六','日'].map(x=><span key={x} className="calendar-weekday">{x}</span>)}
    {Array.from({length:offset},(_,i)=><span key={'blank'+i}/>)}
    {Array.from({length:total},(_,i)=>{
      const date=month+'-'+String(i+1).padStart(2,'0'),items=dayRows(all,date),done=items.filter(x=>x.completionOnDay).length;
      const planned=items.filter(x=>x.scheduled).length;
      return <button key={date} className={'calendar-day'+(done?' calendar-day-completed':'')+(date===today?' calendar-day-today':'')}
       aria-label={date+'，计划'+planned+'项，完成'+done+'项'} aria-pressed={date===selected} onClick={()=>setSelected(date)}><strong>{i+1}</strong><span className="calendar-dots" aria-hidden="true">
         {planned>0&&<i/>}{done>0&&<i className="filled"/>}
       </span></button>;
    })}
   </div>
   <section className="calendar-records"><div className="calendar-records-heading"><h2>{selected}</h2><span>实际投入 {minutesForDay(all,selected)} 分钟</span></div>
    <p className="daily-record-note"><i aria-hidden="true"/>计划 {rows.filter(x=>x.scheduled).length} 项　<i className="filled" aria-hidden="true"/>当日完成 {rows.filter(x=>x.completionOnDay).length} 项</p>
    <DailyTaskBoard rows={rows} entries={entries} onOpen={setTaskId} editable={selected===today} now={now}/>
    {timedOnly.length?<><h3>当日投入时间的其他任务</h3><DailyTaskBoard rows={timedOnly} entries={entries} onOpen={setTaskId} editable={false}/></>:null}
   </section>
  </>}
  {task?<TaskDetail key={task.id} task={task} contexts={contexts.data??[]} onClose={()=>setTaskId(undefined)}/>:null}
 </section>;
}
