import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import type { Task } from "../../../shared/contracts";
import { apiRequest } from "../api/client";

import { FleurDeLis } from "../components/HeraldicArt";
import { HeraldicIcon } from "../components/HeraldicIcon";
import { ListCard } from "../components/ListCard";
import { ConfirmDialog } from "../components/ConfirmDialog";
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
  const [ordered,setOrdered]=useState<ListRecord[]>([]);
  const [formOpen,setFormOpen]=useState(false);
  const [editing,setEditing]=useState<ListRecord>();
  const [quickName,setQuickName]=useState("");
  const [error,setError]=useState("");
  const [draggingId,setDraggingId]=useState<string>();
  const [deleting,setDeleting]=useState<ListRecord>();
  const [completionTarget,setCompletionTarget]=useState<ListRecord>();
  const [actionMessage,setActionMessage]=useState("");

  useEffect(()=>{ if(lists.data) setOrdered(lists.data); },[lists.data]);

  async function quickCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name=quickName.trim();
    if(!name){setEditing(undefined);setFormOpen(true);return;}
    setError("");
    try{
      await create.mutateAsync({name,icon:"compass",color:DEFAULT_SCENE_COLOR});
      setQuickName("");
    }catch(e){setError(e instanceof Error?e.message:"场景创建失败，请重试");}
  }

  function move(from:number,to:number){
    if(from<0||to<0||from===to) return ordered;
    const next=[...ordered];
    const [item]=next.splice(from,1);
    next.splice(to,0,item!);
    return next;
  }

  function saveOrder(next:ListRecord[]){
    setDraggingId(undefined);
    setOrdered(next);
    reorder.mutate(next.map(x=>x.id),{
      onError:()=>setOrdered(lists.data??[])
    });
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

  const sceneCount=ordered.reduce((n,x)=>n+x.sceneCount,0);
  const pendingCount=ordered.reduce((n,x)=>n+x.incompleteCount,0);

  return <section className="page-stack contexts-page scene-home lists-page">
    <header className="scene-home-hero">
      <img className="scene-home-art" src={`${import.meta.env.BASE_URL}art/joan-chronicle-banner.webp`} alt="" aria-hidden="true" loading="eager" decoding="async"/>
      <div className="scene-home-hero-copy">
        <span className="scene-home-eyebrow"><FleurDeLis size={16} aria-hidden="true"/> HERMES · THE BOOK OF SCENES</span>
        <h1>我的场景<span aria-hidden="true">。</span></h1>
        <p>先建立场景，再把不同分类归进去。<br/>名称、纹章与顺序，都由你自己决定。</p>
        <div className="scene-home-stats">
          <span><strong>{lists.isLoading?"—":ordered.length}</strong> 份场景</span>
          <span><strong>{lists.isLoading?"—":sceneCount}</strong> 个分类</span>
          <span><strong>{lists.isLoading?"—":pendingCount}</strong> 件待办</span>
        </div>
      </div>
      <Link to="/inbox" className="scene-home-inbox"><HeraldicIcon name="inbox" size={23}/><span>进入待办清单</span><HeraldicIcon name="arrow" size={20}/></Link>
    </header>

    <section className="scene-home-index" aria-label="场景目录">
      <div className="scene-home-index-heading">
        <div><span>CHAPTER I · SCENES</span><h2>场景目录</h2></div>
        <span className="scene-home-index-count">{ordered.length} SCENES</span>
      </div>
      <form className="quick-add scene-home-quickadd" onSubmit={(e)=>void quickCreate(e)}>
        {error?<p className="quick-add-error" role="alert">{error}</p>:null}
        <label className="sr-only" htmlFor="quick-add-list">快速新建场景</label>
        <input id="quick-add-list" value={quickName} onChange={(e)=>{setQuickName(e.target.value);setError("");}} placeholder="新建场景，例如：国内旅行、工作项目…"/>
        <button type="submit" aria-label="添加场景" disabled={create.isPending}><HeraldicIcon name="add" size={26}/></button>
      </form>
      {lists.isError?<p role="alert" className="dashboard-empty">{lists.error.message}<button type="button" onClick={()=>void lists.refetch()}>重试</button></p>
      :lists.isLoading?<p className="dashboard-empty">正在读取场景…</p>
      :ordered.length?<ul className="context-grid scene-home-grid" aria-label="场景列表">
        {ordered.map((list,index)=><ListCard key={list.id} list={list} dragging={draggingId===list.id}
          onEdit={()=>{setEditing(list);setFormOpen(true);}}
          onDelete={()=>setDeleting(list)}
          onCopy={()=>void copyList(list).catch(()=>setActionMessage("复制失败，请检查剪贴板权限后重试"))}
          onComplete={()=>setCompletionTarget(list)}
          position={index} count={ordered.length}
          onMove={to=>saveOrder(move(index,to))}
          onDragStart={()=>setDraggingId(list.id)}
          onDragOver={()=>{if(draggingId) setOrdered(move(ordered.findIndex(x=>x.id===draggingId),index));}}
          onDrop={()=>{if(draggingId) saveOrder(ordered);}}
          onDragEnd={()=>{setDraggingId(undefined);setOrdered(lists.data??[]);}}/>)}
      </ul>:<p className="empty-state dashboard-empty">还没有场景。先创建第一份场景。</p>}
      <p className="list-order-help">点击“移动”调整顺序，也可以按住拖动。</p>
      {reorder.isError?<p role="alert" className="copy-toast">{reorder.error.message}</p>:null}
      <ExportData />
      {actionMessage?<p className="copy-toast list-action-toast" role="status">{actionMessage}</p>:null}
    </section>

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
    {formOpen?<ListForm list={editing} pending={create.isPending||update.isPending}
      onCancel={()=>setFormOpen(false)}
      onSubmit={(input)=>{
        const action=editing?update.mutateAsync({id:editing.id,...input}):create.mutateAsync(input);
        return action.then(()=>setFormOpen(false));
      }}/>:null}
  </section>;
}

