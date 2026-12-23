import { useState } from 'react';
import { Link } from 'react-router-dom';
import { readExecution } from '../../../shared/execution';
import { canToggleDayRow, unfinishedDependencies, type DayRow, type TaskEntry } from './model';
import { useToggleTask } from '../hooks/useTasks';

export function DailyTaskBoard({rows,entries,onOpen,editable=true,now=new Date()}: {
  rows:(TaskEntry & Partial<DayRow>)[];entries:TaskEntry[];onOpen(id:string):void;editable?:boolean;now?:Date;
}) {
  const toggle=useToggleTask();
  const [error,setError]=useState('');
  return <div className="daily-board">
    {error?<p role="alert" className="form-error">{error}</p>:null}
    {!rows.length?<p className="daily-empty">暂无任务。可新建任务，或在任务详情中设置日期。</p>:null}
    <ul className="daily-task-list">
      {rows.map(row=>{
        const {task}=row;
        const done=row.completed??task.isCompleted;
        const canToggle=canToggleDayRow(row,now);
        const waiting=unfinishedDependencies(task,entries);
        const progress=task.subtasks?.length ? `${task.subtasks.filter(x=>x.isCompleted).length}/${task.subtasks.length} 子任务已完成` : '';
        const logged=readExecution(task.execution).workLog.reduce((n,x)=>n+x.minutes,0);
        return <li key={task.id} className={'daily-task'+(done?' daily-task-done':'')}>
          {editable?<button type="button" className="task-check" aria-label={(task.isCompleted?'重新打开 ':'完成 ')+task.title}
            aria-pressed={done} disabled={toggle.isPending||!canToggle}
            onClick={()=>{setError('');toggle.mutate(task.id,{onError:e=>setError(e.message)});}}>{done?'✓':''}</button>:
            <span className="daily-history-status" aria-label={done?'已完成':'未完成'}>{done?'✓':'○'}</span>}
          <div className="daily-task-content">
            <button className="daily-task-title" type="button" onClick={()=>onOpen(task.id)}>{task.title}</button>
            <Link className="daily-task-path" to={row.contextId?'/contexts/'+row.contextId:row.parent?'/inbox/'+row.parent.id:'/inbox/'+task.id}>{row.path}</Link>
            {progress?<small>{progress}</small>:null}
            {logged?<small>累计投入 {logged} 分钟</small>:null}
            {editable&&!canToggle?<small>循环尚未开始，或正在刷新周期</small>:null}
            {waiting.length?<small className="daily-waiting">前置待完成：{waiting.join('、')}</small>:null}
          </div>
          {task.repeatInterval!=='none'||task.inheritsRepeat?<span className="daily-repeat">循环</span>:null}
        </li>;
      })}
    </ul>
  </div>;
}
