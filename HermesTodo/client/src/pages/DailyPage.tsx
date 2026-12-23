import { useLiveTaskClock } from "../daily/useLiveTaskClock";
import { useState } from 'react';
import { fromZonedTime } from 'date-fns-tz';
import { useTasks } from '../hooks/useTasks';
import { useContexts } from '../hooks/useContexts';
import { TaskDetail } from '../components/TaskDetail';
import { TaskCreateDialog } from '../components/TaskCreateDialog';
import { DailyTaskBoard } from '../daily/DailyTaskBoard';
import { dayKey,shiftDay,dayRows,flattenTasks,searchTasks,minutesForDay } from '../daily/model';

export function DailyPage(){
 const tasks=useTasks({sort:'dueDate'}),contexts=useContexts();
 const now=useLiveTaskClock(tasks),today=dayKey(now);
 const [offset,setOffset]=useState(0),[search,setSearch]=useState(''),[selected,setSelected]=useState<string>(),[creating,setCreating]=useState(false);
 const date=shiftDay(today,offset),all=tasks.data??[],entries=flattenTasks(all,contexts.data??[]);
 const rows=dayRows(all,date,contexts.data??[]),done=rows.filter(x=>x.completed).length;
 const visible=search.trim()?searchTasks(entries,search):rows;
 const task=entries.find(x=>x.task.id===selected)?.task;
 return <section className="daily-page">
  <header className="daily-heading"><div><p className="daily-date">{date.replaceAll('-',' / ')}</p><h1>今日行动</h1></div><button className="primary-button" onClick={()=>setCreating(true)}>＋ 新建任务</button></header>
  <div className="daily-toolbar"><div className="daily-tabs" role="group" aria-label="执行日期">
   <button aria-pressed={offset===0} onClick={()=>setOffset(0)}>今日</button><button aria-pressed={offset===1} onClick={()=>setOffset(1)}>明日</button>
  </div><label className="daily-search"><span className="sr-only">搜索全部任务</span><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="搜索全部任务、备注或分类…"/></label></div>
  {tasks.isError||contexts.isError?<p role="alert">读取失败，请检查网络。<button onClick={()=>{void tasks.refetch();void contexts.refetch();}}>重试</button></p>:tasks.isLoading||contexts.isLoading?<p>正在读取任务…</p>:<>
   {!search.trim()?<><section className="daily-summary" aria-label="每日进度">
    <div><span>已完成</span><strong>{done}<small> / {rows.length}</small></strong></div><div><span>待完成</span><strong>{rows.length-done}</strong></div><div><span>实际投入</span><strong>{minutesForDay(all,date)}<small> 分钟</small></strong></div>
   </section><div className="daily-progress"><span>{offset===1?'明日安排':'今日进度'}</span><strong>{rows.length?Math.round(done/rows.length*100):0}%</strong><progress aria-label="每日完成率" max={rows.length||1} value={done}/></div></>:<p className="daily-result-count">全局搜索 · {visible.length} 项</p>}
   <DailyTaskBoard rows={visible} entries={entries} onOpen={setSelected} editable={search.trim()?true:offset===0} now={now}/>
  </>}
  {task?<TaskDetail key={task.id} task={task} contexts={contexts.data??[]} onClose={()=>setSelected(undefined)}/>:null}
  {creating?<TaskCreateDialog contexts={contexts.data??[]} initialDueAt={fromZonedTime(date+'T09:00:00','Asia/Shanghai').toISOString()} onClose={()=>setCreating(false)}/>:null}
 </section>;
}
