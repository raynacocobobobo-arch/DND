import { IllustrationBanner } from "../components/IllustrationBanner";
import { useLiveTaskClock } from "../daily/useLiveTaskClock";
import { Search, Plus } from 'lucide-react';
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
 const [finding,find]=useState(false);
 const d=new Date(date+'T12:00:00');
 const routeY=(x:number)=>51-3.6*Math.sin((x-5)*Math.PI/65);
 const route=Array.from({length:144},(_,i)=>{const x=5+2*i;return (i?'L':'M')+x+' '+routeY(x)}).join(' ');
 const progressX=23+255*done/(rows.length||1);

 return <section className="daily-page journal">
  <IllustrationBanner world="camp" />
  <header className="paper-date"><div><h1 className="sr-only">{offset?'明日安排':'今日行动'}</h1><time dateTime={date}>{d.getMonth()+1}月{d.getDate()}日</time><small>星期{'日一二三四五六'[d.getDay()]}</small></div>
  <button aria-label="搜索任务" aria-expanded={finding} onClick={()=>{find(!finding);setSearch('')}}><Search size={23} strokeWidth={1.6}/></button>
  <button aria-label="＋ 新建任务" onClick={()=>setCreating(true)}><Plus size={25}/></button></header>
  {finding&&<input autoFocus type="search" aria-label="搜索全部任务" placeholder="搜索全部任务" value={search} onChange={e=>setSearch(e.target.value)}/>}
  <div className="paper-days">{['今日','明日'].map((label,i)=><button key={label} aria-pressed={offset===i} onClick={()=>{setOffset(i);setSearch('');find(false)}}>{label}</button>)}
  <span>{search.trim()?'搜索结果 '+visible.length:'已完成 '+done+'/'+rows.length}</span></div>
  {tasks.isError||contexts.isError?<p role="alert">读取失败，请检查网络。<button onClick={()=>{void tasks.refetch();void contexts.refetch();}}>重试</button></p>:tasks.isLoading||contexts.isLoading?<p>正在读取任务…</p>:<>
   {!search.trim()&&<div className="daily-summary trail" role="progressbar" aria-label="每日进度" aria-valuenow={done} aria-valuemax={rows.length||1}>
   <svg className="landscape" viewBox="0 0 360 65" aria-hidden="true">
    <path d={route} fill="none" stroke="#666" strokeWidth="1" strokeDasharray="2 3" strokeLinecap="round"/>
    <g transform="translate(271 5)" stroke="#202020" strokeLinejoin="round" strokeLinecap="round" strokeWidth=".9" fill="none">
      <path fill="#fafafa" d="M2 42 14 34 24 23 30 27 42 10 47 5 52 13 56 16 64 28 68 24 78 37 86 41"/>
      <path fill="#222" stroke="none" d="m47 5 5 8 4 3 8 12 6 8-13-10 3 6-10-13-2 4 1-10-5 3ZM24 23l6 4-10 10 4-7-4 2ZM68 24l10 13 8 4-12-3-4-7 1 5-5-7Z"/>
      <path d="m10 44 13-7 10-9 6-3 8-16M29 42l14-13 3-6m-12 15 10-6 9 4 6 6M52 41l8-5 4 2 5-3m-25-5 5-4 5 5M1 46l7-2 5 2m55-5 9 2m-56 3 6-2 4 1" />
      <path strokeWidth=".55" d="m36 26 5-8m-1 9 5-10m-17 21 7-6m5 8 5-5m-1 6 4-5m17-5 2 3M15 42l5-3m31-14 3 3M5 35h5m-1-3h7m50-15h12m-9-2h4"/>
    </g>
    {Array.from({length:Math.min(rows.length,12)},(_,i)=>{const x=23+255*(i+1)/Math.min(rows.length,12);return <circle key={i} cx={x} cy={routeY(x)} r="2.45" stroke="#333" strokeWidth="1" fill={i<done/rows.length*Math.min(rows.length,12)?'#222':'#fafafa'}/>})}
    <g style={{transform:'translate('+(progressX-24)+'px,'+(routeY(progressX)-42)+'px)',transition:'transform .45s ease'}} fill="#151515" stroke="#151515" strokeWidth=".85" strokeLinejoin="round" strokeLinecap="round">
      <path d="M20 31l1 5-3 5 4 1 2-1-3-1 5-8m0 0 2 9 5 1-3-2-1-10"/>
      <path strokeWidth="1.25" d="m34 42 5-29"/><circle cx="39.5" cy="11" r="1.7" fill="none"/>
      <path fill="#fff" d="M26 10Q24 4 29 3q5-2 6 3l-1 2 1 1-2 1-1 3-6-1Z"/>
      <path d="M25 11q5-2 8 2l-1 6 5-1 .4 2-6 3-1 11q-6 2-13-1L6 29q8-2 13-11Z"/>
      <path fill="white" d="M33 4q-5-4-8 3C20 14 13 5 6 14q6-4 11-2l-6 5q10-1 15-6l4-5Z"/>
      <path fill="none" stroke="#fafafa" strokeWidth=".65" d="M29 14q-4 11-14 16m14-12-4 12m6-12-1 4"/>
      <path fill="none" d="M22 9Q14 5 10 8m14 4-6 5"/>
    </g>
   </svg></div>}
   <DailyTaskBoard rows={visible} entries={entries} onOpen={setSelected} editable={search.trim()?true:offset===0} now={now}/>
   <footer><button type="button" aria-label={'＋ 从已有待办选择到'+(offset?'明日':'今日')} onClick={()=>{setChooseError('');setChoosing(true)}}>＋ 从待办中选择</button>{minutesForDay(all,date)>0&&<small>投入 {minutesForDay(all,date)} 分钟</small>}</footer>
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

