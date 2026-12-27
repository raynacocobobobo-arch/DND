import { Compass, Mountain, Trees, BookOpen, Swords, Crown, ScrollText, Landmark, Inbox, Plus, Pencil, Copy, Trash2, Upload, RotateCcw, Send } from "lucide-react";
/** Approved medieval coats of arms.
 * List crests stay on the original 8-frame AVIF sprite.
 * Functional actions use a versioned 8-frame fantasy-relief WebP sprite rebuilt from the approved source art.
 */
const crests = ["lion","fleur","compass","tree","book","swords","crown","scroll"] as const;
type Crest = typeof crests[number];

const actionCrests = ["inbox","add","edit","copy","delete","import","reset","send"] as const;
type ActionCrest = typeof actionCrests[number];

const aliases: Record<string,Crest> = {
  lion:"lion",fleur:"fleur",compass:"compass",tree:"tree",book:"book",swords:"swords",crown:"crown",scroll:"scroll",
  folder:"fleur",briefcase:"lion",suitcase:"compass",house:"tree",home:"tree",
  "shopping-cart":"crown","shopping-bag":"crown","book-open":"book",
  dumbbell:"swords",film:"scroll",heart:"tree",sparkles:"crown",
  plane:"compass",calendar:"scroll",grid:"fleur",star:"crown",
  gamepad:"swords","gamepad-2":"swords"
};

const actionAliases: Record<string,ActionCrest> = {
  inbox:"inbox",
  add:"add",plus:"add",
  edit:"edit",quill:"edit",feather:"edit",
  copy:"copy",
  trash:"delete",delete:"delete",
  upload:"import",import:"import",
  reset:"reset",
  send:"send"
};

export function canonicalCrestName(name: string): Crest {
  return aliases[name] ?? "fleur";
}

export function MedievalCrest({ name, size = 44, className = "" }: {
  name: string; size?: number; className?: string;
}) {
  const action = actionAliases[name];
  const canonical = canonicalCrestName(name);
  const actions = {inbox:Inbox,add:Plus,edit:Pencil,copy:Copy,delete:Trash2,import:Upload,reset:RotateCcw,send:Send};
  const symbols = {lion:Mountain,fleur:Landmark,compass:Compass,tree:Trees,book:BookOpen,swords:Swords,crown:Crown,scroll:ScrollText};
  const Icon = action ? actions[action] : symbols[canonical];
  return <span className={`medieval-crest ${action ? "medieval-action-crest" : ""} ${className}`} data-crest={action??canonical} aria-hidden="true" style={{width:size,height:size,display:"inline-grid",placeItems:"center",flexShrink:0}}><Icon size={Math.round(size*(action ? .78 : .8))} strokeWidth={1.55}/></span>;
}
