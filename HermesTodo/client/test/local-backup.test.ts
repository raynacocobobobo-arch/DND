// @vitest-environment jsdom
import { describe,expect,it } from "vitest";
import { LOCAL_DATA_KEY, LOCAL_MODE_KEY, parseBackup, saveLocal } from "../src/local/backup";

const cloud={format:"hermestodo-backup-v2",source:"cloud",lists:[{id:"l",name:"旅行",sort_order:0,created_at:"2026-01-01",updated_at:"2026-01-01"}],contexts:[{id:"c",name:"随身物品",list_id:"l",sort_order:0,created_at:"2026-01-01",updated_at:"2026-01-01"}],tasks:[{id:"t",title:"护照",is_completed:true,completed_at:"2026-01-02",due_at:null,context_id:"c",parent_task_id:null,repeat_interval:"none",repeat_rule:"",created_at:"2026-01-01",updated_at:"2026-01-02",execution:{workLog:[]}}],checkins:[{task_id:"t",cycle_at:"2026-01-01",completed_at:"2026-01-02"}]};
describe("local backup migration",()=>{
  it("preserves relationships, completion, execution and check-ins",()=>{
    const data=parseBackup(cloud);
    expect(data.contexts[0].listId).toBe("l");
    expect(data.tasks[0]).toMatchObject({contextId:"c",isCompleted:true,completedAt:"2026-01-02",execution:{workLog:[]}});
    expect(data.checkins[0]).toMatchObject({taskId:"t",cycleAt:"2026-01-01"});
    saveLocal(data);
    expect(JSON.parse(localStorage.getItem(LOCAL_DATA_KEY)!).tasks).toHaveLength(1);
    expect(localStorage.getItem(LOCAL_MODE_KEY)).toBe("1");
  });
  it("rejects incomplete backups before writing",()=>{
    expect(()=>parseBackup({...cloud,checkins:null})).toThrow();
    expect(()=>parseBackup({...cloud,tasks:[{id:"t",title:"护照"}]})).toThrow();
  });
});
