// @vitest-environment jsdom
import { render,screen,waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient,QueryClientProvider } from '@tanstack/react-query';
import { beforeEach,afterEach,it,expect,vi } from 'vitest';
import { TaskExecutionTools } from '../src/daily/TaskExecutionTools';
import type { TaskRecord } from '../src/hooks/useTasks';
import { dayKey } from '../src/daily/model';
let current:TaskRecord;
let network:ReturnType<typeof vi.fn>;
const stamp='2026-12-23T01:00:00Z';
beforeEach(()=>{
 current={id:'task',title:'检查素材',notes:'',priority:'medium',contextId:null,parentTaskId:null,dueAt:null,isCompleted:false,completedAt:null,repeatInterval:'none',repeatRule:'',createdAt:stamp,updatedAt:stamp,subtasks:[],execution:{dependencyIds:[],workLog:[]}};
 network=vi.fn(async(input:RequestInfo|URL,init?:RequestInit)=>{
  if(init?.method==='PATCH')current={...current,...JSON.parse(String(init.body))};
  return new Response(JSON.stringify(init?.method==='PATCH'?current:[current,{...current,id:'other',title:'前期确认'}]),{status:200,headers:{'content-type':'application/json'}});
 });vi.stubGlobal('fetch',network);
});
afterEach(()=>vi.unstubAllGlobals());
function show(){return render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false},mutations:{retry:false}}})}><TaskExecutionTools task={current}/></QueryClientProvider>);}
it('records actual minutes against an explicit day without altering the task date',async()=>{
 show();await userEvent.type(screen.getByLabelText('实际分钟'),'35');await userEvent.click(screen.getByRole('button',{name:'记录'}));
 await waitFor(()=>expect(network.mock.calls.some(call=>call[1]?.method==='PATCH')).toBe(true));
 expect(current.execution?.workLog).toMatchObject([{day:dayKey(new Date()),minutes:35}]);expect(current.dueAt).toBeNull();
});
it('stores prerequisites from existing tasks',async()=>{
 show();await screen.findByRole('option',{name:/前期确认/});await userEvent.selectOptions(screen.getByLabelText('选择前置任务'),'other');await userEvent.click(screen.getByRole('button',{name:'添加'}));
 await waitFor(()=>expect(current.execution?.dependencyIds).toEqual(['other']));
});
it('keeps the input and reports a failed time write',async()=>{
 network.mockImplementation(async()=>new Response(JSON.stringify({error:{message:'写入失败'}}),{status:500,headers:{'content-type':'application/json'}}));
 show();await userEvent.type(screen.getByLabelText('实际分钟'),'35');await userEvent.click(screen.getByRole('button',{name:'记录'}));
 expect(await screen.findByText('写入失败')).toBeInTheDocument();expect(screen.getByLabelText('实际分钟')).toHaveValue(35);
});
