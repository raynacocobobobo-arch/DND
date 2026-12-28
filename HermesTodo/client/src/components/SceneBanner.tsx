import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { sceneKey } from "./SceneMark";

export function SceneBanner({name,title,children}:{name:string;title:string;children:ReactNode}) {
  const value=sceneKey(name);
  const slot=useRef<HTMLDivElement>(null);
  const [inToolbar,setInToolbar]=useState(false);

  useLayoutEffect(()=>{
    const region=slot.current!;
    const measure=()=>setInToolbar(region.scrollWidth>region.clientWidth);
    measure();
    if(typeof ResizeObserver==="undefined") return;
    const resize=new ResizeObserver(measure);
    resize.observe(region);
    return ()=>resize.disconnect();
  },[value,title]);

  return <header className="scene-heading">
    <div className="ink-banner scene-banner" data-art={value}>
      <img className="ink-banner-art" alt="" width={2172} height={724}
        src={import.meta.env.BASE_URL+'art/panoramas/'+value+'.webp'}/>
      <div className="scene-name-slot" ref={slot}>
        {inToolbar ? <span aria-hidden="true">{title}</span> : <h1>{title}</h1>}
      </div>
    </div>
    <div className="scene-toolbar">
      <Link to="/" className="scene-back" aria-label="返回场景"><ChevronLeft size={21} strokeWidth={1.6}/>场景</Link>
      {inToolbar && <h1>{title}</h1>}
      {children}
    </div>
  </header>;
}
