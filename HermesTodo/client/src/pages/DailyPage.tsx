import { IllustrationBanner } from "../components/IllustrationBanner";
import { useLiveTaskClock } from "../daily/useLiveTaskClock";
import { useState } from 'react';
import { fromZonedTime } from 'date-fns-tz';
import { useTasks, useUpdateTask } from '../hooks/useTasks';
import { useContexts } from '../hooks/useContexts';
import { TaskDetail } from '../components/TaskDetail';
import { TaskCreateDialog } from '../components/TaskCreateDialog';
import { DailyTaskBoard } from '../daily/DailyTaskBoard';
import { dayKey,shiftDay,dayRows,flattenTasks,searchTasks,minutesForDay } from '../daily/model';

export function DailyPage(){
 const tasks=useTasks({sort:'dueDate'}),contexts=useContexts();
 const now=useLiveTaskClock(tasks),today=dayKey(now);
 const [offset,setOffset]=useState(0),[search,setSearch]=useState(''),[selected,setSelected]=useState<string>(),[creating,setCreating]=useState(false);
 const [choosing,setChoosing]=useState(false),[chooseSearch,setChooseSearch]=useState(''),[chooseError,setChooseError]=useState('');
 const updateTask=useUpdateTask();
 const date=shiftDay(today,offset),all=tasks.data??[],entries=flattenTasks(all,contexts.data??[]);
 const rows=dayRows(all,date,contexts.data??[]),done=rows.filter(x=>x.completed).length;
 const visible=search.trim()?searchTasks(entries,search):rows;
 const task=entries.find(x=>x.task.id===selected)?.task;
 return <section className="daily-page">
  <IllustrationBanner world="camp" />
  <header className="daily-heading"><div><p className="daily-date">{date.replaceAll('-',' / ')}</p><h1>{offset===1?'明日安排':'今日行动'}</h1></div><button className="primary-button" onClick={()=>setCreating(true)}>＋ 新建任务</button></header>
  <div className="daily-toolbar"><div className="daily-tabs" role="group" aria-label="执行日期">
   <button aria-pressed={offset===0} onClick={()=>setOffset(0)}>今日</button><button aria-pressed={offset===1} onClick={()=>setOffset(1)}>明日</button>
  </div><label className="daily-search"><span className="sr-only">搜索全部任务</span><input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="搜索全部任务"/></label></div>
  {tasks.isError||contexts.isError?<p role="alert">读取失败，请检查网络。<button onClick={()=>{void tasks.refetch();void contexts.refetch();}}>重试</button></p>:tasks.isLoading||contexts.isLoading?<p>正在读取任务…</p>:<>
   {!search.trim()?<section className="daily-summary" aria-label="每日进度">
    <div><span>已完成</span><strong>{done}<small> / {rows.length}</small></strong></div><div><span>待完成</span><strong>{rows.length-done}</strong></div><div><span>实际投入</span><strong>{minutesForDay(all,date)}<small> 分钟</small></strong></div>
   </section>:null}
   <div className="daily-actions">
    <button type="button" className="daily-choose-button" onClick={()=>{setChooseError('');setChoosing(true)}}>＋ 从已有待办选择到{offset===1?'明日':'今日'}</button>
    {!search.trim()?<div className="daily-progress"><span>{offset===1?'明日安排':'今日进度'}</span><strong>{rows.length?Math.round(done/rows.length*100):0}%</strong><progress aria-label="每日完成率" max={rows.length||1} value={done}/></div>:<p className="daily-result-count">全局搜索 · {visible.length} 项</p>}
   </div>
   <DailyTaskBoard rows={visible} entries={entries} onOpen={setSelected} editable={search.trim()?true:offset===0} now={now}/>
  </>}
  {task?<TaskDetail key={task.id} task={task} contexts={contexts.data??[]} onClose={()=>setSelected(undefined)}/>:null}
  {creating?<TaskCreateDialog contexts={contexts.data??[]} initialDueAt={fromZonedTime(date+'T09:00:00','Asia/Shanghai').toISOString()} onClose={()=>setCreating(false)}/>:null}
  {choosing?<div className="dialog-backdrop"><section className="form-dialog daily-choose-dialog" role="dialog" aria-modal="true" aria-labelledby="choose-title">
    <div className="dialog-heading"><h2 id="choose-title">选择已有待办</h2><button type="button" aria-label="关闭" onClick={()=>setChoosing(false)}>×</button></div>
    <p>选择后设为{offset===1?'明日':'今日'}任务。这里只显示未设日期的未完成任务。</p>
    <input type="search" value={chooseSearch} onChange={e=>setChooseSearch(e.target.value)} placeholder="搜索任务或分类" aria-label="搜索可安排的待办"/>
    {chooseError?<p role="alert" className="form-error">{chooseError}</p>:null}
    <ul className="daily-choose-list">{searchTasks(entries,chooseSearch).filter(({task,parent})=>!parent&&!task.isCompleted&&!task.dueAt&&task.repeatInterval==='none').map(({task,path})=><li key={task.id}>
      <span><strong>{task.title}</strong><small>{path}</small></span>
      <button type="button" disabled={updateTask.isPending} onClick={()=>{setChooseError('');void updateTask.mutateAsync({id:task.id,dueAt:fromZonedTime(date+'T09:00:00','Asia/Shanghai').toISOString()}).then(()=>setChoosing(false)).catch(e=>setChooseError(e instanceof Error?e.message:'安排失败，请重试'));}}>添加</button>
    </li>)}</ul>
    {!searchTasks(entries,chooseSearch).some(({task,parent})=>!parent&&!task.isCompleted&&!task.dueAt&&task.repeatInterval==='none')?<p>没有符合条件的待办。</p>:null}
  </section></div>:null}
 </section>;
}

