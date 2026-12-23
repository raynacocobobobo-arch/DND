import { expect,it,vi } from 'vitest';
import { copyChecklist } from '../src/daily/copyChecklist';
import type { TaskRecord } from '../src/hooks/useTasks';
const root={id:'root',title:'出发准备',notes:'说明',priority:'medium',contextId:'travel',dueAt:'2026-12-23T01:00:00Z',isCompleted:true,execution:{dependencyIds:[],workLog:[{id:'log',day:'2026-12-23',minutes:20}]},subtasks:[{id:'a',title:'证件',execution:{dependencyIds:[],workLog:[]},subtasks:[]},{id:'b',title:'订票',execution:{dependencyIds:['a'],workLog:[]},subtasks:[]}]} as unknown as TaskRecord;
it('copies an unchecked independent tree, resets time and dates and remaps internal dependencies',async()=>{
 const calls:any[]=[];let index=0;
 const request=vi.fn(async(path:string,init?:RequestInit)=>{
  const data=JSON.parse(String(init?.body??'{}'));calls.push({path,method:init?.method,data});
  return {...data,id:'new-'+(++index),subtasks:[]};
 });
 const copy=await copyChecklist(root,request as any);
 expect(copy.id).toBe('new-1');
 expect(calls[0].data).toMatchObject({title:'出发准备（副本）',dueAt:null,contextId:'travel',execution:{dependencyIds:[],workLog:[]}});
 expect(calls.some(x=>x.data.isCompleted===true)).toBe(false);
 expect(calls.find(x=>x.method==='PATCH'&&x.path.endsWith('new-3'))?.data.execution.dependencyIds).toEqual(['new-2']);
});
it('rolls back a partial copy and surfaces the failure',async()=>{
 const calls:string[]=[];
 const request=vi.fn(async(path:string,init?:RequestInit)=>{
  calls.push((init?.method??'GET')+' '+path);
  if(init?.method==='DELETE')return;
  if(calls.length>1)throw new Error('网络中断');
  return {id:'partial',subtasks:[]};
 });
 await expect(copyChecklist(root,request as any)).rejects.toThrow('网络中断');
 expect(calls.at(-1)).toBe('DELETE /api/tasks/partial');
});
it('preserves external prerequisite links when copying a checklist',async()=>{
 const request=vi.fn(async(_path:string,init?:RequestInit)=>({...JSON.parse(String(init?.body??'{}')),id:'copy',subtasks:[]}));
 await copyChecklist({...root,subtasks:[],execution:{dependencyIds:['external'],workLog:[]}},request as any);
 const patch=request.mock.calls.find(x=>x[1]?.method==='PATCH');
 expect(JSON.parse(String(patch?.[1]?.body)).execution.dependencyIds).toEqual(['external']);
});
