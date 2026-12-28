import { useState, type FormEvent } from "react";
import { Navigate, useParams } from "react-router-dom";
import { DndContext, pointerWithin } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Plus, Search, X } from "lucide-react";

import { CategoryGroup } from "../components/CategoryGroup";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { ContextForm } from "../components/ContextForm";
import { ListForm } from "../components/ListForm";
import { SceneBanner } from "../components/SceneBanner";
import { SceneMenu } from "../components/SceneMenu";
import { TaskDetail } from "../components/TaskDetail";
import { TaskCreateDialog } from "../components/TaskCreateDialog";
import { useContexts, useCreateContext, useDeleteContext, useUpdateContext, useReorderContexts, type ContextRecord } from "../hooks/useContexts";
import { useLists, useUpdateList } from "../hooks/useLists";
import { useSceneSort } from "../hooks/useSceneSort";
import { useTasks } from "../hooks/useTasks";
import { DEFAULT_SCENE_COLOR } from "../sceneAppearance";

export function ListDetailPage() {
  const { id = "" } = useParams();
  const lists = useLists();
  const contexts = useContexts({ listId: id });
  const tasks = useTasks({sort:"createdAt"});
  const create = useCreateContext();
  const update = useUpdateContext();
  const remove = useDeleteContext();
  const updateList=useUpdateList();
  const reorder=useReorderContexts(id);
  const {ordered,move,drag}=useSceneSort(contexts.data,reorder);
  const [formOpen,setFormOpen]=useState(false);
  const [editing,setEditing]=useState<ContextRecord>();
  const [editingList,setEditingList]=useState(false);
  const [quickName,setQuickName]=useState("");
  const [error,setError]=useState("");
  const [copied,setCopied]=useState(false);
  const [deleting,setDeleting]=useState<ContextRecord>();
  const [finding,setFinding]=useState(false);
  const [search,setSearch]=useState("");
  const [selected,setSelected]=useState<string>();
  const [adding,setAdding]=useState<string>();
  const list=lists.data?.find(item=>item.id===id);
  const selectedTask=tasks.data?.find(task=>task.id===selected);

  if(lists.isError && !list) return <p role="alert">场景读取失败。<button onClick={()=>void lists.refetch()}>重试</button></p>;
  if(lists.isSuccess && !lists.isFetching && !list) return <Navigate to="/" replace/>;
  if(!list) return <p>正在读取场景…</p>;

  function editContext(context?:ContextRecord){
    setEditing(context);
    setFormOpen(true);
  }

  async function quickCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name=quickName.trim();
    if(!name){editContext();return;}
    setError("");
    try{
      await create.mutateAsync({name,icon:"fleur",color:DEFAULT_SCENE_COLOR,listId:id});
      setQuickName("");
    }catch(e){setError(e instanceof Error?e.message:"分类创建失败，请重试");}
  }

  async function copyContext(context: ContextRecord) {
    setCopied(false);
    setError("");
    const items=tasks.data?.filter(task=>task.contextId===context.id)??[];
    const lines=['【'+context.name+'】',...items.map(task=>(task.isCompleted?'● ':'○ ')+task.title)];
    if(!items.length) lines.push("（暂无待办）");
    await navigator.clipboard.writeText(lines.join("\n"));
    setCopied(true);
  }

  const keyword=search.trim().toLocaleLowerCase();
  const groups=ordered.map(context=>{
    const byName=context.name.toLocaleLowerCase().includes(keyword);
    const items=tasks.data?.filter(t=>t.contextId===context.id &&
      (byName||(t.title+' '+t.notes).toLocaleLowerCase().includes(keyword)))??[];
    return {context,items,byName};
  }).filter(group=>group.byName||group.items.length);

  return <section className="page-stack scene-home list-detail-page">
    <SceneBanner name={list.icon} title={list.name}>
      <button className="scene-action" type="button" aria-label="搜索场景内待办" aria-expanded={finding}
        onClick={()=>{setFinding(!finding);setSearch("")}}>{finding?<X size={21}/>:<Search size={21} strokeWidth={1.7}/>}</button>
      <SceneMenu label="场景操作" group="更多场景操作" actions={[
        {text:"编辑场景",run:()=>setEditingList(true)},{text:"新建分类",run:()=>editContext()}]}/>
    </SceneBanner>
    {finding && <input type="search" autoFocus className="scene-search" aria-label="搜索分类或待办"
      placeholder="搜索分类或待办" value={search} onChange={e=>setSearch(e.target.value)}/>}
    {copied && <p className="copy-toast" role="status">已复制分类待办</p>}
    {reorder.isError && <p role="alert">{reorder.error.message}</p>}
    {contexts.isError||tasks.isError?<p role="alert">待办读取失败。<button type="button" onClick={()=>{void contexts.refetch();void tasks.refetch();}}>重试</button></p>
    :contexts.isLoading||tasks.isLoading?<p>正在读取分类…</p>
    :groups.length?<DndContext {...drag} collisionDetection={pointerWithin}>
      <SortableContext items={ordered} strategy={verticalListSortingStrategy} disabled={ordered.length<2||reorder.isPending||!!keyword}>
        <ul className="category-groups" aria-label="分类列表">
          {groups.map(({context,items},index)=><CategoryGroup key={context.id} context={context} tasks={items}
            position={index} count={ordered.length} searching={!!keyword} onMove={to=>move(index,to)}
            onOpen={task=>setSelected(task.id)} onAdd={()=>setAdding(context.id)}
            onEdit={()=>editContext(context)} onDelete={()=>setDeleting(context)}
            onCopy={()=>void copyContext(context).catch(()=>setError("复制失败，请检查剪贴板权限后重试"))}/>)}
        </ul>
      </SortableContext>
    </DndContext>:keyword?<p className="dashboard-empty">没有匹配的分类或待办</p>:null}
    {error && <p className="quick-add-error" role="alert">{error}</p>}
    {!keyword && <form className="quick-add scene-home-quickadd category-create" onSubmit={quickCreate}>
      <label className="sr-only" htmlFor="quick-add-scene">快速新建分类</label>
      <input id="quick-add-scene" maxLength={40} value={quickName}
        onChange={e=>{setQuickName(e.target.value);setError("")}} placeholder="新建分类"/>
      <button type="submit" aria-label="添加分类" disabled={create.isPending}><Plus size={22}/></button>
    </form>}
    {selectedTask && <TaskDetail key={selectedTask.id} task={selectedTask} contexts={contexts.data??[]} onClose={()=>setSelected(undefined)}/>}
    {adding && <TaskCreateDialog contexts={contexts.data??[]} initialContextId={adding} allowContextSelection={false} onClose={()=>setAdding(undefined)}/>}
    {editingList && <ListForm list={list} pending={updateList.isPending} onCancel={()=>setEditingList(false)}
      onSubmit={input=>updateList.mutateAsync({id,...input}).then(()=>setEditingList(false))}/>}
    {deleting && <ConfirmDialog title="删除分类？" message="分类内的任务不会删除，会移入独立的待办清单。"
      pending={remove.isPending} onCancel={()=>setDeleting(undefined)}
      onConfirm={()=>remove.mutateAsync(deleting.id).then(()=>setDeleting(undefined))}/>}
    {formOpen && <ContextForm context={editing} entityLabel="分类" pending={create.isPending||update.isPending}
      onCancel={()=>setFormOpen(false)}
      onSubmit={(input)=>{
        const action=editing?update.mutateAsync({id:editing.id,...input}):create.mutateAsync({...input,listId:id});
        return action.then(()=>setFormOpen(false));
      }}/>}
  </section>;
}
