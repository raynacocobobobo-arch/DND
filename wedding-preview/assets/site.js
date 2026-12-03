const app = document.querySelector('#app');
const lightbox = document.querySelector('#lightbox');
const viewer = document.querySelector('#lightbox-photo');
const count = document.querySelector('#lightbox-count');
let works = [], categories = [], activeFilter = 'all';
let contacts = {phone:'待配置',wechat:'待配置',address:'待配置'};
const FAV_KEY='wedding_favs';
let favorites = [];
try { const parsed=JSON.parse(localStorage.getItem(FAV_KEY)||'[]'); if(Array.isArray(parsed)) favorites=parsed.filter(v=>typeof v==='string'); } catch {}
function isFav(id){return favorites.includes(id)}
function toggleFav(id){
  favorites=isFav(id)?favorites.filter(x=>x!==id):[...favorites,id];
  try{localStorage.setItem(FAV_KEY,JSON.stringify(favorites))}catch{}
  render(false);
  toast(isFav(id)?'已加入收藏':'已取消收藏');
}
function toast(message){
  const el=document.querySelector('#site-toast');
  if(!el)return;
  el.textContent=message;el.hidden=false;
  clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.hidden=true,2800);
}
function contactText(){
  return ['电话：'+(contacts.phone||'待配置'),'微信：'+(contacts.wechat||'待配置'),'地址：'+(contacts.address||'待配置')];
}
let gallery = [], photoIndex = 0;

function copyWechat(){
  const wc=(contacts.wechat||'').trim();
  if(!wc||wc==='待配置'){toast('微信号待配置');return;}
  const fallback=()=>{
    const el=document.createElement('textarea');el.value=wc;
    el.style.cssText='position:fixed;opacity:0;pointer-events:none';
    document.body.append(el);el.select();
    const copied=document.execCommand('copy');el.remove();
    if(!copied)throw Error('copy unavailable');
  };
  const action=navigator.clipboard?.writeText?navigator.clipboard.writeText(wc):Promise.resolve().then(fallback);
  Promise.resolve(action).then(()=>toast('微信号已复制')).catch(()=>toast('复制失败，请手动添加微信'));
}
function closeWechat(){
  const el=document.querySelector('#wechat-dialog');
  if(!el)return;
  el.remove();document.body.classList.remove('wechat-open');
  if(wechatPreviousFocus?.isConnected)wechatPreviousFocus.focus();
}
function showWechat(){
  if(document.querySelector('#wechat-dialog'))return;
  wechatPreviousFocus=document.activeElement;
  const wc=(contacts.wechat||'').trim();
  const dialog=document.createElement('div');
  dialog.className='wechat-dialog';dialog.id='wechat-dialog';
  dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');
  dialog.setAttribute('aria-label','扫码添加微信');
  dialog.innerHTML='<div class="wechat-box"><button class="wechat-close" data-wechat-close aria-label="关闭" type="button">×</button>'+
    '<p class="overline">ENWAN WEDDING</p>'+
    '<p class="wechat-offer">扫描获得更多优惠信息</p>'+
    '<h3>扫码添加微信</h3>'+
    '<img class="wechat-qr" src="https://raw.githubusercontent.com/raynacocobobobo-arch/weddingpic/8af2532aab7c88995259091f488ca181e9811c4a/public/images/wechat-qr.png" alt="婚礼咨询微信二维码">'+
    '<p class="wechat-hint">微信扫一扫，或长按识别二维码</p>'+
    (wc&&wc!=='待配置'?'<button type="button" class="button subtle" data-copy-wechat>复制微信号：'+escape(wc)+'</button>':'')+
    '</div>';
  dialog.addEventListener('click',event=>{
    if(event.target===dialog||event.target.closest('[data-wechat-close]')){closeWechat();return;}
    if(event.target.closest('[data-copy-wechat]'))copyWechat();
  });
  dialog.querySelector('img').addEventListener('error',event=>{
    // Portable fallback: same WeChat QR destination, without overwriting the original uploaded PNG.
    const matrix='AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+r09z+AQXnR1QQC6VL866AXQhqrXQC6L2nC6AQSpYdQQD+qqqr+AACuw7AABDnYYsGAbr0stZABzZlJ6uAQhDQkcADrsRWaEAerk1vpgBeQnxc2AMuosljwAfrZx2qAbjlpVKABbfTtUaAfp4RXQQDSRkLj6AUuXljtgC2pL6SOAepyEm6gDDV+xv4ARpQRFzQCPZ6QiGASE7oStACqfCNPqAAEb2jGAD+uBn66AQTrqjGQC6et/foAXTB3KagC6GcmFaAQVthlqQD+ctKayAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
    try{
      const bits=Uint8Array.from(atob(matrix),c=>c.charCodeAt(0)),size=45;
      let path='';
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        const index=y*size+x;
        if(bits[index>>3]&(1<<(7-(index&7))))path+='M'+x+' '+y+'h1v1h-1z';
      }
      const ns='http://www.w3.org/2000/svg';
      const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 45 45');
      svg.setAttribute('role','img');svg.setAttribute('aria-label','扫码添加微信二维码');
      svg.classList.add('wechat-qr');
      const bg=document.createElementNS(ns,'rect');bg.setAttribute('width','45');bg.setAttribute('height','45');bg.setAttribute('fill','#fff');
      const p=document.createElementNS(ns,'path');p.setAttribute('fill','#008fd5');p.setAttribute('d',path);
      svg.append(bg,p);event.target.replaceWith(svg);
    }catch{
      const p=document.createElement('p');p.className='wechat-qr-error';
      p.textContent='二维码暂无法显示，请联系工作人员';event.target.replaceWith(p);
    }
  });
  document.body.append(dialog);document.body.classList.add('wechat-open');
  dialog.querySelector('[data-wechat-close]').focus();
}
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&document.querySelector('#wechat-dialog'))closeWechat();
});

