// @vitest-environment jsdom
import { afterEach,expect,it,vi } from 'vitest';
import { saveCloudConfig } from '../src/cloud/config';
import { installCloudBridge } from '../src/cloud/bridge';
afterEach(()=>{localStorage.clear();vi.unstubAllGlobals();});
it('round-trips execution records and recurring history through the owner authenticated bridge',async()=>{
 const project='https://sample-project.supabase.co';saveCloudConfig(project,'sb_publishable_testing');
 localStorage.setItem('hermestodo-supabase-session-v1',JSON.stringify({access_token:'test-token',refresh_token:'refresh',expires_at:Date.now()/1000+3600,user_id:'test-user',project_url:project}));
 const execution={dependencyIds:[],workLog:[{id:'log',day:'2026-12-23',minutes:25}]};
 let task={id:'task',title:'云端记录',notes:'',priority:'medium',due_at:null,is_completed:false,completed_at:null,context_id:null,parent_task_id:null,repeat_interval:'daily',repeat_rule:'',created_at:'2026-12-01T01:00:00Z',updated_at:'2026-12-01T01:00:00Z',execution:{dependencyIds:[],workLog:[]} as typeof execution};
 const history=[{task_id:'task',cycle_at:'2026-12-22T01:00:00Z',completed_at:'2026-12-22T02:00:00Z'}];
 vi.stubGlobal('fetch',vi.fn(async(input:RequestInfo|URL,init?:RequestInit)=>{
  const url=String(input);let data:unknown=[];
  if(url.includes('hermes_task_checkins'))data=history;
  else if(url.includes('hermes_tasks')){
   if(init?.method==='PATCH')task={...task,...JSON.parse(String(init.body))};data=[task];
  }
  return new Response(JSON.stringify(data),{status:200,headers:{'content-type':'application/json'}});
 }));installCloudBridge();
 const patched=await fetch('/api/tasks/task',{method:'PATCH',body:JSON.stringify({execution})});expect(patched.ok).toBe(true);
 const response=await fetch('/api/tasks?sort=createdAt');const tasks=await response.json();
 expect(tasks[0].execution).toEqual(execution);expect(tasks[0].checkins).toEqual([{taskId:'task',cycleAt:history[0].cycle_at,completedAt:history[0].completed_at}]);
 const invalid=await fetch('/api/tasks/task',{method:'PATCH',body:JSON.stringify({execution:{dependencyIds:[],workLog:[{id:'bad',day:'2026-12-23',minutes:0}]}})});expect(invalid.status).toBe(400);
});
