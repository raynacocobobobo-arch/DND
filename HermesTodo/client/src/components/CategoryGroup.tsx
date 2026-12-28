import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, ChevronRight, Plus } from "lucide-react";
import type { ContextRecord } from "../hooks/useContexts";
import type { TaskRecord } from "../hooks/useTasks";
import { TaskList } from "./TaskList";
import { SceneMenu } from "./SceneMenu";

export function CategoryGroup({context,tasks,position,count,searching,onOpen,onAdd,onEdit,onCopy,onDelete,onMove}:{
  context:ContextRecord;
  tasks:TaskRecord[];
  position:number;
  count:number;
  searching:boolean;
  onOpen(task:TaskRecord):void;
  onAdd():void;
  onEdit():void;
  onCopy():void;
  onDelete():void;
  onMove(to:number):void;
}){
  const navigate=useNavigate();
  const [expanded,setExpanded]=useState(position===0);
  const open=expanded||searching;
  const {setNodeRef,setActivatorNodeRef,listeners,transform,transition,isDragging}=useSortable({id:context.id});
  const Arrow=open?ChevronDown:ChevronRight;

  return <li ref={setNodeRef} className={'category-group'+(isDragging?' is-dragging':'')}
    style={{transform:CSS.Translate.toString(transform),transition}}>
    <div className="category-head">
      <button type="button" ref={setActivatorNodeRef} {...listeners} className="category-toggle"
        aria-expanded={open} aria-disabled={searching} onClick={()=>{if(!searching)setExpanded(!open)}}>
        <Arrow size={18} strokeWidth={1.6} aria-hidden/>{context.name}
      </button>
      <SceneMenu label={'更多操作 '+context.name} group={context.name+' 更多分类操作'}
        actions={[{text:'编辑分类',run:onEdit},{text:'复制待办',run:onCopy},
          {text:'查看分类',run:()=>navigate('/contexts/'+context.id)}]}
        position={position} count={searching?0:count} onMove={onMove}
        onDelete={{text:'删除分类',run:onDelete}}/>
    </div>
    {open && <div className="category-body">
      {tasks.length>0 && <TaskList tasks={tasks} contexts={[]} expandCompleted onOpen={onOpen}/>}
      {!searching && <button type="button" className="category-add" onClick={onAdd}><Plus size={20} strokeWidth={1.6}/>添加待办</button>}
    </div>}
  </li>;
}