let heroIndex=0, heroTimer=null, heroVersion=0, heroTouchX=null, suppressHeroClickUntil=0;
let wechatPreviousFocus=null;

const escape = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
const assetRoot="https://raw.githubusercontent.com/raynacocobobobo-arch/weddingpic/8af2532aab7c88995259091f488ca181e9811c4a/";
const source = value => { const s=String(value||''); return /^\/(?:images|uploads)\/[a-zA-Z0-9_.-]+$/.test(s) ? assetRoot+(s.startsWith('/uploads/')?'data':'public')+s : ''; };
const thumb = value => { const s=String(value||''); if(!source(s))return '';return s.startsWith('/uploads/')?assetRoot+'data'+s.replace('/uploads/','/uploads/thumbs/'):assetRoot+'public'+s.replace(/\.webp$/,'-thumb.webp'); };
const byPosition = (a,b) => a.position - b.position;

async function load(){ works=[{"id":"traditional_chinese","category":"traditional_chinese","title":"传统中式","subtitle":"中式美学","description":"🔸配色：正红为主，明黄宫灯，藏蓝点缀，金红相映\n🔸材质：飘逸红绸帷幔、古风纸艺宫灯、重工刺绣婚服、立体金凤雕塑\n🔸风格：沉浸式大气汉婚，古韵恢弘，把古典东方浪漫呈现于婚礼现场","cover":"/images/traditional_chinese.webp","details":[{"id":"d8caec7d-1b0b-44ab-b01e-86a41bf6cbbc","src":"/uploads/b22fc7f1-ecee-4096-a85d-f5fac8230685.webp","alt":"传统中式 细节"},{"id":"cced9351-bc80-497c-b779-93056ef27767","src":"/uploads/6c59c140-bc4b-4942-a9c3-3107bdd26c5d.webp","alt":"传统中式 细节"},{"id":"a6127361-54cd-45e5-b74b-178e49b6d74e","src":"/uploads/dcbf1e2a-4224-4d92-b4d4-0c65c820677a.webp","alt":"传统中式 细节"},{"id":"1db9eec9-9797-4006-8941-fdae9450795f","src":"/uploads/1ee6d560-636b-4892-a57d-820d097b1f89.webp","alt":"传统中式 细节"},{"id":"f5f2cfeb-6703-4861-8b95-9865a9e6dd06","src":"/uploads/ac7a9b0d-578d-4cac-a578-b2d0dd3cd1a3.webp","alt":"传统中式 细节"},{"id":"45f63fee-7a9e-4bbb-b200-ec70d58535da","src":"/uploads/884ec436-5b27-4252-89b0-aebb00ffff3b.webp","alt":"传统中式 细节"},{"id":"3ffdd725-527c-427e-8c91-552c39586d99","src":"/uploads/d461fe2f-2a3e-4e0e-945e-e33377c410f8.webp","alt":"传统中式 细节"}],"published":true,"position":0,"createdAt":"2026-11-06T09:11:56.019Z"},{"id":"coffee_drapery","category":"coffee_drapery","title":"布幔｜咖色系","subtitle":"咖色布幔婚礼","description":"🔸配色：裸卡其为主，奶白艺术花饰，黑底衬托，低饱和高级色系\n🔸材质：环形褶皱布幔、巨型立体艺术花、水晶吊灯与串珠、玻璃烛杯花艺\n🔸风格：现代轻奢艺术婚礼，穹顶布幔+水晶，大气震撼，电影感拉满","cover":"/images/coffee_drapery.webp","details":[{"id":"798c92db-48b0-4e74-9397-9b4998f5fc86","src":"/uploads/a274ad31-a952-4c38-8938-01298499b6f1.webp","alt":"布幔｜咖色系 细节"},{"id":"9f536c4b-aba0-4ed6-9088-37a84f897c75","src":"/uploads/7225ff99-c1fb-4fa5-9477-1989d4b00cc0.webp","alt":"布幔｜咖色系 细节"},{"id":"48bfd0a4-3e44-4af8-a659-966c712498a5","src":"/uploads/821c6f28-0f2d-43ea-bf4c-8f5e68c83a54.webp","alt":"布幔｜咖色系 细节"},{"id":"41f65e7b-d24e-4447-ab79-8d90f5765033","src":"/uploads/1fdd483f-10e8-4899-b491-378ad161aa36.webp","alt":"布幔｜咖色系 细节"}],"published":true,"position":1,"createdAt":"2026-11-06T09:11:56.019Z"},{"id":"pink_drapery","category":"pink_drapery","title":"布幔｜粉色系","subtitle":"奶油白布幔婚礼","description":"主色调：奶杏+浅粉+米白，低饱和温柔色系\n柔和奶杏色布幔贯穿全场，搭配深浅层次的粉色、米白色花艺，没有浓烈撞色，整体干净柔和，氛围感温柔治愈，高级又耐看。\n \n🧶材质\n \n- 顶部布幔：高密度垂坠感布艺，大面积弧形褶皱拉幔，线条流畅飘逸，营造云朵般柔和质感\n\n- 花艺：绣球、浅色系玫瑰、满天星等多种花材组合，团状大花球+细碎小花搭配，层次饱满","cover":"/images/pink_drapery.webp","details":[{"id":"9f857c84-0ff2-4c8f-9f74-e826fcc281ce","src":"/uploads/9e02832e-104d-434a-ad34-19c6bfe65c24.webp","alt":"布幔｜粉色系 细节"},{"id":"5188caed-1de2-4710-98b8-26d45b1a2c3c","src":"/uploads/6bfa4d60-0e35-4c3f-b688-5b36ea64831a.webp","alt":"布幔｜粉色系 细节"},{"id":"99dbfb37-78d3-404a-8c80-4cf7e0c1b5e2","src":"/uploads/79952af0-f613-46cd-931a-5d411fb7f4ae.webp","alt":"布幔｜粉色系 细节"},{"id":"b53f5fbd-b7c0-48fc-8905-d92ac2b193dd","src":"/uploads/78a6760a-089d-422c-bb6d-cc09dc95a46c.webp","alt":"布幔｜粉色系 细节"},{"id":"ef4c44cb-bd78-4529-a2ce-c34246544d60","src":"/uploads/d8233cfd-83e2-4a63-802e-afd9c3ed76d7.webp","alt":"布幔｜粉色系 细节"},{"id":"651b7040-18ae-478e-bd1b-d369800b4a53","src":"/uploads/dd9d2e14-a6f9-4809-8aeb-0e9d46d0822c.webp","alt":"布幔｜粉色系 细节"},{"id":"0f6842d5-ac02-47bb-aa74-8d5d99e03f3f","src":"/uploads/ed5c0854-4359-4394-97e9-d1d2e181acf6.webp","alt":"布幔｜粉色系 细节"}],"published":true,"position":2,"createdAt":"2026-11-06T09:11:56.019Z"},{"id":"new_chinese","category":"new_chinese","title":"新中式","subtitle":"小清新","description":"🔸配色：柔粉底色，墨绿竹竿，搭配浅粉米白自然花艺\n🔸材质：书法背景板、竹竿装置、古风流苏灯笼、自然野系花艺\n🔸风格：诗意新中式，竹林圆月，雅致东方意境，现代与国风相融","cover":"/images/new_chinese.webp","details":[{"id":"128fb58e-2f80-4525-aa5a-56c0c32edee4","src":"/uploads/9b2684d6-665c-4f1d-a15d-a61209845ab0.webp","alt":"新中式 细节"},{"id":"88f16e7c-e696-43aa-91da-9bf0dce006c5","src":"/uploads/45254e42-eb85-461e-a2b4-f31a6c76f73c.webp","alt":"新中式 细节"},{"id":"f33f321f-5c94-41dd-928d-2f6e77126d0b","src":"/uploads/400ef911-fb3f-4875-8548-be7ccb272d0c.webp","alt":"新中式 细节"},{"id":"22217a66-f0b4-4623-b319-502241f3c145","src":"/uploads/d38afc8e-aa3f-4e6d-ac04-83a537dcbf89.webp","alt":"新中式 细节"},{"id":"6b7c7ef0-ac66-40da-b0b5-362aedb8926a","src":"/uploads/99d4d6a7-ca03-49c0-99d1-bad8b2660c84.webp","alt":"新中式 细节"},{"id":"a3679005-70ac-4347-8129-0f3f88a87ce2","src":"/uploads/c5f761b4-f64a-40c1-b4e5-3c5dbd437cb8.webp","alt":"新中式 细节"}],"published":true,"position":3,"createdAt":"2026-11-06T09:11:56.019Z"},{"id":"forest","category":"forest","title":"森系","subtitle":"清新森系","description":"🔸配色：多层次自然绿+奶白色花簇，黑底烘托秘境氛围\n🔸材质：大型仿真树木、苔藓绿植、野系白花、垂坠水晶珠帘，云雾造景\n🔸风格：沉浸式秘境森系婚礼，将森林搬入室内，大气梦幻，如同踏入仙境","cover":"/images/forest.webp","details":[{"id":"b0b5e384-9151-4102-bd1f-1e44d08c580f","src":"/uploads/4dcd10c3-0caf-450a-8473-f0cdb448a68b.webp","alt":"森系 细节"},{"id":"8291a258-47ea-4b2d-ab1a-93612b8a988c","src":"/uploads/76b6dbfd-6c86-4aaa-a173-9aaf4ac6303f.webp","alt":"森系 细节"},{"id":"b95d908a-d2e0-4146-991a-7872c291c702","src":"/uploads/da1cf21d-4b29-454d-bd4d-854de987f2ef.webp","alt":"森系 细节"},{"id":"d727dba7-0e3b-4a70-a0b1-d3896430778f","src":"/uploads/a3664c9f-7201-4a7d-ac51-324db1e90cb6.webp","alt":"森系 细节"},{"id":"cbac8db2-f652-4b0f-8263-65b368714e60","src":"/uploads/64dc99fc-66b0-47a6-8038-5c260000d382.webp","alt":"森系 细节"},{"id":"83d2e277-3881-44af-8aa1-5e833520c27a","src":"/uploads/3fce8da7-8ea2-4176-ac5a-ca37e4537434.webp","alt":"森系 细节"},{"id":"c851bea0-45fe-43ee-9472-5f2ac41f9765","src":"/uploads/a958a6ab-34d8-442d-8f37-05fbf8e24226.webp","alt":"森系 细节"},{"id":"6a0f2a49-d696-4f8e-97e3-5323937dccdc","src":"/uploads/785c6934-673b-411b-b97c-da2333e19077.webp","alt":"森系 细节"},{"id":"58e0d1fa-f7d8-434e-b1d5-3a392ffab3ee","src":"/uploads/3355b096-bce2-44ef-86be-ba0d4019ee47.webp","alt":"森系 细节"},{"id":"f54e4319-2800-4055-a5f4-6274fda929cb","src":"/uploads/14537524-2024-4d93-b0d8-10039d07efdf.webp","alt":"森系 细节"}],"published":true,"position":4,"createdAt":"2026-11-06T09:11:56.019Z"},{"id":"european","category":"european","title":"欧式","subtitle":"","description":"🔸配色：奶杏帷幔，粉白渐变花艺，白色罗马柱，温柔浪漫\n🔸材质：垂坠布艺帷幔、欧式罗马石膏柱、大团粉白花艺、水晶吊灯\n🔸风格：法式庄园婚礼，沉浸式欧式浪漫，盛大梦幻，故事感满满","cover":"/uploads/european-main-v2.webp","details":[{"id":"3aeef4bf-2175-44d0-9f91-0704edaee27e","src":"/uploads/5425ac97-e427-48cd-9e44-87bccdad1edb.webp","alt":"欧式 细节"},{"id":"283c3057-44d1-43ee-af2a-d53d93cff60a","src":"/uploads/e1f71c53-7299-4794-97aa-c9b6e55a52d2.webp","alt":"欧式 细节"},{"id":"4cfaa95a-a7d2-4998-9376-c8040042979a","src":"/uploads/c8bd4266-4c3c-460b-b882-8e729466e4b0.webp","alt":"欧式 细节"},{"id":"5eb2e1ff-1a7e-4a2c-b418-834ee3a98224","src":"/uploads/73c6e701-51a2-41d2-9df6-e58cc1b6491e.webp","alt":"欧式 细节"},{"id":"ecf19ad2-aa41-46e1-8130-594c647b740b","src":"/uploads/460bff43-b290-4daa-bc6e-7a054d702295.webp","alt":"欧式 细节"},{"id":"377fac5e-65a6-4c4e-8f61-f633ab5578d5","src":"/uploads/2890aec9-75e1-4c16-90d7-2827dd89c7a3.webp","alt":"欧式 细节"},{"id":"european-original-cover","src":"/images/european.webp","alt":"欧式 原封面"}],"published":true,"position":5,"createdAt":"2026-11-06T09:11:56.019Z"},{"id":"french_garden","category":"french_garden","title":"法式花园","subtitle":"","description":"🔸配色：米白城堡建筑，搭配粉橙紫多彩花艺+顶部绿植，水晶闪耀\n🔸材质：欧式罗马柱、城堡拱门、大面积垂坠水晶、复古吊灯、自然繁花、云雾造景\n🔸风格：童话花园城堡婚礼，建筑感+自然花艺结合，梦幻盛大，氛围感极强","cover":"/uploads/e1464b27-03e3-47cb-885f-6b7a5bc44e21.webp","details":[{"id":"9485b868-881b-4936-bbaf-e1c8c0799db9","src":"/uploads/c26d2473-34d6-44e0-be7c-81a48a128896.webp","alt":"法式花园 细节"},{"id":"2963a12c-5081-4176-b4a8-5cc7c949039e","src":"/uploads/413091c6-9d2a-4bc4-8939-1b5c14d81413.webp","alt":"法式花园 细节"},{"id":"0c350f0b-899e-4a59-aeb8-0c2f08355b2f","src":"/uploads/45e41748-be8f-4f01-b32f-ef21197e80e1.webp","alt":"法式花园 细节"},{"id":"f8e142d7-e75a-4048-8ef0-fa7640054939","src":"/uploads/61ca0b2b-c00a-4373-a38f-6832a4ee33a0.webp","alt":"法式花园 细节"},{"id":"733b3db9-6cf9-4d79-9110-1f400f6b164d","src":"/uploads/f158d74d-729f-4bd6-8432-71aeb3226da1.webp","alt":"法式花园 细节"},{"id":"9736d689-4104-4708-bbef-13bf49a0aa06","src":"/uploads/005a3446-4118-4f6d-8918-344a64b7d033.webp","alt":"法式花园 细节"},{"id":"c17046d4-df42-47b1-82a8-a7edac5f5755","src":"/uploads/76015f3f-db64-4195-8c0a-1533fbdb6776.webp","alt":"法式花园 细节"},{"id":"d50b4f9a-96bd-4351-9eaf-3110195a04ab","src":"/images/french_garden.webp","alt":"法式花园 原封面"}],"published":true,"position":6,"createdAt":"2026-11-06T09:11:56.019Z"},{"id":"old_money","category":"old_money","title":"老钱风","subtitle":"老钱风","description":"🔸配色：深邃黑为底，鎏金搭配香槟花艺，光影高级\n🔸材质：巨型鎏金水晶吊灯、流动金色布幔、香槟团状花艺、镜面通道、成排蜡烛\n🔸风格：殿堂级鎏金奢华婚礼，恢弘大气，电影感十足","cover":"/images/old_money.webp","details":[{"id":"29891b33-af61-400c-8627-aebe6c5871a0","src":"/uploads/79245431-1992-45a4-9060-2e7306b403de.webp","alt":"老钱风 细节"},{"id":"824edd96-f6a1-4786-9a88-598f4b81f355","src":"/uploads/c71bb708-134f-4022-ac56-26b398b2efc7.webp","alt":"老钱风 细节"},{"id":"8e5ec995-420e-4900-9aa6-c58308e36e6f","src":"/uploads/fa336ed2-a74f-426e-99ac-8d7a492a22ff.webp","alt":"老钱风 细节"},{"id":"3838e8ab-dc70-4af9-ab42-f1d56e765d33","src":"/uploads/93da72f2-3838-49f3-8a59-6a44d852e7f5.webp","alt":"老钱风 细节"},{"id":"a34adb53-0f75-43ab-8c1c-f9ca5ff3b15e","src":"/uploads/575c35ab-4c4d-4643-832b-63678f8900db.webp","alt":"老钱风 细节"},{"id":"5b907814-6991-492b-ab62-acb5ada170cb","src":"/uploads/43755d0a-1391-4954-8362-ae6712549cf2.webp","alt":"老钱风 细节"},{"id":"1299392f-7c67-425e-bcc9-1e7c5920af7f","src":"/uploads/827d65a4-8266-4a1d-bb8f-def557d0bc18.webp","alt":"老钱风 细节"},{"id":"64bf337e-7a5c-4caf-b423-5cb3080d4a87","src":"/uploads/3e7cfe76-ceba-4c0b-9c08-357797c2e18c.webp","alt":"老钱风 细节"}],"published":true,"position":7,"createdAt":"2026-11-06T09:11:56.019Z"},{"id":"korean","category":"korean","title":"韩式","subtitle":"韩式轻奢","description":"🔸配色：纯白花艺搭配鎏金水晶，黑色背景凸显高级质感\n🔸材质：多层大型鎏金水晶吊灯、饱满白色花艺、飘逸白纱、镜面地面\n🔸风格：欧式水晶宫殿婚礼，璀璨梦幻，沉浸式奢华浪漫","cover":"/images/korean.webp","details":[{"id":"03a9ff0d-48ae-404c-9db6-9ed2c80d21b8","src":"/uploads/4d0a3542-cefe-4afa-abc3-6818e66a45fa.webp","alt":"韩式 细节"},{"id":"b36290e5-e9f0-4b4a-bcae-8c2695bc69ee","src":"/uploads/58a1661c-9852-4a22-a2bb-08597c717dd2.webp","alt":"韩式 细节"},{"id":"0376d7f3-3cf3-4e0c-a4a3-2f47d285a45a","src":"/uploads/f0510a62-9a4f-4026-9318-7dd6a916356b.webp","alt":"韩式 细节"},{"id":"7e6fa38c-5aa2-4b14-8b10-a266046bb124","src":"/uploads/7d3e782f-66ad-4374-be1c-fd12b15132cd.webp","alt":"韩式 细节"},{"id":"e46c8ead-f5f9-42d4-bf98-46b6b5888ac3","src":"/uploads/4048a0e5-44aa-4cea-bea8-fb595315f4f2.webp","alt":"韩式 细节"},{"id":"c9efe13b-f538-4d3a-912c-5bbdc2509051","src":"/uploads/6fdec5db-f6d6-4f96-be26-7d44176b1e89.webp","alt":"韩式 细节"}],"published":true,"position":8,"createdAt":"2026-11-06T09:11:56.019Z"}]; categories=[{"id":"traditional_chinese","name":"传统中式"},{"id":"coffee_drapery","name":"布幔｜咖色系"},{"id":"pink_drapery","name":"布幔｜粉色系"},{"id":"new_chinese","name":"新中式"},{"id":"forest","name":"森系"},{"id":"european","name":"欧式"},{"id":"french_garden","name":"法式花园"},{"id":"old_money","name":"老钱风"},{"id":"korean","name":"韩式"}]; render(); }
function heroList(){return works.filter(w=>w.cover).slice(0,9)}
function heroMarkup(w,i,total){
  return '<section class="hero"><div class="hero-frame">' +
    '<a class="hero-main-link" href="#work/'+encodeURIComponent(w.id)+'" aria-label="查看'+escape(w.title)+'作品">' +
    '<img class="hero-main-image" src="'+source(w.cover)+'" alt="'+escape(w.title)+' 婚礼场景">' +
    '<div class="hero-copy"><p class="overline">ENWAN WEDDING COLLECTION</p><h1>'+escape(w.title)+'</h1>' +
    '<span class="hero-cta">探索这场婚礼 →</span></div></a>' +
    '<div class="hero-controls"><button type="button" data-hero-prev aria-label="上一张">‹</button>' +
    '<span class="hero-count" aria-live="polite">'+String(i+1).padStart(2,'0')+' / '+total+'</span>' +
    '<button type="button" data-hero-next aria-label="下一张">›</button></div></div></section>';
}
function stopHero(){
  if(heroTimer!==null)clearInterval(heroTimer);
  heroTimer=null;heroVersion++;
}
function changeHero(delta){
  const list=heroList(),mount=app.querySelector('[data-home-hero]');
  if(!mount||list.length<2)return;
  const next=(heroIndex+delta+list.length)%list.length, w=list[next], token=++heroVersion;
  const pre=new Image();
  const renderNext=()=>{
    if(token!==heroVersion||!app.contains(mount))return;
    heroIndex=next;
    mount.innerHTML=heroMarkup(w,next,list.length);
    mount.classList.add('hero-appearing');
    requestAnimationFrame(()=>mount.classList.remove('hero-appearing'));
  };
  pre.onload=renderNext;pre.onerror=renderNext;
  pre.src=source(w.cover);
  if(pre.complete)renderNext();
}
function startHero(){
  stopHero();
  if(document.hidden||heroList().length<2)return;
  heroTimer=setInterval(()=>changeHero(1),4300);
}
function manualHero(delta){
  changeHero(delta);
  if(heroTimer!==null)clearInterval(heroTimer);
  heroTimer=null;
  if(!document.hidden&&heroList().length>1)heroTimer=setInterval(()=>changeHero(1),4300);
}
function styleName(id) { return categories.find(item => item.id === id)?.name || ''; }
function card(work) {
  const photo = '<a class="card-photo" href="#work/' + encodeURIComponent(work.id) + '">' +
    '<img loading="lazy" decoding="async" src="' + thumb(work.cover) + '" alt="' + escape(work.title) + '"></a>';
  return '<article class="work-card">' + photo + '<div class="card-caption"><div><a href="#work/' +
    encodeURIComponent(work.id) + '"><h3>' + escape(work.title) + '</h3></a><p>' +
    escape(work.subtitle || styleName(work.category)) + '</p></div><button type="button" class="fav-button' +
    (isFav(work.id)?' active':'') + '" data-favorite="' + escape(work.id) + '" aria-label="' +
    (isFav(work.id)?'取消收藏':'收藏作品') + '" aria-pressed="' + isFav(work.id) + '">' +
    (isFav(work.id)?'♥':'♡') + '</button></div></article>';
}
function filterBar() {
  const filters = [{ id:'all', name:'全部作品' }, ...categories];
  return '<div class="filter-bar" role="group" aria-label="筛选婚礼风格">' +
    filters.map(item => '<button type="button" data-filter="' + item.id + '" class="' +
      (activeFilter === item.id ? 'active' : '') + '">' + escape(item.name) + '</button>').join('') + '</div>';
}
function grid() {
  const list = works.filter(w => activeFilter === 'all' || w.category === activeFilter);
  if (!list.length) return '<p class="state-note">此风格尚未发布婚礼作品。</p>';
  return '<div class="work-grid">' + list.map(card).join('') + '</div>';
}
function home(){
  const slides=heroList();
  if(heroIndex>=slides.length)heroIndex=0;
  const hero=slides.length?'<div data-home-hero>'+heroMarkup(slides[heroIndex],heroIndex,slides.length)+'</div>':'';
  const trust='<section class="trust-bar" aria-label="服务介绍">' +
    '<div class="trust-item"><strong>11年</strong><span>婚礼影像积累</span></div>' +
    '<div class="trust-item"><strong>4种风格</strong><span>纪实 · 时尚 · 唯美 · AI</span></div>' +
    '<div class="trust-item"><strong>当日快剪</strong><span>婚礼现场快速出片</span></div>' +
    '<div class="trust-item"><strong>任丘本地</strong><span>团队上门拍摄</span></div></section>';
  return hero+trust+'<section class="section-wrap"><div class="section-heading"><div>' +
    '<p class="overline">THE COLLECTION</p><h2>婚礼作品</h2>' +
    '<p>不同风格、不同区域，记录每一场婚礼的布置细节。</p></div>' +
    '<a href="#works" class="more-link">全部作品 →</a></div>'+filterBar()+grid()+'</section>';
}
function listing() {
  return '<section class="section-wrap"><div class="section-heading"><div>' +
    '<p class="overline">ENWAN WEDDING</p><h2>全部婚礼作品</h2><p>选择风格，浏览现场布置与细节。</p>' +
    '</div></div>' + filterBar() + grid() + '</section>';
}
function detail(work) {
  const images = [{ src: work.cover, alt: work.title }, ...work.details];
  const body = '<section class="section-wrap"><div class="detail-breadcrumb">' +
    '<a href="#works">婚礼作品</a> / ' + escape(styleName(work.category)) + '</div>' +
    '<img class="detail-feature" src="' + source(work.cover) + '" alt="' + escape(work.title) +
    '" data-photo="0" tabindex="0" role="button" aria-label="打开主封面大图">' +
    '<div class="detail-header"><div><p class="overline">' + escape(styleName(work.category)) + '</p>' +
    '<h1>' + escape(work.title) + '</h1><p>' + escape(work.description || work.subtitle || '') +
    '</p><div class="detail-cta"><button type="button" class="button subtle fav-button-detail" data-favorite="'+escape(work.id)+'">'+(isFav(work.id)?'♥ 已收藏':'♡ 收藏作品')+'</button><button type="button" class="button solid" data-wechat>加微信咨询 →</button></div></div><span class="detail-count">' + images.length + ' PHOTOS</span></div>';
  if (!work.details.length) return body + '</section>';
  const photoGrid = work.details.map((item, index) =>
    '<button type="button" data-photo="' + (index + 1) + '" aria-label="查看第' + (index + 2) + '张婚礼照片">' +
    '<img loading="lazy" src="' + thumb(item.src) + '" alt="' + escape(item.alt || (work.title + '细节照片')) + '"></button>'
  ).join('');
  return body + '<div class="details-heading"><p class="overline">WEDDING DETAILS</p><h2>婚礼现场细节</h2></div>' +
    '<div class="photo-grid">' + photoGrid + '</div></section>';
}
function favoritesPage(){
  const saved=works.filter(w=>favorites.includes(w.id));
  return '<section class="section-wrap"><div class="section-heading"><div><p class="overline">SAVED MOMENTS</p>' +
    '<h2>我的收藏</h2><p>喜欢的婚礼作品会保存在当前设备浏览器中。</p></div></div>' +
    (saved.length?'<div class="work-grid">'+saved.map(card).join('')+'</div>':
    '<div class="state-note"><p>还没有收藏作品。</p><a class="button subtle" href="#works">浏览婚礼作品 →</a></div>')+'</section>';
}
function inquiryPage(){
  const hash=location.hash||'';
  const params=new URLSearchParams(hash.includes('?')?hash.split('?')[1]:'');
  const selected=params.get('style')||'';
  return '<section class="inquiry-page section-wrap"><div class="section-heading"><div>' +
    '<p class="overline">LET US PLAN TOGETHER</p><h2>婚礼咨询</h2>' +
    '<p>留下您的联系方式和婚礼想法，我们收到信息后会尽快与您联系。</p></div></div>' +
    '<div class="inquiry-layout"><form id="inquiry-form" class="inquiry-form">' +
    '<div class="form-cols"><label>称呼 <span>*</span><input name="name" required maxlength="60" autocomplete="name" placeholder="您的称呼"></label>' +
    '<label>联系电话 <span>*</span><input name="phone" required type="tel" inputmode="tel" maxlength="30" autocomplete="tel" placeholder="手机或其他联系电话"></label></div>' +
    '<div class="form-cols"><label>婚礼日期<input name="date" type="date"></label>' +
    '<label>婚礼地点<input name="place" maxlength="120" placeholder="城市 / 酒店"></label></div>' +
    '<label>喜欢的作品 / 风格<select name="category"><option value="">暂未确定</option>' +
    categories.map(c=>'<option value="'+escape(c.id)+'"'+(selected===c.id?' selected':'')+'>'+escape(c.name)+'</option>').join('')+
    '</select></label>' +
    '<label>其他需求<textarea name="notes" maxlength="800" rows="5" placeholder="比如：婚礼场景、布置偏好、特别想法等"></textarea></label>' +
    '<div class="honeypot" aria-hidden="true"><label>网站<input tabindex="-1" autocomplete="off" name="website"></label></div>' +
    '<p class="form-privacy">您的信息仅用于本次婚礼咨询沟通，请勿在此填写证件号码等敏感资料。</p>' +
    '<button class="button solid" id="inquiry-submit" type="submit">提交咨询 →</button>' +
    '<p id="inquiry-status" role="status" aria-live="polite"></p></form>' +
    '<aside class="contact-panel"><p class="overline">CONTACT ENWAN</p><h3>联系恩万婚礼</h3>' +
    contactText().map(t=>'<p>'+escape(t)+'</p>').join('')+
    '<p class="helper">联系方式由服务端配置，后续可替换为正式号码及地址。</p></aside></div></section>';
}
async function submitInquiry(form){
  const status=document.querySelector('#inquiry-status'),button=document.querySelector('#inquiry-submit');
  const f=new FormData(form);
  const body={name:String(f.get('name')||'').trim(),phone:String(f.get('phone')||'').trim(),
    date:String(f.get('date')||''),place:String(f.get('place')||'').trim(),
    category:String(f.get('category')||''),notes:String(f.get('notes')||'').trim(),
    website:String(f.get('website')||'')};
  button.disabled=true;status.textContent='正在提交…';
  try{
    const response=await fetch('api/inquiry',{method:'POST',headers:{'Content-Type':'application/json','X-Enwan-Action':'1'},body:JSON.stringify(body)});
    const json=await response.json().catch(()=>({}));
    if(!response.ok)throw Error(json.error||'提交失败，请稍后再试');
    form.innerHTML='<div class="inquiry-success" role="status"><h3>咨询已提交</h3>' +
      '<p>我们已经收到您的婚礼咨询信息，会尽快与您联系。</p>' +
      '<a class="button subtle" href="#works">继续浏览婚礼作品 →</a></div>';
    toast('已提交');
  }catch(err){status.textContent=err.message||'提交失败';button.disabled=false;}
}
function render(scroll=true) {
  let hash;
  try {hash=decodeURIComponent(location.hash.replace(/^#/, '') || 'home');}catch{hash='home'}
  const [routeAndQuery,id] = hash.split('/');
  const section=routeAndQuery.split('?')[0];
  const work=section==='work'&&id?works.find(w=>w.id===id):null;
  const path=work?'work':['works','favorites'].includes(section)?section:'home';
  document.querySelector('#nav-home').classList.toggle('active',path==='home');
  document.querySelector('#nav-works').classList.toggle('active',path==='works'||path==='work');
  document.querySelector('#nav-favorites').classList.toggle('active',path==='favorites');
  stopHero();
  if(path==='work'){
    gallery=[{src:work.cover,alt:work.title},...work.details];app.innerHTML=detail(work);
  }else{
    gallery=[];
    app.innerHTML=path==='works'?listing():path==='favorites'?favoritesPage():path==='inquiry'?inquiryPage():home();
    if(path==='home')startHero();
  }
  document.querySelector('#site-footer-contacts').textContent='作品预览 · ENWAN WEDDING';
  if(scroll)window.scrollTo({top:0,behavior:'instant'});
}

function openPhoto(index) {
  if (!gallery.length) return;
  photoIndex = (index + gallery.length) % gallery.length;
  const image = gallery[photoIndex];
  viewer.src = source(image.src);
  viewer.alt = image.alt || '婚礼细节图片';
  count.textContent = (photoIndex + 1) + ' / ' + gallery.length;
  document.querySelector('#lightbox-prev').hidden = gallery.length < 2;
  document.querySelector('#lightbox-next').hidden = gallery.length < 2;
  lightbox.hidden = false;
  document.body.style.overflow = 'hidden';
}
function closePhoto() {
  lightbox.hidden = true;
  document.body.style.overflow = '';
  viewer.removeAttribute('src');
}
app.addEventListener('click', event => {
  if(event.target.closest('.hero-main-link') && Date.now()<suppressHeroClickUntil){event.preventDefault();return;}
  if(event.target.closest('[data-hero-prev]')){manualHero(-1);return;}
  if(event.target.closest('[data-hero-next]')){manualHero(1);return;}
  if(event.target.closest('[data-wechat]')){showWechat();return;}
  const fav=event.target.closest('[data-favorite]');
  if(fav){event.preventDefault();toggleFav(fav.dataset.favorite);return;}
  const filter = event.target.closest('[data-filter]');
  if (filter) { activeFilter = filter.dataset.filter; render(); return; }
  const image = event.target.closest('[data-photo]');
  if (image) openPhoto(Number(image.dataset.photo));
});
app.addEventListener('submit',event=>{
  if(event.target.id!=='inquiry-form')return;
  event.preventDefault();void submitInquiry(event.target);
});
document.querySelector('#footer-wechat')?.addEventListener('click',showWechat);
document.querySelector('#wechat-float')?.addEventListener('click',showWechat);
document.querySelector('#footer-share').addEventListener('click',async()=>{
  const url=location.href,title='恩万婚礼 ENWAN WEDDING';
  if(navigator.share){try{await navigator.share({title,url});return;}catch(e){if(e.name==='AbortError')return;}}
  try{
    if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
    else{
      const input=document.createElement('textarea');input.value=url;input.style.position='fixed';input.style.opacity='0';
      document.body.append(input);input.select();
      if(!document.execCommand('copy'))throw Error('copy failed');
      input.remove();
    }
    toast('链接已复制，可以分享给朋友');
  }catch{toast('复制失败，请使用浏览器的分享功能');}
});
app.addEventListener('keydown', event => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-photo]')) {
    event.preventDefault();
    openPhoto(Number(event.target.dataset.photo));
  }
});
document.querySelector('#lightbox-close').addEventListener('click', closePhoto);
document.querySelector('#lightbox-prev').addEventListener('click', () => openPhoto(photoIndex - 1));
document.querySelector('#lightbox-next').addEventListener('click', () => openPhoto(photoIndex + 1));
lightbox.addEventListener('click', event => { if (event.target === lightbox) closePhoto(); });
document.addEventListener('keydown', event => {
  if (lightbox.hidden) return;
  if (event.key === 'Escape') closePhoto();
  if (event.key === 'ArrowLeft') openPhoto(photoIndex - 1);
  if (event.key === 'ArrowRight') openPhoto(photoIndex + 1);
});
app.addEventListener('touchstart',e=>{
  if(e.target.closest('.hero-frame'))heroTouchX=e.changedTouches[0]?.clientX??null;
},{passive:true});
app.addEventListener('touchend',e=>{
  if(heroTouchX===null)return;
  const distance=(e.changedTouches[0]?.clientX??heroTouchX)-heroTouchX;heroTouchX=null;
  if(Math.abs(distance)>48&&e.target.closest('.hero-frame')){suppressHeroClickUntil=Date.now()+600;manualHero(distance<0?1:-1);}
},{passive:true});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)stopHero();
  else if(app.querySelector('[data-home-hero]'))startHero();
});
window.addEventListener('hashchange',render);
load();
