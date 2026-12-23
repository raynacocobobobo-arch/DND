import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { readExecution,daySchema } from '../../../shared/execution';
import { useTasks,useUpdateTask,type TaskRecord } from '../hooks/useTasks';
import { flattenTasks,dayKey } from './model';
import { copyChecklist } from './copyChecklist';

export function TaskExecutionTools({task}:{task:TaskRecord}){
 const query=useTasks(),update=useUpdateTask(),client=useQueryClient();
 const entries=flattenTasks(query.data??[]),execution=readExecution(task.execution);
 const [day,setDay]=useState(dayKey(new Date())),[minutes,setMinutes]=useState(''),[dependency,setDependency]=useState('');
 const [error,setError]=useState(''),[message,setMessage]=useState(''),[copying,setCopying]=useState(false);
 const pending=update.isPending||copying;
 // Prevent direct and transitive cycles, including parent/child relationships.
 function wouldCycle(id:string,seen=new Set<string>()):boolean {
  if(id===task.id)return true;
  if(seen.has(id))return false;seen.add(id);
  const row=entries.find(x=>x.task.id===id);
  return !!row && readExecution(row.task.execution).dependencyIds.some(next=>wouldCycle(next,seen));
 }
 const options=entries.filter(x=>x.task.id!==task.id && x.task.id!==task.parentTaskId && x.task.parentTaskId!==task.id && !wouldCycle(x.task.id) && !execution.dependencyIds.includes(x.task.id));
 async function save(next:typeof execution){setError('');setMessage('');try{await update.mutateAsync({id:task.id,execution:next});return true;}catch(e){setError(e instanceof Error?e.message:'保存失败');return false;}}
 async function duplicate(){setError('');setMessage('');setCopying(true);try{
  await copyChecklist(task);await Promise.all([client.invalidateQueries({queryKey:['tasks']}),client.invalidateQueries({queryKey:['contexts']}),client.invalidateQueries({queryKey:['lists']})]);setMessage('已创建未勾选的副本。');
 }catch(e){setError(e instanceof Error?e.message:'复制失败');}finally{setCopying(false);}}
 return <section className="execution-tools" aria-label="执行记录">
  <h3>实际投入时间</h3>
  <form className="execution-log-form" onSubmit={e=>{e.preventDefault();const value=Number(minutes);if(day>dayKey(new Date())||!daySchema.safeParse(day).success||!Number.isInteger(value)||value<1||value>1440){setError('请选择有效日期，填写 1—1440 的整数分钟。');return;}
   void save({...execution,workLog:[...execution.workLog,{id:crypto.randomUUID(),day,minutes:value}]}).then(saved=>{if(saved)setMinutes('');});
  }}><label>记录日期<input type="date" value={day} onChange={e=>setDay(e.target.value)} max={dayKey(new Date())} required/></label>
  <label>实际分钟<input type="number" value={minutes} min={1} max={1440} step={1} onChange={e=>setMinutes(e.target.value)} required/></label><button type="submit" disabled={pending}>记录</button></form>
  {execution.workLog.length?<ul className="execution-log-list">{execution.workLog.map(log=><li key={log.id}><span>{log.day} · {log.minutes} 分钟</span><button type="button" aria-label={'删除耗时记录 '+log.day+' '+log.minutes+'分钟'} disabled={pending} onClick={()=>void save({...execution,workLog:execution.workLog.filter(x=>x.id!==log.id)})}>删除</button></li>)}</ul>:<p className="execution-hint">只记录实际投入的时间，可分多次填写。</p>}
  <h3>前置任务</h3>
  {execution.dependencyIds.length?<ul className="execution-dependencies">{execution.dependencyIds.map(id=>{
   const item=entries.find(x=>x.task.id===id)?.task;return <li key={id}><span>{item?.isCompleted?'✓ ':'○ '}{item?.title??'已删除或不可用的前置任务'}</span><button type="button" disabled={pending} onClick={()=>void save({...execution,dependencyIds:execution.dependencyIds.filter(x=>x!==id)})}>移除</button></li>;
  })}</ul>:<p className="execution-hint">可指定需要先完成的事项。</p>}
  <div className="execution-add-dependency"><label><span className="sr-only">选择前置任务</span><select value={dependency} disabled={query.isLoading||pending} onChange={e=>setDependency(e.target.value)}><option value="">选择前置任务…</option>{options.map(x=><option key={x.task.id} value={x.task.id}>{x.path} / {x.task.title}</option>)}</select></label><button type="button" disabled={pending||!dependency} onClick={()=>{void save({...execution,dependencyIds:[...execution.dependencyIds,dependency]});setDependency('');}}>添加</button></div>
  {query.isError?<p role="alert">读取前置任务失败。<button onClick={()=>void query.refetch()}>重试</button></p>:null}
  <div className="execution-reuse"><h3>复用清单</h3><button type="button" onClick={()=>void duplicate()} disabled={pending}>{copying?'正在创建副本…':'创建未勾选副本'}</button><p className="execution-hint">复制名称、备注及子任务，重置日期、循环与时间记录。原清单保留。</p></div>
  {message?<p role="status">{message}</p>:null}{error?<p role="alert" className="form-error">{error}</p>:null}
 </section>;
}
