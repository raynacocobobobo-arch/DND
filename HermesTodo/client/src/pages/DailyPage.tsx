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
 const visible=search.trim()?searchTasks(entries,search):[...rows].sort((a,b)=>Number(a.completed)-Number(b.completed));
 const carry=offset===0&&!search.trim()?dayRows(all,shiftDay(today,-1),contexts.data??[])
   .filter(row=>row.scheduled&&!row.task.isCompleted&&row.schedule.repeatInterval==='none') : [];
 const task=entries.find(x=>x.task.id===selected)?.task;
 const [finding,find]=useState(false);
 const d=new Date(date+'T12:00:00');
 const routeY=(x:number)=>51-3.6*Math.sin((x-5)*Math.PI/65);
 const route=Array.from({length:144},(_,i)=>{const x=5+2*i;return (i?'L':'M')+x+' '+routeY(x)}).join(' ');
 const progressX=23+255*done/(rows.length||1);
 const art=import.meta.env.BASE_URL+'art/';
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
    <defs><filter id="ink-alpha" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1 0 0 1 0"/></filter>
    <clipPath id="summit"><path d="M267 2H316V11.7H329V2H359V58H267Z"/></clipPath></defs>
    <path d={route} fill="none" stroke="#666" strokeWidth=".85" strokeDasharray="2 3" strokeLinecap="round"/>
    <image clipPath="url(#summit)" href={art+'peak.webp'} x="267" y="2" width="92" height="56" filter="url(#ink-alpha)"/>
    {Array.from({length:Math.min(rows.length,12)},(_,i)=>{const x=23+255*(i+1)/Math.min(rows.length,12);return <circle key={i} cx={x} cy={routeY(x)} r="2" stroke="#555" strokeWidth=".75" fill={i<done/rows.length*Math.min(rows.length,12)?'#222':'#fafafa'}/>})}
    <g style={{transform:'translate('+(progressX-34/3)+'px,'+(routeY(progressX)-22)+'px)',transition:'transform .45s ease'}}><image href={art+'traveler-ink.webp'} width={68/3} height={68/3} filter="url(#ink-alpha)"/></g>
   </svg></div>}
   <DailyTaskBoard rows={visible} entries={entries} onOpen={setSelected} editable={search.trim()?true:offset===0} now={now}/>
   {carry.length>0 && <section className="yesterday"><h2>昨日未完成</h2>
     <DailyTaskBoard rows={carry} entries={entries} onOpen={setSelected} now={now}/>
   </section>}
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


