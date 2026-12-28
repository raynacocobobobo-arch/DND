import { useState, type FormEvent } from "react";
import { DndContext } from "@dnd-kit/core";
import { useSceneSort } from "../hooks/useSceneSort";
import { InkGlyph } from "../components/InkGlyph";
import { SortableContext, rectSortingStrategy } from "@dnd-kit/sortable";
import type { Task } from "../../../shared/contracts";
import { apiRequest } from "../api/client";

import { IllustrationBanner } from "../components/IllustrationBanner";
import { HeraldicIcon } from "../components/HeraldicIcon";
import { ListCard } from "../components/ListCard";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SceneMark, icons, sceneKey } from "../components/SceneMark";
import { ListForm } from "../components/ListForm";
import { ExportData } from "../components/ExportData";
import { DEFAULT_SCENE_COLOR } from "../sceneAppearance";
import { useCompleteList, useCreateList, useDeleteList, useLists, useReorderLists, useUpdateList, type ListRecord } from "../hooks/useLists";

export function ListsPage() {
  const lists=useLists();
  const create=useCreateList();
  const update=useUpdateList();
  const reorder=useReorderLists();
  const remove=useDeleteList();
  const complete=useCompleteList();
  const {ordered,drag,move}=useSceneSort(lists.data,reorder);
  const [backup,setBackup]=useState(false);
  const usage=new Map<string,number>();
  for(const item of ordered) {
    const key=sceneKey(item.icon);
    usage.set(key,(usage.get(key)??0)+1);
  }
  const nextIcon=icons.reduce((a,b)=>(usage.get(b.value)??0)<(usage.get(a.value)??0)?b:a).value;
  const [formOpen,setFormOpen]=useState(false);
  const [editing,setEditing]=useState<ListRecord>();
  const [quickName,setQuickName]=useState("");
  const [error,setError]=useState("");
  const [deleting,setDeleting]=useState<ListRecord>();
  const [completionTarget,setCompletionTarget]=useState<ListRecord>();
  const [actionMessage,setActionMessage]=useState("");

  async function quickCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name=quickName.trim();
    if(!name){setEditing(undefined);setFormOpen(true);return;}
    setError("");
    try{
      await create.mutateAsync({name,icon:nextIcon,color:DEFAULT_SCENE_COLOR});
      setQuickName("");
    }catch(e){setError(e instanceof Error?e.message:"场景创建失败，请重试");}
  }

  async function copyList(list: ListRecord) {
    setActionMessage("");
    const contexts=await apiRequest<Array<{id:string;name:string}>>(`/api/contexts?listId=${encodeURIComponent(list.id)}`);
    const lines=[`【${list.name}】`];
    for(const context of contexts){
      lines.push("", `【${context.name}】`);
      const tasks=await apiRequest<Task[]>(`/api/tasks?contextId=${encodeURIComponent(context.id)}&sort=createdAt`);
      if(!tasks.length) lines.push("（暂无待办）");
      else for(const task of tasks) lines.push(`${task.isCompleted?"●":"○"} ${task.title}`);
    }
    await navigator.clipboard.writeText(lines.join("\n"));
    setActionMessage(`已复制“${list.name}”场景内容`);
  }

  async function toggleListCompletion(list: ListRecord) {
    setActionMessage("");
    const result=await complete.mutateAsync(list.id);
    setCompletionTarget(undefined);
    if (!result.updatedCount) {
      setActionMessage("这份场景没有可切换的待办");
    } else {
      setActionMessage(result.completed
        ? `已全部标为完成，共 ${result.updatedCount} 项`
        : `已全部恢复为未完成，共 ${result.updatedCount} 项`);
    }
  }

  return <section className="page-stack contexts-page scene-home lists-page">
    <IllustrationBanner world="cavern"/>
    <header className="ink-scene-heading">
      <h1>我的场景</h1>
      <button className="scene-action" type="button" aria-label="数据备份与恢复" onClick={()=>setBackup(true)}><InkGlyph name="more" size={25}/></button>
    </header>

    <section className="scene-home-index" aria-label="场景目录">
      <div className="scene-home-index-heading">
        <div><h2>场景目录</h2></div>
        <span className="scene-home-index-count">{ordered.length} 项</span>
      </div>
      <form className="quick-add scene-home-quickadd" onSubmit={(e)=>void quickCreate(e)}>
        {error?<p className="quick-add-error" role="alert">{error}</p>:null}
        <label className="sr-only" htmlFor="quick-add-list">快速新建场景</label>
        <button className="choose-new" type="button" aria-label="选择新场景图标" onClick={()=>{setEditing(undefined);setFormOpen(true)}}><SceneMark name={nextIcon} size={36}/></button>
        <input id="quick-add-list" value={quickName} onChange={(e)=>{setQuickName(e.target.value);setError("");}} placeholder="新建场景，例如出国旅行"/>
        <button type="submit" aria-label="添加场景" disabled={create.isPending}><HeraldicIcon name="add" size={26}/></button>
      </form>
      {lists.isError?<p role="alert" className="dashboard-empty">{lists.error.message}<button type="button" onClick={()=>void lists.refetch()}>重试</button></p>
      :lists.isLoading?<p className="dashboard-empty">正在读取场景…</p>
      :ordered.length?<DndContext {...drag}>
        <SortableContext items={ordered} strategy={rectSortingStrategy} disabled={ordered.length<2||reorder.isPending}>
          <ul className="context-grid scene-home-grid" aria-label="场景列表">
            {ordered.map((list,index)=><ListCard key={list.id} list={list}
              onEdit={()=>{setEditing(list);setFormOpen(true);}}
              onDelete={()=>setDeleting(list)}
              onCopy={()=>void copyList(list).catch(()=>setActionMessage("复制失败，请检查剪贴板权限后重试"))}
              onComplete={()=>setCompletionTarget(list)}
              position={index} count={ordered.length}
              onMove={to=>move(index,to)}/>)}
          </ul>
        </SortableContext>
      </DndContext>:<p className="empty-state dashboard-empty">还没有场景。先创建第一份场景。</p>}
      {reorder.isError?<p role="alert" className="copy-toast">{reorder.error.message}</p>:null}

      {actionMessage?<p className="copy-toast list-action-toast" role="status">{actionMessage}</p>:null}
    </section>

    {backup && <div className="dialog-backdrop" role="presentation" onKeyDown={e=>{if(e.key==="Escape")setBackup(false)}}>
      <section className="form-dialog" role="dialog" aria-modal="true" aria-labelledby="backup-title">
        <div className="dialog-heading"><h2 id="backup-title">数据管理</h2><button type="button" aria-label="关闭" autoFocus onClick={()=>setBackup(false)}>×</button></div>
        <ExportData />
      </section>
    </div>}
    {completionTarget?<ConfirmDialog
      title={completionTarget.incompleteCount > 0 ? "一键勾选全部待办？" : "全部恢复为未完成？"}
      message={completionTarget.incompleteCount > 0
        ? `确定将“${completionTarget.name}”下的全部待办标记为完成吗？`
        : `“${completionTarget.name}”当前已全部完成。确定将全部待办恢复为未完成吗？`}
      confirmLabel={completionTarget.incompleteCount > 0 ? "确认全部完成" : "确认恢复未完成"}
      pending={complete.isPending}
      onCancel={()=>setCompletionTarget(undefined)}
      onConfirm={()=>toggleListCompletion(completionTarget)}/>:null}
    {deleting?<ConfirmDialog title="删除场景？"
      message={`确定删除“${deleting.name}”吗？场景和场景目录会删除，但其中任务不会删除，会移入待办清单。`}
      pending={remove.isPending}
      onCancel={()=>setDeleting(undefined)}
      onConfirm={()=>remove.mutateAsync(deleting.id).then(()=>{setDeleting(undefined);setActionMessage("场景已删除，原任务已转入待办清单");})}/>:null}
    {formOpen?<ListForm key={editing?.id??"new"}  initialName={quickName} initialIcon={nextIcon} list={editing} pending={create.isPending||update.isPending}
      onCancel={()=>setFormOpen(false)}
      onSubmit={(input)=>{
        const action=editing?update.mutateAsync({id:editing.id,...input}):create.mutateAsync(input);
        return action.then(()=>{if(!editing)setQuickName("");setFormOpen(false)});
      }}/>:null}
  </section>;
}

