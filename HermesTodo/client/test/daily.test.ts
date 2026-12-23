import { describe, expect, it } from 'vitest';
import { dayRows, flattenTasks, searchTasks, minutesForDay } from '../src/daily/model';
import { executionSchema } from '../../shared/execution';
import type { TaskRecord } from '../src/hooks/useTasks';
const task = (id:string, extra:Partial<TaskRecord>={}):TaskRecord => ({id,title:id,notes:'',priority:'medium',dueAt:null,isCompleted:false,completedAt:null,contextId:null,parentTaskId:null,repeatInterval:'none',repeatRule:'',createdAt:'2026-12-01T01:00:00Z',updatedAt:'2026-12-01T01:00:00Z',subtasks:[],...extra});
describe('daily projection',()=>{
 it('counts actionable children once and inherits their parent date',()=>{
  const roots=[task('project',{dueAt:'2026-12-23T01:00:00Z',subtasks:[task('child',{parentTaskId:'project'})]})];
  expect(dayRows(roots,'2026-12-23').map(x=>x.task.id)).toEqual(['child']);
 });
 it('uses Shanghai actual completion day, excluding old completed tasks',()=>{
  const roots=[task('done',{isCompleted:true,completedAt:'2026-12-22T16:02:00Z',dueAt:'2026-12-20T01:00:00Z'}),task('old',{isCompleted:true,completedAt:'2026-12-20T01:00:00Z'})];
  expect(dayRows(roots,'2026-12-23').map(x=>[x.task.id,x.completed])).toEqual([['done',true]]);
  expect(dayRows(roots,'2026-12-20').find(x=>x.task.id==='done')?.completed).toBe(false);
 });
 it('projects repeating histories and future schedules without using current checkbox',()=>{
  const roots=[task('repeat',{repeatInterval:'daily',dueAt:'2026-12-20T01:00:00Z',isCompleted:true,checkins:[{taskId:'repeat',cycleAt:'2026-12-21T01:00:00+00:00',completedAt:'2026-12-21T03:00:00Z'}]})];
  expect(dayRows(roots,'2026-12-21')[0]?.completed).toBe(true);
  expect(dayRows(roots,'2026-12-24')[0]?.completed).toBe(false);
 });
 it('does not repeat weekly tasks on every intervening day',()=>{
  expect(dayRows([task('weekly',{repeatInterval:'weekly',dueAt:'2026-12-21T01:00:00Z'})],'2026-12-23')).toEqual([]);
 });
 it('searches children and context names with their parent path',()=>{
  const roots=[task('root',{contextId:'c',title:'旅行',subtasks:[task('child',{parentTaskId:'root',title:'检查护照'})]})];
  const entries=flattenTasks(roots,[{id:'c',name:'证件'}] as any);
  expect(searchTasks(entries,'护照').map(x=>x.task.id)).toEqual(['child']);
  expect(searchTasks(entries,'证件').length).toBe(2);
 });
 it('validates and totals only actual minutes logged on the requested day',()=>{
  expect(executionSchema.safeParse({dependencyIds:[],workLog:[{id:'x',day:'2026-02-30',minutes:30}]}).success).toBe(false);
  expect(executionSchema.safeParse({dependencyIds:[],workLog:[{id:'x',day:'2026-12-23',minutes:-1}]}).success).toBe(false);
  expect(minutesForDay([task('x',{execution:{dependencyIds:[],workLog:[{id:'a',day:'2026-12-23',minutes:45},{id:'b',day:'2026-12-22',minutes:20}]}})],'2026-12-23')).toBe(45);
 });
});

import { canToggleDayRow } from '../src/daily/model';
it('never toggles the prior recurring cycle from an upcoming daily row',()=>{
 const oldCycle='2026-12-23T01:00:00.000Z';
 const roots=[task('repeat',{repeatInterval:'daily',dueAt:'2026-12-20T01:00:00Z',cycleAt:oldCycle,isCompleted:true})];
 const row=dayRows(roots,'2026-12-24')[0];
 expect(canToggleDayRow(row,new Date('2026-12-24T00:00:00Z'))).toBe(false);
 expect(canToggleDayRow(row,new Date('2026-12-24T02:00:00Z'))).toBe(false);
 expect(canToggleDayRow({...row,task:{...row.task,cycleAt:'2026-12-24T01:00:00Z',isCompleted:false}},new Date('2026-12-24T02:00:00Z'))).toBe(true);
});
it('keeps a recurring late completion incomplete in earlier calendar days',()=>{
 const roots=[task('weekly',{repeatInterval:'weekly',dueAt:'2026-12-21T01:00:00Z',checkins:[{taskId:'weekly',cycleAt:'2026-12-21T01:00:00Z',completedAt:'2026-12-23T01:00:00Z'}]})];
 expect(dayRows(roots,'2026-12-21')[0].completed).toBe(false);
 expect(dayRows(roots,'2026-12-23')[0].completionOnDay).toBe(true);
});
it('projects a month of aged daily tasks without replaying every previous day',()=>{
 const roots=Array.from({length:3},(_,i)=>task('aged-'+i,{repeatInterval:'daily',dueAt:'2025-12-01T01:00:00Z'}));
 const start=performance.now();
 for(let day=1;day<=31;day++)expect(dayRows(roots,'2026-12-'+String(day).padStart(2,'0'))).toHaveLength(3);
 expect(performance.now()-start).toBeLessThan(2000);
},15000);

import { cycleAtInstant } from '../src/daily/occurrence';
import { repeatProgress } from '../src/cloud/checkins';
it('matches existing month-end, leap-year and custom schedules without changing anchors',()=>{
 const cases=[
  task('monthly',{repeatInterval:'monthly',dueAt:'2026-01-31T01:00:00Z'}),
  task('yearly',{repeatInterval:'yearly',dueAt:'2024-02-29T01:00:00Z'}),
  task('custom-month',{repeatInterval:'custom',repeatRule:'每月31日',dueAt:'2026-02-01T01:00:00Z'}),
  task('custom-week',{repeatInterval:'custom',repeatRule:'每周一',dueAt:'2026-02-01T01:00:00Z'})
 ];
 for(const schedule of cases)for(const at of ['2026-02-28T00:00:00Z','2026-02-28T02:00:00Z','2026-03-31T02:00:00Z']){
  const now=new Date(at);expect(cycleAtInstant(schedule,now)).toBe(repeatProgress(schedule,[],now).cycleAt);
 }
});
