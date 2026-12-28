// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { queryClient } from '../src/api/queryClient';
import { dayKey,shiftDay } from '../src/daily/model';
const today=dayKey(new Date());
const base={notes:'',priority:'medium',dueAt:today+'T09:00:00+08:00',isCompleted:false,completedAt:null,contextId:null,parentTaskId:null,repeatInterval:'none',repeatRule:'',createdAt:today+'T01:00:00Z',updatedAt:today+'T01:00:00Z',subtasks:[]};
beforeEach(()=>{queryClient.clear();window.history.replaceState({},'', '/today');
 vi.stubGlobal('fetch',vi.fn(async(input:string|Request|URL)=>{
  const path=String(input);const body=path==='/api/session'?{authenticated:true}:path==='/api/contexts'?[]:path.startsWith('/api/tasks')?[
   {...base,id:'root',title:'拍摄准备',subtasks:[{...base,id:'child',title:'检查相机',parentTaskId:'root',dueAt:null}]},
   {...base,id:'past',title:'昨天的清单',dueAt:shiftDay(today,-1)+'T18:00:00+08:00'},
   {...base,id:'tomorrow',title:'明日核对',dueAt:shiftDay(today,1)+'T09:00:00+08:00'},
   {...base,id:'undated',title:'搜索隐藏事项',dueAt:null}
  ]:[];
  return new Response(JSON.stringify(body),{status:200,headers:{'content-type':'application/json'}});
 }));});
afterEach(()=>{queryClient.clear();vi.unstubAllGlobals();});
it('shows daily child tasks and switches to tomorrow without moving dates',async()=>{
 render(<App/>);expect(await screen.findByRole('heading',{name:'今日行动'})).toBeInTheDocument();
 expect(await screen.findByRole('button',{name:'检查相机'})).toBeInTheDocument();
 expect(screen.getByRole('button',{name:'昨天的清单'})).toBeInTheDocument();
 expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuemax','1');
 expect(screen.queryByRole('button',{name:'明日核对'})).not.toBeInTheDocument();
 await userEvent.click(screen.getByRole('button',{name:'明日'}));
 expect(await screen.findByRole('button',{name:'明日核对'})).toBeInTheDocument();
 expect(screen.queryByText('昨日未完成')).not.toBeInTheDocument();
});
it('searches unscheduled tasks globally and exposes four navigation links',async()=>{
 render(<App/>);await screen.findByRole('heading',{name:'今日行动'});
 const nav=screen.getByRole('navigation',{name:'主导航'});
 expect(within(nav).getAllByRole('link')).toHaveLength(4);
 await userEvent.click(screen.getByRole('button',{name:'搜索任务'}));
 await userEvent.type(screen.getByRole('searchbox',{name:'搜索全部任务'}),'隐藏');
 expect(await screen.findByRole('button',{name:'搜索隐藏事项'})).toBeInTheDocument();
});
it('opens calendar selected date with daily records',async()=>{
 window.history.replaceState({},'','/calendar');render(<App/>);
 expect(await screen.findByRole('heading',{name:'任务日历'})).toBeInTheDocument();
 expect(await screen.findByRole('button',{name:'检查相机'})).toBeInTheDocument();
 expect(screen.getByRole('button',{name:new RegExp('^'+today)})).toHaveAttribute('aria-pressed','true');
});
it('keeps the selected date and records in the displayed month',async()=>{
 window.history.replaceState({},'','/calendar');render(<App/>);
 await screen.findByRole('button',{name:new RegExp('^'+today)});
 const next=new Date(today.slice(0,7)+'-01T12:00Z');
 next.setUTCMonth(next.getUTCMonth()+2,0);
 next.setUTCDate(Math.min(next.getUTCDate(),Number(today.slice(-2))));
 const expected=next.toISOString().slice(0,10);
 await userEvent.click(screen.getByRole('button',{name:'下个月'}));
 expect(screen.getByRole('button',{name:new RegExp('^'+expected)})).toHaveAttribute('aria-pressed','true');
 expect(screen.getByRole('heading',{name:expected})).toBeInTheDocument();
 await userEvent.click(screen.getByRole('button',{name:'今天'}));
 expect(screen.getByRole('heading',{name:today})).toBeInTheDocument();
});
