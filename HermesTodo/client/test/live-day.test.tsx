// @vitest-environment jsdom
import { renderHook,act } from '@testing-library/react';
import { expect,it,vi } from 'vitest';
import { useLiveTaskClock } from '../src/daily/useLiveTaskClock';
import type { TaskRecord } from '../src/hooks/useTasks';
it('refreshes repeating task snapshots when crossing their active cycle time',async()=>{
 vi.useFakeTimers();vi.setSystemTime(new Date('2026-12-24T00:59:50Z'));
 const refetch=vi.fn(async()=>({}));
 const task={id:'repeat',title:'每日',notes:'',priority:'medium',dueAt:'2026-12-23T01:00:00Z',createdAt:'2026-12-23T01:00:00Z',repeatInterval:'daily',repeatRule:'',cycleAt:'2026-12-23T01:00:00Z',subtasks:[],isCompleted:true,completedAt:'2026-12-23T02:00:00Z',contextId:null,parentTaskId:null,updatedAt:'2026-12-23T01:00:00Z'} as TaskRecord;
 try {
  const {result}=renderHook(()=>useLiveTaskClock({data:[task],refetch}));
  expect(refetch).not.toHaveBeenCalled();
  await act(async()=>{await vi.advanceTimersByTimeAsync(30000);});
  expect(refetch).toHaveBeenCalledTimes(1);
  expect(result.current.toISOString()).toBe('2026-12-24T01:00:20.000Z');
 } finally {vi.useRealTimers();}
});
