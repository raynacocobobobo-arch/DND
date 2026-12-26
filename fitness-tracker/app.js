
'use strict';
const SEED_RECORDS = [];
const STORAGE_KEY = 'hermes_fitness_journal_v1';
const DEFAULT_SETTINGS={weight:65,age:36,weeklyGoal:1500};

const CATEGORIES=[['strength','力量'],['cardio','有氧'],['running','跑步'],['swimming','游泳'],['walking','步行'],['hold','静态']];
const DAY_NAMES=['周日','周一','周二','周三','周四','周五','周六'];
const WEEK_SHORT=['一','二','三','四','五','六','日'];
const PLANS={
  1:{place:'游泳馆',label:'蛙泳训练',items:[{type:'swimming',exercise:'蛙泳',distanceM:1000,laps:20,caption:'20圈 × 50米 · 约50分钟'}]},
  2:{place:'健身房',label:'有氧 + 器械力量',items:[{type:'cardio',exercise:'椭圆机',durationMin:20},{type:'strength',exercise:'推胸',sets:4,repsPerSet:20,loadKg:12},{type:'strength',exercise:'拉背',sets:4,repsPerSet:20,loadKg:25},{type:'strength',exercise:'引体向上',sets:4,repsPerSet:20,loadKg:65}]},
  3:{place:'居家',label:'居家力量训练',items:[{type:'strength',exercise:'杠铃弯举',sets:4,repsPerSet:20,loadKg:3},{type:'strength',exercise:'杠铃推举',sets:4,repsPerSet:20,loadKg:3},{type:'strength',exercise:'臀桥',sets:4,repsPerSet:20},{type:'hold',exercise:'平板支撑',sets:4,secondsPerSet:45},{type:'strength',exercise:'仰卧起坐',sets:4,repsPerSet:20}]},
  4:{place:'游泳馆',label:'蛙泳训练',items:[{type:'swimming',exercise:'蛙泳',distanceM:1000,laps:20,caption:'20圈 × 50米 · 约50分钟'}]},
  5:{place:'健身房',label:'有氧 + 器械力量',items:[{type:'cardio',exercise:'椭圆机',durationMin:20},{type:'strength',exercise:'推胸',sets:4,repsPerSet:20,loadKg:12},{type:'strength',exercise:'拉背',sets:4,repsPerSet:20,loadKg:25},{type:'strength',exercise:'引体向上',sets:4,repsPerSet:20,loadKg:65}]},
  6:{place:'居家',label:'居家力量训练',items:[{type:'strength',exercise:'杠铃弯举',sets:4,repsPerSet:20,loadKg:3},{type:'strength',exercise:'杠铃推举',sets:4,repsPerSet:20,loadKg:3},{type:'strength',exercise:'臀桥',sets:4,repsPerSet:20},{type:'hold',exercise:'平板支撑',sets:4,secondsPerSet:45},{type:'strength',exercise:'仰卧起坐',sets:4,repsPerSet:20}]},
  0:{place:'休息',label:'恢复日',items:[]}
};
const icons={followalong:'<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="m10 8 6 4-6 4z"/><path d="M7 2v2M17 2v2"/>',journal:'<path d="M12 6c-2.5-2-5-2-9-1v14c4-1 6.5-1 9 1 2.5-2 5-2 9-1V5c-4-1-6.5-1-9 1Z"/><path d="M12 6v14"/>',overview:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/>',training:'<path d="M6.5 6.5 17.5 17.5M5 9l4-4M15 19l4-4M3 7l4-4M17 21l4-4"/>',history:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 15l2 2 5-5"/>',steps:'<path d="M3 17h4l3-4 4 5 7-10M16 8h5v5"/>',settings:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="4"/>',activity:'<path d="M3 12h4l3-6 4 12 3-6h4"/>',swimming:'<path d="M3 18c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2M8 13l4-4 4 4M9 5h.01"/>',walking:'<circle cx="13" cy="4" r="2"/><path d="m7 21 3-7-2-3 3-3 4 3 2 4M15 21l-3-5"/>',running:'<circle cx="14" cy="4" r="2"/><path d="m12 8-3 4 3 2 3-3 3 1M11 8l-3 3-3 1m7 2-3 7m3-7 5 7"/>',hold:'<path d="M3 18h18M6 14h12M9 10h6M12 4v6"/>'};
function icon(name,size=18){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.activity}</svg>`}
const clone=o=>JSON.parse(JSON.stringify(o));
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function uid(){return typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():'record-'+Date.now()+'-'+Math.random().toString(36).slice(2)}
function localDate(d=new Date()){let y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');return `${y}-${m}-${day}`}
function dateFromISO(s){const a=String(s).split('-').map(Number);return new Date(a[0],a[1]-1,a[2],12)}
function addDays(d,n){const x=new Date(d);x.setDate(x.getDate()+n);return x}
function monday(d=new Date()){return addDays(d,-((d.getDay()+6)%7))}
function formatDate(s){const d=dateFromISO(s);return `${d.getMonth()+1}月${d.getDate()}日`}
function getWeekDates(){let m=monday(new Date());return Array.from({length:7},(_,i)=>localDate(addDays(m,i)))}
function initialState(){return {version:1,settings:{...DEFAULT_SETTINGS},records:SEED_RECORDS.map((r,i)=>({...r,id:'original-'+i,createdAt:r.date+'T09:00:00',original:true})),stepDiary:{},weightHistory:{},eatingWindows:{},dietDiary:{},foodRecords:[],ritualBackDays:{},zenDays:{},zenUntil:0,gymVisits:{}}}

const RECOVERY_KEY='hermes_fitness_journal_recovery_v1';
let storageReadIssue='';
function parsedFitnessState(raw){
 if(typeof raw!=='string'||!raw)return null;
 try{const v=JSON.parse(raw);return v&&typeof v==='object'&&!Array.isArray(v)&&
  Array.isArray(v.records)&&v.settings&&typeof v.settings==='object'?v:null}catch(e){return null}
}
function archivePriorFitnessData(raw){
 if(!raw)return true;
 try{
  const old=parsedFitnessState(raw),existing=parsedFitnessState(localStorage.getItem(RECOVERY_KEY));
  if(!old){
   // Preserve malformed original bytes separately before an explicitly approved import.
   localStorage.setItem('hermes_fitness_unreadable_original_v1',raw);return true;
  }
  if(old.records.length>(existing?.records.length||0))
   localStorage.setItem(RECOVERY_KEY,raw);
  return true;
 }catch(e){return false}
}
function cleanWeightHistory(value){
 const result={};
 if(!value||typeof value!=='object'||Array.isArray(value))return result;
 for(const [date,weight] of Object.entries(value)){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||localDate(dateFromISO(date))!==date)continue;
  const n=Number(weight);if(Number.isFinite(n)&&n>0&&n<=500)result[date]=n;
 }
 return result;
}
// User-entered dietary kcal annotation; independent of exercise expenditure.
let dietEditDate=null;
function cleanDietDiary(v){
 const out={};if(!v||typeof v!=='object'||Array.isArray(v))return out;
 for(const [d,entry] of Object.entries(v)){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||localDate(dateFromISO(d))!==d||d>localDate())continue;
  if(entry===true||entry?.logged===true){
   const n=Number(entry?.kcal??entry?.bookkeeping??50);
   if(Number.isFinite(n)&&n>=0)out[d]={logged:true,kcal:n};
  }
 }
 return out;
}
function dietLogged(date){return state.dietDiary?.[date]?.logged===true}
function dietKcal(date){return dietLogged(date)?Number(state.dietDiary[date].kcal??state.dietDiary[date].bookkeeping??50):null}
function setDietLog(date,kcal){
 if(!validRestDate(date)||!(kcal===null||(Number.isFinite(kcal)&&kcal>=0)))return false;
 const prior=state,diary={...(state.dietDiary||{})};
 if(kcal===null)delete diary[date];else diary[date]={logged:true,kcal};
 state={...state,dietDiary:diary};
 if(!persist()){state=prior;return false}
 return true;
}
function dietToggle(date){if(validRestDate(date)){dietEditDate=date;render()}}
function cleanZenUntil(value){
 const n=Number(value);return Number.isSafeInteger(n)&&n>0?n:0;
}
function zenRemainingDays(now=Date.now()){return Math.max(0,Math.ceil((cleanZenUntil(state.zenUntil)-now)/86400000))}
function zenActive(now=Date.now()){return cleanZenUntil(state.zenUntil)>now}
function renderZenCard(date){
 const remaining=zenRemainingDays(),done=remaining>0;
 return '<button type="button" class="if6-card if6-zen-card'+(done?' zen-done':'')+'" data-zen-toggle aria-label="龙场悟道" aria-pressed="'+done+'">'+
 '<span class="if6-icon"><img class="if18-figure" src="./art/exercise-zen-v5567.webp" alt="" loading="eager" decoding="async"></span>'+
 '<span class="if6-zen-head"><span class="if6-card-name">龙场悟道</span><span class="if6-zen-days" data-zen-days aria-label="剩余 '+remaining+' 天">'+remaining+'天</span></span></button>';
}
function syncZenCard(){
 const card=document.querySelector('[data-zen-toggle]');if(!card)return;
 const remaining=zenRemainingDays(),done=remaining>0;
 card.classList.toggle('zen-done',done);card.setAttribute('aria-pressed',String(done));
 const label=card.querySelector('[data-zen-days]');if(label){const value=remaining+'天';if(label.textContent!==value){label.textContent=value;label.setAttribute('aria-label','剩余 '+remaining+' 天')}}
}
let zenEditOpen=false;
function toggleZenToday(){zenEditOpen=true;render()}
function renderZenDialog(){
 if(!zenEditOpen)return '';
 return '<div class="diet-edit-overlay"><button type="button" class="diet-edit-backdrop" data-zen-close aria-label="关闭"></button><form id="zenDaysForm" class="diet-edit-sheet" role="dialog" aria-modal="true" aria-label="修改龙场悟道天数"><h2>龙场悟道</h2><label>剩余天数<div class="diet-edit-number"><input name="days" type="number" min="0" max="3650" step="1" inputmode="numeric" value="'+(zenRemainingDays()||7)+'" required><span>天</span></div></label><div class="diet-edit-actions"><button type="button" data-zen-close>取消</button><button type="submit">保存</button></div></form></div>';
}
function saveZenDays(days){
 if(!Number.isInteger(days)||days<0||days>3650)return false;
 const prior=state;state={...state,zenUntil:days?Date.now()+days*86400000:0};
 if(!persist()){state=prior;return false}zenEditOpen=false;render();return true;
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncZenCard()});
setInterval(syncZenCard,1000);
function renderDietCard(date){
 const visit=gymTimes(date),label=!visit?'出发打卡':visit.ended?'已结束':'结束打卡';
 return '<button type="button" class="if6-card if6-diet-card if6-gym-card'+(visit?' is-done':'')+'" data-gym-toggle aria-label="去健身房，'+label+'">'+
 '<span class="if6-icon"><img class="if18-figure" src="./art/exercise-gym.webp?v=5.64.7" alt="" loading="eager" decoding="async"></span>'+
 '<span class="if6-diet-head"><span class="if6-card-name">去健身房</span></span><span class="gym-card-state">'+label+'</span></button>';
}
function renderHistoryDiet(date){
 const n=dietKcal(date);if(n===null)return '';
 return '<div class="record-card history-diet-card"><div class="record-meta"><strong>断食碳水</strong><small>已记录</small></div>'+
 '<div class="record-metric"><div><strong>'+safe(n.toLocaleString('zh-CN'))+'</strong><span>kcal</span></div></div>'+
 '<button type="button" class="record-action" data-diet-toggle="'+safe(date)+'">编辑</button>'+
 '<button type="button" class="record-action danger" data-history-diet-delete="'+safe(date)+'">删除</button></div>';
}
function renderHistoryFood(date){
 const list=foodEntries(date);if(!list.length)return '';
 return '<section class="history-food-section" aria-label="饮食明细"><div class="history-food-head"><strong>饮食记录</strong><span>摄入 '+foodTotal(list).toLocaleString('zh-CN')+' kcal</span></div>'+
 list.map(r=>'<div class="record-card history-food-card"><div class="record-meta"><strong>'+safe(r.name)+'</strong><small>饮食摄入</small></div>'+
 '<div class="record-metric"><div><strong>'+r.kcal.toLocaleString('zh-CN')+'</strong><span>kcal</span></div></div>'+
 '<time class="record-time">'+safe(r.time)+'</time>'+
 '<button type="button" class="record-action" data-food-edit="'+safe(r.id)+'">编辑</button>'+
 '<button type="button" class="record-action danger" data-food-delete="'+safe(r.id)+'">删除</button></div>').join('')+'</section>';
}
function renderDietDialog(){
 if(!dietEditDate)return '';
 const n=dietKcal(dietEditDate);
 return '<div class="diet-edit-overlay"><button type="button" class="diet-edit-backdrop" data-diet-close aria-label="关闭"></button>'+
 '<form id="dietEditForm" class="diet-edit-sheet" role="dialog" aria-modal="true" aria-label="断食碳水" data-date="'+safe(dietEditDate)+'">'+
 '<h2>断食碳水</h2><div class="diet-edit-number"><input name="kcal" type="number" min="0" step="any" inputmode="decimal" value="'+safe(n??50)+'" required aria-label="kcal"><span>kcal</span></div>'+
 '<div class="diet-edit-actions">'+(n===null?'':'<button type="button" data-diet-remove>删除</button>')+'<button type="button" data-diet-close>取消</button><button type="submit">保存</button></div></form></div>';
}
function cleanEatingWindows(v){
 const out={};
 if(!v||typeof v!=='object'||Array.isArray(v))return out;
 for(const [day,w] of Object.entries(v)){
  const ms=Number(w?.startAt);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isSafeInteger(ms)||ms<Date.UTC(2000,0,1)||ms>Date.UTC(2100,0,1))continue;
  if(localDate(new Date(ms))===day)out[day]={startAt:ms};
 }
 return out;
}
function cleanRitualBackDays(raw){
 const out={};
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 for(const [day,done] of Object.entries(raw))if(/^\d{4}-\d{2}-\d{2}$/.test(day)&&done===true)out[day]=true;
 return out;
}
function readState(){
 let raw;
 try{raw=localStorage.getItem(STORAGE_KEY)}
 catch(e){storageReadIssue='浏览器存储不可读取';return initialState()}
 if(raw===null)return initialState();
 const v=parsedFitnessState(raw);
 if(!v){storageReadIssue='检测到无法解析的原有记录，已禁止自动覆盖';return initialState()}
 return {version:1,records:v.records,settings:{...DEFAULT_SETTINGS,...v.settings},stepDiary:cleanStepDiary(v.stepDiary),weightHistory:cleanWeightHistory(v.weightHistory),eatingWindows:cleanEatingWindows(v.eatingWindows),dietDiary:cleanDietDiary(v.dietDiary),foodRecords:cleanFoodRecords(v.foodRecords),ritualBackDays:cleanRitualBackDays(v.ritualBackDays),zenDays:cleanRitualBackDays(v.zenDays),zenUntil:cleanZenUntil(v.zenUntil),gymVisits:cleanGymVisits(v.gymVisits)};
}
let state=readState(),view=recordedWeight(localDate())===null&&!state.settings.weightPromptPaused?'calendar':'overview',historyFilter='week',historySelectedDate=null,draft=emptyDraft('strength');
let startupWeightPending=view==='calendar';
/* Preserve old raw step inputs while retiring interval subtraction.
   Existing deduplicated walking records are transformed once, retaining their dates.
   Full raw localStorage is backed up before any conversion. */
const OLD_STEPS_BACKUP='fitness_before_step_dedup_removal_v3_6';
/* Walking is DAILY steps, not dedicated exercise time. Estimate net additional
   activity energy (not gross/resting-inclusive kcal): approx 0.5 kcal/kg/km,
   assuming ~0.7 m average step length, conservatively 0.025 kcal/step at 70 kg.
   This is an approximation; height, cadence, grade and terrain are unknown. */
function walkingActiveCalories(steps,weight){
 const n=Number(steps),w=Number(weight);
 if(!Number.isFinite(n)||n<0||!Number.isFinite(w)||w<=0)return 0;
 return Math.round(n*0.025*w/70);
}

function normalizeLegacyWalking(source){
 if(!source||!Array.isArray(source.records))return source;
 let changed=false;
 const weight=Number(source.settings?.weight)||65;
 const records=source.records.map(r=>{
  if(r?.type!=='walking'||r.stepMode!=='daily-net-v1')return r;
  const raw=stepInt(r.dailyTotalSteps);
  const steps=raw??(stepInt(r.steps)??0);
  const {stepMode,gymExcludedSteps,dailyTotalSteps,...clean}=r;
  changed=true;
  return {...clean,steps,calories:walkingActiveCalories(steps,Number(r.weightAtRecord)||weight),note:'步数 '+steps+' 步'};
 });
 return changed?{...source,records}:source;
}

/* V5.27 保留旧热量与旧日期，不自动修订历史记录。 */
function recalibratedFitnessState(source){return source;}
const CALIBRATION_BACKUP='fitness_before_elliptical_recalibration_v3_4';
const CALORIES_V39_BACKUP='fitness_before_calorie_sync_v3_9';
const CALORIES_V41_BACKUP='fitness_before_walking_active_calories_v4_1';
function persist(){
 if(storageReadIssue){toast('旧数据读取异常，已禁止自动覆盖');return false}
 try{
  const prior=localStorage.getItem(STORAGE_KEY),next=JSON.stringify(state);
  if(prior!==next&&prior!==null&&!archivePriorFitnessData(prior)){toast('旧记录备份失败，已停止写入');return false}
  localStorage.setItem(STORAGE_KEY,next);return true;
 }catch(e){toast('本地保存失败，原数据未更改');return false}
}
/* One-time correction of dates, based on the confirmed 18/19 Nov 2026 logs.
   V3.2 had removed wrongly-dated 18 Nov entries from the visible journal
   after the Nov 19 correction, but preserved them in CORRECT_BACKUP. */
const DATE_FIX_MARK='fitness_20261118_19_reassigned_v1';
const DATE_FIX_BACKUP='fitness_before_20261118_19_reassignment_v1';
const LEGACY_NOV19_BACKUP='fitness_backup_nov19_pre_correction_v1';
function legacyNov19CorrectionBackup(){
 try{
  const raw=localStorage.getItem(LEGACY_NOV19_BACKUP);
  if(!raw)return null;
  const value=JSON.parse(raw);
  return value?.date==='2026-11-19'&&Array.isArray(value.records)?value:null;
 }catch(e){return null}
}
function isConfirmedNov19Entry(r){
 return r&&r.type==='cardio'&&(r.exercise==='椭圆机'||r.presetKey==='elliptical')&&
  Number(r.duration_min)===20;
}
function applyConfirmedNovemberDates(){
 if(storageReadIssue)return false;
 const NOV18='2026-11-18',NOV19='2026-11-19';
 try{
  if(localStorage.getItem(DATE_FIX_MARK)==='done')return false;
  const archived=legacyNov19CorrectionBackup();
  const current19=state.records.filter(r=>r.date===NOV19);
  const current18=state.records.filter(r=>r.date===NOV18);
  const originalEntries=archived?.records||[];
  // If this is a fresh install with no data or archival evidence, do not invent data.
  if(!current19.length&&!current18.length&&!originalEntries.length)return false;
  const matching19=current19.filter(isConfirmedNov19Entry)
   .sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
  const matchingBackup=originalEntries.filter(isConfirmedNov19Entry)
   .sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
  const primary=matching19[0]||matchingBackup[0]||null;
  // The user confirmed the only 19 Nov workout: exactly one elliptical 20 min = 50 kcal.
  const confirmed=primary?{
    ...primary,date:NOV19,type:'cardio',exercise:'椭圆机',duration_min:20,
    calories:50,note:'椭圆机 20分钟'
  }:{
    id:uid(),date:NOV19,type:'cardio',exercise:'椭圆机',duration_min:20,
    calories:50,presetKey:'elliptical',weightAtRecord:state.settings.weight,
    createdAt:new Date().toISOString(),note:'椭圆机 20分钟'
  };
  const preserved=state.records.filter(r=>r.date!==NOV19);
  const seen=new Set(preserved.map(r=>String(r.id||'')).filter(Boolean));
  const candidateYesterday=[
   ...current19.filter(r=>r.id!==confirmed.id),
   ...originalEntries.filter(r=>r.id!==confirmed.id)
  ];
  const recovered=[];
  for(const r of candidateYesterday){
   if(!r||typeof r!=='object')continue;
   const id=typeof r.id==='string'&&r.id?r.id:uid();
   if(seen.has(id)||recovered.some(x=>x.id===id))continue;
   // Restore original exercise identity, duration, calories and timestamps.
   recovered.push({...r,id,date:NOV18});
   seen.add(id);
  }
  const diary={...(state.stepDiary||{})};
  const archivedDiary=archived?.stepDiary&&typeof archived.stepDiary==='object'?archived.stepDiary:null;
  const wrong19Diary=diary[NOV19]||archivedDiary;
  if(wrong19Diary){
   const old=diary[NOV18];
   if(!old)diary[NOV18]=wrong19Diary;
   else{
    const ids=new Set((old.sessions||[]).map(x=>x.id));
    const extraSessions=(wrong19Diary.sessions||[]).filter(x=>!ids.has(x.id));
    diary[NOV18]={...old,total:Math.max(Number(old.total)||0,Number(wrong19Diary.total)||0),
     sessions:[...(old.sessions||[]),...extraSessions]};
   }
  }
  delete diary[NOV19];
  // Keep every record outside 18/19 exactly as it was.
  const updated={...state,records:[...preserved,...recovered,confirmed],stepDiary:diary};
  // Backup must be durable BEFORE changing anything on the device.
  if(!localStorage.getItem(DATE_FIX_BACKUP)){
   const snapshot={state,legacyNov19Backup:archived,createdAt:new Date().toISOString()};
   localStorage.setItem(DATE_FIX_BACKUP,JSON.stringify(snapshot));
   const verified=JSON.parse(localStorage.getItem(DATE_FIX_BACKUP)||'null');
   if(!verified?.state?.records||!Array.isArray(verified.state.records))
    throw new Error('无法验证日期修复前备份');
  }
  const previous=state;
  state=updated;
  if(!persist()){state=previous;return false}
  localStorage.setItem(DATE_FIX_MARK,'done');
  return {restored:recovered.length,nov18:state.records.filter(r=>r.date===NOV18).length,nov19:1};
 }catch(e){
  try{console.warn('健身记录日期校正未完成，已保留原记录',e)}catch(_){}
  return false;
 }
}

function recoveryState(){
 try{return parsedFitnessState(localStorage.getItem(RECOVERY_KEY))}catch(e){return null}
}
function restoreFitnessSnapshot(){
 const saved=recoveryState();
 if(!saved||!saved.records.length){toast('当前浏览器没有可恢复的记录快照');return false}
 if(!confirm('找到 '+saved.records.length+' 条本地保护快照，确定用它替换当前 '+state.records.length+' 条训练记录吗？'))return false;
 const prior=state,wasBlocked=storageReadIssue;
 if(wasBlocked){
  try{if(!archivePriorFitnessData(localStorage.getItem(STORAGE_KEY))){toast('无法保护原始内容，已取消恢复');return false}}
  catch(e){toast('原始内容备份失败，已取消恢复');return false}
 }
 storageReadIssue='';
 state={version:1,records:saved.records,settings:{...DEFAULT_SETTINGS,...saved.settings},stepDiary:cleanStepDiary(saved.stepDiary),weightHistory:cleanWeightHistory(saved.weightHistory),eatingWindows:cleanEatingWindows(saved.eatingWindows),dietDiary:cleanDietDiary(saved.dietDiary),foodRecords:Object.prototype.hasOwnProperty.call(saved,'foodRecords')?cleanFoodRecords(saved.foodRecords):state.foodRecords,gymVisits:cleanGymVisits(saved.gymVisits)};
 if(!persist()){state=prior;storageReadIssue=wasBlocked;return false}
 view='history';historySelectedDate=null;render();toast('已恢复本地快照：'+saved.records.length+' 条记录');return true;
}

function emptyDraft(type='strength'){return {id:null,date:localDate(),type,exercise:type==='running'?'跑步':type==='cardio'?'椭圆机':type==='swimming'?'蛙泳':type==='hold'?'平板支撑':'拉背',sets:4,repsPerSet:20,durationMin:type==='cardio'||type==='running'?20:'',laps:20,distanceM:'',legacySwimming:false,loadKg:'',secondsPerSet:45,steps:0,distanceKm:0,legacyRunning:false,legacyRunningRate:0,restMin:0,speedKmh:6.25,gait:'walk'}}
function prettyType(type){return ({strength:'力量',cardio:'有氧',running:'跑步',swimming:'游泳',walking:'步行',hold:'静态保持'})[type]||'训练'}
function describePlanItem(item){if(item.caption)return item.caption;if(item.type==='strength')return `${item.sets} 组 × ${item.repsPerSet} 次${item.loadKg?` · ${item.loadKg} kg`:''}`;if(item.type==='swimming')return `${item.laps||0} 来回 · ${(Number(item.laps)||0)*50} 米`;if(item.type==='cardio')return `${item.durationMin} 分钟`;if(item.type==='hold')return `${item.sets} 组 × ${item.secondsPerSet} 秒`;return '自行填写'}
/* 2024成人MET模型:额外活动热量=(MET-1)*3.5*kg/200*分钟 */
const CALORIE_MODEL_VERSION='2024-met-net-v2';
function netEnergy(w,met,min){return Math.max(0,(met-1)*3.5*w/200*min)}
function runningMet(d){
 const speed=Number(d.speedKmh)||6.25;
 if(speed<3||speed>7.1)return null;
 if(d.gait==='jog')return speed<=6?3.3:6.5;
 return speed<5.6?3.8:speed<6.4?4.8:5.5;
}
function calcMeta(d){
 const w=Number(d.weightAtRecord)>0?Number(d.weightAtRecord):Number(state.settings.weight)||65;
 const ex=String(d.exercise||'').trim();
 const q=QUICK_ITEMS.find(q=>q.key===d.presetKey)||QUICK_ITEMS.find(q=>q.exercise===ex&&q.type===d.type);
 let met=null,min=null,basis='duration',confidence='reference',assumption='';
 if(d.type==='strength'){
  const reps=d.repsCount!==undefined?Number(d.repsCount):Number(d.sets)*Number(d.repsPerSet);
  if(!Number.isInteger(reps)||reps<=0||reps>6000)return null;
  if(q?.key==='wall-sit'||ex==='靠墙及平板'){
   return {net:reps*8/60,gross:null,met:null,min:null,basis:'custom-wall-reps-v1',confidence:'user-defined',assumption:'60次=8kcal，沿用原4组8kcal记账值，不代表实测热量'};
  }
  min=reps*3/60;met=q?.key==='situps'||ex==='仰卧起坐'?2.8:(q?.key==='back'||/臀桥|俯卧撑/.test(ex)?3.0:3.5);
  basis='reps-3s';confidence='low';assumption='每次3秒假设，不含休息';
 }else if(d.type==='hold'){
  const sets=Number(d.sets),sec=Number(d.secondsPerSet);
  if(!(sets>0&&sec>0))return null;
   min=sets*sec/60;
   if(['靠墙静蹲','平板支撑','靠墙及平板'].includes(ex)){
    // User-defined calorie bookkeeping, not a physiological energy measurement.
    // Unified bookkeeping: 4 sets of 30 seconds = 8 kcal.
    // Previously saved records are never migrated or recomputed.
    const rate30=2;
    return {net:sets*sec/30*rate30,gross:null,met:null,min,
      basis:'custom-30s-set-v1',confidence:'user-defined',
      assumption:'每组30秒的用户指定记账标准，不是实测热量'};
   }
   met=2.8;
 }else if(d.type==='swimming'){
  const laps=Number(d.laps),total=Number(d.durationMin),rest=Number(d.restMin)||0;
  if(!d.legacySwimming&&(!Number.isInteger(laps)||laps<1||laps>300))return null;
  if(d.durationMin!==''&&d.durationMin!==null&&d.durationMin!==undefined&&total>0){
   if(rest<0||rest>=total)return null;
   min=total-rest;basis='swim-minutes';
  }else if(!d.legacySwimming){
   min=laps*2.5;basis='laps-pace-assumption';confidence='low';assumption='按50米2.5分钟推算';
  }else return null;
  met=5.3;
 }else if(d.type==='running'||d.type==='cardio'&&ex==='跑步'){
  if(d.legacyRunning){
   const km=Number(d.distanceKm),rate=Number(d.legacyRunningRate);
   return km>0&&rate>=0?{net:km*rate,gross:null,met:null,min:null,basis:'legacy-distance',confidence:'legacy',assumption:'原里程系数'}:null;
  }
  min=Number(d.durationMin);met=runningMet(d);basis='treadmill-speed';assumption='坡度0%，默认6.25km/h，按快走';
 }else if(d.type==='cardio'){
  min=Number(d.durationMin);met=ex==='椭圆机'?4:ex==='自行车'?3.5:4;
  basis='light-effort-assumption';confidence='low';assumption='轻量强度MET为工程假设';
 }else if(d.type==='walking'){
  const steps=Number(d.steps);if(!Number.isInteger(steps)||steps<=0)return null;
  const net=steps*0.0007*w*0.5;
  return {net,gross:null,met:null,min:null,basis:'step-distance-assumption',confidence:'low',assumption:'假设0.7米/步，额外0.5kcal/kg/km'};
 }else return null;
 if(!Number.isFinite(w)||w<=0||!Number.isFinite(min)||min<=0||min>2400||met===null)return null;
 return {net:netEnergy(w,met,min),gross:met*3.5*w/200*min,met,min,basis,confidence,assumption};
}
function calc(d){const m=calcMeta(d);return m?(['custom-30s-set-v1','custom-wall-reps-v1'].includes(m.basis)?Math.round(m.net*100)/100:Math.round(m.net)):null}
function newRecord(d){const meta=calcMeta(d),c=meta?(['custom-30s-set-v1','custom-wall-reps-v1'].includes(meta.basis)?Math.round(meta.net*100)/100:Math.round(meta.net)):null;if(c===null||!Number.isFinite(c))throw new Error('请填写有效训练数量');const date=d.date, type=d.type,ex=(d.exercise||'').trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(dateFromISO(date).getTime()))throw new Error('日期格式不正确');if(['strength','cardio','running','swimming','hold'].includes(type)&&!ex)throw new Error('请输入运动名称');const r={id:d.id||uid(),date,type,calories:c,createdAt:d.id?state.records.find(x=>x.id===d.id)?.createdAt||new Date().toISOString():new Date().toISOString(),weightAtRecord:Number(d.weightAtRecord)>0?Number(d.weightAtRecord):state.settings.weight,calorieVersion:CALORIE_MODEL_VERSION,calorieBasis:meta.basis,calorieConfidence:meta.confidence,calorieAssumption:meta.assumption,metUsed:meta.met,computedMinutes:meta.min,grossCalories:meta.gross===null?null:Math.round(meta.gross)};if(type==='strength'){
 if(d.repsCount!==undefined){
  const reps=Number(d.repsCount);
  if(!Number.isInteger(reps)||reps<=0||reps>6000)throw new Error('请输入有效次数');
  r.exercise=ex;r.reps=reps;r.note=`${ex} ${reps}次`;
 }else{
  const sets=Number(d.sets),p=Number(d.repsPerSet);
  if(!Number.isInteger(sets)||!Number.isInteger(p)||sets<1||p<1)throw new Error('组数和次数需要是正整数');
  r.exercise=ex;r.sets=sets;r.repsPerSet=p;r.reps=sets*p;
  if(d.loadKg!==''&&Number(d.loadKg)>=0)r.loadKg=Number(d.loadKg);
  r.note=`${ex} ${sets}组×${p}次`;
 }
}
else if(type==='cardio'){r.exercise=ex;r.duration_min=Number(d.durationMin);r.note=`${ex} ${r.duration_min}分钟`}
else if(type==='running'){
 r.exercise=ex;
 if(d.legacyRunning){
  const km=Number(d.distanceKm);if(!Number.isFinite(km)||km<=0||km>200||Math.round(km*100)/100!==km)throw new Error('旧记录公里数无效');
  r.distance_km=km;r.distance_m=Math.round(km*1000);r.note=`${ex} ${km}km（旧里程记录）`;
 }else{
  const minutes=Number(d.durationMin);if(!Number.isInteger(minutes)||minutes<=0||minutes>480)throw new Error('跑步时长需要为有效分钟数');
  r.duration_min=minutes;r.speedKmh=Number(d.speedKmh)||6.25;r.gait=d.gait==='jog'?'jog':'walk';r.note=`${ex} ${minutes}分钟，${r.speedKmh}km/h`;
 }
}
else if(type==='swimming'){r.stroke=ex;if(d.legacySwimming){const m=Number(d.durationMin);if(!(m>0))throw new Error('旧游泳记录需有效时长');r.duration_min=m;r.distance_m=Number(d.distanceM)||null;r.note=ex+' '+m+'分钟（旧记录编辑）'}else{const laps=Number(d.laps);if(!Number.isInteger(laps)||laps<1||laps>300)throw new Error('圈数需为正整数');r.laps=laps;r.distance_m=laps*50;const actual=d.durationMin!==''&&d.durationMin!==null&&d.durationMin!==undefined&&Number(d.durationMin)>0;r.duration_min=actual?Number(d.durationMin):null;r.rest_min=actual?(Number(d.restMin)||0):0;r.estimated_duration_min=actual?null:laps*2.5;r.note=ex+' '+laps+'圈 · '+r.distance_m+'米 · '+(actual?'按实际时长':'按圈数推算时长')}}
else if(type==='walking'){r.steps=Number(d.steps);if(!Number.isInteger(r.steps)||r.steps<1)throw new Error('步数需要是正整数');r.note=`步行${r.steps}步`}
else if(type==='hold'){r.exercise=ex;r.sets=Number(d.sets);r.secondsPerSet=Number(d.secondsPerSet);if(!Number.isInteger(r.sets)||r.sets<1||!(r.secondsPerSet>0))throw new Error('请填写有效组数与秒数');r.duration_sec=r.sets*r.secondsPerSet;r.note=`${ex} ${r.sets}组×${r.secondsPerSet}秒`}
if(d.presetKey)r.presetKey=d.presetKey;return r}
function totalRecs(list){return list.reduce((n,r)=>n+(Number(r.calories)||0),0)}
function recordsOfDate(date){return state.records.filter(r=>r.date===date)}
function viewTitle(){return {overview:['外勤日志',''],followalong:['仪式训练',''],calendar:['行动日历','运动自动打卡，休息日可手动标记。'],food:['饮食记录',''],training:[draft.id?'编辑训练记录':'记录运动','输入实际完成量，即时估算热量消耗。'],history:['调查档案','按日期查看和修改每一条记录。'],settings:['装备整备','体重、目标和备份，都由你控制。']}[view]}
function navHTML(){return [['overview','打卡'],['followalong','仪式'],['history','今日'],['calendar','日历'],['food','饮食'],['settings','整备']].map(([k,t])=>`<button type="button" aria-label="${t}" class="nav-btn ${(view===k||(view==='training'&&draft.id&&k==='history'))?'active':''}" data-view="${k}" ${(view===k||(view==='training'&&draft.id&&k==='history'))?'aria-current="page"':''}>${(k==='food'?foodNavIcon():icon(k==='overview'?'training':k==='history'?'journal':k))}<span>${t}</span></button>`).join('')}
function render(){/* V2历史记录不自动重算。 */if(view!=='calendar')startupWeightPending=false;document.body.dataset.screen=view;document.getElementById('desktopNav').innerHTML=navHTML();document.getElementById('mobileNav').innerHTML=navHTML();const [heading,sub]=viewTitle();const top=(view==='overview'||view==='followalong'||view==='food'||(view==='training'&&draft.id))?'':`<header class="topline"><div><div class="eyebrow">FITNESS RECORD · V5.40.0</div><h1 class="page-title" ${view==='calendar'?'aria-label="行动日历"':''}>${safe(heading)}</h1><div class="page-sub">${safe(sub)}</div></div><span class="date-chip">${safe(formatDate(localDate()))} · ${DAY_NAMES[new Date().getDay()]}</span></header>`;document.getElementById('content').innerHTML=top+({overview:renderQuickHome,followalong:renderFollowalong,calendar:renderCalendar,training:renderTraining,history:renderHistory,food:renderFood,settings:renderSettings}[view]())+renderDietDialog()+renderZenDialog()+renderStatsDetail()+(view==='history'?renderFoodEditor(foodDraft):'');if(view==='followalong')hydrateFollowVideo();}
function renderOverview(){const today=localDate(),wk=getWeekDates(),byDay=wk.map(day=>totalRecs(recordsOfDate(day))),wTotal=byDay.reduce((a,b)=>a+b,0),dTotal=totalRecs(recordsOfDate(today)),goal=Number(state.settings.weeklyGoal)||1500,pct=Math.round(wTotal/goal*100),highest=Math.max(...byDay,goal/7,1),plan=PLANS[new Date().getDay()],tomorrow=PLANS[(new Date().getDay()+1)%7];return `
 <div class="overview-grid"><section class="card hero"><div><div class="hero-label">今日已记录消耗</div><div class="big-number">${dTotal}<small>千卡 kcal</small></div></div><div class="hero-bottom"><div class="hero-hint">${recordsOfDate(today).length?`今天已记 ${recordsOfDate(today).length} 项运动，继续完成下一组。`:'今天还没有记录，开始添加第一项训练。'}</div><button type="button" class="hero-btn" data-view="training">＋ 记录运动</button></div></section><div class="hero-stats"><section class="card stat"><span class="label">本周累计</span><div class="num">${wTotal}<small>kcal</small></div><span class="note">周目标 ${goal.toLocaleString('zh-CN')} kcal</span></section><section class="card stat"><span class="label">本周已记录</span><div class="num">${state.records.filter(r=>wk.includes(r.date)).length}<small>条</small></div><span class="note">实际训练记录</span></section></div></div>
 <div class="overview-grid section-block"><section class="card"><div class="section-title"><div><h2>本周运动消耗</h2><p>${formatDate(wk[0])} — ${formatDate(wk[6])}</p></div><span class="date-chip">${pct}% 目标</span></div><div class="week-chart">${byDay.map((v,i)=>`<div class="bar-col ${wk[i]===today?'today':''}" title="${safe(wk[i])}：${v} 千卡"><div class="bar-rail"><div class="bar-fill" style="height:${v?Math.max(v/highest*100,4):0}%"></div></div><span class="bar-label">周${WEEK_SHORT[i]}</span></div>`).join('')}</div><div class="week-total"><span>已完成 <strong>${wTotal}</strong> / ${goal} kcal</span><strong>${pct}%</strong></div><div class="progress-track" role="progressbar" aria-label="每周目标进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(pct,100)}"><div class="progress-bar" style="width:${Math.min(pct,100)}%"></div></div></section>
 <section class="card"><div class="section-title"><div><h2>训练记录总览</h2><p>本地保存 · 支持导入历史</p></div><button type="button" class="link-btn" data-view="history">查看历史</button></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:17px;padding:20px 0"><div class="stat"><span class="label">累计估算消耗</span><div class="num" style="font-size:29px">${totalRecs(state.records).toLocaleString('zh-CN')}<small>kcal</small></div></div><div class="stat"><span class="label">累计记录</span><div class="num" style="font-size:29px">${state.records.length}<small>条</small></div></div></div><p class="micro-note">仅在当前浏览器保存训练记录。可在“设置”导入原有历史 JSON，所有新增记录仅在本设备保存。</p></section></div>
 <div class="plan-grid section-block"><section class="card"><div class="section-title"><div><h2>今日训练计划 · ${DAY_NAMES[new Date().getDay()]}</h2><p>${plan.place} / ${plan.label}</p></div><button class="link-btn" data-view="training">自由记录</button></div>${plan.items.length?plan.items.map((item,i)=>`<div class="plan-item"><div><div class="plan-name">${safe(item.exercise)}</div><div class="plan-description">${safe(describePlanItem(item))}</div></div><button type="button" class="mini-btn" data-plan="${new Date().getDay()}-${i}">填写</button></div>`).join(''):`<div class="empty-state"><strong>今天是恢复日</strong><p>不安排固定训练，也可以自由记录散步或其他活动。</p></div>`}</section><section class="card"><div class="section-title"><div><h2>按自己的节奏记录</h2><p>计划仅供参考，实际完成多少就填多少。</p></div></div><p style="font-size:13px;color:var(--sub);margin:0">力量训练输入组数、每组次数；有氧和游泳输入时长；步行输入步数。点击保存后，今日和本周数据立刻更新。</p><div class="next-day-card"><div class="smallcap">明日计划 · ${DAY_NAMES[(new Date().getDay()+1)%7]}</div><strong>${tomorrow.label}</strong><p>${tomorrow.place}${tomorrow.items.length?` · ${tomorrow.items.length} 项动作`:' · 休息'}</p></div><button type="button" class="secondary-btn" style="width:100%;margin-top:17px" data-view="training">新建一条训练记录</button></section></div>`}
function field({key,label,value,type='number',step='1',unit='',full=false,placeholder='',min='0',hint=''}){const input=`<input class="input" id="f-${key}" name="${key}" type="${type}" ${type==='number'?`inputmode="decimal" step="${step}" min="${min}"`:''} value="${safe(value??'')}" placeholder="${safe(placeholder)}" autocomplete="off" />`;return `<div class="field ${full?'full':''}"><label for="f-${key}">${safe(label)}</label>${unit?`<div class="unitbox">${input}<span>${safe(unit)}</span></div>`:input}${hint?`<p class="hint">${safe(hint)}</p>`:''}</div>`}
function renderTypeFields(){
 let s='';
 if(draft.type==='strength')s=field({key:'exercise',label:'动作名称',value:draft.exercise,type:'text',full:true})+
  field({key:'sets',label:'完成组数',value:draft.sets,unit:'组',min:1})+
  field({key:'repsPerSet',label:'每组次数',value:draft.repsPerSet,unit:'次',min:1,hint:'默认20次/组；按每次3秒粗略估算动作时间'})+
  field({key:'loadKg',label:'器械重量（可选）',value:draft.loadKg,unit:'kg',step:0.5,hint:'只作为训练量记录，不直接计算热量'});
 else if(draft.type==='cardio')s=field({key:'exercise',label:'有氧项目',value:draft.exercise,type:'text',full:true})+
  field({key:'durationMin',label:'实际时长',value:draft.durationMin,unit:'分钟',step:0.5,min:.5,hint:'椭圆机轻量4.0 MET为工程假设'});
 else if(draft.type==='running')s=field({key:'exercise',label:'运动名称',value:'跑步',type:'text',full:true})+
  (draft.legacyRunning?field({key:'distanceKm',label:'旧记录原始距离',value:draft.distanceKm,unit:'km',step:0.01,min:0.01,hint:'沿用旧里程系数，非新版MET'}):
   field({key:'durationMin',label:'实际时长',value:draft.durationMin,unit:'分钟',step:1,min:1})+
   field({key:'speedKmh',label:'跑步机速度',value:draft.speedKmh,unit:'km/h',step:0.05,min:3,hint:'默认6.25km/h；6.0–6.3为4.8MET，6.4–6.5为5.5MET'})+
   '<div class="field full"><label for="f-gait">实际步态</label><select class="select" id="f-gait" name="gait"><option value="walk"'+(draft.gait!=='jog'?' selected':'')+'>快走（默认）</option><option value="jog"'+(draft.gait==='jog'?' selected':'')+'>慢跑（近似）</option></select></div>');
 else if(draft.type==='swimming')s=field({key:'exercise',label:'泳姿',value:draft.exercise,type:'text',full:true})+
  (draft.legacySwimming?field({key:'durationMin',label:'原记录时长',value:draft.durationMin,unit:'分钟',step:0.5,min:.5})+
   field({key:'distanceM',label:'原记录距离',value:draft.distanceM,unit:'米',step:1}):
   field({key:'laps',label:'圈数（每圈50米）',value:draft.laps,unit:'圈',min:1,hint:'默认20圈=1000米'})+
   field({key:'durationMin',label:'总时长（选填，含休息）',value:draft.durationMin,unit:'分钟',step:0.5,min:0,hint:'不填按每圈2.5分钟估算'})+
   field({key:'restMin',label:'其中休息分钟数（选填）',value:draft.restMin,unit:'分钟',step:0.5,min:0,hint:'填写后只算实际游动时间'}));
 else if(draft.type==='walking')s=field({key:'steps',label:'当天实际步数',value:draft.steps,unit:'步',min:1,hint:'没有实际距离和时长，按步幅假设粗略估算'});
 else if(draft.type==='hold')s=field({key:'exercise',label:'静态动作',value:draft.exercise,type:'text',full:true})+
  field({key:'sets',label:'完成组数',value:draft.sets,unit:'组',min:1})+
  field({key:'secondsPerSet',label:'每组保持时间',value:draft.secondsPerSet,unit:'秒',min:1});
 return s;
}
function renderTraining(){if(draft.id)return renderSimpleEdit();const plan=PLANS[new Date().getDay()];return `<div class="form-grid"><section class="card"><div class="section-title"><div><h2>${draft.id?'修改已保存记录':'添加训练'}</h2><p>所有计算均在当前设备中完成</p></div>${draft.id?'<button type="button" class="link-btn" data-action="reset-draft">取消编辑</button>':''}</div><div class="segmented" role="group" aria-label="选择运动类型">${CATEGORIES.map(([key,label])=>`<button type="button" class="segment ${draft.type===key?'active':''}" data-category="${key}" aria-pressed="${draft.type===key}">${label}</button>`).join('')}</div><form id="recordForm"><div class="fields">${renderTypeFields()}${field({key:'date',label:'训练日期',value:draft.date,type:'date',full:true})}</div><div class="form-actions"><button type="submit" class="primary-btn">${draft.id?'保存修改':'保存这条训练'}</button><button type="button" class="secondary-btn" data-action="reset-draft">清空</button></div></form></section>
 <div><section class="card preview-card"><span class="hero-label" style="color:#5d8b72">本次预计额外消耗</span><div class="preview-kcal" id="previewKcal">${calc(draft)??'—'}<small>kcal</small></div><p class="preview-line" id="previewLine">${safe(previewDescription(draft))}</p><div class="rule-list" id="previewRule">${safe(previewRule(draft))}</div></section><section class="card assist-card section-block"><div class="section-title"><div><h3>今天的计划</h3><p>${plan.label}</p></div></div>${plan.items.length?plan.items.map((item,i)=>`<div class="compact-plan"><div><div class="compact-plan-name">${safe(item.exercise)}</div><div class="compact-plan-sub">${safe(describePlanItem(item))}</div></div><button type="button" class="mini-btn" data-plan="${new Date().getDay()}-${i}">填入</button></div>`).join(''):'<p class="micro-note">今天是休息日，可以记录实际完成的其他活动。</p>'}</section></div></div>`}
function previewDescription(d){if(d.type==='strength')return (d.repsCount!==undefined?d.repsCount:(Number(d.sets)||0)*(Number(d.repsPerSet)||0))+'次 · 按3秒/次推算';if(d.type==='swimming')return d.legacySwimming?d.durationMin+'分钟（旧记录）':(Number(d.laps)||0)+'圈 · '+((Number(d.laps)||0)*50)+'米 · '+(Number(d.durationMin)>0?'按实际时长':'按50m/2.5min推算');if(d.type==='cardio')return (d.exercise||'有氧')+' · '+(d.durationMin||0)+'分钟';if(d.type==='running')return d.legacyRunning?(d.distanceKm||0)+'km（旧）':(d.durationMin||0)+'分钟 · '+(d.speedKmh||6.25)+'km/h';if(d.type==='walking')return (d.steps||0)+'步';if(d.type==='hold')return (d.sets||0)+'组 × '+(d.secondsPerSet||0)+'秒';return '';}
function previewRule(d){const m=calcMeta(d);if(!m)return '基于2024年成人MET标准估算额外活动热量';return '额外活动热量（净消耗） · '+(m.met===null?'步幅估算':m.met+' MET')+' · '+(m.confidence==='low'?'粗略估算':'标准估算')+(m.assumption?'；'+m.assumption:'')+'。非个体实测结果';}
function recordDescription(r){if(r.type==='walking')return (r.steps||0)+'步';if(r.type==='cardio')return (r.duration_min||0)+'分钟';if(r.type==='running')return Number(r.duration_min)>0?r.duration_min+'分钟'+(r.speedKmh?' · '+r.speedKmh+'km/h':''):(r.distance_km||0)+'km（旧记录）';if(r.type==='swimming')return Number(r.laps)>0?r.laps+'圈 · '+(r.distance_m||r.laps*50)+'米'+(r.duration_min?' · '+r.duration_min+'分钟':' · 时长推算'):(r.duration_min||0)+'分钟（旧记录）';if(r.type==='hold')return (r.sets||0)+'组 × '+(r.secondsPerSet||0)+'秒';if(r.type==='strength')return r.sets&&r.repsPerSet?r.sets+'组 × '+r.repsPerSet+'次 = '+r.reps+'次':(r.reps||0)+'次';return r.note||'运动记录';}
function recordName(r){return r.type==='walking'?'走路':(r.presetKey==='back'||r.exercise==='背部运动')?'臀桥及背部':r.exercise||r.stroke||r.note||prettyType(r.type)}

function historyRecordTime(r){
 if(!r.createdAt||r.original)return '';
 const d=new Date(r.createdAt);
 if(!Number.isFinite(d.getTime()))return '';
 const clock=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
 return '<time class="record-time" datetime="'+safe(d.toISOString())+'" title="'+safe(localDate(d)+' '+clock+' · 打卡记录时间')+'">'+clock+'</time>';
}
function historyRecordCard(r){
 const isSet=r.type==='strength'||r.type==='hold';
 const qty=isSet&&Number.isFinite(Number(r.sets))&&Number(r.sets)>0
  ?{main:String(r.sets),unit:'组'}:
  isSet&&Number(r.reps)>0
   ?{main:String(r.reps),unit:'次'}:
  r.type==='walking'?{main:String(r.steps||0),unit:'步'}:
  r.type==='running'?(Number(r.duration_min)>0?{main:String(r.duration_min),unit:'分钟'}:{main:String(r.distance_km||0),unit:'km（旧）'}):
  r.type==='swimming'&&Number(r.laps)>0?{main:String(r.laps),unit:'来回'}:
  (r.type==='cardio'||r.type==='swimming')?{main:String(r.duration_min||0),unit:'分钟'}:{main:'—',unit:''};
 const detail=isSet&&r.sets?
  (r.type==='strength'
   ?(Number(r.repsPerSet)>0?'每组 '+Number(r.repsPerSet)+' 次':'组数已记录')
   :(Number(r.secondsPerSet)>0?'每组 '+Number(r.secondsPerSet)+' 秒':'组数已记录'))
  :recordDescription(r);
 return '<div class="record-card"><div class="record-icon">'+icon(r.type==='strength'?'training':r.type==='hold'?'hold':r.type==='walking'?'walking':r.type==='swimming'?'swimming':'activity',18)+'</div>'+
 '<div class="record-meta"><strong>'+safe(recordName(r))+'</strong><small>'+safe(detail)+'</small></div>'+
 '<div class="record-metric"><div><strong>'+safe(qty.main)+'</strong><span>'+safe(qty.unit)+'</span></div>'+
 '<small class="record-energy">'+(Number(r.calories)||0)+' kcal'+'</small></div>'+
 historyRecordTime(r)+
 '<button type="button" class="record-action" data-edit="'+safe(r.id)+'" aria-label="编辑 '+safe(recordName(r))+'">编辑</button>'+
 '<button type="button" class="record-action danger" data-delete="'+safe(r.id)+'" aria-label="删除 '+safe(recordName(r))+'">删除</button></div>';
}

function parseWeightInput(raw){
 const value=String(raw??'').trim().replace(/[０-９]/g,c=>String(c.charCodeAt(0)-65296)).replace(/[．。，,]/g,'.');
 if(!/^\d{1,3}(?:\.\d{1,2})?$/.test(value))return null;
 const n=Number(value);return Number.isFinite(n)&&n>=1&&n<=500?n:null;
}
function weightStats(history,today){
 const days=Array.from({length:30},(_,i)=>localDate(addDays(dateFromISO(today),i-29)));
 const entries=days.map(date=>{const raw=history?.[date],n=typeof raw==='number'||typeof raw==='string'&&raw.trim()!==''?Number(raw):NaN;return {date,weight:Number.isFinite(n)&&n>=1&&n<=500?n:null}});
 const valid=entries.filter(p=>p.weight!==null);
 return {week:entries.slice(-7),count:valid.length,average:valid.length?valid.reduce((sum,p)=>sum+p.weight,0)/valid.length:null};
}
function formatWeightValue(n){return Number(n).toFixed(2).replace(/0$/,'');}
function recordedWeight(date){
 const value=Number(state.weightHistory?.[date]);
 return Number.isFinite(value)&&value>0&&value<=500?value:null;
}
function renderWeightEntryForm(date,hidden=false){
 const value=recordedWeight(date);
 return '<form class="weight-form weight-entry-form" data-weight-date="'+safe(date)+'" novalidate'+(hidden?' hidden':'')+'>'+
 '<label>体重</label><div class="weight-input"><input name="weight" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" aria-label="体重（公斤）" placeholder="例如 75.3" value="'+(value===null?'':safe(value))+'" required><span>kg</span></div>'+
 '<button type="submit">'+(value===null?'记录':'保存')+'</button>'+(hidden?'<button type="button" class="weight-cancel" data-weight-cancel>取消</button>':date===localDate()?'<button type="button" class="weight-cancel" data-weight-pause>暂无体重计</button>':'')+'</form>';
}
function renderHistoryWeight(date,allowMissing=false){
 const value=recordedWeight(date);
 if(value===null&&!allowMissing)return '';
 return '<div class="history-weight-entry"><div class="history-weight-line"><strong>体重</strong><span class="history-weight-value">'+(value===null?'未记录':formatWeightValue(value)+' kg')+'</span>'+
 '<button type="button" class="weight-edit-button" data-weight-edit aria-expanded="false">'+(value===null?'补录':'编辑')+'</button></div>'+renderWeightEntryForm(date,true)+'</div>';
}
function renderHistorySection(title,items,weightDates=[],dietDates=[],foodDates=[]){
 if(title!=='今日'&&!items.length&&!weightDates.length&&!dietDates.length&&!foodDates.length)return '';
 const sorted=[...items].sort((a,b)=>b.date.localeCompare(a.date)||String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
 const dates=[...new Set([...sorted.map(r=>r.date),...weightDates,...dietDates,...foodDates,...(title==='今日'?[localDate()]:[])])].sort((a,b)=>b.localeCompare(a));
 return '<section class="history-slice"><div class="history-slice-head"><strong>'+safe(title)+'</strong><span>'+items.length+' 项运动'+(weightDates.length?' · '+weightDates.length+' 条体重':'')+(dietDates.length?' · '+dietDates.length+' 条饮食':'')+'</span></div>'+
 dates.map(date=>'<div class="history-date-group">'+(title==='今日'?'':'<div class="history-date-label">'+safe(formatDate(date))+'</div>')+
 renderHistoryWeight(date)+renderHistoryFood(date)+sorted.filter(r=>r.date===date).map(historyRecordCard).join('')+renderHistoryDiet(date)+'</div>').join('')+'</section>';
}
function renderHistoryQuickAmount(q){
 const unit=q.unit;
 const options=quickOptions(q);
 const defaultValue=q.value>0&&options.includes(q.value)?q.value:0;
 return '<select id="historyQuickAmount" name="historyQuickAmount" aria-label="训练数量">'+
 '<option value="0"'+(defaultValue?'':' selected')+'>选择数量</option>'+options.map(n=>'<option value="'+n+'"'+(n===defaultValue?' selected':'')+'>'+n+unit+'</option>').join('')+
 '<option value="custom">其他</option></select>'+
 '<input id="historyQuickCustom" name="historyQuickCustom" type="number" inputmode="numeric" min="1" max="'+q.max+
 '" step="1" value="'+(q.value>0?q.value:'')+'" aria-label="自定义训练数量" disabled>';
}
function renderHistoryQuickForm(date){
 const q=QUICK_ITEMS[0];
 return '<form id="historyQuickForm" class="history-quick-form" data-history-date="'+date+'" novalidate>'+
 '<select id="historyQuickExercise" name="historyQuickExercise" aria-label="选择运动">'+
 QUICK_ITEMS.map(x=>'<option value="'+x.key+'">'+safe(x.name)+'</option>').join('')+'</select>'+
 '<span class="history-qty-wrap" id="historyQuickAmountWrap">'+renderHistoryQuickAmount(q)+'</span>'+
 '<button type="submit" class="history-quick-save">＋ 记录</button></form>';
}
function saveHistoryQuickForm(form){
 const date=historySelectedDate;
 if(!date||date!==form?.dataset.historyDate||date>localDate()||!/^\d{4}-\d{2}-\d{2}$/.test(date)){
  toast('训练日期无效');return false;
 }
 const q=QUICK_ITEMS.find(x=>x.key===form.querySelector('#historyQuickExercise')?.value);
 const selector=form.querySelector('#historyQuickAmount');
 const raw=selector?.value==='custom'?form.querySelector('#historyQuickCustom')?.value:selector?.value;
 const n=Number(raw);
 if(!q||raw===undefined||raw===''||!Number.isFinite(n)||n<=0||n>q.max||
   !Number.isInteger(n)){
  toast('请选择有效的运动数量');return false;
 }
 // One total for that calendar day, never append extra walking sessions.
 if(q.key==='steps')return saveDailySteps(n,date);
 const previous=state.records.slice();
 try{
  const draft=quickDraft(q,n);draft.date=date;
  const record=newRecord(draft);
  state.records.push(record);
  if(!persist()){state.records=previous;return false}
  render();toast('已记录 '+q.name+' · '+n+q.unit);return true;
 }catch(e){state.records=previous;toast(e.message||'保存失败');return false}
}


function renderHistory(){
 const today=localDate(),week=getWeekDates(),recs=state.records;
 if(historySelectedDate){
  const day=historySelectedDate,items=recs.filter(r=>r.date===day);
  return '<div class="history-compact"><div class="history-focus-head"><strong>'+safe(formatDate(day))+'</strong></div>'+
   renderHistoryWeight(day,true)+renderHistoryFood(day)+renderHistoryQuickForm(day)+
   (items.length||dietLogged(day)?'<section class="card history-unified">'+items.map(historyRecordCard).join('')+renderHistoryDiet(day)+'</section>':
    '<div class="history-inline-empty">'+(dayKind(day)==='rest'?'休息日':'暂无运动记录')+'</div>')+'</div>';
 }
 const weightDates=Object.keys(state.weightHistory||{}).filter(d=>d<=today&&recordedWeight(d)!==null);
 const dietDates=Object.keys(state.dietDiary||{}).filter(d=>d<=today&&dietLogged(d));
 const foodDates=[...new Set((state.foodRecords||[]).map(r=>r.date))].filter(d=>d<=today);
 const todayFood=foodDates.filter(d=>d===today),weekFood=foodDates.filter(d=>d!==today&&week.includes(d)),olderFood=foodDates.filter(d=>!week.includes(d));
 const todayDiet=dietDates.filter(d=>d===today),weekDiet=dietDates.filter(d=>d!==today&&week.includes(d)),olderDiet=dietDates.filter(d=>!week.includes(d));
 const todayItems=recs.filter(r=>r.date===today);
 const weekItems=recs.filter(r=>r.date!==today&&week.includes(r.date));
 const older=recs.filter(r=>!week.includes(r.date));
 const todayWeights=weightDates.filter(d=>d===today),weekWeights=weightDates.filter(d=>d!==today&&week.includes(d)),olderWeights=weightDates.filter(d=>!week.includes(d));
 return '<div class="history-compact">'+
  (true?'<section class="card history-unified">'+
    renderHistorySection('今日',todayItems,todayWeights,todayDiet,todayFood)+
    renderHistorySection('本周',weekItems,weekWeights,weekDiet,weekFood)+'</section>':
   '<div class="history-inline-empty">本周暂无记录</div>')+
  (older.length||olderWeights.length||olderDiet.length||olderFood.length?'<button type="button" class="history-expand" data-filter="'+(historyFilter==='all'?'week':'all')+'">'+
   (historyFilter==='all'?'收起更早记录':'更早记录 · '+older.length+' 项运动'+(olderWeights.length?' · '+olderWeights.length+' 条体重':'')+(olderDiet.length?' · '+olderDiet.length+' 条饮食':''))+'</button>'+
   (historyFilter==='all'?'<section class="card history-unified">'+renderHistorySection('更早记录',older,olderWeights,olderDiet,olderFood)+'</section>':''):'')+
  '</div>';
}

/* V5.11.0: Human-readable calorie setting basis. Never change the workout formulas. */
function ftRuleFixed(q){return ['steps','elliptical','running','wall-sit'].includes(q.key)}
function ftRuleBasis(q){return q.key==='steps'?1000:q.key==='swim'?1:q.key==='wall-sit'?60:q.type==='strength'?60:20}
function ftRuleExample(q){return q.key==='steps'?5000:q.key==='swim'?10:q.key==='wall-sit'?120:q.type==='strength'?120:40}
function ftRuleName(q,n,p){
 if(q.key==='wall-sit')return n+' 次';
 if(q.key==='swim')return n+' 来回（'+n*50+' 米）';
 return n.toLocaleString('zh-CN')+' '+q.unit;
}
function ftRuleRawKcal(q,p){
 const basis=ftRuleBasis(q);
 return q.type==='hold'?basis*p.perSet/60*p.rate:q.type==='walking'?basis/1000*p.rate:basis*p.rate;
}
function ftRuleNumber(n){return String(Number(Number(n).toPrecision(12)))}
function ftRuleRate(q,kcal,perSet){
 const denominator=q.type==='hold'?perSet/60:q.type==='walking'?ftRuleBasis(q)/1000:ftRuleBasis(q);
 return kcal/denominator;
}
function ftRuleRow(q){
 if(q.key==='wall-sit')return '<div class="ft-rule-row" data-exercise-config="wall-sit">'+
   '<div class="ft-rule-header"><div class="ft-rule-ident"><strong>靠墙及平板</strong><span>按次数录入；旧组数按15次/组显示累计</span></div><span class="ft-rule-kind">自定义固定标准</span></div>'+
   '<div class="ft-rule-equation"><span>靠墙及平板 60 次</span><div class="ft-rule-result"><strong>8</strong><span>kcal</span></div></div>'+
   '<div class="ft-rule-example">自定义记账标准，不代表实测热量；历史记录不重算</div></div>';
 const p=exerciseProfile(q),fixed=ftRuleFixed(q),kcal=ftRuleRawKcal(q,p),amount=ftRuleBasis(q);
 const note=q.key==='steps'?'按当前体重 '+Number(state.settings.weight||65)+' kg 估算':
   q.key==='elliptical'||q.key==='running'?'已确认的固定热量标准':
   q.key==='swim'?'每来回按 50 米计算':
   q.key==='wall-sit'?'60次按8kcal记账':
   q.type==='strength'?'60 次相当于 4 组 × 15 次（仅为换算示例）':'时长越长，热量按比例计算';
 const standard=ftRuleName(q,amount,p);
 const display=ftRuleNumber(kcal);
 const main=fixed
   ?'<div class="ft-rule-result"><strong>'+profileCalories(q,amount,p)+'</strong><span>kcal</span></div>'
   :'<label class="ft-rule-edit" for="ec-'+q.key+'-kcal"><input type="number" id="ec-'+q.key+'-kcal" data-rule-kcal data-original-kcal="'+display+'" min="0" max="1000000" step="any" inputmode="decimal" value="'+display+'" aria-label="'+safe(q.name)+'完成'+safe(standard)+'消耗的千卡"><span>kcal</span></label>';
 const time=q.type==='hold'
  ?'<label class="ft-rule-time" for="ec-'+q.key+'-perSet">每组时长<input type="number" id="ec-'+q.key+'-perSet" min="1" max="600" step="1" inputmode="numeric" value="'+p.perSet+'"><span>秒</span></label>'
  :'';
 return '<div class="ft-rule-row" data-exercise-config="'+q.key+'">'+
   '<div class="ft-rule-header"><div class="ft-rule-ident"><strong>'+safe(q.name)+'</strong><span>'+safe(note)+'</span></div>'+
   '<span class="ft-rule-kind">'+(fixed?'固定标准':'可修改')+'</span></div>'+
   time+
   '<div class="ft-rule-equation"><span>完成 <strong>'+safe(standard)+'</strong> 预计消耗</span>'+main+'</div>'+
   '<div class="ft-rule-example" data-exercise-est="'+q.key+'">举例：'+safe(ftRuleName(q,ftRuleExample(q),p))+
   ' ≈ '+profileCalories(q,ftRuleExample(q),p)+' kcal</div>'+
   '</div>';
}
function renderExerciseSettings(){
 const w=Number(state.settings.weight)||65;
 const examples=[
  ['蛙泳','20圈×50米，实际游动50分钟',Math.round(netEnergy(w,5.3,50))+' kcal','2024标准 5.3 MET'],
  ['跑步机快走','20分钟，速度6.25km/h，0%坡度',Math.round(netEnergy(w,4.8,20))+' kcal','2024标准 4.8 MET'],
  ['椭圆机轻量','20分钟',Math.round(netEnergy(w,4,20))+' kcal','4.0 MET 工程假设'],
  ['器械力量','20次，按3秒/次推算',Math.round(netEnergy(w,3.5,1))+' kcal','次数推算可信度低'],
  ['靠墙静蹲 / 平板支撑','新版60次=8kcal；历史组数与热量保留','自定义标准','网站记账值，并非实测热量'],
  ['步行','示例5000步',Math.round(5000*0.0007*w*0.5)+' kcal','假设步长0.7m（粗略）']
 ];
 return '<section class="card section-block ft-rules-panel"><div class="ft-rules-title"><h2>运动热量估算标准 · MET V2</h2>'+
  '<p>主统计为额外活动热量，公式：(MET−1) × 3.5 × 体重kg ÷ 200 × 运动分钟。</p></div>'+
  '<div class="ft-rule-groups">'+examples.map(r=>'<div class="ft-rule-row"><div class="ft-rule-header"><div class="ft-rule-ident"><strong>'+safe(r[0])+'</strong><span>'+safe(r[1])+'</span></div><span class="ft-rule-kind">'+safe(r[2])+'</span></div><div class="ft-rule-example">'+safe(r[3])+'</div></div>').join('')+'</div>'+
  '<div class="ft-rules-footer"><p>默认36岁、65kg。靠墙及平板按60次8kcal记账（旧组数按15次/组汇总）；其他项目参考MET及工程假设，不是实测。历史记录和原有卡路里不重算。</p>'+
  '<p>参考：2024 Adult Compendium of Physical Activities · pacompendium.com</p></div></section>';
}
function renderSettings(){
 return '<div class="ft-settings-layout">'+
 '<section class="card settings-card ft-settings-profile"><h2>个人参数</h2><div class="fields">'+
 field({key:'weight',label:'当前体重',value:state.settings.weight,unit:'kg',step:.1,min:1})+field({key:'age',label:'年龄',value:state.settings.age||36,unit:'岁',min:19})+
 field({key:'weeklyGoal',label:'每周消耗目标',value:state.settings.weeklyGoal,unit:'kcal',min:1})+
 '</div><button type="button" class="primary-btn" data-action="save-settings" style="margin-top:16px">保存个人参数</button></section>'+
 renderExerciseSettings()+
 '<section class="card settings-card ft-settings-backup"><h2>数据备份</h2>'+
 '<div class="data-safety-status">'+
 (storageReadIssue?'<strong class="data-safety-alert">'+safe(storageReadIssue)+'</strong>':
 state.records.length?'<span>本机已读取 '+state.records.length+' 条训练记录</span>':
 '<span>暂无历史记录。找回旧数据请检查原桌面图标或 Safari，勿清理网站数据。</span>')+
 (recoveryState()?.records.length?'<button type="button" class="secondary-btn" data-action="restore-snapshot">恢复本机快照（'+recoveryState().records.length+' 条）</button>':'')+
 (storageReadIssue?'<button type="button" class="secondary-btn" data-action="export-raw">导出原始内容</button>':'')+
 '</div><div class="settings-actions"><button type="button" class="primary-btn" data-action="export-json">导出 JSON</button>'+
 '<button type="button" class="secondary-btn" data-action="export-csv">导出 CSV</button>'+
 '<button type="button" class="secondary-btn" data-action="import-json">导入 JSON</button></div>'+
 '<div class="alert">仅保存在本机浏览器或桌面应用，不会上传服务器。清除网站数据或移除桌面应用可能丢失记录，请定期导出 JSON 备份。导入备份会覆盖当前记录。</div>'+
 '</section></div>';
}


function saveExerciseProfiles(){
 const next={...(state.settings.exerciseProfiles||{})};
 let changed=0;
 for(const q of QUICK_ITEMS){
  if(ftRuleFixed(q))continue;
  const card=document.querySelector('[data-exercise-config="'+q.key+'"]');
  const input=card?.querySelector('[data-rule-kcal]');
  if(!card||!input||input.value.trim()===''){toast('请填写「'+q.name+'」的预计消耗');return false}
  const kcal=Number(input.value),original=Number(input.dataset.originalKcal);
  const perSetInput=card.querySelector('[id$="-perSet"]');
  const p=exerciseProfile(q);
  const perSet=perSetInput?Number(perSetInput.value):p.perSet;
  if(!Number.isFinite(kcal)||kcal<0||kcal>1000000||
   (perSetInput&&(!Number.isInteger(perSet)||perSet<1||perSet>600))){
   toast('请检查「'+q.name+'」的数值');return false;
  }
  const caloriesChanged=kcal!==original;
  const timeChanged=!!perSetInput&&perSet!==p.perSet;
  if(!caloriesChanged&&!timeChanged)continue;
  const rate=caloriesChanged?ftRuleRate(q,kcal,perSet):p.rate;
  if(!Number.isFinite(rate)||rate<0||rate>10000){
   toast('「'+q.name+'」的热量超出可设置范围');return false;
  }
  if(q.key==='swim')next[q.key]={...(next[q.key]||{}),lapRate:rate};
  else if(perSetInput)next[q.key]={...(next[q.key]||{}),perSet,rate};
  else next[q.key]={...(next[q.key]||{}),rate};
  changed++;
 }
 if(!changed){toast('热量标准没有变化');return true}
 const previous=state.settings;
 state.settings={...previous,exerciseProfiles:next};
 if(!persist()){state.settings=previous;return false}
 render();toast('已保存 '+changed+' 项热量标准，之后新增的运动按新标准计算');return true;
}
function updateExercisePreview(card,source){
 const q=QUICK_ITEMS.find(item=>item.key===card?.dataset.exerciseConfig);
 if(!q||ftRuleFixed(q))return;
 const p=exerciseProfile(q);
 const input=card.querySelector('[data-rule-kcal]');
 const perSetInput=card.querySelector('[id$="-perSet"]');
 if(!input)return;
 const perSet=perSetInput?Number(perSetInput.value):p.perSet;
 if(perSetInput&&source===perSetInput&&Number.isInteger(perSet)&&perSet>=1&&perSet<=600){
  const lastAuto=input.dataset.lastAuto||input.dataset.originalKcal;
  if(Number(input.value)===Number(lastAuto)){
   const fresh=ftRuleNumber(ftRuleRawKcal(q,{...p,perSet}));
   input.value=fresh;
   input.dataset.lastAuto=fresh;
  }
 }
 const kcal=input.value.trim()===''?NaN:Number(input.value);
 const rate=ftRuleRate(q,kcal,perSet);
 const target=card.querySelector('[data-exercise-est]');
 if(!target)return;
 if(!Number.isFinite(kcal)||kcal<0||kcal>1000000||
  (perSetInput&&(!Number.isInteger(perSet)||perSet<1||perSet>600))||
  !Number.isFinite(rate)||rate<0||rate>10000){
  target.textContent='请填写有效的热量或时长';
  return;
 }
 const live={...p,perSet,rate};
 const basisLabel=card.querySelector('.ft-rule-equation>span strong');
 if(basisLabel)basisLabel.textContent=ftRuleName(q,ftRuleBasis(q),live);
 target.textContent='举例：'+ftRuleName(q,ftRuleExample(q),live)+' ≈ '+profileCalories(q,ftRuleExample(q),live)+' kcal';
}


/* Four H264 films, custom landscape viewer and verified bundled media. */
const FOLLOW_MEDIA_CACHE='fitness-follow-user-v536';
const followLocalUrls={1:null,2:null,3:null,4:null};
const FREESTYLE_CACHE='fitness-freestyle-media-v1';
const FREESTYLE_SIZE=10713399;
const FREESTYLE_SHA256='533ec9dbde12ede58d6069468fb4956871e45b3bb0f4f3d34843635465f790ac';
let freestyleLoadPromise=null;
async function verifyFreestyle(bytes){
 if(bytes.byteLength!==FREESTYLE_SIZE)throw Error('视频长度不匹配');
 if(globalThis.crypto?.subtle){
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
  if(hash!==FREESTYLE_SHA256)throw Error('视频校验失败');
 }
}
async function loadFreestyle(){
 if(followLocalUrls[3])return followLocalUrls[3];
 if(freestyleLoadPromise)return freestyleLoadPromise;
 freestyleLoadPromise=(async()=>{
  const key=new URL('./media/freestyle-v1.mp4',location.href).href;
  let cache,bytes;
  try{
   if('caches' in window){
    cache=await caches.open(FREESTYLE_CACHE);
    const saved=await cache.match(key);
    if(saved){bytes=await saved.arrayBuffer();try{await verifyFreestyle(bytes)}catch(e){bytes=null;await cache.delete(key)}}
   }
  }catch(e){bytes=null}
  if(!bytes){
   const parts=new Array(14);let finished=0;
   for(let i=0;i<14;i+=4){
    await Promise.all(Array.from({length:Math.min(4,14-i)},(_,k)=>i+k).map(async n=>{
     const path='./media/freestyle-v1/'+String(n).padStart(2,'0')+'.bin';
     const res=await fetch(path,{cache:'default'});
     if(!res.ok)throw Error('视频加载失败');
     const part=await res.arrayBuffer();
     if(part.byteLength!==(n===13?489783:786432))throw Error('视频分块不完整');
     parts[n]=new Uint8Array(part);finished++;
     followVideoStatus(3,'自由泳视频加载中 '+Math.round(finished/14*100)+'%');
    }));
   }
   const all=new Uint8Array(FREESTYLE_SIZE);let offset=0;
   for(const part of parts){all.set(part,offset);offset+=part.byteLength}
   bytes=all.buffer;await verifyFreestyle(bytes);
   if(cache)try{await cache.put(key,new Response(bytes,{headers:{'content-type':'video/mp4'}}))}catch(e){}
  }
  followLocalUrls[3]=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
  return followLocalUrls[3];
 })();
 try{return await freestyleLoadPromise}finally{freestyleLoadPromise=null}
}
async function followLoadFreestyle(){
 followVideoStatus(3,'正在加载自由泳视频…');
 try{const url=await loadFreestyle();if(view==='followalong')followUseUrl(3,url)}
 catch(e){followVideoStatus(3,'视频加载失败，点击播放重试');}
}
const PULLUP_CACHE='fitness-pullup-media-v1';
const PULLUP_SIZE=4709395;
const PULLUP_SHA256='0f58da8c0048205e025f863d80a6855ba12b426088eed77a78ef29523a0cf2bd';
let pullupLoadPromise=null;
async function verifyPullup(bytes){
 if(bytes.byteLength!==PULLUP_SIZE)throw Error('视频长度不匹配');
 if(globalThis.crypto?.subtle){
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
  if(hash!==PULLUP_SHA256)throw Error('视频校验失败');
 }
}
async function loadPullup(){
 if(followLocalUrls[4])return followLocalUrls[4];
 if(pullupLoadPromise)return pullupLoadPromise;
 pullupLoadPromise=(async()=>{
  const key=new URL('./media/pullup-v1.mp4',location.href).href;
  let cache,bytes;
  try{
   if('caches' in window){
    cache=await caches.open(PULLUP_CACHE);
    const saved=await cache.match(key);
    if(saved){bytes=await saved.arrayBuffer();try{await verifyPullup(bytes)}catch(e){bytes=null;await cache.delete(key)}}
   }
  }catch(e){bytes=null}
  if(!bytes){
   const parts=new Array(7);let finished=0;
   for(let i=0;i<7;i+=4){
    await Promise.all(Array.from({length:Math.min(4,7-i)},(_,k)=>i+k).map(async n=>{
     const path='./media/pullup-v1/'+String(n).padStart(2,'0')+'.bin';
     const res=await fetch(path,{cache:'default'});
     if(!res.ok)throw Error('视频加载失败');
     const part=await res.arrayBuffer();
     if(part.byteLength!==(n===6?389395:720000))throw Error('视频分块不完整');
     parts[n]=new Uint8Array(part);finished++;
     followVideoStatus(4,'自重引体视频加载中 '+Math.round(finished/7*100)+'%');
    }));
   }
   const all=new Uint8Array(PULLUP_SIZE);let offset=0;
   for(const part of parts){all.set(part,offset);offset+=part.byteLength}
   bytes=all.buffer;await verifyPullup(bytes);
   if(cache)try{await cache.put(key,new Response(bytes,{headers:{'content-type':'video/mp4'}}))}catch(e){}
  }
  followLocalUrls[4]=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
  return followLocalUrls[4];
 })();
 try{return await pullupLoadPromise}finally{pullupLoadPromise=null}
}
async function followLoadPullup(){
 followVideoStatus(4,'正在加载自重引体视频…');
 try{const url=await loadPullup();if(view==='followalong')followUseUrl(4,url)}
 catch(e){followVideoStatus(4,'视频加载失败，点击播放重试');}
}
let followWakeLock=null,followWakePending=false;
let followLandNum=0;


function formatFilmTime(seconds){
 const s=Math.max(0,Math.floor(Number.isFinite(seconds)?seconds:0));
 return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
}
function renderFollowalong(){
 function section(num,name,length){
  return '<div class="fa-video-block" data-follow-block="'+num+'">'+
   '<div class="fa-video-head"><h2>'+name+'</h2><small>'+length+'</small></div>'+ (num===1?'<div class="ritual-back-status" data-ritual-back-status role="status">'+(state.ritualBackDays?.[localDate()]?'今日背部已记录 +60次':'实际播放满 80% 自动记录背部 60 次')+'</div>':'')+
   '<div class="fa-player"><video id="fa-video-'+num+'" playsinline webkit-playsinline preload="metadata"'+
   (num>=3?'':' poster="'+(num===1?'./art/follow-poster-v543.webp?v=5.43.0':'./art/follow-poster-crunch-v537.webp?v=5.37.0')+'"')+
   ' aria-label="'+name+'"></video>'+
   '<div class="fa-video-state" id="fa-video-state-'+num+'" role="status" aria-live="polite">视频检查中…</div></div>'+
   '<div class="fa-video-controls" aria-label="'+name+'播放控制">'+
     '<button type="button" class="fa-play-btn" data-ritual-play="'+num+'" aria-label="播放 '+name+'">播放</button>'+
     '<span class="fa-elapsed" data-ritual-elapsed="'+num+'">00:00</span>'+
     '<input class="fa-seek" type="range" min="0" max="100" step=".1" value="0" data-ritual-seek="'+num+'" aria-label="'+name+'播放进度">'+
     '<span class="fa-duration" data-ritual-duration="'+num+'">'+length.split(' ')[0]+'</span>'+
     '<button type="button" class="fa-land-btn" data-ritual-landscape="'+num+'" aria-label="横屏全屏播放 '+name+'">横屏全屏</button>'+
   '</div>'+
   (num>=3?'':'<div class="fa-local-video-tools" id="fa-local-tools-'+num+'" hidden>'+
    '<button type="button" data-follow-import="'+num+'">选择本机 '+num+'.mp4</button>'+
    '<input type="file" hidden accept="video/mp4,.mp4" data-follow-file="'+num+'" aria-label="从本机选择视频"/>'+
   '</div>')+'</div>';
 }
 return '<div class="fa-page">'+
  '<header class="fa-hero"><h1 class="fa-hero-heading" aria-label="仪式训练">仪式训练</h1></header>'+
  '<section class="fa-player-sheet">'+
   section(1,'第一段 · 肩臂舒展','06:16')+
   section(2,'第二段 · 卷腹示范','03:08')+
   section(3,'第三段 · 自由泳','03:07')+
   section(4,'第四段 · 自重引体向上','00:57')+
  '</section></div>';
}
function followVideoStatus(num,msg){
 const node=document.getElementById('fa-video-state-'+num);
 if(node){node.hidden=!msg;if(msg)node.textContent=msg}
}
function followShowImport(num,show){
 const el=document.getElementById('fa-local-tools-'+num);
 if(el)el.hidden=!show;
}
function followUpdateMedia(num){
 const v=document.getElementById('fa-video-'+num);
 if(!v)return;
 const elapsed=document.querySelector('[data-ritual-elapsed="'+num+'"]');
 const duration=document.querySelector('[data-ritual-duration="'+num+'"]');
 const seek=document.querySelector('[data-ritual-seek="'+num+'"]');
 const play=document.querySelector('[data-ritual-play="'+num+'"]');
 if(elapsed)elapsed.textContent=formatFilmTime(v.currentTime);
 if(duration&&Number.isFinite(v.duration))duration.textContent=formatFilmTime(v.duration);
 if(seek&&Number.isFinite(v.duration)&&v.duration>0)seek.value=String(Math.max(0,Math.min(100,v.currentTime/v.duration*100)));
 if(play){
  play.textContent=v.paused?'播放':'暂停';
  play.setAttribute('aria-label',v.paused?'播放视频':'暂停视频');
 }
}
function followUseUrl(num,url){
 const video=document.getElementById('fa-video-'+num);
 if(!video)return;
 video.src=url;video.preload='metadata';video.load();
 followVideoStatus(num,'');followShowImport(num,false);
 followUpdateMedia(num);
}
async function followMediaCheck(num){
 if(view!=='followalong'||!document.getElementById('fa-video-'+num))return;
 if(num===3){await followLoadFreestyle();return}
 if(num===4){await followLoadPullup();return}
 const path='./media/'+num+'.mp4?v=5.43.0';
 // Always prefer the currently deployed film; old imported caches must not
 // override the user's new 1_优化.mp4 with the retired first film.
 try{
  const head=await fetch(path,{method:'HEAD',cache:'no-store'});
  const type=head.headers.get('content-type')||'';
  if(head.ok&&(type.includes('video/')||type.includes('application/octet-stream'))){
   if(document.getElementById('fa-video-'+num)&&view==='followalong')followUseUrl(num,path);
   return;
  }
 }catch(e){/* no network or unsupported HEAD */}
 if(followLocalUrls[num]){
  followUseUrl(num,followLocalUrls[num]);return;
 }
 if(num===2||num===3){
  // Optional local-import fallback for a video that could not be downloaded.
  try{
   if('caches' in window){
    const cache=await caches.open(FOLLOW_MEDIA_CACHE);
    const stored=await cache.match('./media/'+num+'.mp4',{ignoreSearch:true});
    if(stored?.ok){
     const blob=await stored.blob();
     if(blob.size){followLocalUrls[num]=URL.createObjectURL(blob);followUseUrl(num,followLocalUrls[num]);return}
    }
   }
  }catch(e){}
 }
 followVideoStatus(num,'视频暂时无法加载，可从本机选择 MP4');
 followShowImport(num,true);
}
function hydrateFollowVideo(){
 if(view!=='followalong')return;
 followMediaCheck(1);followMediaCheck(2);followMediaCheck(3);followMediaCheck(4);
}
function followHasPlayingVideo(){
 return view==='followalong'&&[1,2,3,4].some(i=>{
  const v=document.getElementById('fa-video-'+i);
  return v&&!v.paused&&!v.ended;
 });
}
function followWakeNeeded(){
 return view==='followalong'&&followHasPlayingVideo();
}
async function followAcquireWake(){
 if(!followWakeNeeded()||document.hidden||followWakePending)return;
 if(!navigator.wakeLock||typeof navigator.wakeLock.request!=='function')return;
 if(followWakeLock&&!followWakeLock.released)return;
 followWakePending=true;
 try{
  const lock=await navigator.wakeLock.request('screen');
  if(!followWakeNeeded()||document.hidden){await lock.release();return;}
  followWakeLock=lock;
  lock.addEventListener('release',()=>{
   if(followWakeLock===lock)followWakeLock=null;
   if(followWakeNeeded()&&!document.hidden)followAcquireWake();
  });
 }catch(e){/* iOS low-power mode or Safari may deny wake lock */}
 finally{followWakePending=false;}
}
function followReleaseWake(){
 const current=followWakeLock;followWakeLock=null;
 if(current&&!current.released)current.release().catch(()=>{});
}
function followEnterLandscape(num){
 if(view!=='followalong'||![1,2,3,4].includes(num))return;
 if(followLandNum&&followLandNum!==num)followExitLandscape();
 const block=document.querySelector('[data-follow-block="'+num+'"]');if(!block)return;
 followLandNum=num;
 document.body.classList.add('ritual-landscape');
 block.classList.add('is-landscape-fullscreen');
 const button=block.querySelector('[data-ritual-landscape]');
 if(button){button.textContent='退出全屏';button.setAttribute('aria-label','退出横屏全屏')}
 const v=document.getElementById('fa-video-'+num);
 if(v&&v.paused&&v.readyState>=1)v.play().catch(()=>{});
}
function followExitLandscape(){
 if(!followLandNum)return;
 const block=document.querySelector('[data-follow-block="'+followLandNum+'"]');
 if(block){
  block.classList.remove('is-landscape-fullscreen');
  const button=block.querySelector('[data-ritual-landscape]');
  if(button){button.textContent='横屏全屏';button.setAttribute('aria-label','横屏全屏播放视频')}
 }
 document.body.classList.remove('ritual-landscape');
 followLandNum=0;
}
function followTogglePlayback(num){
 const video=document.getElementById('fa-video-'+num);
 if(!video||!video.src){if(num===3){followLoadFreestyle();return}if(num===4){followLoadPullup();return}toast('视频尚未加载');return}
 if(video.paused){
  const result=video.play();
  if(result?.catch)result.catch(()=>toast('播放失败，请重试'));
 }else video.pause();
}
document.addEventListener('click',e=>{
 const play=e.target.closest('[data-ritual-play]');
 if(play){followTogglePlayback(Number(play.dataset.ritualPlay));return}
 const full=e.target.closest('[data-ritual-landscape]');
 if(full){
  const num=Number(full.dataset.ritualLandscape);
  if(followLandNum===num)followExitLandscape();
  else followEnterLandscape(num);
  return;
 }
 const importButton=e.target.closest('[data-follow-import]');
 if(importButton){
  document.querySelector('[data-follow-file="'+importButton.dataset.followImport+'"]')?.click();
 }
});
document.addEventListener('input',e=>{
 const seek=e.target.closest('[data-ritual-seek]');if(!seek)return;
 const v=document.getElementById('fa-video-'+seek.dataset.ritualSeek);
 if(v&&Number.isFinite(v.duration)&&v.duration>0)
  try{v.currentTime=Number(seek.value)*v.duration/100}catch(err){}
});
document.addEventListener('change',async e=>{
 const input=e.target.closest('[data-follow-file]');if(!input)return;
 const num=Number(input.dataset.followFile),file=input.files?.[0];
 if(!file||![1,2,3].includes(num))return;
 if(!(/\.mp4$/i.test(file.name)||file.type==='video/mp4')){toast('请选 MP4 视频');return}
 if(followLocalUrls[num])URL.revokeObjectURL(followLocalUrls[num]);
 followLocalUrls[num]=URL.createObjectURL(file);followUseUrl(num,followLocalUrls[num]);
 if(num===2||num===3)try{
  if('caches' in window){
   const cache=await caches.open(FOLLOW_MEDIA_CACHE);
   await cache.put('./media/'+num+'.mp4',new Response(file,{headers:{'content-type':'video/mp4'}}));
   if(num===3)toast('自由泳视频已保存到本机');
  }
 }catch(err){if(num===3)toast('本次可播放，但本机保存失败')}
 input.value='';
});
document.addEventListener('play',e=>{
 if(!e.target.matches?.('.fa-player video'))return;
 const current=e.target;
 document.querySelectorAll('.fa-player video').forEach(v=>{if(v!==current&&!v.paused)v.pause()});
 followUpdateMedia(Number(current.id.slice(-1)));
 followAcquireWake();
},true);
document.addEventListener('pause',e=>{
 if(!e.target.matches?.('.fa-player video'))return;
 followUpdateMedia(Number(e.target.id.slice(-1)));
 if(!followWakeNeeded())followReleaseWake();
},true);
/* Watching 80% of the first film awards one journal entry per local calendar day.
   Played ranges exclude skipped portions. */
function ritualFirstWatched(video){
 const duration=video.duration;
 if(!Number.isFinite(duration)||duration<=0)return false;
 let seconds=0;
 for(let i=0;i<video.played.length;i++){
  seconds+=Math.max(0,Math.min(duration,video.played.end(i))-Math.max(0,video.played.start(i)));
 }
 return seconds>=duration*0.8;
}
function ritualBackComplete(video){
 const day=localDate();
 if(state.ritualBackDays?.[day])return;
 if(!ritualFirstWatched(video))return;
 const q=QUICK_ITEMS.find(x=>x.key==='back');
 if(!q)return;
 const prior=state;
 try{
  const record=newRecord({...quickDraft(q,60),date:day});
  record.source='ritual-first-video';record.note='背部运动 60次（仪式第一段自动记录）';
  state={...state,records:[...state.records,record],ritualBackDays:{...(state.ritualBackDays||{}),[day]:true}};
  if(!persist()){state=prior;return}
  const node=document.querySelector('[data-ritual-back-status]');
  if(node)node.textContent='今日背部已记录 +60次';
  toast('第一段已播放 80%，臀桥及背部已新增 60 次');
 }catch(e){state=prior;toast(e.message||'自动记录失败')}
}
document.addEventListener('ended',e=>{
 if(!e.target.matches?.('.fa-player video'))return;
 followUpdateMedia(Number(e.target.id.slice(-1)));
 if(e.target.id==='fa-video-1')ritualBackComplete(e.target);
 if(!followWakeNeeded())followReleaseWake();
},true);
document.addEventListener('loadedmetadata',e=>{
 if(e.target.matches?.('.fa-player video'))followUpdateMedia(Number(e.target.id.slice(-1)));
},true);
document.addEventListener('timeupdate',e=>{
 if(!e.target.matches?.('.fa-player video'))return;
 followUpdateMedia(Number(e.target.id.slice(-1)));
 if(e.target.id==='fa-video-1')ritualBackComplete(e.target);
},true);
document.addEventListener('click',e=>{
 if(e.target.matches?.('.fa-player video'))followTogglePlayback(Number(e.target.id.slice(-1)));
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&followLandNum){e.preventDefault();followExitLandscape()}
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)followReleaseWake();
 else{
  if(followWakeNeeded())followAcquireWake();
 }
});
function switchView(v){if(view==='followalong'&&v!=='followalong'){followExitLandscape();followReleaseWake();}if(v==='steps')v='overview';if(!['overview','followalong','calendar','training','history','food','settings'].includes(v))return;statsDetail=null;wbOpenKey=null;wbCalorieDetailOpen=false;dietEditDate=null;if((view==='food'||view==='history')&&v!==view){foodDraft=null;foodRequest++;foodStatus='';}if(v==='food'&&view!=='food')foodDay=localDate();view=v;render();window.scrollTo({top:0,behavior:'instant'})}
function toast(message){let el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.remove('show'),2400)}
function pullForm(){const f=document.getElementById('recordForm');if(!f)return;for(const input of f.querySelectorAll('[name]'))draft[input.name]=input.value}
function updatePreview(){const k=document.getElementById('previewKcal'),desc=document.getElementById('previewLine'),rule=document.getElementById('previewRule');if(k)k.innerHTML=`${calc(draft)??'—'}<small>kcal</small>`;if(desc)desc.textContent=previewDescription(draft);if(rule)rule.textContent=previewRule(draft)}
function startPlan(day,index){const p=PLANS[day]?.items[index];if(!p)return;draft={...emptyDraft(p.type),...clone(p),id:null,date:localDate()};switchView('training');toast('已填入计划，核对实际完成量后保存')}
function startEdit(id){
 const r=state.records.find(x=>x.id===id);if(!r)return;
 draft={...emptyDraft(r.type),id:r.id,date:r.date};switchView('training');
}
function editOriginalChoice(r){
 const n=Number;
 const oldRun=r.type==='running'&&!(n(r.duration_min)>0)&&n(r.distance_km)>0;
 const oldSwim=r.type==='swimming'&&!(n(r.laps)>0);
 const matched=QUICK_ITEMS.find(q=>r.presetKey===q.key&&r.type===q.type)||QUICK_ITEMS.find(q=>wbMatches(q,r));
 if(matched&&!(matched.key==='wall-sit'&&r.type==='hold')&&!oldRun&&!oldSwim&&!(matched.key==='upper'&&r.presetKey!=='upper'&&r.exercise!==matched.exercise))return matched;
 const unit=oldRun?'km':oldSwim?'分钟':({strength:'次',hold:'组',walking:'步',running:'分钟',cardio:'分钟',swimming:'圈'}[r.type]||'次');
 return {key:'original',name:recordName(r)+(oldRun||oldSwim?'（旧记录）':''),type:r.type,exercise:r.exercise||r.stroke||recordName(r),unit,value:0,max:oldRun?200:unit==='次'?6000:unit==='步'?1000000:unit==='组'?100:unit==='圈'?300:480,oldRun,oldSwim};
}
function editQuantity(r,q){
 if(q.oldRun)return Number(r.distance_km)||0;
 if(q.oldSwim)return Number(r.duration_min)||0;
 return Number(q.type==='strength'?(Number(r.reps)||Number(r.sets)*Number(r.repsPerSet)):q.type==='hold'?r.sets:q.type==='walking'?r.steps:q.type==='swimming'?r.laps:r.duration_min)||0;
}
function editChoices(r){
 const original=editOriginalChoice(r);
 return {original,choices:original.key==='original'?[original,...QUICK_ITEMS]:QUICK_ITEMS};
}
function editAmountHTML(q,value){
 const options=[...new Set([...quickOptions(q),...(value>0?[value]:[])])].sort((a,b)=>a-b);
 return '<select id="editAmount" name="amount" aria-label="完成数量"><option value=""'+(value>0?'':' selected')+'>选择数量</option>'+
 options.map(n=>'<option value="'+n+'"'+(n===value?' selected':'')+'>'+n+q.unit+'</option>').join('')+'<option value="custom">其他</option></select>'+
 '<input id="editCustomAmount" name="customAmount" type="number" inputmode="'+(q.oldRun||q.oldSwim?'decimal':'numeric')+'" step="any" min="0" max="'+Math.max(q.max,value)+'" value="'+(value>0?value:'')+'" aria-label="自定义数量" hidden disabled>';
}
function renderSimpleEdit(){
 const r=state.records.find(x=>x.id===draft.id);if(!r)return '<p>记录不存在</p>';
 const {original,choices}=editChoices(r),value=editQuantity(r,original);
 return '<section class="simple-edit-card"><div class="simple-edit-head"><h2>编辑训练记录</h2><button type="button" class="simple-edit-cancel" data-simple-edit-cancel>取消</button></div>'+
 '<form id="simpleEditForm" novalidate><label for="editExercise">动作名称</label><select id="editExercise" name="exercise">'+choices.map(q=>'<option value="'+q.key+'"'+(q.key===original.key?' selected':'')+'>'+safe(q.name)+'</option>').join('')+'</select>'+
 '<label for="editAmount">完成数量</label><div id="editAmountWrap">'+editAmountHTML(original,value)+'</div>'+
 '<label for="editDate">训练日期</label><input id="editDate" name="date" type="date" value="'+safe(r.date)+'" max="'+localDate()+'">'+
 '<button class="simple-edit-save" type="submit">保存修改</button></form></section>';
}
function saveSimpleEdit(form){
 const r=state.records.find(x=>x.id===draft.id);if(!r){toast('记录不存在');return false}
 const {original,choices}=editChoices(r),q=choices.find(q=>q.key===form.querySelector('#editExercise')?.value);
 const date=form.querySelector('#editDate')?.value,selection=form.querySelector('#editAmount')?.value;
 const n=Number(selection==='custom'?form.querySelector('#editCustomAmount')?.value:selection);
 const same=q?.key===original.key,old=editQuantity(r,original);
 if(!q||!validRestDate(date)){toast('请选择有效训练日期和动作');return false}
 if(!(n>0)||!Number.isFinite(n)||n>Math.max(q.max,same?old:0)||(!q.oldRun&&!q.oldSwim&&!Number.isInteger(n)&&!(same&&n===old))){toast('请选择有效的完成数量');return false}
 if(q.type==='walking'&&state.records.some(x=>x.id!==r.id&&x.date===date&&x.type==='walking')){toast('该日已有步数记录，请先编辑该日步数');return false}
 const prior=state;
 try{
  let rec;
  if(same&&n===old)rec={...r,date};
  else{
   const d={...quickDraft(q,n),id:r.id,date,weightAtRecord:r.weightAtRecord||state.settings.weight};
   if(q.oldRun){d.legacyRunning=true;d.distanceKm=n;d.legacyRunningRate=(Number(r.calories)||0)/old}
   if(q.oldSwim){d.legacySwimming=true;d.durationMin=n;d.distanceM=r.distance_m??'';d.restMin=0}
   if(same&&r.type==='hold'&&Number(r.secondsPerSet)>0){d.secondsPerSet=r.secondsPerSet;d.exercise=r.exercise||q.exercise}
   if(same&&r.type==='running'&&!q.oldRun){d.speedKmh=r.speedKmh||6.25;d.gait=r.gait||'walk'}
   if(q.key==='original')delete d.presetKey;
   rec=newRecord(d);
  }
  const records=state.records.map(x=>x.id===r.id?rec:x),diary={...(state.stepDiary||{})};
  if(r.type==='walking'&&(rec.type!=='walking'||r.date!==rec.date)){
   const remaining=records.filter(x=>x.date===r.date&&x.type==='walking').sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')))[0];
   if(remaining)diary[r.date]={total:Number(remaining.steps)||0};else delete diary[r.date];
  }
  if(rec.type==='walking')diary[rec.date]={total:rec.steps};
  state={...state,records,stepDiary:diary};
  if(!persist()){state=prior;return false}
  if(historySelectedDate)historySelectedDate=date;
  draft=emptyDraft('strength');switchView('history');toast('记录修改已保存');return true;
 }catch(e){state=prior;toast(e.message||'保存失败');return false}
}
function saveSettings(){const w=Number(document.getElementById('f-weight')?.value),g=Number(document.getElementById('f-weeklyGoal')?.value),age=Number(document.getElementById('f-age')?.value);if(!Number.isFinite(w)||w<=0||w>500||!Number.isFinite(g)||g<1||g>1e7||!Number.isInteger(age)||age<19||age>59){toast('请填写有效体重、年龄和目标');return}const prior=state.settings;state.settings={...prior,weight:w,age,weeklyGoal:Math.round(g)};if(!persist()){state.settings=prior;return}render();toast('已保存；历史记录不重算')}
function exportFile(textContent,fileName,mime){const a=document.createElement('a'),blob=new Blob([textContent],{type:mime});const url=URL.createObjectURL(blob);a.href=url;a.download=fileName;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function exportRawFitnessData(){try{const raw=localStorage.getItem(STORAGE_KEY);if(!raw){toast('没有原始内容可导出');return}exportFile(raw,`健身记录-原始保护-${localDate()}.txt`,'text/plain;charset=utf-8');toast('原始内容已导出')}catch(e){toast('原始内容读取失败')}}
function exportJSON(){exportFile(JSON.stringify({...state,restDays:[...restDays].sort(),exportedAt:new Date().toISOString()},null,2),`运动手账-备份-${localDate()}.json`,'application/json;charset=utf-8');toast('JSON 备份已导出')}
function exportCSV(){const headers=['日期','类型','项目','组数','每组次数','总次数','时长(分钟)','每组秒数','步数','距离(米)','重量(kg)','估算千卡','游泳来回数','跑步距离(km)'];const cell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';const lines=state.records.map(r=>[r.date,prettyType(r.type),recordName(r),r.sets,r.repsPerSet,r.reps,r.duration_min,r.secondsPerSet,r.steps,r.distance_m,r.loadKg,r.calories,r.laps,r.distance_km].map(cell).join(','));exportFile('\ufeff'+headers.map(cell).join(',')+'\r\n'+lines.join('\r\n'),`运动手账-记录-${localDate()}.csv`,'text/csv;charset=utf-8');toast('CSV 已导出')}
function importJSONFile(file){if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const v=JSON.parse(String(reader.result));const records=Array.isArray(v)?v:v.records;if(!Array.isArray(records))throw new Error('JSON 中找不到记录数组');const clean=records.map((r,i)=>{if(typeof r!=='object'||!r||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!['walking','cardio','running','swimming','strength','situps','hold'].includes(r.type)||!Number.isFinite(Number(r.calories))||Number(r.calories)<0)throw new Error(`第 ${i+1} 条记录无效`);let type=r.type==='situps'?'strength':r.type;return {...r,type,exercise:r.type==='situps'?'仰卧起坐':r.exercise,id:typeof r.id==='string'&&r.id?r.id:uid(),calories:Number(r.calories),createdAt:r.createdAt||r.date+'T09:00:00'}});if(!confirm(`这份文件包含 ${clean.length} 条记录。确定覆盖当前 ${state.records.length} 条记录吗？`))return;const settings=v.settings&&typeof v.settings==='object'?{...state.settings,...v.settings,weight:Number(v.settings.weight)||state.settings.weight,weeklyGoal:Number(v.settings.weeklyGoal)||state.settings.weeklyGoal}:state.settings;const beforeImport=state,readBlock=storageReadIssue; if(readBlock&&!archivePriorFitnessData(localStorage.getItem(STORAGE_KEY))){throw new Error('原始内容无法保护，已取消导入')};storageReadIssue='';state={version:1,records:clean,settings,stepDiary:Object.prototype.hasOwnProperty.call(v,'stepDiary')?cleanStepDiary(v.stepDiary):state.stepDiary,weightHistory:Object.prototype.hasOwnProperty.call(v,'weightHistory')?cleanWeightHistory(v.weightHistory):state.weightHistory,eatingWindows:Object.prototype.hasOwnProperty.call(v,'eatingWindows')?cleanEatingWindows(v.eatingWindows):state.eatingWindows,dietDiary:Object.prototype.hasOwnProperty.call(v,'dietDiary')?cleanDietDiary(v.dietDiary):state.dietDiary,foodRecords:Object.prototype.hasOwnProperty.call(v,'foodRecords')?cleanFoodRecords(v.foodRecords):state.foodRecords,ritualBackDays:cleanRitualBackDays(v.ritualBackDays),zenDays:Object.prototype.hasOwnProperty.call(v,'zenDays')?cleanRitualBackDays(v.zenDays):state.zenDays,zenUntil:Object.prototype.hasOwnProperty.call(v,'zenUntil')?cleanZenUntil(v.zenUntil):state.zenUntil,gymVisits:Object.prototype.hasOwnProperty.call(v,'gymVisits')?cleanGymVisits(v.gymVisits):state.gymVisits};if(!persist()){state=beforeImport;storageReadIssue=readBlock;throw new Error('记录未写入，请勿删除原始备份')};if(Array.isArray(v.restDays)){const loadedRestDays=new Set(v.restDays.filter(validRestDate));if(persistRestDays(loadedRestDays))restDays=loadedRestDays;}view='overview';render();toast(`成功导入 ${clean.length} 条记录`)}catch(e){alert('导入失败：'+e.message)}};reader.readAsText(file,'utf-8')}

const QUICK_ITEMS=[
 {key:'elliptical',name:'椭圆机',unit:'分钟',value:20,step:20,max:480,type:'cardio',exercise:'椭圆机',note:'轻量·每次20分钟',iconName:'activity'},
 {key:'upper',name:'拉背与划船 / 飞鸟与引体',unit:'次',value:60,step:20,max:6000,type:'strength',exercise:'拉背与划船 / 飞鸟与引体',note:'合计次数',iconName:'training'},
 {key:'wall-sit',name:'靠墙及平板',unit:'次',value:60,step:20,max:6000,type:'strength',exercise:'靠墙及平板',note:'60次 · 8kcal（记账标准）',iconName:'hold'},
 {key:'situps',name:'仰卧起坐',unit:'次',value:60,step:20,max:6000,type:'strength',exercise:'仰卧起坐',note:'默认4组×15次',iconName:'training'},
 {key:'dumbbell',name:'哑铃',unit:'次',value:60,step:20,max:6000,type:'strength',exercise:'哑铃',note:'默认4组×15次',iconName:'training'},
 {key:'back',name:'臀桥及背部',unit:'次',value:60,step:20,max:6000,type:'strength',exercise:'背部运动',note:'默认4组×15次',iconName:'training'},
 {key:'bike',name:'自行车',unit:'分钟',value:20,step:20,max:480,type:'cardio',exercise:'自行车',note:'休闲骑行',iconName:'activity'},
 {key:'running',name:'跑步',unit:'分钟',value:20,step:20,max:480,type:'running',exercise:'跑步',note:'默认6.25km/h，按快走',iconName:'running'},
 {key:'steps',name:'走路',unit:'步',value:2000,step:1000,max:100000,type:'walking',exercise:'走路',note:'记录当天总步数',iconName:'walking'},
 {key:'swim',name:'蛙泳',unit:'圈',value:20,step:1,max:300,type:'swimming',exercise:'蛙泳',note:'每圈50m，20圈约50分钟',iconName:'swimming'}
];
function defaultExerciseProfile(q){
 const w=Number(state.settings.weight)||65,min=met=>netEnergy(w,met,1);
 if(q.key==='wall-sit')return {perSet:15,rate:8/60};
 if(q.type==='strength')return {perSet:20,rate:min(q.key==='situps'?2.8:q.key==='back'?3.0:3.5)*3/60};
 if(q.type==='hold')return {perSet:30,rate:4};
 if(q.key==='elliptical')return {rate:min(4)};
 if(q.key==='running')return {rate:min(4.8)};
 if(q.key==='swim')return {rate:min(5.3)*2.5};
 if(q.type==='walking')return {rate:0.0007*w*0.5*1000};
 return {rate:min(3.5)};
}
function exerciseProfile(q){return defaultExerciseProfile(q)}
function profileCalories(q,n,p=exerciseProfile(q)){
 if(q.type==='hold')return Math.round(n*p.perSet/60*p.rate);
 if(q.type==='walking')return Math.round(n/1000*p.rate);
 return Math.round(n*p.rate);
}
function readQuickValues(){
 // Only the card defaults change. Do not touch existing workout records, settings,
 // or old quick-entry preferences in the user's browser storage.
 return Object.fromEntries(QUICK_ITEMS.map(q=>[q.key,q.value]));
}
const quickValues=readQuickValues();
function quickDraft(q,n){
 const d=emptyDraft(q.type),p=exerciseProfile(q);
 d.date=localDate();d.type=q.type;d.exercise=q.exercise;d.presetKey=q.key;
 if(q.type==='strength'){d.repsCount=n;d.sets='';d.repsPerSet=p.perSet;d.loadKg=''}
 else if(q.type==='swimming'){d.laps=n;d.durationMin='';d.distanceM=n*50;d.legacySwimming=false;}
 else if(q.type==='cardio')d.durationMin=n;
 else if(q.type==='running')d.durationMin=n;
 else if(q.type==='walking')d.steps=n;
 else if(q.type==='hold'){d.sets=n;d.secondsPerSet=p.perSet}
 return d;
}
function quickCalories(q,n,extra){return calc({...quickDraft(q,n),...(extra||{})})??0}


function stepInt(v){const n=Number(v);return Number.isInteger(n)&&n>=0&&n<=1000000?n:null}
function cleanStepDiary(raw){
 // Preserve numeric daily totals only. Interval deductions are discontinued.
 const out={};
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 for(const [date,entry] of Object.entries(raw)){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!entry||typeof entry!=='object')continue;
  const total=stepInt(entry.total);
  if(total!==null)out[date]={total};
 }
 return out;
}
function saveDailySteps(total,date=localDate()){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>localDate()||
   !Number.isInteger(total)||total<=0||total>1000000){
  toast('请输入有效的当天总步数');return false;
 }
 const prior=state;
 try{
  const existingRecords=state.records.filter(r=>r.date===date&&r.type==='walking');
  const latest=existingRecords.slice().sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')))[0];
  const q=QUICK_ITEMS.find(x=>x.key==='steps');
  const rec=newRecord({...quickDraft(q,total),id:latest?.id||null,date});
  rec.note='步数 '+total+' 步';
  if(existingRecords.length>1){
   const key='fitness_step_records_before_total_v3_6_'+date;
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
     date,records:existingRecords,stepDiary:state.stepDiary?.[date]||null,savedAt:new Date().toISOString()
   }));
  }
  state={...state,
   records:state.records.filter(r=>!(r.date===date&&r.type==='walking')).concat([rec]),
   stepDiary:{...(state.stepDiary||{}),[date]:{total}}};
  if(!persist()){state=prior;return false}
  wbOpenKey=null;render();
  toast(date+' 步数已更新：'+total.toLocaleString('zh-CN')+' 步');
  return true;
 }catch(e){state=prior;toast(e.message||'步数保存失败');return false}
}
const REST_DAYS_KEY='hermes_fitness_rest_days_v1';
function validRestDate(v){
 if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
 const d=dateFromISO(v);
 return !Number.isNaN(d.getTime())&&localDate(d)===v&&v<=localDate();
}
function readRestDays(){
 try{const a=JSON.parse(localStorage.getItem(REST_DAYS_KEY)||'[]');if(Array.isArray(a))return new Set(a.filter(validRestDate))}catch(e){}
 return new Set();
}
let restDays=readRestDays();
let calendarWindowEnd=localDate();
let calendarSelected=localDate();
function persistRestDays(next){
 try{localStorage.setItem(REST_DAYS_KEY,JSON.stringify([...next].sort()));return true}
 catch(e){toast('休息打卡保存失败：请检查浏览器存储');return false}
}
function dayKind(date){return recordsOfDate(date).length?'workout':restDays.has(date)?'rest':'none'}
function streakCount(){
 let d=dateFromISO(localDate());
 if(dayKind(localDate(d))==='none')d=addDays(d,-1);
 let count=0;
 while(count<3650&&dayKind(localDate(d))!=='none'){count++;d=addDays(d,-1)}
 return count;
}
function toggleRestDay(){
 const today=localDate();
 if(recordsOfDate(today).length){toast('今天已有训练记录，已自动打卡');return}
 const next=new Set(restDays),existing=next.has(today);
 if(existing)next.delete(today);else next.add(today);
 if(persistRestDays(next)){restDays=next;render();toast(existing?'已撤销今日休息打卡':'今日休息打卡成功（0 kcal）')}
}
function renderRestButton(){
 const today=localDate(),type=dayKind(today);
 if(type==='workout')return '<button type="button" class="rest-check-button" disabled>今日训练已打卡 ✓</button>';
 return '<button type="button" class="rest-check-button" data-rest-toggle="today">'+(type==='rest'?'撤销休息打卡':'今日休息打卡')+'</button>';
}
function renderCheckinStrip(){
 const week=getWeekDates(),streak=streakCount(),today=localDate();
 const active=week.filter(d=>dayKind(d)!=='none').length;
 return '<section class="checkin-strip" aria-label="本周打卡状态"><div class="checkin-strip-header"><strong>本周打卡 · '+active+'/7 天</strong><span class="checkin-calendar-label">本周</span></div>'+
 '<div class="checkin-week">'+week.map(d=>{
  const type=dayKind(d),num=Number(d.slice(-2)),day=dateFromISO(d);
  return '<div class="checkin-day '+type+(d===today?' today':'')+'"><span class="weekday">周'+['日','一','二','三','四','五','六'][day.getDay()]+'</span><span class="day-circle">'+num+'</span><span class="day-signal">'+(type==='workout'?'训练':type==='rest'?'休息':'—')+'</span></div>';
 }).join('')+'</div><div class="checkin-footer"><span>连续打卡 '+streak+' 天 · 运动自动计入打卡</span>'+renderRestButton()+'</div></section>';
}



function windowStreak(days){
 let i=days.length-1;if(i>=0&&dayKind(days[i])==='none')i--;
 let count=0;while(i>=0&&dayKind(days[i])!=='none'){count++;i--}return count;
}
const BMI_HEIGHT_METRES=1.67;
function renderBmiStatus(weight){
 if(weight===null)return '<span class="calendar-bmi">今日未称重</span>';
 const bmi=weight/(BMI_HEIGHT_METRES**2);
 const [category,label]=bmi<18.5?['low','偏低']:bmi<24?['normal','正常']:bmi<28?['overweight','超重']:['obese','肥胖'];
 const rounded=Number(bmi.toFixed(1));
 const value=[18.5,24,28].some(limit=>bmi<limit&&rounded===limit)?(Math.floor(bmi*100)/100).toFixed(2):bmi.toFixed(1);
 return '<span class="calendar-bmi" title="按今日实测体重和167厘米身高计算">BMI '+value+' <strong class="bmi-'+category+'">'+label+'</strong></span>';
}
function renderWeightTracker(){
 const today=localDate(),todayWeight=recordedWeight(today),stats=weightStats(state.weightHistory,today);
 const hasTodayWeight=todayWeight!==null;
 const week=stats.week,recent=week.filter(p=>p.weight!==null);
 let chart='<p class="weight-empty">本周暂无称重，缺测日期留空。</p>';
 if(recent.length){
  const values=recent.map(p=>p.weight),low=Math.min(...values),high=Math.max(...values);
  const pad=Math.max(.20,(high-low)*.2),min=low-pad,max=high+pad;
  const pts=week.map((p,i)=>({...p,x:26+i*248/6,y:p.weight===null?null:17+(max-p.weight)/(max-min)*40}));
  const lines=pts.slice(1).map((p,i)=>p.y!==null&&pts[i].y!==null?'<line x1="'+pts[i].x.toFixed(1)+'" y1="'+pts[i].y.toFixed(1)+'" x2="'+p.x.toFixed(1)+'" y2="'+p.y.toFixed(1)+'" stroke="#a42e21" stroke-width="2.8" stroke-linecap="round"/>':'').join('');
  const measured=pts.filter(p=>p.y!==null);
  const dots=measured.map(p=>'<circle cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="3.8" fill="'+(p.date===today?'#557a4b':'#a42e21')+'" stroke="#fff0c5" stroke-width="1.6"><title>'+p.date+' '+formatWeightValue(p.weight)+' kg</title></circle>').join('');
  const valuesText=measured.map(p=>'<span aria-hidden="true" style="position:absolute;left:'+(p.x/300*100).toFixed(3)+'%;top:'+(Math.max(11,p.y-8)/68*100).toFixed(3)+'%;transform:translate(-50%,-85%);font-size:12px;line-height:1;font-weight:850;font-variant-numeric:tabular-nums;color:#78251d;white-space:nowrap;pointer-events:none">'+formatWeightValue(p.weight)+'</span>').join('');
  chart='<div class="weight-chart"><div style="position:relative"><svg viewBox="0 0 300 68" preserveAspectRatio="none" role="img" aria-label="最近7天真实体重记录，共'+recent.length+'天">'+
    '<path d="M16 28H284 M16 55H284" stroke="#bb9260" stroke-width=".7" stroke-dasharray="3 4" opacity=".6"/>'+lines+dots+'</svg>'+valuesText+'</div>'+
    '<div class="weight-chart-labels"><span>'+formatDate(week[0].date)+'</span><span>'+formatDate(today)+'</span></div></div>';
 }
 const status='30日实测均值 '+(stats.average===null?'—':stats.average.toFixed(2))+' kg';
 const trend='<div class="weight-trend-top"><strong>最近7天体重</strong><span>'+status+'</span></div>';
 return '<section class="weight-board weight-edit-scope'+(startupWeightPending&&!hasTodayWeight?' weight-startup':'')+'" aria-label="体重跟踪"><div class="weight-header"><h2><button type="button" class="stats-inline-link" data-stats-open="weight">体重跟踪 ›</button></h2>'+
  renderBmiStatus(todayWeight)+'</div>'+
  (hasTodayWeight?'':renderWeightEntryForm(today))+trend+chart+'</section>';
}
function saveWeightEntry(form){
 const date=form.dataset.weightDate,value=parseWeightInput(form.elements.weight.value);
 if(!validRestDate(date)||value===null){toast('请输入有效体重（kg，最多两位小数）');form.elements.weight.focus();return false}
 const prior=state,existed=recordedWeight(date)!==null;
 state={...state,settings:date===localDate()?{...state.settings,weight:value,weightPromptPaused:false}:state.settings,weightHistory:{...state.weightHistory,[date]:value}};
 if(!persist()){state=prior;return false}
 try{
  const saved=parsedFitnessState(localStorage.getItem(STORAGE_KEY));
  if(!saved||Number(saved.weightHistory?.[date])!==value||(date===localDate()&&Number(saved.settings?.weight)!==value)){state=prior;toast('体重保存核验未通过，请重新打开确认');return false}
 }catch(e){state=prior;toast('无法核验本地记录，请重新打开确认');return false}
 if(startupWeightPending&&view==='calendar'&&date===localDate()){startupWeightPending=false;switchView('overview');}
 else {if(date===localDate())startupWeightPending=false;render();}
 toast(formatDate(date)+' 体重'+(existed?'已修改':'已记录')+' '+formatWeightValue(value)+' kg');return true;
}
/* V5.11.0: Thirty consecutive dates, no padding blanks, clear month boundaries. */
function isGymTrainingRecord(r){
 const type=String(r.type||'');
 const exercise=String(r.exercise||r.stroke||'').trim();
 const preset=String(r.presetKey||'');
 if(type==='running'||type==='swimming')return true;
 if(type==='cardio')return !/^(自行车|骑行|户外骑行)$/.test(exercise);
 if(type==='strength'){
  if(['upper','lat','row','fly'].includes(preset))return true;
  return isUpperMergedRecord(r)||/推胸|腿举|腿屈伸|蝴蝶机|夹胸/.test(exercise);
 }
 return false;
}
// Seven-day cardio distribution. Read only; never modify historical records.
function weeklyCardioStats(records,end){
 const dates=Array.from({length:7},(_,i)=>localDate(addDays(dateFromISO(end),i-6)));
 return cardioStats(records,dates);
}
function cardioStats(records,dates){
 const p=v=>Number.isFinite(Number(v))&&Number(v)>0?Number(v):0;
 const name=r=>String(r.exercise||r.stroke||'');
 const run=r=>r.type==='running'||(r.type==='cardio'&&(r.presetKey==='running'||/跑步/.test(name(r))));
 const ell=r=>r.type==='cardio'&&(r.presetKey==='elliptical'||/椭圆机/.test(name(r)));
 const swim=r=>r.type==='swimming';
 const defs=[{label:'跑步机',unit:'轮',match:run,quantity:r=>p(r.duration_min)/20},{label:'椭圆机',unit:'轮',match:ell,quantity:r=>p(r.duration_min)/20},{label:'游泳',unit:'轮',match:swim,quantity:r=>(p(r.laps)||p(r.distance_m)/50)*3/20}];
 const rows=defs.map(d=>{
  const cells=dates.map(date=>{
   const rs=records.filter(r=>r.date===date&&d.match(r));
   return {value:rs.reduce((n,r)=>n+d.quantity(r),0),minutes:rs.reduce((n,r)=>n+(p(r.duration_min)||(r.type==='swimming'?(p(r.laps)||p(r.distance_m)/50)*2.5:0)),0),partial:rs.some(r=>!d.quantity(r))};
  });
  return {label:d.label,unit:d.unit,cells,total:cells.reduce((n,c)=>n+c.value,0),partial:cells.some(c=>c.partial)};
 });
 return {dates,rows};
}
function renderWeeklyTrainingStats(end){
 const w=weeklyCardioStats(state.records,end),today=localDate();
 const fmt=n=>Number(n.toFixed(2)).toLocaleString('zh-CN',{maximumFractionDigits:2});
 const short=d=>Number(d.slice(5,7))+'.'+Number(d.slice(8));
 const head=w.dates.map(d=>'<th scope="col" class="'+(d===today?'is-today':'')+'" title="'+safe(d)+'">'+(d.slice(8)==='01'?short(d):Number(d.slice(8)))+'</th>').join('');
 const body=w.rows.map((r,i)=>'<tr class="cardio-kind-'+i+'"><th scope="row">'+r.label+'</th>'+r.cells.map(c=>'<td class="'+(c.value?'has-value':'')+(c.partial?' is-partial':'')+'" title="'+safe((c.value?fmt(c.value)+r.unit:'无可统计数量')+(c.partial?' · 部分旧记录缺少数量':''))+'">'+(c.value?fmt(c.value):c.partial?'?':'—')+(c.value&&c.partial?'*':'')+'</td>').join('')+'<td class="cardio-total">'+fmt(r.total)+r.unit+(r.partial?'*':'')+'</td></tr>').join('');
 return '<section class="weight-board week-training" aria-label="七天有氧分布"><div class="weight-header"><h2><button type="button" class="stats-inline-link" data-stats-open="cardio">7天有氧分布 ›</button></h2><span>'+short(w.dates[0])+'—'+short(end)+'</span></div>'+
 '<table class="week-cardio-table"><thead><tr><th scope="col">项目</th>'+head+'<th scope="col">合计</th></tr></thead><tbody>'+body+'</tbody></table>'+
 '<p class="week-training-note">跑步机、椭圆机20分钟/轮 · 游泳20圈/3轮'+(w.rows.some(r=>r.partial)?' · *旧记录不全':'')+'</p></section>';
}
function renderCalendar(){
 const today=localDate();
 const end=calendarWindowEnd>today?today:calendarWindowEnd;
 const start=localDate(addDays(dateFromISO(end),-20));
 const days=Array.from({length:21},(_,i)=>localDate(addDays(dateFromISO(start),i)));
 const recordsByDate=new Map();
 for(const r of state.records){
  if(r.date<start||r.date>end)continue;
  const entry=recordsByDate.get(r.date)||{count:0,kcal:0};
  entry.count++;
  entry.kcal+=Number(r.calories)||0;
  recordsByDate.set(r.date,entry);
 }
 const monthGroups=[];
 for(const date of days){
  const key=date.slice(0,7);
  const last=monthGroups[monthGroups.length-1];
  if(last&&last.key===key)last.count++;
  else monthGroups.push({key,month:Number(key.slice(5,7)),count:1});
 }
 const monthByKey=new Map(monthGroups.map((group,i)=>[group.key,i]));
 const checkins=days.filter(date=>recordsByDate.has(date)||restDays.has(date)).length;
 const workouts=days.filter(date=>recordsByDate.has(date)).length;
 const energy=days.reduce((sum,date)=>sum+(recordsByDate.get(date)?.kcal||0),0);
 const latest=end===today;
 const dateRangeLabel=(start.slice(0,4)!==end.slice(0,4)?start.slice(0,4)+'年':'')+Number(start.slice(5,7))+'月'+Number(start.slice(8))+'日 — '+(start.slice(0,4)!==end.slice(0,4)?end.slice(0,4)+'年':'')+Number(end.slice(5,7))+'月'+Number(end.slice(8))+'日';
 const weekdays=['日','一','二','三','四','五','六'];
 const cells=days.map((date,i)=>{
  const record=recordsByDate.get(date),kcal=Math.round(record?.kcal||0);
  const isRest=!record&&restDays.has(date);
  const monthKey=date.slice(0,7),monthNum=Number(monthKey.slice(5,7));
  const isBoundary=i>0&&date.slice(0,7)!==days[i-1].slice(0,7);
  const num=Number(date.slice(8)),dayName=weekdays[dateFromISO(date).getDay()];
  const display=isBoundary?monthNum+'/'+num:String(num);
  const gym=gymCalendarSummary(date);
  const status=record?'workout '+(gym||recordsOfDate(date).some(isGymTrainingRecord)?'gym-workout':'non-gym') :gym?'workout gym-workout':isRest?'rest':'empty';
  const level=kcal>=300?'high':kcal>=100?'medium':kcal>0?'light':'';
  const metric=record?kcal.toLocaleString('zh-CN')+'<small>kcal</small>':isRest?'休息':'—';
  const label=date+' 周'+dayName+'，'+(record?'消耗'+kcal+'千卡':isRest?'休息打卡':'无运动记录')+(gym?'，'+gym.description:'');
  return '<button type="button" class="cal30-day '+status+' '+level+
   ' month-'+(monthByKey.get(monthKey)%2?'even':'odd')+
   (isBoundary?' month-switch':'')+(date===today?' today':'')+
   (date===calendarSelected?' selected':'')+(gym?' with-food':'')+
   '" data-cal-date="'+date+'" aria-label="'+safe(label)+'">'+
   '<span class="cal30-date"><strong>'+display+'</strong><small>'+dayName+'</small></span>'+
   '<span class="cal30-kcal">'+metric+'</span>'+
   '<span class="cal30-food'+(gym?' has-food':'')+'"'+(gym?' title="'+safe(gym.description)+'"':' aria-hidden="true"')+'>'+safe(gym?gym.calendarDuration:'')+'</span></button>';
 }).join('');
 return '<div class="cal30-shell">'+(startupWeightPending?renderWeightTracker():'')+
 '<section class="cal30-board" aria-label="最近21天连续运动记录">'+
 '<div class="cal30-month-nav" aria-label="日历日期范围 '+safe(formatDate(start)+' — '+formatDate(end))+'">'+
 '<button type="button" data-cal-shift="-7" aria-label="向前七天">‹</button>'+
 '<div class="cal30-months"><div class="cal30-month-segment cal30-range" style="flex:1">'+safe(dateRangeLabel)+'</div></div>'+
 '<button type="button" data-cal-shift="7" aria-label="向后七天" '+(latest?'disabled':'')+'>›</button></div>'+
 '<div class="cal30-grid" role="group" aria-label="连续21天每日运动消耗">'+cells+'</div>'+
 '<footer class="cal30-footer" style="grid-template-columns:repeat(5,minmax(0,1fr))">'+
 '<div class="cal30-stat"><span>总消耗</span><strong>'+energy.toLocaleString('zh-CN')+'</strong><small>kcal</small></div>'+
 '<div class="cal30-stat"><span>运动</span><strong>'+workouts+'</strong><small>天</small></div>'+
 '<div class="cal30-stat"><span>打卡</span><strong>'+checkins+'</strong><small>天</small></div>'+
 '<div class="cal30-stat"><span>连续</span><strong>'+windowStreak(days)+'</strong><small>天</small></div>'+
 '<div class="cal30-stat" title="按当前日历总消耗 ÷ 7700 × 50% 估算，不代表实际减重"><span>等效消耗</span><strong>'+(energy/15400).toFixed(2)+'</strong><small>kg</small></div>'+
 '</footer>'+
 (!latest?'<button type="button" class="cal30-back" data-cal-today>回到最近21天</button>':'')+
 (latest&&dayKind(today)!=='workout'?'<div class="cal30-rest">'+renderRestButton()+'</div>':'')+
 '</section>'+(startupWeightPending?'':renderWeightTracker())+renderWeeklyTrainingStats(end)+'</div>';
}


function quickOptions(q){
 if(q.key==='running')return [10,20,30,40,50,60,80,100,120];
 if(q.key==='elliptical')return [20,40,60];
 if(q.key==='swim')return [1,2,4,6,8,10,12,14,16,18,20,24,30,40,50,60,80,100];
 if(q.unit==='次')return [20,40,60,80,100,120,140,160,180,200,240,300];
 if(q.unit==='组')return Array.from({length:20},(_,i)=>i+1);
 if(q.key==='steps')return [1000,2000,3000,4000,5000,6000,7000,8000,9000,10000,12000,15000,20000,25000,30000,40000];
 if(q.unit==='分钟')return [...Array.from({length:12},(_,i)=>(i+1)*10),150,180,240,300];
 return [];
}
/* V3.1: minimal home, correct local calendar date and day-by-day accounting. */
const WB_GROUPS=[
 {key:'daily',title:'日常',keys:['steps','situps','wall-sit']},
 {key:'cardio',title:'有氧',keys:['elliptical','bike','running']},
 {key:'strength',title:'力量',keys:['upper','dumbbell','back']},
 {key:'swimming',title:'游泳',keys:['swim']}
];
let wbOpenKey=null;
let wbCalorieDetailOpen=false;
let wbBusy=false;
function isUpperMergedRecord(r){
 return r.type==='strength'&&(['upper','lat','row','fly'].includes(r.presetKey)||/拉背|高位下拉|划船|飞鸟|引体/.test(String(r.exercise||'')))&&!/哑铃|杠铃/.test(String(r.exercise||''));
}
function wbMatches(q,r){
 if(q.key==='upper')return isUpperMergedRecord(r);
 if(q.key==='wall-sit')return ['hold','strength'].includes(r.type)&&(r.presetKey==='wall-sit'||['靠墙静蹲','平板支撑','靠墙及平板'].includes(r.exercise));
 if(q.key==='situps')return r.type==='strength'&&r.exercise==='仰卧起坐';
 if(q.key==='steps')return r.type==='walking';
 if(q.key==='running')return (r.type==='running'&&(r.exercise||'跑步')==='跑步')||(r.type==='cardio'&&r.exercise==='跑步');
 if(q.key==='swim')return r.type==='swimming'&&(r.stroke||r.exercise)==='蛙泳';
 return r.type===q.type&&(r.exercise||r.stroke)===q.exercise;
}
function wbToday(q,records){
 const list=records.filter(r=>wbMatches(q,r));
 if(!list.length)return {count:0,value:0,label:'0 '+q.unit,list};
 if(q.key==='steps'){
  const latest=list.slice().sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')))[0];
  const total=stepInt(state.stepDiary?.[localDate()]?.total)??(Number(latest?.steps)||0);
  return {count:list.length,value:total,label:total.toLocaleString('zh-CN')+' 步',list};
 }
 const oldTimedSwims=q.key==='swim'?list.filter(r=>!(Number(r.laps)>0)).length:0;
 const oldDistanceRuns=q.key==='running'?list.filter(r=>!(Number(r.duration_min)>0)&&Number(r.distance_km)>0).length:0;
 const amount=list.reduce((sum,r)=>sum+(q.key==='wall-sit'&&r.type==='hold'?(Number(r.sets)||0)*15:q.key==='swim'?(Number(r.laps)||0):
  q.type==='cardio'||q.type==='running'?(Number(r.duration_min)||0):
  q.type==='strength'?(Number(r.reps)||((Number(r.sets)||0)*(Number(r.repsPerSet)||15))):
  (Number(r.sets)||0)),0);
 const value=amount;
 const label=q.key==='swim'
  ?(value?value+' 来回 · '+(value*50).toLocaleString('zh-CN')+' 米':'0 来回')+(oldTimedSwims?' · '+oldTimedSwims+' 笔旧记录':'')
  :q.key==='running'?(value+' 分钟'+(oldDistanceRuns?' · '+oldDistanceRuns+' 笔旧里程':''))
  :value?value.toLocaleString('zh-CN')+' '+q.unit:list.length+' 笔';
 return {count:list.length,value,label,list};
}
function wbDelta(q,dir){
 if(q.key==='wall-sit')return dir>0?60:20;
 if(q.key==='swim'&&dir<0)return 5;
 if(q.type==='strength')return dir>0?60:20;
 if(q.key==='running'||q.key==='elliptical')return dir>0?20:10;
 return q.step;
}

function wbEditor(q){
 // Defaults are proposed values, saved only after user confirmation.
 const unit=q.unit;
 const info=wbToday(q,recordsOfDate(localDate()));
 const v=q.key==='steps'?(info.count?info.value:q.value):q.value;
 const completedCalories=info.list.reduce((n,r)=>n+(Number(r.calories)||0),0);
 const header=q.key==='steps'?'今日已有 '+info.label+' · '+completedCalories+' kcal · 输入当天总步数':
  '今日已累计 '+info.label+' · '+completedCalories+' kcal · 以下只记录本次新增';
 const extra=q.key==='swim'?'<div style="display:grid;gap:8px;margin:10px 0"><label>本次总分钟（选填）<input class="input" type="number" name="wb-minutes" min="0" step="0.5" placeholder="不填按每圈2.5分钟推算"></label><label>其中休息分钟<input class="input" type="number" name="wb-rest" min="0" step="0.5" value="0"></label></div>':
  q.key==='running'?'<div style="margin:10px 0"><label>跑步机速度 km/h（坡度0%，按快走）<input class="input" type="number" name="wb-speed" min="3" max="7.1" step="0.05" value="6.25"></label></div>':'';
 return '<form class="wb-editor" data-wb-form="'+q.key+'" novalidate>'+
  '<div class="wb-editor-title"><strong>'+safe(q.name)+'</strong>'+
  '<button type="button" class="wb-editor-close" data-wb-close aria-label="关闭">×</button></div>'+
  '<div class="wb-editor-meta">'+safe(header)+'</div>'+
  '<label class="wb-editor-entry-label" for="wb-count-'+q.key+'">'+(q.key==='steps'?'今日总步数':'本次新增')+'</label>'+
  '<div class="wb-editor-controls"><button type="button" data-wb-step="-1" aria-label="减少'+wbDelta(q,-1)+unit+'">'+'−'+'</button>'+
  '<div class="wb-editor-number"><input id="wb-count-'+q.key+'" type="number" name="wb-count" inputmode="numeric" step="'+q.step+'" min="0" max="'+q.max+'" value="'+v+'" aria-label="'+safe(q.name)+'本次数量"><span data-wb-quantity-unit>'+unit+'</span></div>'+
  '<button type="button" data-wb-step="1" aria-label="增加'+wbDelta(q,1)+unit+'">'+'＋'+'</button></div>'+
  extra+'<div class="wb-editor-help" data-wb-preview>'+safe(wbPreviewText(q,v))+'</div>'+
  '<button type="submit" class="wb-save">'+(q.key==='steps'?'更新今日累计步数':'保存本次新增')+'</button></form>';
}
function wbRow(q,recs){
 const info=wbToday(q,recs);
 const amount=info.count?info.label:'0 '+q.unit;
 // Sum the exact stored per-session kcal, rather than rounding the combined quantity.
 // This keeps each row consistent with Today's total and historical records.
 const calories=info.list.reduce((n,r)=>n+(Number(r.calories)||0),0);
 return '<div class="wb-row" data-wb-row="'+q.key+'">'+
  '<button type="button" class="wb-entry" data-wb-open="'+q.key+'" aria-label="'+safe(q.name+' 今日 '+amount+'，'+calories+' kcal')+'">'+
   '<span class="wb-entry-icon">'+icon(q.iconName,17)+'</span>'+
   '<span class="wb-entry-name">'+safe(q.name)+'</span>'+
   '<span class="wb-entry-value'+(info.count?' is-done':'')+'">'+
    '<span class="wb-entry-amount">'+(info.count?'✓ ':'')+safe(amount)+'</span>'+
    '<span class="wb-entry-kcal">'+calories.toLocaleString('zh-CN')+' kcal</span></span>'+
   '<span class="wb-entry-action">›</span></button></div>';
}

function wbTodayDetailPanel(recs){
 const ordered=[...recs].sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
 const total=totalRecs(recs);
 const rows=ordered.map(r=>
  '<div class="wb-calorie-item">'+
  '<span class="wb-calorie-activity"><strong>'+safe(recordName(r))+'</strong>'+
  '<small>'+safe(recordDescription(r))+'</small></span>'+
  '<span class="wb-calorie-number">'+(Number(r.calories)||0).toLocaleString('zh-CN')+' kcal</span>'+
  '</div>'
 ).join('');
 return '<div class="wb-modal wb-calorie-modal"><button type="button" class="wb-modal-backdrop" data-wb-cal-close aria-label="关闭热量明细"></button>'+
 '<section class="wb-modal-sheet wb-calorie-sheet" role="dialog" aria-modal="true" aria-label="今日热量明细">'+
 '<div class="wb-calorie-head"><strong>今日热量明细</strong>'+
 '<button type="button" data-wb-cal-close aria-label="关闭">×</button></div>'+
 (ordered.length?'<div class="wb-calorie-rows">'+rows+'</div>':'<p class="wb-calorie-empty">今天暂无运动记录</p>')+
 '<div class="wb-calorie-total"><span>今日合计</span><strong>'+total.toLocaleString('zh-CN')+' kcal</strong></div>'+
 '</section></div>';
}
function wbToggleCalorieDetail(open){
 const main=document.querySelector('.main'),scroll=main?.scrollTop||0,windowScroll=window.scrollY;
 wbCalorieDetailOpen=!!open;
 if(open)wbOpenKey=null;
 render();
 if(main)main.scrollTop=scroll;
 window.scrollTo(0,windowScroll);
}




/* V5.5: the approved no-soldiers, black-and-gold gothic one-screen composition. */
const IF6_ORDER=['steps','situps','wall-sit','elliptical','bike','running','upper','dumbbell','back','swim'];

/* V5.10 — Astra Militarum trained personnel icons from approved banner artwork.
   Single optimized 4x3 WebP sprite; keys correspond to existing exercises.
   Data and actions remain DOM-driven, image is purely decorative. */
/* V5.18: explicit image loading allows broken-image detection and avoids CSS pseudo-content conflicts. */
const IF18_IMAGES={"steps":"exercise-steps.webp","situps":"exercise-situps-fixed.webp","wall-sit":"exercise-wall-sit.webp","elliptical":"exercise-elliptical.webp","bike":"exercise-bike.webp","running":"exercise-running.webp","upper":"exercise-lat.webp","dumbbell":"exercise-dumbbell.webp","back":"exercise-back.webp","swim":"exercise-swim.webp"};
function if6ExerciseIcon(q){
 const key=IF6_ORDER.includes(q.key)?q.key:'steps';
 return '<img class="if18-figure" src="./art/'+IF18_IMAGES[key]+(key==='upper'?'?v=5.47.30':'?v=5.18.0')+'" alt="" loading="eager" decoding="async" />';
}

const IF6_FLAME='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.4 1.5c1.7 4.8-2.1 5.9.9 9.3 2.4-1.8 2.6-4.5 2.6-4.5 2.6 3.7 5 8.1 3.5 13.2-1 4.5-4.4 7.4-9.3 7.4-5.4 0-9-3.3-9-8.4 0-4.4 2-7.4 5.3-10.5-.5 3.1.9 5.6 2 6.2C12 8.9 10.7 4.4 12.4 1.5Z"/></svg>';
const IF6_CREST='<svg viewBox="0 0 114 26" aria-hidden="true"><g><path d="M3 6h41l9 9H20zM111 6H70l-9 9h33zM13 16h38l4 6H31zM101 16H63l-4 6h24z"/><circle cx="57" cy="12" r="10"/><path d="M52 18v5h10v-5" fill="#a77a36"/><circle cx="53.5" cy="11" r="2" fill="#191714" stroke="none"/><circle cx="60.5" cy="11" r="2" fill="#191714" stroke="none"/><path d="m57 13-2 3h4z" fill="#191714" stroke="none"/></g></svg>';
function if6Tile(q,info,calories){
 const amount=Number(info.value)||0;
 const kcalText=calories.toLocaleString('zh-CN');
 const kcalDensity=kcalText.length>7?' kcal-very-long':kcalText.length>5?' kcal-long':'';
 const label=amount.toLocaleString('zh-CN');
 const displayUnit=q.unit;
 const wide=label.length>=5;
 return '<button type="button" class="if6-card'+(info.count?' is-done':'')+'" data-wb-open="'+q.key+
 '" aria-label="'+safe(q.name)+'，今日 '+label+' '+safe(displayUnit)+'，消耗'+calories.toLocaleString('zh-CN')+'千卡">'+
 '<span class="if6-icon">'+if6ExerciseIcon(q)+'</span>'+
 '<span class="if6-card-name">'+(q.key==='upper'?'拉背与划船<br>飞鸟与引体':q.key==='back'?'臀桥及<span class="ritual-back-label '+(state.ritualBackDays?.[localDate()]?'is-complete':'is-pending')+'">背部</span>':safe(q.name))+'</span>'+
 '<span class="if6-quantity'+(wide?' long':'')+'"><strong>'+label+'</strong><small>'+safe(displayUnit)+'</small></span>'+
 '<span class="if6-energy'+kcalDensity+'"><span class="if6-energy-content">'+IF6_FLAME+'<strong>'+kcalText+'</strong><em>kcal</em></span></span></button>';
}

/* V5.38 — daily eating-window log. End = planned 8h window, never an assertion of a finished fast. */
const EAT_MS=8*60*60*1000;
let eatEditOpen=false;
function eatClock(ms){const d=new Date(ms);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
function eatEnd(w,day){
 const end=w.startAt+EAT_MS;
 return (localDate(new Date(end))===day?'':'次日')+eatClock(end);
}
/* The red phase represents a planned eating-window boundary, not proof of fasting. */
function eatDisplayPoint(ms,referenceDay){
 const d=localDate(new Date(ms));
 const yesterday=localDate(addDays(dateFromISO(referenceDay),-1));
 const prefix=d===referenceDay?'':d===yesterday?'昨':d.slice(5).replace('-','/')+' ';
 return prefix+eatClock(ms);
}
function eatPhaseData(now=Date.now()){
 const day=localDate(new Date(now)),entries=state.eatingWindows||{};
 const own=entries[day];
 // A completed 8-hour window remains in its red phase until the NEXT actual
 // first-meal tap, regardless of midnight, 24 hours, or longer gaps.
 // Pick the most recently recorded first meal, including records older than yesterday.
 const record=Object.values(entries).filter(w=>w&&Number.isSafeInteger(w.startAt)&&w.startAt<=now)
   .sort((a,b)=>b.startAt-a.startAt)[0];
 if(!record)return {day,kind:'idle',own:!!own};
 const end=record.startAt+EAT_MS;
 if(now<end)return {day,kind:'eating',own:!!own,from:record.startAt,to:end};
 return {day,kind:'fasting',own:!!own,from:end};
}
function cleanGymVisits(input){
 const out={};if(!input||typeof input!=='object'||Array.isArray(input))return out;
 for(const [day,v] of Object.entries(input)){
  if(v?.cancelled===true&&/^\d{4}-\d{2}-\d{2}$/.test(day)){out[day]={cancelled:true};continue;}
 const start=Number(v?.startAt),end=Number(v?.endAt);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isSafeInteger(start)||start<=0||localDate(new Date(start))!==day)continue;
  out[day]={startAt:start,...(v.manualOverride===true?{manualOverride:true}:{}),...(Number.isSafeInteger(end)&&end>=start&&localDate(new Date(end))===day?{endAt:end}:{})};
 }return out;
}
function isGymTimedExercise(r){
 return (r.type==='cardio'&&(r.presetKey==='elliptical'||r.exercise==='椭圆机'))||
  isUpperMergedRecord(r)||(r.type==='swimming'&&(r.stroke||r.exercise)==='蛙泳');
}
function gymCheckInTime(r,day){
 const marked=Number(r.gymCheckInAt);
 return Number.isSafeInteger(marked)&&marked>0&&localDate(new Date(marked))===day?marked:null;
}
function gymRecordTime(r,day){
 const marked=gymCheckInTime(r,day);
 if(marked!==null)return marked;
 if(!isGymTimedExercise(r)||r.original||typeof r.createdAt!=='string'||!/(Z|[+-]\d{2}:\d{2})$/i.test(r.createdAt))return null;
 const time=Date.parse(r.createdAt);
 return Number.isSafeInteger(time)&&localDate(new Date(time))===day?time:null;
}
function gymTimes(day=localDate()){
 const events=recordsOfDate(day).map(r=>gymRecordTime(r,day)).filter(t=>t!==null);
 const manual=cleanGymVisits(state.gymVisits)[day];
 if(manual?.cancelled)return null;
 if(manual?.manualOverride&&manual.endAt){const last=Math.max(manual.endAt,...events.filter(t=>t>manual.endAt));return {start:manual.startAt,last,minutes:Math.floor((last-manual.startAt)/60000),ended:last===manual.endAt};}
 const starts=[...events,...(manual?[manual.startAt]:[])];if(!starts.length)return null;
 const start=Math.min(...starts),last=Math.max(...starts,...(manual?.endAt?[manual.endAt]:[]));
 return {start,last,minutes:Math.floor((last-start)/60000),ended:!!manual?.endAt&&manual.endAt>=last};
}
function gymDuration(minutes){return minutes>=60?Math.floor(minutes/60)+'小时'+(minutes%60?minutes%60+'分':''):minutes+'分钟'}
function gymCalendarDuration(minutes){return minutes>=60?Math.floor(minutes/60)+'时'+(minutes%60?minutes%60+'分':''):minutes+'分'}
function gymCalendarSummary(day){
 const records=recordsOfDate(day);
 if(!cleanGymVisits(state.gymVisits)[day]&&!records.some(r=>gymCheckInTime(r,day)!==null)&&!records.some(isGymTimedExercise))return null;
 const visit=gymTimes(day);
 // A single timestamp cannot establish a meaningful stay duration; keep it out of the calendar.
 if(!visit||visit.minutes<=0)return null;
 const time=gymDuration(visit.minutes);
 return {label:'',duration:time,calendarDuration:gymCalendarDuration(visit.minutes),description:'健身房停留 '+time};
}
function gymToggle(){
 const day=localDate(),now=Date.now(),visit=gymTimes(day),prior=state,old=state.gymVisits?.[day];
 const next=!visit?{startAt:now}:visit.ended?{startAt:visit.start}:{startAt:old?.startAt||visit.start,endAt:now};
 state={...state,gymVisits:{...(state.gymVisits||{}),[day]:next}};
 if(!persist()){state=prior;return false}render();toast(next.endAt?'已记录健身房结束时间':visit?'已继续记录健身房时间':'已记录出发时间');return true;
}
function gymSummary(day=localDate()){
 const visit=gymTimes(day);
 if(!visit)return '<span class="gym-label">健身房时间</span><span class="gym-empty">出发或运动打卡后记录</span>';
 return '<span class="gym-label">健身房时间 <strong>'+gymDuration(visit.minutes)+'</strong></span><span class="gym-range">'+eatClock(visit.start)+' — '+eatClock(visit.last)+' <small>'+(visit.ended?'已结束':'最近打卡')+'</small></span>';
}
function weeklyLightDeduction(days){return (state.foodRecords||[]).filter(r=>days.has(r.date)&&r.preset==='lightmeal').length*200}
function renderEatStrip(){
 const phase=eatPhaseData(),day=phase.day;
 const own=state.eatingWindows?.[day];
 const label='进食窗口';
 const time=phase.kind==='idle'?'':'<span class="if6-eat-time">'+eatDisplayPoint(phase.from,day)+
  '<i>—</i>'+(phase.kind==='fasting'?'现在':eatDisplayPoint(phase.to,day))+'</span>';
 const status=phase.kind==='fasting'?'禁食时段':'进食中';
 const button=own?'<button class="if6-eat-action subtle" type="button" data-eating-edit>调整</button>':
  '<button class="if6-eat-action" type="button" data-eating-start>开始进食</button>';
 const details=phase.kind==='idle'?
  '<span class="if6-eat-placeholder">第一餐时记录时间</span>'+button:
  time+'<span class="if6-eat-status" data-eating-status>'+status+'</span>'+button;
 return '<div class="home-time-row"><section class="if6-eat'+(phase.kind==='fasting'?' is-fasting':'')+
  '" data-eating-phase="'+phase.kind+'" data-eating-day="'+day+
  '" aria-label="16比8进食时间记录，'+(phase.kind==='fasting'?'计划禁食时段':phase.kind==='eating'?'进食窗口内':'尚未开始')+'">'+
  '<span class="if6-eat-title"><strong>'+label+'</strong><small>16:8</small></span>'+
  '<div class="if6-eat-details">'+details+'</div></section><section class="gym-strip" aria-label="健身房首次至最近打卡时长">'+gymSummary(day)+'<button type="button" class="if6-eat-action subtle gym-adjust" data-gym-open>调整</button></section></div>';
}
function renderEatDialog(){
 if(!eatEditOpen)return '';
 const day=localDate(),today=state.eatingWindows?.[day];
 const recent=Object.entries(state.eatingWindows||{}).filter(([d])=>d<=day).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,7);
 const history=recent.length?recent.map(([d,w])=>'<div class="if6-eat-history-row"><span>'+formatDate(d)+'</span><strong>'+eatClock(w.startAt)+'—'+eatEnd(w,d)+'</strong></div>').join(''):'<p>暂无历史记录</p>';
 return '<div class="if6-eat-overlay">'+
  '<button class="if6-eat-backdrop" type="button" data-eating-close aria-label="关闭调整面板"></button>'+
  '<div class="if6-eat-sheet" role="dialog" aria-modal="true" aria-labelledby="eat-title">'+
   '<h2 id="eat-title">进食时间</h2>'+
   '<p>只记录第一口食物的实际时间；结束时间自动按 8 小时计算。</p>'+
   '<form id="eatingTimeForm"><label for="eatingStartTime">今日开始时间</label>'+
    '<input id="eatingStartTime" type="time" required value="'+eatClock(today?.startAt??Date.now())+'">'+
    '<div class="if6-eat-form-actions"><button type="button" data-eating-close>取消</button><button type="submit">保存</button></div>'+
   '</form>'+
   (today?'<button type="button" data-eating-remove class="if6-eat-remove">撤销今日打卡</button>':'')+
   '<div class="if6-eat-history"><h3>最近 7 次记录</h3>'+history+'</div>'+
   '<p class="if6-eat-footnote">时间是计划窗口，不是禁食完成证明；窗口外可以正常喝水。</p>'+
  '</div></div>';
}
function saveEatTime(time){
 const day=localDate(),ms=Math.trunc(time);
 if(!Number.isSafeInteger(ms)||localDate(new Date(ms))!==day||ms>Date.now()+60000){
  toast('只能记录今天已经发生的进食时间');return false;
 }
 const old=state.eatingWindows||{};
 state.eatingWindows={...old,[day]:{startAt:ms}};
 if(!persist()){state.eatingWindows=old;return false}
 eatEditOpen=false;render();toast('进食开始时间已保存');return true;
}
document.addEventListener('click',e=>{
 if(e.target.closest('[data-eating-start]')){saveEatTime(Date.now());return}
 if(e.target.closest('[data-eating-edit]')){eatEditOpen=true;render();document.getElementById('eatingStartTime')?.focus();return}
 if(e.target.closest('[data-eating-close]')){eatEditOpen=false;render();return}
 if(e.target.closest('[data-eating-remove]')){
  if(!confirm('确定撤销今天的进食打卡吗？'))return;
  const old=state.eatingWindows||{},next={...old};delete next[localDate()];
  state.eatingWindows=next;
  if(!persist()){state.eatingWindows=old;return}
  eatEditOpen=false;render();toast('今日记录已撤销');
 }
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='eatingTimeForm')return;
 e.preventDefault();
 const value=e.target.querySelector('#eatingStartTime')?.value;
 if(!/^\d{2}:\d{2}$/.test(value||'')){toast('请输入有效的时间');return}
 const [hours,minutes]=value.split(':').map(Number);
 if(hours>23||minutes>59){toast('时间格式有误');return}
 const dt=new Date();dt.setHours(hours,minutes,0,0);
 saveEatTime(dt.getTime());
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&eatEditOpen){eatEditOpen=false;render()}});
function refreshEatingPhase(){
 if(document.hidden||view!=='overview')return;
 // Keep the global day-guard in sync with the visible dashboard. Otherwise a
 // new-day first-meal tap can be silently cancelled as a "yesterday" action.
 if(refreshLocalCalendarDay())return;
 const element=document.querySelector('.if6-eat');if(!element)return;
 const next=eatPhaseData();
 if(element.dataset.eatingPhase!==next.kind||element.dataset.eatingDay!==next.day)
  element.closest('.home-time-row').outerHTML=renderEatStrip();
}
setInterval(refreshEatingPhase,30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshEatingPhase()});

function renderQuickHome(){
 const today=localDate(),records=recordsOfDate(today);
 const dayTotal=totalRecs(records);
 const tiles=IF6_ORDER.map(key=>{
  const item=QUICK_ITEMS.find(q=>q.key===key);
  const info=wbToday(item,records);
  const calories=totalRecs(info.list);
  return {item,info,calories};
 }).sort((a,b)=>b.calories-a.calories);
 const weeklyDays=new Set(getWeekDates()),weekly=totalRecs(state.records.filter(r=>weeklyDays.has(r.date)))-weeklyLightDeduction(weeklyDays);
 const recentDays=new Set(Array.from({length:7},(_,i)=>localDate(addDays(dateFromISO(today),-i))));
 const recentTotal=totalRecs(state.records.filter(r=>recentDays.has(r.date)));
 const target=Number(state.settings.weeklyGoal)>0?Number(state.settings.weeklyGoal):1500;
 const percentage=Math.round(100*weekly/target);
 const fill=Math.max(0,Math.min(100,100*weekly/target));
 // Layout-only numeric sizing: preserves actual calorie totals and calculations.
 const todayText=dayTotal.toLocaleString('zh-CN');
 const totalChars=todayText.length;
 const todayFont=totalChars<=2?36:totalChars===3?31:totalChars<=5?25:totalChars<=7?19:15;
 const percentText=String(percentage)+'%';
 const percentFont=percentText.length<=3?25:percentText.length===4?21:percentText.length===5?18:15;
 return '<div class="if6-home">'+
 '<header class="if6-head">'+
 '<img class="if6-header-art" src="./art/banner-crisp.webp?v=5.56.11" alt="" loading="eager" fetchpriority="high" aria-hidden="true">'+
 '<div class="if6-brand"><h1>外勤日志</h1><span class="if6-brand-date">'+safe(formatDate(today).replace(/-/g,'.'))+'</span>'+
 '<span class="if6-legion" lang="la">PRO IMPERATORE</span></div></header>'+
 '<section class="if6-stats" aria-label="今日消耗、本周进度与最近七天运动消耗"><span class="if6-stat-crest">'+IF6_CREST+'</span>'+
 '<button type="button" class="if6-stat-today" data-wb-cal-open aria-label="今日消耗 '+dayTotal+' 千卡，查看明细">'+
 '<span class="if6-stat-label">今日消耗</span><span class="if6-stat-amount" style="--today-fit:'+todayFont+'px"><strong>'+todayText+'</strong><small>kcal</small></span></button>'+
 '<span class="if6-stat-divider" aria-hidden="true"></span>'+
 '<div class="if6-stat-week"><div class="if6-week-upper"><span class="if6-stat-label">本周进度</span><strong class="if6-week-percent" style="--week-fit:'+percentFont+'px">'+percentText+'</strong></div>'+
 '<span class="if6-week-cal">'+weekly.toLocaleString('zh-CN')+' / '+target.toLocaleString('zh-CN')+' kcal</span>'+
 '<div class="if6-track" role="progressbar" aria-label="本周热量目标完成进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.min(100,Math.max(0,percentage))+'"><span class="if6-track-fill" style="width:'+fill.toFixed(1)+'%"></span></div></div>'+
 '<span class="if6-recent-divider" aria-hidden="true"></span><div class="if6-recent" aria-label="最近七天运动估算消耗 '+recentTotal+' 千卡，包含今天"><span class="if6-recent-label">最近7天</span><span class="if6-recent-value'+(recentTotal<1750?' is-below-target':'')+'">'+recentTotal.toLocaleString('zh-CN')+' <small>kcal</small></span><span class="if6-recent-note">运动估算 · 含今天</span></div></section>'+
 renderEatStrip()+
 '<section class="if6-grid" aria-label="今日十项运动、一项饮食记录及龙场悟道">'+tiles.map(({item,info,calories})=>if6Tile(item,info,calories)).join('')+
 renderDietCard(today)+renderZenCard(today)+'</section></div>'+
 renderEatDialog()+
 (wbCalorieDetailOpen?wbTodayDetailPanel(records):wbOpenKey?
 '<div class="wb-modal"><button type="button" class="wb-modal-backdrop" data-wb-close aria-label="关闭操作面板"></button>'+
 '<div class="wb-modal-sheet" role="dialog" aria-modal="true" aria-label="记录运动">'+wbEditor(QUICK_ITEMS.find(q=>q.key===wbOpenKey))+'</div></div>':'');
}

function wbQuantityValid(q,n){
 if(!q||!Number.isFinite(n)||n<=0||n>q.max)return false;
 return Number.isInteger(n);
}
function wbPreviewText(q,n,extra){
 const info=wbToday(q,recordsOfDate(localDate()));
 if(!wbQuantityValid(q,n))return '本次 0 '+q.unit+' · 请填写实际完成量';
 if(q.key==='steps')return '今日步数：'+n.toLocaleString('zh-CN')+' 步';
 const next=info.value+n;
 const km=q.key==='swim'?' · 本次 '+(n*50)+' 米':'';
 if(q.key==='wall-sit')return '本次新增 '+n+' 次 · 额外热量约 '+quickCalories(q,n,extra)+' kcal（记账估算）；保存后今日累计 '+next+' 次';
 return '本次新增 '+n+' '+q.unit+km+' · 额外热量约 '+quickCalories(q,n,extra)+' kcal（估算）；保存后今日累计 '+next+' '+q.unit;
}
function wbSave(q,n,extra){
 if(wbBusy)return false;
 if(!wbQuantityValid(q,n)){toast('请填写大于0的有效本次运动量');return false}
 if(q.key==='steps'){wbOpenKey=null;return saveDailySteps(n)}
 wbBusy=true;
 try{
  const record=newRecord({...quickDraft(q,n),...(extra||{})});
  if(['elliptical','upper','swim'].includes(q.key))record.gymCheckInAt=Date.now();
  state.records.push(record);
  if(!persist()){state.records.pop();return false}
  const cumulative=wbToday(q,recordsOfDate(record.date));
  wbOpenKey=null;render();
  const actualName=q.name;
  const actualUnit=q.unit;
  toast('本次新增 '+actualName+' '+n+actualUnit+'；今日该类累计 '+cumulative.label);
  return true;
 }catch(err){toast(err.message||'保存失败');return false}
 finally{wbBusy=false}
}
function wbExtra(form){
 const extra={},read=n=>form.querySelector('[name="'+n+'"]')?.value;
 if(form.dataset.wbForm==='swim'){
  const min=read('wb-minutes'),rest=read('wb-rest');
  if(min!==undefined&&min!=='')extra.durationMin=Number(min);
  if(rest!==undefined&&rest!=='')extra.restMin=Number(rest);
 }
 if(form.dataset.wbForm==='running'){
  const speed=read('wb-speed');if(speed!==undefined&&speed!=='')extra.speedKmh=Number(speed);
 }
 if(form.dataset.wbForm==='wall-sit'){
  extra.exercise='靠墙及平板';
 }
 return extra;
}
function wbPreview(form){
 const q=QUICK_ITEMS.find(x=>x.key===form?.dataset.wbForm);
 const input=form?.querySelector('[name="wb-count"]'),el=form?.querySelector('[data-wb-preview]');
 if(!q||!input||!el)return;
 el.textContent=wbPreviewText(q,input.value===''?0:Number(input.value),wbExtra(form));
}
function wbSetModalKey(key){
 const main=document.querySelector('.main'),mainScroll=main?.scrollTop||0,windowScroll=window.scrollY;
 wbCalorieDetailOpen=false;wbOpenKey=key;render();
 if(main)main.scrollTop=mainScroll;
 window.scrollTo(0,windowScroll);
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(wbCalorieDetailOpen)wbToggleCalorieDetail(false);else if(wbOpenKey)wbSetModalKey(null)}});
document.addEventListener('click',e=>{
 const dietDel=e.target.closest('[data-history-diet-delete]');if(dietDel){if(confirm('删除这条断食碳水记录？')&&setDietLog(dietDel.dataset.historyDietDelete,null))render();return}
 if(e.target.closest('[data-gym-toggle]')){gymToggle();return}
 if(e.target.closest('[data-zen-close]')){zenEditOpen=false;render();return}
 if(e.target.closest('[data-zen-toggle]')){toggleZenToday();return}
 const diet=e.target.closest('[data-diet-toggle]');if(diet){dietToggle(diet.dataset.dietToggle);return}
 if(e.target.closest('[data-diet-close]')){dietEditDate=null;render();return}
 if(e.target.closest('[data-diet-remove]')){if(dietEditDate&&setDietLog(dietEditDate,null)){dietEditDate=null;render()}return}
 if(e.target.closest('[data-wb-cal-open]')){wbToggleCalorieDetail(true);return}
 if(e.target.closest('[data-wb-cal-close]')){wbToggleCalorieDetail(false);return}
 const open=e.target.closest('[data-wb-open]');
 if(open){wbSetModalKey(wbOpenKey===open.dataset.wbOpen?null:open.dataset.wbOpen);return}
 if(e.target.closest('[data-wb-close]')){wbSetModalKey(null);return}
 const step=e.target.closest('[data-wb-step]');
 if(step){
  const form=step.closest('[data-wb-form]'),q=QUICK_ITEMS.find(x=>x.key===form?.dataset.wbForm),input=form?.querySelector('[name="wb-count"]');
  if(!q||!input)return;
  const n=Number(input.value),current=input.value!==''&&Number.isFinite(n)?n:0;
  const dir=Number(step.dataset.wbStep);
  const newValue=Math.max(0,Math.min(q.max,current+dir*wbDelta(q,dir)));
  input.value=String(newValue);
  wbPreview(form);return;
 }
 const undo=e.target.closest('[data-wb-undo]');
 if(undo){
  const rec=state.records.find(x=>x.id===undo.dataset.wbUndo&&x.date===localDate());
  if(!rec||!confirm('撤销「'+recordName(rec)+'」'+recordDescription(rec)+'？'))return;
  const old=state.records;
  state.records=old.filter(r=>r.id!==rec.id);
  if(!persist()){state.records=old;return}
  render();toast('已撤销该笔记录');
 }
});
document.addEventListener('input',e=>{
 const input=e.target.closest('[data-wb-form] [name="wb-count"], [data-wb-form] [name="wb-minutes"], [data-wb-form] [name="wb-rest"], [data-wb-form] [name="wb-speed"]');
 if(input)wbPreview(input.closest('[data-wb-form]'));
});
document.addEventListener('submit',e=>{
 const form=e.target.closest('[data-wb-form]');if(!form)return;
 e.preventDefault();
 const q=QUICK_ITEMS.find(x=>x.key===form.dataset.wbForm);
 const input=form.querySelector('[name="wb-count"]');
 wbSave(q,input?.value===''?NaN:Number(input?.value),wbExtra(form));
});

function quickUpdateEstimate(form){
 const q=QUICK_ITEMS.find(item=>item.key===form?.dataset.qForm);if(!q)return;
 const input=form.querySelector('[name="q-value"]');
 const val=Number(input?.value);const el=form.querySelector('[data-q-est]');
 if(el){const net=val;el.textContent=Number.isInteger(val)&&val>0&&val<=q.max?quickCalories(q,net):'—'}
 const distance=form.querySelector('[data-q-distance]');
 if(distance)distance.textContent=input?.value!==''&&Number.isInteger(val)&&val>0?'共 '+val*50+' 米':'— 米';
}
function syncQuickChoice(form,value,keepCustom=false){
 const q=QUICK_ITEMS.find(x=>x.key===form?.dataset.qForm);if(!q)return;
 const input=form.querySelector('[name="q-value"]'),picker=form.querySelector('[data-q-select]');
 if(!input)return;
 input.value=String(value);
 if(picker){const preset=quickOptions(q).includes(value);form.classList.toggle('is-custom',keepCustom||!preset);picker.value=preset&&!keepCustom?String(value):'custom';}
 quickUpdateEstimate(form);
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-q-step]');if(!btn)return;
 const q=QUICK_ITEMS.find(x=>x.key===btn.dataset.qStep),form=btn.closest('[data-q-form]');if(!q||!form)return;
 const input=form.querySelector('[name="q-value"]');
 const parsed=Number(input.value);
 const current=input.value!==''&&Number.isFinite(parsed)?parsed:q.value;
 const step=q.key==='wall-sit'?wbDelta(q,Number(btn.dataset.direction)):q.unit==='分钟'?10:q.step;
 // Card buttons and the numeric input spinner advance durations in 10-minute steps.
 syncQuickChoice(form,Math.max(q.unit==='分钟'?10:1,Math.min(q.max,current+Number(btn.dataset.direction)*step)));
});
document.addEventListener('change',e=>{
 if(e.target.id==='historyQuickExercise'){
  const q=QUICK_ITEMS.find(x=>x.key===e.target.value);if(!q)return;
  const wrap=document.getElementById('historyQuickAmountWrap');
  wrap.classList.remove('is-custom');wrap.innerHTML=renderHistoryQuickAmount(q);
  return;
 }
 if(e.target.id==='historyQuickAmount'){
  const wrap=document.getElementById('historyQuickAmountWrap');
  const custom=e.target.value==='custom';
  wrap.classList.toggle('is-custom',custom);
  const input=document.getElementById('historyQuickCustom');
  if(input){input.disabled=!custom;if(custom)input.focus();}
  return;
 }
 const picker=e.target.closest('[data-q-select]');if(!picker)return;
 const form=picker.closest('[data-q-form]');if(!form)return;
 if(picker.value==='custom'){
  const input=form.querySelector('[name="q-value"]');
  form.classList.add('is-custom');
  input?.focus();input?.select();return;
 }
 syncQuickChoice(form,Number(picker.value));
});
document.addEventListener('input',e=>{
 const input=e.target.closest('[data-q-form] [name="q-value"]');
 if(input){quickUpdateEstimate(input.closest('[data-q-form]'));}
});
document.addEventListener('submit',e=>{
 if(e.target.id==='historyQuickForm'){e.preventDefault();saveHistoryQuickForm(e.target);return}
 if(e.target.matches('.weight-entry-form')){e.preventDefault();saveWeightEntry(e.target);return}
 

 const form=e.target.closest('[data-q-form]');if(!form)return;
 e.preventDefault();
 const q=QUICK_ITEMS.find(x=>x.key===form.dataset.qForm),n=Number(form.querySelector('[name="q-value"]').value);
 if(!q||!Number.isInteger(n)||n<1||n>q.max){toast('请填写有效的'+(q?.unit||'训练数量'));return}
 if(q.key==='steps'){saveDailySteps(n);return}
 try{
   const record=newRecord(quickDraft(q,n));
   state.records.push(record);
   if(!persist()){state.records.pop();return}
   // Return to fixed defaults after saving; the recorded workout remains stored.
   render();
   toast('已记录 '+q.name+' · '+record.calories+' kcal');
 }catch(err){toast(err.message||'保存失败')}
});

document.addEventListener('click',e=>{
 const allHistory=e.target.closest('[data-history-all]');if(allHistory){historySelectedDate=null;render();return}

 const day=e.target.closest('[data-cal-date]');
 if(day){historySelectedDate=day.dataset.calDate;view='history';render();window.scrollTo({top:0,behavior:'instant'});return}
 const shift=e.target.closest('[data-cal-shift]');
 if(shift){
  const direction=Number(shift.dataset.calShift);
  if(direction!==7&&direction!==-7)return;
  const next=localDate(addDays(dateFromISO(calendarWindowEnd),direction));
  calendarWindowEnd=next>localDate()?localDate():next;
  calendarSelected=calendarWindowEnd;
  render();return;
 }
 if(e.target.closest('[data-cal-today]')){
  calendarWindowEnd=localDate();calendarSelected=calendarWindowEnd;render();return;
 }
 if(e.target.closest('[data-rest-toggle]')){toggleRestDay();return}
});
document.addEventListener('click',e=>{const viewBtn=e.target.closest('[data-view]');if(viewBtn){if(viewBtn.dataset.view==='history')historySelectedDate=null;switchView(viewBtn.dataset.view);return}const categoryBtn=e.target.closest('[data-category]');if(categoryBtn){const next=categoryBtn.dataset.category;if(next===draft.type)return;draft={...emptyDraft(next),id:draft.id,date:draft.date};render();return}const planBtn=e.target.closest('[data-plan]');if(planBtn){const [day,index]=planBtn.dataset.plan.split('-').map(Number);startPlan(day,index);return}const filterBtn=e.target.closest('[data-filter]');if(filterBtn){historyFilter=filterBtn.dataset.filter;render();return}const editBtn=e.target.closest('[data-edit]');if(editBtn){startEdit(editBtn.dataset.edit);return}const delBtn=e.target.closest('[data-delete]');if(delBtn){const item=state.records.find(r=>r.id===delBtn.dataset.delete);if(!item)return;if(confirm(`删除 ${item.date} 的「${recordName(item)}」记录？`)){const previous=state.records;state.records=state.records.filter(r=>r.id!==item.id);if(!persist()){state.records=previous;return}render();toast('记录已删除')}return}const action=e.target.closest('[data-action]')?.dataset.action;if(!action)return;switch(action){case 'reset-draft':draft=emptyDraft();render();break;case 'save-settings':saveSettings();break;case 'save-exercise-config':saveExerciseProfiles();break;case 'export-json':exportJSON();break;case 'export-csv':exportCSV();break;case 'import-json':document.getElementById('importFile').click();break;case 'restore-snapshot':restoreFitnessSnapshot();break;case 'export-raw':exportRawFitnessData();break}});
document.addEventListener('input',e=>{const card=e.target.closest('[data-exercise-config]');if(card)updateExercisePreview(card,e.target);});
document.addEventListener('change',e=>{
 if(e.target.id==='editExercise'){
  const r=state.records.find(x=>x.id===draft.id);if(!r)return;
  const {original,choices}=editChoices(r),q=choices.find(x=>x.key===e.target.value);
  if(q)document.getElementById('editAmountWrap').innerHTML=editAmountHTML(q,q.key===original.key?editQuantity(r,original):q.value);
  return;
 }
 if(e.target.id==='editAmount'){
  const input=document.getElementById('editCustomAmount'),custom=e.target.value==='custom';
  if(input){input.hidden=!custom;input.disabled=!custom;if(custom)input.focus()}
 }
});
document.addEventListener('click',e=>{
 const toggle=e.target.closest('[data-weight-edit],[data-weight-cancel]');if(!toggle)return;
 const scope=toggle.closest('.weight-edit-scope,.history-weight-entry');if(!scope)return;
 const form=scope.querySelector('.weight-entry-form'),button=scope.querySelector('[data-weight-edit]');
 if(!form)return;
 const open=toggle.hasAttribute('data-weight-edit')&&form.hidden;
 form.hidden=!open;button?.setAttribute('aria-expanded',String(open));
 if(open){const input=form.elements.weight;input?.focus();input?.select();}
});
document.addEventListener('submit',e=>{
 if(e.target.id==='simpleEditForm'){e.preventDefault();saveSimpleEdit(e.target)}
});
document.addEventListener('click',e=>{
 if(e.target.closest('[data-simple-edit-cancel]')){draft=emptyDraft('strength');switchView('history')}
});
document.addEventListener('input',e=>{if(e.target.closest('#recordForm')){pullForm();updatePreview()}});
document.addEventListener('submit',e=>{if(e.target.id!=='recordForm')return;e.preventDefault();pullForm();try{const rec=newRecord(draft);const index=state.records.findIndex(r=>r.id===rec.id);const previous=state.records.slice();if(index>=0)state.records[index]=rec;else state.records.push(rec);if(!persist()){state.records=previous;return}draft=emptyDraft('strength');switchView('overview');toast(index>=0?'记录修改已保存':'训练已记录，统计已更新')}catch(err){toast(err.message)}});
document.getElementById('importFile').addEventListener('change',e=>{importJSONFile(e.target.files[0]);e.target.value=''});
/* The current day changes at the device's LOCAL 00:00, not at UTC midnight.
   Keep historical records as-is; only refresh the current-day view. */
let displayedLocalDay=localDate();
let localMidnightTimer=null;
function refreshLocalCalendarDay(){
 const today=localDate();
 if(today===displayedLocalDay)return false;
 const wasAtLatest=calendarWindowEnd===displayedLocalDay;
 if(foodDay===displayedLocalDay){foodDay=today;if(foodDraft){foodDraft=null;foodRequest++;foodStatus='';}}
 if(foodWindowEnd===displayedLocalDay)foodWindowEnd=today;
 displayedLocalDay=today;
 if(wasAtLatest||calendarWindowEnd>today)calendarWindowEnd=today;
 wbOpenKey=null;wbCalorieDetailOpen=false;dietEditDate=null;
 if(!draft.id)draft={...emptyDraft(draft.type),date:today};
 if((view==='overview'||(view==='calendar'&&startupWeightPending))&&recordedWeight(today)===null&&!state.settings.weightPromptPaused){view='calendar';startupWeightPending=true;}
 
 render();
 return true;
}
function scheduleLocalMidnightRefresh(){
 if(localMidnightTimer!==null)clearTimeout(localMidnightTimer);
 const now=new Date();
 const next=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0,1,0);
 localMidnightTimer=setTimeout(()=>{
  refreshLocalCalendarDay();
  scheduleLocalMidnightRefresh();
 },Math.max(1000,next.getTime()-now.getTime()));
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){refreshLocalCalendarDay();scheduleLocalMidnightRefresh();}
});
window.addEventListener('pageshow',()=>{refreshLocalCalendarDay();scheduleLocalMidnightRefresh();});
window.addEventListener('focus',()=>{refreshLocalCalendarDay();scheduleLocalMidnightRefresh();});
// iOS PWA suspension can delay timers, so also poll while the page is active.
setInterval(()=>{if(!document.hidden)refreshLocalCalendarDay();},30000);
// Reject an action from a still-visible YESTERDAY screen before it can save on the wrong day.
function guardOldDayAction(e){
 if(refreshLocalCalendarDay()){e.preventDefault();e.stopImmediatePropagation();}
}
document.addEventListener('click',guardOldDayAction,true);
document.addEventListener('submit',guardOldDayAction,true);
function isNewerFitnessRelease(candidate,current){
 const parse=s=>String(s||'').match(/^fitness-tracker-v(\d+)\.(\d+)\.(\d+)(?:-|$)/)?.slice(1).map(Number);
 const a=parse(candidate),b=parse(current);if(!a||!b)return false;
 for(let i=0;i<3;i++){if(a[i]!==b[i])return a[i]>b[i]}
 return false;
}
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
 const currentRelease='fitness-tracker-v5.64.17-salad-food';
 const askRelease=()=>navigator.serviceWorker.controller?.postMessage({type:'FITNESS_GET_RELEASE'});
 const checkRelease=()=>navigator.serviceWorker.getRegistration().then(reg=>reg?.update()).then(askRelease).catch(()=>{});
 navigator.serviceWorker.addEventListener('controllerchange',askRelease);
 navigator.serviceWorker.addEventListener('message',e=>{
  if(e.data?.type!=='FITNESS_RELEASE_READY'||!isNewerFitnessRelease(e.data.version,currentRelease))return;
  if(document.activeElement?.closest('form')||[...document.querySelectorAll('.weight-entry-form:not([hidden])')].some(f=>f.elements.weight.value.trim()!==''&&parseWeightInput(f.elements.weight.value)!==recordedWeight(f.dataset.weightDate))||wbOpenKey||foodDraft||dietEditDate||eatEditOpen||zenEditOpen||statsDetail||view==='followalong'){toast('新版已下载，请保存输入后重新打开');return}
  try{
   const key='fitness_sw_reload_'+e.data.version;
   if(sessionStorage.getItem(key)==='1')return;
   sessionStorage.setItem(key,'1');
  }catch(err){}
  location.reload();
 });
 window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>reg.update()).then(askRelease).catch(()=>{}));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkRelease()});
 window.addEventListener('pageshow',e=>{if(e.persisted)checkRelease()});
}

/* Independent meal journal. API secrets never enter persistent state or JSON backup. */
function cleanFoodRecords(input){
 if(!Array.isArray(input))return [];
 const out=[],ids=new Set();
 for(const r of input){
  if(!r||typeof r.id!=='string'||!r.id||ids.has(r.id)||typeof r.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||localDate(dateFromISO(r.date))!==r.date||r.date>localDate())continue;
  const kcal=Number(r.kcal),name=typeof r.name==='string'?r.name.trim().slice(0,500):'';
  if(!name||r.kcal===null||r.kcal===''||!Number.isFinite(kcal)||kcal<0||kcal>100000)continue;
  ids.add(r.id);
  const preset=foodPresetKey(r.preset);
  out.push({id:r.id,date:r.date,name,kcal:Math.round(kcal),time:/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)?r.time:'12:00',...(preset?{preset}:{})});
 }
 return out;
}
function foodNavIcon(){return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v19M18 3c-3 2-4 5-4 9h4M18 3v19"/></svg>'}
let foodDay=localDate(),foodDraft=null,foodHistoryOpen=false,foodStatus='',foodRequest=0;
function foodNow(){const t=new Date();return String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0')}
function foodEntries(day){return (state.foodRecords||[]).filter(r=>r.date===day).sort((a,b)=>b.time.localeCompare(a.time))}
function foodTotal(entries){return entries.reduce((n,r)=>n+r.kcal,0)}
function foodDisplayLines(entries){
 return entries.map(r=>String(r.name||'').trim().split(/\s+/u).join('\n')).join('\n');
}
function renderFoodWeek(today){
 const end=foodWindowEnd>today?today:foodWindowEnd;
 const dates=Array.from({length:14},(_,i)=>localDate(addDays(dateFromISO(end),i-13)));
 return '<section class="food-panel food-week" aria-label="最近两周饮食（kcal）"><nav class="food-range-nav"><button type="button" data-food-window="-1" aria-label="上一段饮食记录">‹</button><button type="button" data-stats-open="food">'+formatDate(dates[0])+'—'+formatDate(end)+' ›</button><button type="button" data-food-window="1" aria-label="下一段饮食记录" '+(end>=today?'disabled':'')+'>›</button></nav><div class="food-week-grid">'+dates.map(day=>{
  const list=foodEntries(day),selected=day===foodDay,total=foodTotal(list);
  const shown=foodDisplayLines(list);
  const detail=list.length?list.map(r=>r.name+' '+Number(r.kcal).toLocaleString('zh-CN')+' kcal').join('；')+'；合计 '+total.toLocaleString('zh-CN')+' kcal':'未记录';
  return '<button type="button" data-food-date="'+day+'" class="'+(selected?'selected ':'')+(list.length?'with-food':'')+'" aria-pressed="'+selected+'" aria-label="'+safe(day+' '+detail)+'" title="'+safe(detail)+'"><span class="food-week-date">'+day.slice(5).replace('-','.')+'</span><span class="food-week-name">'+(list.length?safe(shown):'—')+'</span><strong class="food-week-kcal'+(String(total).length>4?' is-long':'')+'">'+(list.length?'<span class="food-week-energy-number">'+String(total)+'</span><em class="food-week-energy-unit">Kcal</em>':'')+'</strong></button>';
 }).join('')+'</div></section>';
}
const FOOD_PRESETS=[["usbbq","美式烤肉／自助餐",1500,"餐","美式烤肉或自助餐，二选一","800–2500+"],["curry","咖喱饭和鱼籽肥牛饭",1000,"餐","咖喱饭或鱼籽肥牛饭，一餐任选一种","600–1100"],["burger","汉堡",1000,"餐","成人一餐汉堡，不另计薯条和饮料","500–1200"],["kbbq","韩式烤肉",1200,"餐","成人一餐烤肉，含常见主食、蘸料及配菜","800–1800"],["skewer","肉串",1100,"餐","约450克普通烤肉串可食部分","900–1350"],["pizzameal","披萨",900,"餐","成人一餐披萨","600–1300"],["hotpot","火锅",1200,"餐","成人一餐火锅，含肉、主食、蘸料","700–1800"],["friedchicken","炸鸡",1100,"餐","成人一餐炸鸡及常见配菜","700–1600"],["soda","可乐／雪碧",210,"500ml","普通含糖汽水 500ml（两者任选一种）","约160–230"],["salad","健康饮食",300,"200克","混合沙拉等健康饮食，200克为默认份量，热量按实际食材和调味调整","约300"],["lightmeal","非断轻食",200,"次","每次记录从本周进度扣减200 kcal","200"],["highmeal","其它高能饮食",1000,"餐","其它高能饮食，按自定义标准记录","1000"]];
function foodPresetArt(p){
 if(p[0]==='lightmeal')return '<img class="food-preset-art" src="./art/exercise-diet-v5547.webp" alt="" width="512" height="384" decoding="async">';
 if(p[0]==='salad')return '<img class="food-preset-art" src="./art/food-salad-v56417.webp" alt="" width="512" height="384" decoding="async">';
 if(['highmeal'].includes(p[0]))return '<img class="food-preset-art" src="./art/food-'+p[0]+'-v557.webp" alt="" width="512" height="384" decoding="async">';
 if(p[0]==='soda')return '<img class="food-preset-art" src="./art/food-soda-v552.svg" alt="" width="512" height="384" decoding="async">';
 return '<img class="food-preset-art" src="./art/food-'+p[0]+'-v549.webp" alt="" width="512" height="384" decoding="async">';
}
function foodPresetKey(key){return ['usbbq','curry','burger','kbbq','skewer','pizzameal','hotpot','friedchicken','soda','lightmeal','noodles','salad','highmeal'].includes(key)?key:''}
function isHighCalorieMeal(r){
 const preset=foodPresetKey(r.preset);
 if(preset==='salad')return Number(r.kcal)>=900;
 if(preset&&preset!=='soda')return true;
 const name=String(r.name||'');
 if(/烤肉|自助餐|咖[喱哩]|汉堡|肉串|烤串|烧烤|披萨|比萨|火锅|炸鸡|burger|pizza|bbq/i.test(name))return true;
 if(preset==='soda'||/^(?:可乐|雪碧|可乐[／/]雪碧)(?:\s*\d+\s*(?:ml|毫升))?$/i.test(name.trim()))return false;
 // Legacy entries have no preset key; use the lowest existing high-calorie meal preset (900 kcal).
 return Number(r.kcal)>=900;
}
function foodPlanStatus(today){
 const first=localDate(addDays(dateFromISO(today),-6));
 const meals=(state.foodRecords||[]).filter(r=>r.date>=first&&r.date<=today&&isHighCalorieMeal(r)).sort((a,b)=>b.date.localeCompare(a.date)||b.time.localeCompare(a.time));
 const last=meals[0],next=last?localDate(addDays(dateFromISO(last.date),7)):'';
 return '<section class="food-plan '+(last?'food-plan-warn':'food-plan-ready')+'" role="status"><div><strong>'+(last?'高热量餐 · 暂缓安排':'高热量餐 · 可以安排')+'</strong><small>'+(last?'近7天已记录 '+meals.length+' 次 · 最近 '+safe(last.name)+'（'+last.date.slice(5).replace('-','/')+'）':'近7天未记录高热量餐')+'</small></div>'+(last?'<span>'+next.slice(5).replace('-','/')+' 起可安排</span>':'<span class="food-plan-mark" aria-hidden="true">✓</span>')+'</section>';
}
function foodPresetList(){return '<section class="food-panel food-presets" aria-label="饮食预设"><div class="food-preset-grid">'+FOOD_PRESETS.map(p=>'<button type="button" data-food-preset="'+p[0]+'"><div class="food-art-slot">'+foodPresetArt(p)+'</div><div class="food-preset-copy"><span>'+safe(p[1])+'</span><strong>'+p[2]+' <em>kcal</em>'+(['soda','salad'].includes(p[0])?'<small class="food-volume">'+safe(p[3])+'</small>':'')+'</strong></div></button>').join('')+'</div></section>'}
function foodPresetOpen(key){const p=FOOD_PRESETS.find(x=>x[0]===key);if(!p)return;if(key==='lightmeal'){const prior=state;state={...state,foodRecords:[...(state.foodRecords||[]),{id:uid(),date:foodDay,name:p[1],kcal:200,time:foodNow(),preset:key}]};if(!persist()){state=prior;return}render();toast('已记录非断轻食 · 本周进度扣减200 kcal');return}foodHistoryOpen=false;foodRequest++;foodStatus='';foodDraft={id:null,date:foodDay,name:p[1]+(['soda','salad'].includes(p[0])?' '+p[3]:''),kcal:p[2],time:foodNow(),photo:null,busy:false,preset:key};render();}
function foodPresetFields(d){if(!d?.preset)return '';const p=FOOD_PRESETS.find(x=>x[0]===d.preset);if(!p)return '';return '<p class="food-note">'+safe(p[4])+' · 参考 '+safe(p[5])+' kcal/'+safe(p[3])+'</p>'}
function renderFoodEditor(d){return (d?'<div class="food-editor-overlay"><section class="food-panel food-editor" role="dialog" aria-modal="true" aria-label="饮食记录编辑"><form id="foodEntryForm"><h2>'+(d.id?'编辑饮食':'添加饮食')+'</h2>'+
 '<p class="food-note">记录日期：'+safe(formatDate(d.date))+'</p><label>食物<input name="name" type="text" maxlength="500" required placeholder="例如：米饭、鸡肉" value="'+safe(d.name||'')+'"></label>'+
 foodPresetFields(d)+
 '<div class="food-fields"><label>热量（kcal）<input name="kcal" type="number" inputmode="numeric" min="0" max="100000" step="1" required value="'+safe(d.kcal??'')+'"></label><label>时间<input name="time" type="time" required value="'+safe(d.time)+'"></label></div>'+
 '<div class="food-actions"><button type="button" class="food-secondary" data-food-cancel>取消</button><button type="submit" class="food-primary">保存</button></div></form></section></div>':'');}
function renderFood(){
 const list=foodEntries(foodDay),total=foodTotal(list),today=localDate(),d=foodDraft;
 return '<div class="food-page">'+
 '<header class="food-hero"><img class="food-hero-art" src="./art/food-action-v5485.webp?v=5.48.5" alt=""><div class="food-hero-copy"><h1>饮食记录</h1></div></header>'+
 foodPresetList()+renderFoodWeek(today)+
 renderFoodEditor(d)+
 (foodHistoryOpen&&!d?'<div class="food-editor-overlay"><section class="food-panel food-editor food-day-history" role="dialog" aria-modal="true" aria-label="当日饮食详情"><h2><span>'+safe(formatDate(foodDay))+' 饮食详情</span><span class="food-record-total">'+total.toLocaleString('zh-CN')+' <em>kcal</em></span></h2><div class="food-record-list">'+
(list.length?list.map(r=>'<div class="food-row"><time>'+safe(r.time)+'</time><div class="food-row-name">'+safe(r.name)+'</div><strong>'+r.kcal.toLocaleString('zh-CN')+' <em>kcal</em></strong><button type="button" data-food-edit="'+safe(r.id)+'">编辑</button><button type="button" data-food-delete="'+safe(r.id)+'">删除</button></div>').join(''):'<p class="food-empty">当天暂无记录</p>')+'</div><div class="food-actions"><button type="button" class="food-secondary" data-food-history-close>关闭</button></div></section></div>':'')+'</div>';
}
function foodSetDay(day){if(!validRestDate(day))return;foodDay=day;foodDraft=null;foodRequest++;foodStatus='';render()}
function foodOpen(r=null){foodHistoryOpen=false;foodRequest++;foodStatus='';foodDraft={id:r?.id||null,date:r?.date||foodDay,name:r?.name||'',kcal:r?.kcal??'',time:r?.time||foodNow(),photo:null,busy:false,preset:foodPresetKey(r?.preset)};render()}
function foodSave(form){
 const raw=form.elements.kcal.value.trim(),name=form.elements.name.value.trim(),kcal=Number(raw),time=form.elements.time.value;
 if(!foodDraft||!name||!raw||!Number.isFinite(kcal)||kcal<0||kcal>100000||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||!validRestDate(foodDraft.date)){toast('请检查饮食记录');return}
 const preset=foodPresetKey(foodDraft.preset);
 const r={id:foodDraft.id||uid(),date:foodDraft.date,name:name.slice(0,500),kcal:Math.round(kcal),time,...(preset?{preset}:{})};
 const prior=state,next=[...(state.foodRecords||[])].filter(x=>x.id!==r.id);next.push(r);
 state={...state,foodRecords:next};if(!persist()){state=prior;return}
 foodDraft=null;foodRequest++;foodStatus='';render();toast('饮食已保存')
}

document.addEventListener('change',e=>{
 if(e.target.id==='foodDate')foodSetDay(e.target.value);
});
document.addEventListener('click',e=>{
 const date=e.target.closest('[data-food-date]');if(date){foodHistoryOpen=foodEntries(date.dataset.foodDate).length>0;foodSetDay(date.dataset.foodDate);return}
 if(e.target.closest('[data-food-history-close]')){foodHistoryOpen=false;render();return}
 const day=e.target.closest('[data-food-day]');if(day){foodSetDay(localDate(addDays(dateFromISO(foodDay),Number(day.dataset.foodDay))));return}
 const preset=e.target.closest('[data-food-preset]');if(preset){foodPresetOpen(preset.dataset.foodPreset);return}
 if(e.target.closest('[data-food-cancel]')){foodDraft=null;foodRequest++;foodStatus='';render();return}
 const edit=e.target.closest('[data-food-edit]');if(edit){const r=state.foodRecords?.find(x=>x.id===edit.dataset.foodEdit);if(r)foodOpen(r);return}
 const del=e.target.closest('[data-food-delete]');if(del){if(!confirm('删除这条饮食记录？'))return;const prior=state;state={...state,foodRecords:state.foodRecords.filter(x=>x.id!==del.dataset.foodDelete)};if(!persist()){state=prior;return}render();return}
});
document.addEventListener('submit',e=>{
 if(e.target.id==='foodEntryForm'){e.preventDefault();foodSave(e.target);return}

});

let statsDetail=null,statsPeriod='month',statsAnchor=localDate(),foodWindowEnd=localDate(),statsSelectedDay=localDate();
function detailDates(){
 const today=localDate(),anchor=statsAnchor>today?today:statsAnchor;
 if(statsPeriod==='week')return Array.from({length:7},(_,i)=>localDate(addDays(dateFromISO(anchor),i-6)));
 const d=dateFromISO(anchor),last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
 return Array.from({length:last},(_,i)=>localDate(new Date(d.getFullYear(),d.getMonth(),i+1,12))).filter(date=>date<=today);
}
function openStatsDetail(kind){statsDetail=['weight','cardio'].includes(kind)?'training':kind;statsPeriod='month';statsAnchor=kind==='food'?foodWindowEnd:localDate();statsSelectedDay=statsAnchor;render()}
function shiftStatsDetail(direction){
 if(statsPeriod==='week'){const next=localDate(addDays(dateFromISO(statsAnchor),direction*7));statsAnchor=next>localDate()?localDate():next;}
 else {const d=dateFromISO(statsAnchor),next=localDate(new Date(d.getFullYear(),d.getMonth()+direction+1,0,12));statsAnchor=next>localDate()?localDate():next;}
 render();
}
function selectedStatsDate(dates){return dates.includes(statsSelectedDay)?statsSelectedDay:dates[dates.length-1]}
function detailWeightChart(dates){
 const selected=selectedStatsDate(dates),points=dates.map((date,i)=>({date,weight:recordedWeight(date),x:42+i*528/Math.max(1,dates.length-1)}));
 const measured=points.filter(p=>p.weight!==null),first=measured[0],last=measured[measured.length-1],value=recordedWeight(selected);
 const average=measured.length?measured.reduce((n,p)=>n+p.weight,0)/measured.length:null,change=first&&last?last.weight-first.weight:null;
 const summary='<div class="clear-weight-overview"><div><span>'+formatDate(selected)+'</span><strong>'+(value===null?'未称重':formatWeightValue(value)+'<small>kg</small>')+'</strong></div><div class="clear-weight-other"><span>月度变化 '+(change===null?'—':(change>0?'+':'')+change.toFixed(1)+' kg')+'</span><span>实测均值 '+(average===null?'—':average.toFixed(2)+' kg')+'</span></div></div>';
 let chart='<div class="clear-weight-empty">本月暂无称重记录</div>';
 if(measured.length){
  const values=measured.map(p=>p.weight),stepY=Math.max(.5,Math.ceil((Math.max(...values)-Math.min(...values))/4*2)/2),low=Math.floor((Math.min(...values)-.1)/stepY)*stepY,high=Math.ceil((Math.max(...values)+.1)/stepY)*stepY;
  points.forEach(p=>p.y=p.weight===null?null:22+(high-p.weight)/(high-low)*100);
  const lines=points.slice(1).map((p,i)=>p.y!==null&&points[i].y!==null?'<line x1="'+points[i].x+'" y1="'+points[i].y+'" x2="'+p.x+'" y2="'+p.y+'"/>':'').join('');
  const y=n=>22+(high-n)/(high-low)*100;
  const axes=Array.from({length:Math.round((high-low)/stepY)+1},(_,i)=>high-i*stepY).map(n=>'<line class="clear-gridline" x1="42" y1="'+y(n)+'" x2="570" y2="'+y(n)+'"/><text class="clear-axis" x="35" y="'+(y(n)+4)+'" text-anchor="end">'+n.toFixed(1)+'</text>').join('');
  const avg='<line class="weight-avg-line" x1="42" x2="570" y1="'+y(average)+'" y2="'+y(average)+'"/>';
  const areas=points.slice(1).map((p,i)=>p.y!==null&&points[i].y!==null?'<path class="weight-area" d="M'+points[i].x+' 122 L'+points[i].x+' '+points[i].y+' L'+p.x+' '+p.y+' L'+p.x+' 122 Z"/>':'').join('');
  const extrema=[first,measured.reduce((a,b)=>a.weight>=b.weight?a:b),measured.reduce((a,b)=>a.weight<=b.weight?a:b),last];
  const chosenPoint=points.find(p=>p.date===selected&&p.y!==null);
  const marked=[...new Map([chosenPoint,...extrema].filter(Boolean).map(p=>[p.date,p])).values()];
  const placed=[];
  const valuesText=marked.map(p=>{const x=Math.max(45,Math.min(565,p.x)), yy=p.y<35?p.y+17:p.y-9;if(placed.some(q=>Math.abs(q.x-x)<48&&Math.abs(q.y-yy)<15))return '';placed.push({x,y:yy});return '<text class="weight-value-label'+(p.date===selected?' active':'')+'" x="'+x+'" y="'+yy+'" text-anchor="middle">'+formatWeightValue(p.weight)+'</text>'}).join('');
  const dots=points.map(p=>p.y===null?'':'<g data-stat-day="'+p.date+'" role="button" aria-label="'+p.date+' '+formatWeightValue(p.weight)+' kg"><circle class="plot-hit" cx="'+p.x+'" cy="'+p.y+'" r="15"/><circle class="plot-dot'+(p.date===selected?' selected':'')+'" cx="'+p.x+'" cy="'+p.y+'" r="'+(p.date===selected?5:3)+'"/></g>').join('');
  const step=Math.ceil(dates.length/6),axisIndices=[];
  for(const i of [points.length-1,0,...points.map((p,i)=>i).filter(i=>i%step===0)])if(!axisIndices.includes(i)&&axisIndices.every(j=>Math.abs(points[j].x-points[i].x)>=55))axisIndices.push(i);
  const labels=points.filter((p,i)=>axisIndices.includes(i)).map(p=>'<text class="clear-axis" x="'+p.x+'" y="145" text-anchor="middle">'+Number(p.date.slice(5,7))+'/'+Number(p.date.slice(8))+'</text>').join('');
  const chosen=points.find(p=>p.date===selected),marker=chosen&&chosen.y!==null?'<line class="clear-selected-line" x1="'+chosen.x+'" y1="25" x2="'+chosen.x+'" y2="122"/>':'';
  chart='<div class="clear-weight-plot"><svg viewBox="0 0 600 153" preserveAspectRatio="none" role="img" aria-label="实际体重曲线，纵轴公斤，缺测日期断开">' +areas+axes+avg+marker+'<g class="stats-weight-lines">'+lines+'</g>' +dots+valuesText+labels+'</svg></div>';
 }
 return '<section class="training-weight-panel clear-weight-panel"><h3>体重跟踪<small>kg</small></h3>'+summary+chart+'<div class="weight-chart-key">┄ 月度均值 · 点击圆点查看当日体重</div></section>';
}
function cardioAmount(cell,kind,compact=false){
 const n=Number((cell.value*(kind===2?1000/3:20)).toFixed(1));
 return n?String(n)+(kind===2?'米':'分钟')+(cell.partial?'*':''):cell.partial?'?':'—';
}
function detailCardioRows(dates){
 const selected=selectedStatsDate(dates);
 const {rows}=cardioStats(state.records,dates);
 const totals='<div class="clear-month-totals">'+rows.map((r,i)=>'<span class="cardio-color-'+i+'">'+r.label+'<b>'+cardioAmount({value:r.total,partial:r.partial},i)+'</b></span>').join('')+'</div>';
 const offset=(dateFromISO(dates[0]).getDay()+6)%7, count=Math.ceil((offset+dates.length)/7);
 const cards=dates.map((date,i)=>{
 const active=rows.map((r,j)=>({label:r.label,cell:r.cells[i],kind:j})).filter(r=>r.cell.value||r.cell.partial).sort((a,b)=>b.cell.minutes-a.cell.minutes||a.kind-b.kind);
 const kind=active.length?'cardio-color-'+active[0].kind:'empty';
 const label=formatDate(date)+'，'+(active.length?active.map(r=>r.label+' '+cardioAmount(r.cell,r.kind)).join('，'):'无有氧记录');
 const tags=active.map(r=>'<span>'+r.label+'<b>'+cardioAmount(r.cell,r.kind)+'</b></span>').join('');
 return '<button type="button" data-stat-day="'+date+'" class="month-training-day '+kind+(date===selected?' selected':'')+(active.length>1?' multi':'')+'" aria-label="'+safe(label)+'" aria-pressed="'+(date===selected)+'"><strong>'+Number(date.slice(8))+'</strong><span class="month-training-rounds">'+(tags||'—')+'</span></button>';
 }).join('');

 return '<section class="training-cardio-panel clear-cardio-panel"><h3>有氧分布</h3>'+totals+'<div class="training-weekdays">'+['一','二','三','四','五','六','日'].map(w=>'<span>'+w+'</span>').join('')+'</div><div class="month-training-grid" style="--month-rows:'+count+'">'+('<span aria-hidden="true"></span>').repeat(offset)+cards+'</div></section>';
}
function renderStatsDetail(){
 if(!statsDetail)return '';
 const dates=detailDates(),today=localDate(),kind=statsDetail,title=kind==='food'?'饮食日历':'体重与有氧';
 const month=statsAnchor.slice(0,4)+'年'+Number(statsAnchor.slice(5,7))+'月';
 const range=statsPeriod==='week'?formatDate(dates[0])+'—'+formatDate(dates[dates.length-1]):month;
 let body='';
 if(kind==='training')body=detailWeightChart(dates)+detailCardioRows(dates);
 if(kind==='food'){
  const offset=dateFromISO(dates[0]).getDay();
  body='<div class="stats-food-month">'+['日','一','二','三','四','五','六'].map(x=>'<span class="stats-weekday">'+x+'</span>').join('')+Array.from({length:offset},()=>'<span></span>').join('')+dates.map(d=>{const list=foodEntries(d);return '<button type="button" data-stats-food-date="'+d+'" class="'+(list.length?'has-food':'')+'"><strong>'+Number(d.slice(8))+'</strong><span>'+safe(list.map(r=>r.name).join('\n')||'—')+'</span><small>'+(list.length?foodTotal(list)+' kcal':'')+'</small></button>'}).join('')+'</div>';
 }
 const periods=kind==='food'?'<div class="stats-period"><button type="button" data-stats-period="week" class="'+(statsPeriod==='week'?'active':'')+'">7天</button><button type="button" data-stats-period="month" class="'+(statsPeriod==='month'?'active':'')+'">月度</button></div>':'';
 const rangeUnit=statsPeriod==='week'?'周':'月';
 const header=kind==='training'?'<header><h2>'+title+'</h2></header>':'<header><button type="button" data-stats-close>‹ 返回</button><h2>'+title+'</h2><button type="button" data-stats-today>今天</button></header>';
 return '<section class="stats-detail stats-detail-'+kind+'" role="region" aria-label="'+title+'详情">'+header+periods+'<nav class="stats-range"><button type="button" data-stats-shift="-1" aria-label="上一'+rangeUnit+'">‹</button><strong>'+range+'</strong><button type="button" data-stats-shift="1" aria-label="下一'+rangeUnit+'" '+(statsAnchor>=today?'disabled':'')+'>›</button></nav><div class="stats-detail-body">'+body+'</div></section>';
}
function toggleWeightPrompt(){
 const prior=state;state={...state,settings:{...state.settings,weightPromptPaused:!state.settings.weightPromptPaused}};
 if(!persist()){state=prior;return}startupWeightPending=false;render();toast(state.settings.weightPromptPaused?'已暂停称重提醒，缺测日期留空':'已恢复每日称重提醒');
}
document.addEventListener('click',e=>{
 const selected=e.target.closest('[data-stat-day]');
 if(selected){
  const scroll=selected.closest('.stats-detail-body').scrollTop;
  statsSelectedDay=selected.dataset.statDay;
  render();
  document.querySelector('.stats-detail-body').scrollTop=scroll;
  document.querySelector('button[data-stat-day="'+statsSelectedDay+'"]')?.focus({preventScroll:true});
  return;
 }
 const open=e.target.closest('[data-stats-open]');if(open){openStatsDetail(open.dataset.statsOpen);return}
 if(e.target.closest('[data-stats-close]')){statsDetail=null;render();return}
 const period=e.target.closest('[data-stats-period]');if(period){statsPeriod=period.dataset.statsPeriod;render();return}
 const shift=e.target.closest('[data-stats-shift]');if(shift){shiftStatsDetail(Number(shift.dataset.statsShift));return}
 if(e.target.closest('[data-stats-today]')){statsAnchor=localDate();statsSelectedDay=statsAnchor;render();return}
 const food=e.target.closest('[data-stats-food-date]');if(food){statsDetail=null;foodDay=food.dataset.statsFoodDate;foodHistoryOpen=foodEntries(foodDay).length>0;view='food';render();return}
 const page=e.target.closest('[data-food-window]');if(page){const end=localDate(addDays(dateFromISO(foodWindowEnd),Number(page.dataset.foodWindow)*14));foodWindowEnd=end>localDate()?localDate():end;render();return}
 if(e.target.closest('[data-weight-pause]')){toggleWeightPrompt();return}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&statsDetail){statsDetail=null;render()}});

render();
scheduleLocalMidnightRefresh();

document.addEventListener('submit',e=>{
 if(e.target.id!=='dietEditForm')return;
 e.preventDefault();
 const input=e.target.elements.kcal,raw=input.value.trim(),n=Number(raw);
 if(!raw||!Number.isFinite(n)||n<0){input.reportValidity();return}
 if(setDietLog(e.target.dataset.date,n)){dietEditDate=null;render()}
});

document.addEventListener('submit',e=>{if(e.target.id==='zenDaysForm'){e.preventDefault();saveZenDays(Number(e.target.elements.days.value))}});

function renderGymEdit(day){const v=gymTimes(day);return '<div class="history-weight-entry"><div class="history-weight-line"><strong>健身房</strong><span class="history-weight-value">'+ (v?eatClock(v.start)+' — '+eatClock(v.last):'未记录')+'</span><button type="button" class="weight-edit-button" data-gym-edit>编辑</button></div><form hidden class="gym-edit-form weight-form" data-gym-date="'+safe(day)+'"><label>开始 <input type="time" name="start" required value="'+(v?eatClock(v.start):'')+'"></label><label>结束 <input type="time" name="end" required value="'+(v?eatClock(v.last):'')+'"></label><button type="submit">保存</button><button type="button" class="weight-cancel" data-gym-edit>取消</button><button type="button" data-gym-clear>取消今日健身房记录</button></form></div>'}
document.addEventListener('click',e=>{const b=e.target.closest('[data-gym-edit]');if(b){b.closest('.gym-modal')?.remove()}});
document.addEventListener('submit',e=>{const f=e.target;if(!f.matches('.gym-edit-form'))return;e.preventDefault();const day=f.dataset.gymDate,a=Date.parse(day+'T'+f.elements.start.value),b=Date.parse(day+'T'+f.elements.end.value);if(!Number.isFinite(a)||!Number.isFinite(b)||b<a){toast('请检查开始和结束时间');return}const prior=state;state={...state,gymVisits:{...state.gymVisits,[day]:{startAt:a,endAt:b,manualOverride:true}}};if(!persist()){state=prior;return}f.closest('.gym-modal')?.remove();render();toast('健身房时间已保存')});

document.addEventListener('click',e=>{const b=e.target.closest('[data-gym-clear]');if(!b)return;const day=b.closest('form').dataset.gymDate;if(!confirm('取消当天健身房时间？运动记录和热量将保留。'))return;const prior=state;state={...state,gymVisits:{...state.gymVisits,[day]:{cancelled:true}}};if(!persist()){state=prior;return}b.closest('.gym-modal')?.remove();render();toast('已取消健身房时间')});

document.addEventListener('click',e=>{if(e.target.closest('[data-gym-open]')){document.querySelector('.gym-modal')?.remove();const day=localDate(),v=gymTimes(day),el=document.createElement('div');el.className='if6-eat-overlay gym-modal';el.innerHTML='<button type="button" class="if6-eat-backdrop" data-gym-close aria-label="关闭"></button><div class="if6-eat-sheet" role="dialog" aria-modal="true" aria-label="健身房时间"><h2>健身房时间</h2><form class="gym-edit-form" data-gym-date="'+safe(day)+'"><label>开始时间<input type="time" name="start" required value="'+eatClock(v?.start??Date.now())+'"></label><label>结束时间<input type="time" name="end" required value="'+eatClock(v?.last??Date.now())+'"></label><div class="if6-eat-form-actions"><button type="button" data-gym-close>取消</button><button type="submit">保存</button></div><button type="button" class="if6-eat-remove" data-gym-clear>取消今日健身房记录</button></form></div>';document.body.append(el)}if(e.target.closest('[data-gym-close]'))e.target.closest('.gym-modal')?.remove()});
