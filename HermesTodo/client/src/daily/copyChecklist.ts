import { apiRequest } from '../api/client';
import type { TaskRecord } from '../hooks/useTasks';
import { readExecution } from '../../../shared/execution';

/** Copy without touching the source. Remove the new root if any later write fails. */
export async function copyChecklist(source:TaskRecord,request:typeof apiRequest=apiRequest):Promise<TaskRecord>{
 let root:TaskRecord|undefined;
 const mapping=new Map<string,string>();
 const originals=[source,...(source.subtasks??[])];
 try {
  for(const original of originals){
   const created=await request<TaskRecord>('/api/tasks',{method:'POST',body:JSON.stringify({
    title:original===source?(original.title.slice(0,194)+'（副本）'):original.title,
    notes:original.notes,priority:original.priority,dueAt:null,
    contextId:original===source?source.contextId:null,
    parentTaskId:original===source?null:root!.id,
    repeatInterval:'none',repeatRule:'',execution:{dependencyIds:[],workLog:[]}
   })});
   if(!root)root=created;
   mapping.set(original.id,created.id);
  }
  for(const original of originals){
   const dependencyIds=readExecution(original.execution).dependencyIds.map(id=>mapping.get(id)??id);
   if(dependencyIds.length)await request('/api/tasks/'+mapping.get(original.id),{method:'PATCH',body:JSON.stringify({execution:{dependencyIds,workLog:[]}})});
  }
  return root!;
 }catch(error){
  if(root){
   try{await request('/api/tasks/'+root.id,{method:'DELETE'});}
   catch{throw new Error('复制未完成，部分副本可能已保留。请在原分类或待办清单检查「'+source.title+'（副本）」，勿重复提交。');}
  }
  throw error;
 }
}
