import { useState } from "react";
import { MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";

export function useSceneSort<T extends {id:string}>(items:T[]|undefined, reorder:{
  isPending:boolean;
  mutate(ids:string[], options:{onSettled():void}):void;
}) {
  const [pending,setPending]=useState<T[]>();
  const ordered=pending??items??[];
  const sensors=useSensors(
    useSensor(TouchSensor,{activationConstraint:{delay:350,tolerance:8}}),
    useSensor(MouseSensor,{activationConstraint:{distance:6}})
  );

  function move(from:number,to:number){
    if(reorder.isPending||from<0||to<0||to>=ordered.length||from===to) return;
    const next=arrayMove(ordered,from,to);
    setPending(next);
    reorder.mutate(next.map(x=>x.id),{onSettled:()=>setPending(undefined)});
  }

  function onDragStart(){
    // A focused text field can scroll itself back into view during a long drag.
    if(document.activeElement instanceof HTMLInputElement) document.activeElement.blur();
  }

  function onDragEnd({active,over}:DragEndEvent){
    // A stationary long press can still generate a native click on release.
    function blockClick(event:MouseEvent){
      if(event.target instanceof Element && event.target.closest(".list-card a,.category-toggle")){
        event.preventDefault();
        event.stopPropagation();
      }
    }
    window.addEventListener("click",blockClick,{capture:true,once:true});
    window.setTimeout(()=>window.removeEventListener("click",blockClick,true),50);
    if(over) move(ordered.findIndex(x=>x.id===active.id),ordered.findIndex(x=>x.id===over.id));
  }

  return {ordered,move,drag:{sensors,onDragStart,onDragEnd}};
}
