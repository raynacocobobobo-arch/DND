import { InkGlyph, type InkGlyphName } from "./InkGlyph";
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
  const actions: Record<ActionCrest,InkGlyphName> = {inbox:"inbox",add:"add",edit:"edit",copy:"copy",delete:"delete",import:"import",reset:"reset",send:"send"};
  const symbols: Record<Crest,InkGlyphName> = {lion:"mountain",fleur:"gate",compass:"compass",tree:"tree",book:"book",swords:"swords",crown:"crown",scroll:"scroll"};
  const glyph = action ? actions[action] : symbols[canonical];
  return <span className={`medieval-crest ${action ? "medieval-action-crest" : ""} ${className}`} data-crest={action??canonical} aria-hidden="true" style={{width:size,height:size,display:"inline-grid",placeItems:"center",flexShrink:0}}>{!action&&<span className="pen-art" aria-hidden="true"/>}<InkGlyph name={glyph} size={Math.round(size*(action ? .82 : .95))}/></span>;
}
