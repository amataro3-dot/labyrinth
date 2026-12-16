import*as C from"./core.js?v=28";
import{T,SAN,LANG,langSwitch,applyStatic}from"./i18n.js?v=28";
import*as Q from"./paper.js?v=28";
const{db,ref,set,push,get,onValue,runTransaction,onDisconnect,serverTimestamp,N,cl,wk,nb,reach,cpuBoard,cpuMove}=C;
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let me,name,rid,R={},ROOM={},VF="",fpick={},ffd={},local=0,lvl=2,lastEv=0,lastTn=0,stT=0,cpuT=0,busy=0,go=0,lastPh="",tool="S",E={S:"",G:"",W:[]},lgHold=0,lgTouch=0,betView=0,cdReg=0,so=0,go2=0,DS="",dwr={};
const setp=(o,p,v)=>{const k=p.split("/");let x=o;k.slice(0,-1).forEach(a=>x=x[a]??={});v===null?delete x[k.at(-1)]:x[k.at(-1)]=v};
/* ---- フロア対戦: 部屋の中に A〜D の試合の置き場所(fl/A など)を作り、見ているフロアのデータを R に重ねる ---- */
const FL=["A","B","C","D"],FK=["phase","slots","boards","tb","prog","g","log","bets","bonus","bq","bt","bgo"];
const FLM=()=>!local&&ROOM?.phase==="floor";
const fdone=f=>f?.g?.stage==="reveal";
const fkeys=m=>m==="double"?["a","a2","b","b2"]:["a","b"];
const myFl=()=>Object.keys(ROOM.fl||{}).find(F=>Object.values(ROOM.fl[F].slots||{}).includes(me))||"";
const actFl=()=>{const F=myFl();return F&&!fdone(ROOM.fl[F])?F:""};
const fview=F=>{const f=ROOM.fl?.[F]||{},V={...ROOM};FK.forEach(k=>V[k]=f[k]);V.set={...(ROOM.set||{}),mode:f.mode};V.flF=F;return V};
function rebuild(){if(local)return;if(!FLM()){R=ROOM;VF="";return}
 const fl=ROOM.fl||{},ks=Object.keys(fl).sort(),a=actFl();let v=a||VF;
 if(!a){const bq=ks.find(F=>fl[F].phase==="bonus"&&fl[F].bq?.[me]&&!fl[F].bonus?.[me]);if(bq)v=bq}
 if(!fl[v])v=ks.find(F=>fl[F].bets?.[me])||ks[0]||"";
 if(v!==VF){VF=v;const g=fl[v]?.g;lastEv=g?.ev?.id||0;lastTn=g?.tn?.id||0;betView=0}
 R=fview(VF)}
const fp=p=>FLM()&&VF&&FK.includes(p.split("/")[0])?`fl/${VF}/${p}`:p;
const put=(p,v)=>{if(local){setp(R,p,v);draw()}else return set(ref(db,`rooms/${rid}/${fp(p)}`),v)};
const psh=(p,v)=>{if(local){setp(R,p+"/"+Date.now()+Math.random().toString(36).slice(2,6),v);draw()}else return push(ref(db,`rooms/${rid}/${fp(p)}`),v)};
const rput=(p,v)=>set(ref(db,`rooms/${rid}/${p}`),v),rpsh=(p,v)=>push(ref(db,`rooms/${rid}/${p}`),v);
/* その試合を進める係: ふつうは管理者。フロア対戦では、そのフロアにいる最初の対戦者 */
const isDrv=()=>FLM()?SK().map(k=>R.slots?.[k]).find(u=>u&&R.players?.[u])===me:R.admin===me;
/* どこかのフロアで対戦している人 */
const fAny=u=>Object.values(ROOM.fl||{}).some(f=>Object.values(f.slots||{}).includes(u));
const P=u=>R.players?.[u]?.name||"?",PN=u=>R.g?.names?.[u]||P(u);
const MULTI=()=>R.set?.mode==="multi",MC=["c1","c2","c3","c4","c5","c6","c7"],mcnt=s=>MC.filter(k=>s[k]).length,DBL=()=>R.set?.mode==="double",SK=()=>DBL()?["a","a2","b","b2"]:MULTI()?["q",...MC]:["a","b"],TM={tA:["a","a2"],tB:["b","b2"]},SL={a:"A1",a2:"A2",b:"B1",b2:"B2"};
const isF=u=>!!u&&SK().some(k=>R.slots?.[k]===u);
const mem=t=>TM[t].map(k=>R.slots?.[k]).filter(Boolean);
const tOf=u=>DBL()?(TM.tA.some(k=>R.slots?.[k]===u)?"tA":TM.tB.some(k=>R.slots?.[k]===u)?"tB":null):(isF(u)?u:null);
const gids=()=>DBL()?["tA","tB"]:MULTI()?[R.slots?.q]:[R.slots?.a,R.slots?.b];
const gname=id=>DBL()?mem(id).map(P).join("&"):P(id);
const fmode=F=>R.set?.fm?.[F]||"single",flab=(m,k)=>m==="double"?SL[k]:(k==="a"?"1":"2");
const ffull=F=>fkeys(fmode(F)).every(k=>R.fs?.[F]?.[k]&&R.players?.[R.fs[F][k]]);
const slab=u=>{if(R.set?.mode==="floor"&&R.phase==="lobby"){for(const F of FL)for(const k in R.fs?.[F]||{})if(R.fs[F][k]===u)return F+"-"+flab(fmode(F),k);return T("観戦")}const k=Object.keys(R.slots||{}).find(x=>R.slots[x]===u);return k?(DBL()?SL[k]:MULTI()?(k==="q"?T("出題者"):T("参加")):T("対戦")):T("観戦")};
const wr=(g,id)=>g.mem?.[id]?.[0]||id;
const msgs=o=>Object.entries(o||{}).sort((x,y)=>x[0]<y[0]?-1:1).map(e=>e[1]);
const show=id=>{["title","lobby","setup","bonus","tour","game"].forEach(s=>$("#"+s).hidden=s!==id);document.body.dataset.s=id;guardBack(id)};
/* 戻るボタンの確認(backguard.js): 最初の画面は「ホームに戻りますか？」、待ちあいは「ルームから出ますか？」(はいで部屋を出る)、
   ゲーム中(壁を置く・ボーナス・大会・迷路)は「ゲームをやめますか？」(CPU対戦は最初の画面へ、オンラインは部屋を出る) */
function guardBack(id){if(!window.BackGuard)return;const out=()=>{const b=$("#out");if(b&&b.onclick)b.onclick();else location.reload()};
 if(id==="title")BackGuard.set("home");else if(id==="lobby")BackGuard.set("room",out);else BackGuard.set("game",local?()=>location.reload():out)}
const LS={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
const nameOk=()=>(name=$("#nm").value.trim().slice(0,10))?(LS.set("lab_name",name),1):(alert(T("なまえを入力してね")),0);
const ck=s=>String(s).replace(/[.$#\[\]\/]/g,"_");
const cn=nm=>R.coins?.[ck(nm)]?.n??0;
const PAL=["#e6194b","#3cb44b","#4363d8","#f58231","#911eb7","#008080","#b8860b","#e91e8c"];
const colOf=n=>local?(n===name?Q.BLUE:Q.RED):PAL[R.colors?.[ck(n)]]||"";
const nh=n=>{const c=colOf(n);return c?`<span style="color:${c};">${esc(n)}</span>`:esc(n)};
/* その人の色(まだ決まっていなければ青) */
const pc=n=>colOf(n)||Q.BLUE;
/* 小さいシール+名前。ink=1 なら名前は紺のまま */
const who=(n,ink)=>`<span class="who">${Q.sticker(pc(n),n)}<span${ink?"":` style="color:${pc(n)}"`}>${esc(n)}</span></span>`;
/* 対戦の片方(1人、またはチームの2人)の名前。u の一覧と、短い呼び名 */
const side=id=>DBL()?(R.g?.mem?.[id]||mem(id)):[id];
const team=id=>T("チーム{t}",{t:id==="tA"?"A":"B"});
const vname=id=>DBL()?team(id):PN(id);
/* ダブルスの壁の色: 先に置く人(tb.f)から交互。{壁のキー: 置いた人の色} */
const hcols=t=>{const b=DBL()&&R.tb?.[t];if(!b?.m||!b.f)return;const o=b.m.find(x=>x!==b.f);return Object.fromEntries((b.w||[]).map((k,i)=>[k,pc(PN(i%2?o:b.f))]))};
/* 丸で囲む・外す(選んだもの) */
const pickOn=(b,on,col,sd)=>{b.setAttribute("aria-pressed",!!on);b.querySelector(".ring")?.remove();if(on)b.insertAdjacentHTML("beforeend",Q.ring(col,sd))};
/* ログの1行を、ノートの書き方にする。Firebase のログは日本語の形のまま(古い版と同じ)。ここで各自の言語にする。
   c: ""=ふつうの行 / "tn"=番の区切り / "rd"=まん中の灰色(はじめ・第N周) / "hl"=黄色いマーカー */
const nhs=s=>{const ps=s.split("&");return ps.length>1&&ps.every(p=>colOf(p))?ps.map(nh).join("&amp;"):nh(s)};
const NG=()=>`<span class="ng">✗ ${T("壁!")}</span>`,OKT=()=>`<span class="ok">◯ ${T("進めた")}</span>`;
function lgc(x){let m;const r=(h,c="")=>({h,c});
 if(m=x.match(/^(.+):([A-F][1-6]) to ([A-F][1-6])\.\.\.(OK|MISS)$/u))return r(`${nhs(m[1])} ${m[2]} → ${m[3]} ${m[4]==="OK"?OKT():NG()}`);
 if(m=x.match(/^(.+):(LAST )?TURN$/u))return r("▶ "+T(m[2]?"{n}のラストターン":"{n}の番",{n:nhs(m[1])}),"tn");
 if(m=x.match(/^(.+):START\(出題者\)$/u))return r(T("はじめ: 出題者 {n}",{n:nhs(m[1])}),"rd");
 if(m=x.match(/^(.+):START$/u)){const g=R.g,o=g?.order,b=o&&!g.multi?g.names?.[o[1]]:"";return r(b?T("はじめ: {a} 先攻・{b} 後攻",{a:nhs(m[1]),b:nhs(b)}):T("はじめ: {a} 先攻",{a:nhs(m[1])}),"rd")}
 if(m=x.match(/^(.+):GOAL$/u)){const g=R.g,i=g?.multi?(g.arr||[]).findIndex(u=>PN(u)===m[1]):-1;return r("🏁 "+T("{n} ゴール!",{n:nhs(m[1])})+(i<0?"":" "+T("{n}位 ",{n:i+1}).trim()),"hl")}
 if(m=x.match(/^(.+):WIN(\(FORFEIT\))?$/u))return r("🏆 "+T("{n} の勝ち!",{n:nhs(m[1])})+(m[2]?T("(不戦勝)"):""),"hl");
 if(x==="DRAW")return r("🤝 "+T("引き分け!"),"hl");
 if(x==="SUDDEN DEATH")return r(T("サドンデス!!!"),"hl");
 if(x==="REVEAL")return r(T("壁の公開"),"rd");
 if(m=x.match(/^— 第(\d+)周 —$/u))return r("— "+T("{n}周目",{n:m[1]})+" —","rd");
 if(m=x.match(/^🎯HIT: (.*)$/u))return r("🎯 "+T("当たり:")+" "+(m[1]==="none"?T("なし"):m[1].split(", ").map(nh).join(T("、"))));
 if(m=x.match(/^🪙 (.*)$/u))return r("🪙 "+m[1].split(", ").map(t=>{const i=t.lastIndexOf(" ");return i<0?esc(t):nh(t.slice(0,i))+esc(t.slice(i).replace("-","−"))}).join("・"),"hl");
 if(m=x.match(/^💥 (.+?)さんのボーナスウォール命中 \+2$/u))return r("💥 "+T("{n} のボーナスウォール命中 🪙+2",{n:nh(m[1])}));
 if(m=x.match(/^🏁 (.*)$/u))return r("🏁 "+m[1].split(", ").map(t=>{const k=t.match(/^(\d+)位 (.+)$/u),q=t.match(/^出題者 (.+) の勝ち\(誰もゴールできず\)$/u);return k?esc(T("{n}位 ",{n:k[1]}))+nh(k[2]):q?T("出題者 {n} の勝ち(誰もゴールできず)",{n:nh(q[1])}):esc(t)}).join(T("、")),"hl");
 return r(esc(x))}
/* 対戦中のログ(3行のメモ)。番の区切りは出さず、いちばん下に「▶ 〇〇の番 … となりのマスをタップ」を出す */
function liveLog(mine){const g=R.g||{},e=$("#lg"),keep=e.scrollTop,hold=lgHold||Date.now()-lgTouch<3000,rows=msgs(R.log).slice(-300).map(lgc).filter(x=>x.c!=="tn").map(x=>`<div>${x.h}</div>`);
 if(g.stage==="play"&&g.mv)rows.push(`<div>▶ ${T("{n}の番",{n:nhs(PN(g.mv))})}${g.multi?" … "+T("あと{n}マス進めます",{n:2-(g.st||0)}):mine?" … "+T("となりのマスをタップ"):""}</div>`);
 e.innerHTML=rows.join("");e.scrollTop=hold?keep:e.scrollHeight;if(!$("#flog").hidden)fullLog()}
/* 全ログ: 罫線のメモ用紙を1枚かぶせる */
function fullLog(open){const g=R.g||{},e=$("#fls"),end=open||e.scrollHeight-e.scrollTop-e.clientHeight<30;
 $("#flsub").innerHTML=g.multi?T("マルチ・出題者 {n}",{n:esc(PN(g.q))}):g.order?`${g.order.map(x=>esc(PN(x))).join(" vs ")}・${T(local?"コンピューター戦":DBL()?"ダブルス":"シングル")}`:"";
 $("#flin").innerHTML=msgs(R.log).map(lgc).map(x=>`<div class="${x.c}">${x.c==="hl"?`<span>${x.h}</span>`:x.h}</div>`).join("");
 if(end)e.scrollTop=e.scrollHeight;thumb()}
function thumb(){const e=$("#fls"),t=$("#flth"),r=e.clientHeight/e.scrollHeight;t.hidden=r>=1;t.style.height=e.clientHeight*r+"px";t.style.top=e.offsetTop+e.scrollTop*r+"px"}

/* ---- title / join ---- */
$("#mk").onclick=async()=>{if(!nameOk())return;me??=await C.login();let id;
 do{id=String(1000+Math.floor(Math.random()*9000))}while((await get(ref(db,"rooms/"+id))).exists());
 await set(ref(db,"rooms/"+id),{admin:me,phase:"lobby",set:{walls:10,spec:true}});join(id)};
$("#jn").onclick=async()=>{if(!nameOk())return;me??=await C.login();const id=$("#rid").value.trim(),s=await get(ref(db,"rooms/"+id));
 if(!s.exists())return alert(T("ルームが見つかりません"));
 if(Object.keys(s.val().players||{}).length>=8)return alert(T("満員です(最大8人)"));join(id)};
/* ひとりで練習: 強さ(1〜3)は丸で囲む。壁は −・＋ で10〜20枚 */
let cpLv=2,cpWalls=10;
function cpSync(){document.querySelectorAll("#lv button").forEach(b=>{const on=+b.value===cpLv;b.setAttribute("aria-pressed",on);b.querySelector("svg")?.remove();if(on)b.insertAdjacentHTML("beforeend",Q.ring())});
 $("#cw").textContent=cpWalls;$("#cwm").disabled=cpWalls<=10;$("#cwp").disabled=cpWalls>=20}
$("#lv").onclick=e=>{const b=e.target.closest("button");if(b){cpLv=+b.value;cpSync()}};
$("#cwm").onclick=()=>{cpWalls=Math.max(10,cpWalls-1);cpSync()};$("#cwp").onclick=()=>{cpWalls=Math.min(20,cpWalls+1);cpSync()};
$("#cp").onclick=()=>{if(!nameOk())return;me="me";local=1;lvl=cpLv;const cw=cpWalls;
 R={admin:me,phase:"setup",set:{walls:cw,spec:false,coin:false},players:{me:{name,t:1},cpu:{name:T("コンピューター"),t:2}},slots:{a:me,b:"cpu"},boards:{cpu:cpuBoard(cw)}};draw()};
async function join(id){const cs=(await get(ref(db,`rooms/${id}/set/coin`))).val();
 if(cs){const ps=(await get(ref(db,`rooms/${id}/players`))).val()||{};if(Object.entries(ps).some(([u,p])=>u!==me&&ck(p.name)===ck(name)))return alert(T("その名前は使われています。べつの名前にしてね"))}
 rid=id;const pr=ref(db,`rooms/${id}/players/${me}`);
 await set(pr,{name,t:Date.now()});onDisconnect(pr).remove();lastEv=-1;LS.set("lab_room",id);LS.set("lab_last",id);
 await new Promise(r=>{onValue(ref(db,".info/serverTimeOffset"),s=>{so=s.val()||0;r()},{onlyOnce:true});setTimeout(r,2000)});
 if(cs){const cr=ref(db,`rooms/${id}/coins/${ck(name)}`),c=(await get(cr)).val();
  if(!c||c.n===undefined||(c.off&&Date.now()+so-c.off>300000))await set(cr,{n:5});else if(c.off)await set(ref(db,`rooms/${id}/coins/${ck(name)}/off`),null)}
 await runTransaction(ref(db,`rooms/${id}/colors`),cur=>{cur=cur||{};const k=ck(name);if(cur[k]!=null)return cur;const used=new Set(Object.values(cur)),free=PAL.map((_,i)=>i).filter(i=>!used.has(i)),pool=free.length?free:PAL.map((_,i)=>i);cur[k]=pool[Math.floor(Math.random()*pool.length)];return cur});
 onValue(ref(db,"rooms/"+id),s=>{ROOM=s.val();if(!ROOM){LS.del("lab_room");alert(T("ルームが閉じられました"));return location.reload()}rebuild();watch();draw()})}

/* ---- housekeeping (admin交代・離脱処理) ---- */
/* 接続が切れた人を待つ時間: 60秒(全ゲーム共通のルール。2026-11-25) */
const GONE_WAIT=60000;
const gone={};let wt=0;
function watch(){const pl=R.players||{},ids=Object.keys(pl).sort((a,b)=>pl[a].t-pl[b].t),s=R.slots||{},now=Date.now();let wait=0;
 if(lastEv===-1){lastEv=R.g?.ev?.id||0;lastTn=R.g?.tn?.id||0}
 if(!pl[me]){const pr=ref(db,`rooms/${rid}/players/${me}`);set(pr,{name,t:now});onDisconnect(pr).remove()}
 const miss=u=>{if(pl[u]){delete gone[u];return 0}gone[u]??=now;if(now-gone[u]<GONE_WAIT){wait=1;return 0}return 1};
 if(miss(R.admin)&&ids[0]===me)put("admin",me);
 if(FLM())fwatch(miss,pl);
 else if(R.set?.mode==="floor"){if(R.phase==="lobby"&&(R.admin===me||(!pl[R.admin]&&ids[0]===me)))for(const F in R.fs||{})for(const k in R.fs[F]||{})if(miss(R.fs[F][k]))rput(`fs/${F}/${k}`,null)}
 else if(MULTI())mwatch(miss,pl,ids,s);else for(const k of SK())if(s[k]&&miss(s[k])){const ok2=DBL()?(TM.tA.includes(k)?TM.tB:TM.tA):[k==="a"?"b":"a"],o=ok2.map(x=>s[x]).find(u=>u&&pl[u]);
  if(R.phase==="lobby"){if(R.admin===me||(!pl[R.admin]&&ids[0]===me))put("slots/"+k,null)}
  else if(o===me&&!["end","reveal"].includes(R.g?.stage)){put("slots/"+k,null);
   if(R.phase==="setup"||R.phase==="bonus"){if(R.t?.st==="match"){R.t.k==="tour"?tafter(me):tforf(s[k])}else{put("phase","lobby");alert(T("相手が退出しました"))}}
   else{const mt=tOf(me);psh("log",PN(mt)+":WIN(FORFEIT)");put("g/res",mt);put("g/stage","end")}}}
 if(wait&&!wt)wt=setTimeout(()=>{wt=0;watch()},GONE_WAIT+200)}
/* フロアで抜けた人: 相手側の人が不戦勝にする。全員いなくなったフロアは管理者が引き分けで閉じる */
function fsyn(F,res){const f=ROOM.fl[F],s=f.slots||{},nm=u=>ROOM.players?.[u]?.name||f.nm?.[u]||"?",names={};let order,mem;
 if(f.mode==="double"){order=["tA","tB"];mem={tA:[s.a,s.a2],tB:[s.b,s.b2]};for(const t of order){names[t]=mem[t].map(nm).join("&");mem[t].forEach(u=>names[u]=nm(u))}}
 else{order=[s.a,s.b];mem={[s.a]:[s.a],[s.b]:[s.b]};order.forEach(u=>names[u]=nm(u))}
 return{order,names,mem,stage:"reveal",res,ff:1,hl:1,ev:{id:Date.now(),k:""}}}
function fwatch(miss,pl){const fl=ROOM.fl||{};
 for(const F of Object.keys(fl)){const f=fl[F];if(fdone(f)||f.g?.stage==="end")continue;
  const s=f.slots||{},dbl=f.mode==="double",ks=fkeys(f.mode),tag=F+":"+(f.g?.ev?.id||"s");if(ffd[tag])continue;
  if(!ks.some(k=>s[k]&&pl[s[k]])){if(R.admin===me&&ks.every(k=>!s[k]||miss(s[k]))){ffd[tag]=1;rput(`fl/${F}/g`,fsyn(F,"draw"));rput(`fl/${F}/phase`,"play")}continue}
  for(const k of ks){const u=s[k];if(!u||!miss(u))continue;
   const side=dbl?(TM.tA.includes(k)?TM.tB:TM.tA):[k==="a"?"b":"a"],o=side.map(x=>s[x]).find(x=>x&&pl[x]);if(o!==me)break;
   const mt=dbl?(TM.tA.includes(k)?"tB":"tA"):me,nm=f.g?.names?.[mt]||(dbl?side.map(x=>s[x]).map(x=>pl[x]?.name||"?").join("&"):name);
   ffd[tag]=1;rpsh(`fl/${F}/log`,nm+":WIN(FORFEIT)");
   if(f.phase==="play"&&f.g){rput(`fl/${F}/g/res`,mt);rput(`fl/${F}/g/stage`,"end")}
   else{rput(`fl/${F}/g`,fsyn(F,mt));rput(`fl/${F}/phase`,"play")}
   break}}}

/* ---- lobby ---- */
/* 名前の右に出す役割 */
const role=u=>{const tt=R.set.tt;if(tt)return R.obs?.[u]?T("👀観戦"):T("✔参加");const l=slab(u);return l===T("観戦")?"👀 "+l:l===T("出題者")?"✏️ "+l:"⚔ "+l};
/* 席のボタン(ダブルスとフロア) */
const seat=(l,u)=>`<b>${l}</b>${u&&R.players?.[u]?who(P(u)):`<i>${T("あいています")}</i>`}`;
const ckSet=(id,on,dim)=>{const e=$(id),l=e.parentElement;e.checked=!!on;e.disabled=!!dim;l.classList.toggle("off",!!dim);l.querySelector(".cb")?.remove();e.insertAdjacentHTML("afterend",Q.check(on,dim))};
function lobby(){const pl=R.players||{},ids=Object.keys(pl).sort((x,y)=>pl[x].t-pl[y].t),ad=R.admin===me,s=R.slots||{},mine=isF(me),tt=R.set.tt||"",coin=!!R.set.coin,dbl=DBL(),multi=MULTI(),flm=R.set.mode==="floor",full=flm?FL.some(ffull):multi?!!(s.q&&mcnt(s)>=2):SK().every(k=>s[k]);
 $("#plist").innerHTML=`<div class="h">${T("メンバー")} ${ids.length}/8</div>`+ids.map(u=>`<div class="p${u===me?" me":""}">${who(pl[u].name)}${u===R.admin?Q.crown:""}${u===me?`<small>${T("(自分)")}</small>`:""}<span class="rgt">${coin?`🪙<b>${cn(pl[u].name)}</b>`:""}<span class="${isF(u)&&!tt?"fight":""}">${esc(role(u))}</span></span></div>`).join("");
 const say=t=>`<p>${t}</p>`,vs=(a,b)=>`<div class="vs"><div>${a}</div><em>vs</em><div>${b}</div></div>`,wait1=`<small>${T("対戦者を待ってます…")}</small>`;
 $("#pst").hidden=!!tt;
 $("#pst").innerHTML=flm?say(full?T("そろったフロア:{f}(スタートで同時に始まります)",{f:FL.filter(ffull).join("・")}):T("フロアの席を押してね。人がそろったフロアから始まります")):multi?(full?"":say(T("出題者1人と挑戦者2人以上が必要です"))):dbl?(full?vs(mem("tA").map(u=>who(P(u),1)).join(""),mem("tB").map(u=>who(P(u),1)).join("")):say(T("A1・A2・B1・B2の4人がそろうとスタートできます"))):s.a||s.b?vs(s.a?who(P(s.a),1):wait1,s.b?who(P(s.b),1):wait1):say(T("対戦者はまだいません"));
 const ev=!!tt;$("#bp").hidden=mine||!!full;$("#bx").hidden=!mine;
 $("#sr").hidden=ev||dbl||multi||flm||(!mine&&full);$("#flr").hidden=ev||!flm;if(flm&&!ev)flobby(ad);$("#dbl").hidden=ev||!dbl;$("#mul").hidden=ev||!multi;
 if(multi&&!ev){$("#mls").innerHTML=`<small>${T("出題者")}</small><div>${s.q?who(P(s.q)):"—"}</div><small>${T("挑戦者")} ${mcnt(s)}</small><div>${MC.filter(k=>s[k]).map(k=>who(P(s[k]))).join("")||"—"}</div>`;$("#mq").hidden=mine||!!s.q;$("#mj").hidden=mine||mcnt(s)>=7;$("#mx").hidden=!mine}
 if(dbl)["a","a2","b","b2"].forEach(k=>{const b=$("#d_"+k);b.innerHTML=seat(SL[k],s[k]);b.setAttribute("aria-pressed",s[k]===me)});
 $("#adm").hidden=!ad;$("#asw").hidden=ad;$("#st").hidden=!ad||ev;$("#st").disabled=!full;$("#st").className=full?"main":"off";$("#tlob").hidden=!ev;
 if(ad){$("#md").hidden=ev;["single","double","multi","floor"].forEach((m,i)=>pickOn($("#m"+(i+1)),(R.set.mode||"single")===m));$("#m3").disabled=ids.length<3&&!multi;
  document.querySelectorAll("#tt button").forEach((b,i)=>pickOn(b,b.value===tt,Q.BLUE,14+i));
  const w=R.set.walls,t=R.set.turns||15;$("#wn").textContent=w;$("#wnm").disabled=w<=10;$("#wnp").disabled=w>=20;$("#tl").textContent=t;$("#tlm").disabled=t<=15;$("#tlp").disabled=t>=20;
  $("#tw").hidden=ev?tt!=="off":!multi;$("#parw").hidden=!ev;ckSet("#par",PAR());ckSet("#sp",R.set.spec,coin);ckSet("#cb",coin,tt==="tour");ckSet("#bw",R.set.bonus,!coin||(multi&&!ev))}
 {const part=ids.filter(u=>!R.obs?.[u]);$("#tgo").hidden=!(ad&&ev);$("#tgo").disabled=part.length<4;$("#tgo").className=part.length<4?"off":"main";
  if(ev){$("#tpl").textContent=T("参加者 {n}人(4人以上で開始できます)",{n:part.length});$("#tobs").textContent=R.obs?.[me]?T("参加にする"):T("観戦にする")}
  tcfgSync(tt,ad)}
 $("#aset").innerHTML=ad?"":[ev?T({tour:"トーナメント",ls:"リーグ(シングル)",ld:"リーグ(ダブルス)",off:"公式戦"}[tt]):T(flm?"フロア対戦":dbl?"ダブルス":multi?"マルチ":"シングル"),T("壁{n}枚",{n:R.set.walls}),...(multi||tt==="off"?[T("周の上限 {n}",{n:R.set.turns||15})]:[]),T("観戦者の壁表示：")+T(R.set.spec?"あり":"なし"),T("コインバトル：")+T(coin?"オン":"オフ"),...(coin?[T("ボーナスウォール：")+T(R.set.bonus?"オン":"オフ")]:[])].map(x=>`<span>${x}</span>`).join(" ・ ")}
$("#bp").onclick=()=>runTransaction(ref(db,`rooms/${rid}/slots`),s=>{s=s||{};if(s.a===me||s.b===me)return s;if(!s.a)s.a=me;else if(!s.b)s.b=me;else return;return s});
$("#bx").onclick=()=>runTransaction(ref(db,`rooms/${rid}/slots`),s=>{s=s||{};if(s.a===me)delete s.a;if(s.b===me)delete s.b;return s});
["a","a2","b","b2"].forEach(k=>$("#d_"+k).onclick=()=>runTransaction(ref(db,`rooms/${rid}/slots`),s=>{s=s||{};if(s[k]&&s[k]!==me)return;const had=s[k]===me;for(const x in s)if(s[x]===me)delete s[x];if(!had)s[k]=me;return s}));
const setMode=async x=>{if((R.set.mode||"single")===x)return;if(x==="multi"&&Object.keys(R.players||{}).length<3)return alert(T("マルチは3人以上そろってから選べます"));await put("slots",null);await put("fs",null);await put("set/mode",x)};
$("#m1").onclick=()=>setMode("single");$("#m2").onclick=()=>setMode("double");$("#m3").onclick=()=>setMode("multi");$("#m4").onclick=()=>setMode("floor");
/* ロビーのフロアの席(A〜D)。ホストはフロアごとにシングル/ダブルスを選ぶ */
function flobby(ad){const pl=R.players||{};
 $("#flr").innerHTML=FL.map(F=>{const m=fmode(F),s=R.fs?.[F]||{},ok=ffull(F);
  return `<div class="fl${ok?" full":""}"><div class="flh"><b>${T("{f}フロア",{f:F})}${ok?" ✓":""}</b>${ad?`<div class="pick">${[["single",T("シングル")],["double",T("ダブルス")]].map(([v,l])=>`<button data-f="${F}" data-fm="${v}" aria-pressed="${m===v}">${l}${m===v?Q.ring():""}</button>`).join("")}</div>`:`<span>${m==="double"?T("ダブルス"):T("シングル")}</span>`}</div>
<div class="fls">${fkeys(m).map(k=>`<button class="seat" data-f="${F}" data-k="${k}" aria-pressed="${s[k]===me}">${seat(flab(m,k),s[k])}</button>`).join("")}</div></div>`}).join("")}
$("#flr").onclick=async e=>{const b=e.target.closest("button");if(!b)return;const F=b.dataset.f;
 if(b.dataset.fm){if(R.admin!==me||fmode(F)===b.dataset.fm)return;await put("fs/"+F,null);await put("set/fm/"+F,b.dataset.fm);return}
 const k=b.dataset.k;runTransaction(ref(db,`rooms/${rid}/fs`),s=>{s=s||{};const had=s[F]?.[k]===me;if(s[F]?.[k]&&!had)return;
  for(const x in s)for(const y in s[x]||{})if(s[x][y]===me)delete s[x][y];if(!had){s[F]=s[F]||{};s[F][k]=me}return s})};
/* フロア対戦のスタート: 人がそろったフロアを全部同時に始める */
async function fstart(){const fl={},pl=R.players||{};
 for(const F of FL){if(!ffull(F))continue;const m=fmode(F),s={},nm={};fkeys(m).forEach(k=>{s[k]=R.fs[F][k];nm[s[k]]=pl[s[k]].name});
  const o={mode:m,phase:"setup",slots:s,nm};
  if(m==="double"){o.tb={};for(const[t,mm]of[["tA",[s.a,s.a2]],["tB",[s.b,s.b2]]]){const sh=[...mm].sort(()=>Math.random()-.5);o.tb[t]={m:mm,s:sh[0],g:sh[1],f:mm[Math.random()<.5?0:1]}}}
  fl[F]=o}
 if(!Object.keys(fl).length)return alert(T("人がそろったフロアがありません"));
 for(const k of["boards","g","log","bets","prog","bonus","bq","bt","bgo","tb"])await put(k,null);
 await rput("fl",fl);await rput("phase","floor")}
$("#tlm").onclick=()=>put("set/turns",Math.max(15,(R.set.turns||15)-1));$("#tlp").onclick=()=>put("set/turns",Math.min(20,(R.set.turns||15)+1));
$("#mq").onclick=()=>runTransaction(ref(db,`rooms/${rid}/slots`),s=>{s=s||{};if(s.q)return;for(const k in s)if(s[k]===me)delete s[k];s.q=me;return s});
$("#mj").onclick=()=>runTransaction(ref(db,`rooms/${rid}/slots`),s=>{s=s||{};if(s.q===me||MC.some(k=>s[k]===me))return s;const k=MC.find(x=>!s[x]);if(!k)return;s[k]=me;return s});
$("#mx").onclick=()=>runTransaction(ref(db,`rooms/${rid}/slots`),s=>{s=s||{};for(const k in s)if(s[k]===me)delete s[k];return s});
$("#wnm").onclick=()=>put("set/walls",Math.max(10,R.set.walls-1));$("#wnp").onclick=()=>put("set/walls",Math.min(20,R.set.walls+1));
$("#sp").onchange=e=>put("set/spec",e.target.checked);
$("#cb").onchange=async e=>{const on=e.target.checked,pl=R.players||{};
 if(on){const ks=Object.values(pl).map(p=>ck(p.name));if(new Set(ks).size<ks.length){alert(T("同じ名前の人がいるので、コインバトルは始められません"));e.target.checked=false;return}
  for(const u in pl)await put("coins/"+ck(pl[u].name),{n:5});await put("set/spec",true);await put("set/coin",true)}
 else{if(!confirm(T("コインが消えますが本当にやめますか？"))){e.target.checked=true;return}await put("coins",null);await put("set/bonus",false);await put("set/coin",false)}};
$("#bw").onchange=e=>put("set/bonus",e.target.checked);
$("#tt").onclick=async e=>{const b=e.target.closest("button"),v=b?.value;if(!b||v===(R.set.tt||""))return;await put("set/tn",null);await put("set/tt",v)};
$("#tnn").onchange=e=>put("set/tn",+e.target.value);
$("#tobs").onclick=()=>put("obs/"+me,R.obs?.[me]?null:1);
$("#par").onchange=e=>put("set/par",e.target.checked);
$("#tgo").onclick=async()=>{const pl=R.players||{},part=Object.keys(pl).filter(u=>!R.obs?.[u]);if(part.length<4)return alert(T("参加者が4人以上必要です"));
 const pn={};part.forEach(u=>pn[u]=pl[u].name);
 const tt=R.set.tt;if(!tt)return;if(tt==="tour"){await put("set/coin",false);await put("set/bonus",false);const t=tbuild(part,pn);if(PAR())t.batch=tnextKeys(t);await put("t",t)}else await put("t",tevent(tt,part,pn));await put("phase","tour")};
$("#st").onclick=async()=>{if(R.set.mode==="floor")return fstart();await put("boards",null);await put("g",null);await put("log",null);await put("bets",null);await put("prog",null);await put("bonus",null);await put("bq",null);await put("bt",null);await put("bgo",null);await put("tb",null);
 if(DBL()){const tb={};for(const t of["tA","tB"]){const mm=mem(t),sh=[...mm].sort(()=>Math.random()-.5);tb[t]={m:mm,s:sh[0],g:sh[1],f:mm[Math.random()<.5?0:1]}}await put("tb",tb)}
 await put("phase","setup")};

/* ---- board drawing ---- */
const bd=Q.board;

/* ---- setup ---- */
const pushProg=()=>{if(local||DBL()||!isF(me)||(MULTI()&&me!==R.slots?.q))return;const o={S:E.S,G:E.G,n:E.W.length};if(R.set?.spec)o.w=[...E.W];put("prog/"+me,o)};
async function settle(){const F0=VF,lg=v=>F0&&FLM()?rpsh(`fl/${F0}/log`,v):psh("log",v),g=R.g,[a,b]=g.order,res=g.res,bt=Object.values(R.bets||{}),d={},nm={};
 const add=(n,v)=>{const k=ck(n);d[k]=(d[k]||0)+v;nm[k]=n};
 if(res!=="draw"){(g.mem?.[res]||[res]).forEach(u=>add(g.names[u],2));(g.mem?.[res===a?b:a]||[res===a?b:a]).forEach(u=>add(g.names[u],-2))}
 bt.forEach(x=>add(x.n,x.c===res?1:-1));
 await lg("🎯HIT: "+(bt.filter(x=>x.c===res).map(x=>x.n).join(", ")||"none"));
 const o=[];
 for(const k in d){const old=cn(nm[k]),nw=Math.max(0,old+d[k]);if(nw!==old){await put("coins/"+k+"/n",nw);o.push(nm[k]+" "+(nw>old?"+":"")+(nw-old))}}
 if(o.length)await lg("🪙 "+o.join(", "))}
function setup(){const F=isF(me),dbl=DBL(),t=tOf(me),cnt=R.set.walls,tb=R.tb?.[t]||{},
 done=dbl?(!!R.boards?.[t]?.ok||!!tb.rd?.[me]):!!R.boards?.[me]?.ok,W=F&&!done&&(!MULTI()||me===R.slots?.q);
 $("#sed").hidden=!(W&&!dbl);$("#ded").hidden=!(W&&dbl);
 $("#team").hidden=!(W&&dbl);$("#sinfo").hidden=!W;$("#sh").hidden=!F;
 if(W&&dbl)dedit(t);else if(W)$("#sinfo").textContent=T("S・G・壁{n}枚を決めてね",{n:cnt});
 $("#sh").textContent=W?T(dbl?"チームで迷路をつくる":"自分の迷路をつくる"):MULTI()?T("もうすぐはじまります"):T("準備完了!");
 ["S","G","W"].forEach(t=>pickOn($("#t"+t),tool===t,Q.INK,33));
 if(W&&!dbl){const n=E.W.length,left=cnt-n,ok=!left&&E.S&&E.G;
  $("#scnt").innerHTML=cntHtml(n,cnt);$("#rd").className=ok?"main":"off";
  $("#shint").textContent=ok?T("ゴールまで行けるか、自動でたしかめます")+" ✓":tool==="S"?T("スタート(S)にするマスをタップ"):tool==="G"?T("ゴール(G)にするマスをタップ"):left?T("あと{n}枚。マスとマスのあいだをタップして壁を置く",{n:left}):T("S と G も決めてね")}
 if(W&&!dbl)bd($("#sb"),{S:E.S,G:E.G,w:E.W},{all:1,
  tap:c=>{if(tool==="S"){E.S=c;if(E.G===c)E.G=""}else if(tool==="G"){E.G=c;if(E.S===c)E.S=""}else return;pushProg();draw()},
  edge:tool==="W"?k=>{const i=E.W.indexOf(k);if(i>=0)E.W.splice(i,1);else if(E.W.length<cnt)E.W.push(k);pushProg();draw()}:0});
 $("#wt").hidden=W||local;if(!W&&!local)wait(F);
 dfin();
 const ids=gids();
 if(!go&&(isDrv()||local)&&ids.every(x=>x&&R.boards?.[x]?.ok)){go=1;R.set.coin&&R.set.bonus&&!local&&!MULTI()?startBonus():startGame()}}
const cntHtml=(n,c)=>`${T("壁")} ${Q.tally(n,c)}<b>${n}</b>/${c}`;
function dfin(){if(!DBL()||!isDrv())return;
 for(const t of["tA","tB"]){const b=R.tb?.[t];if(b?.m&&b.m.every(u=>b.rd?.[u])&&!R.boards?.[t]?.ok&&!dwr[t]){dwr[t]=1;put("boards/"+t,{S:b.S,G:b.G,w:b.w||[],ok:1})}}}
function dedit(t){const tb=R.tb?.[t]||{},cnt=R.set.walls,w=tb.w||[],S=tb.S||"",G=tb.G||"",n=w.length,m=tb.m||[],
 placer=n%2===0?tb.f:m.find(x=>x!==tb.f),both=!!(S&&G),all=both&&n>=cnt,role=me===tb.s?"S":"G",myDone=role==="S"?!!S:!!G;
 if(S&&S===G&&me===tb.g){put(`tb/${t}/G`,null);return}
 const canTap=!both&&!myDone,canEdge=both&&n<cnt&&me===placer;
 const pn=P(placer),oth=m.find(x=>x!==me);let msg="";
 if(!both)msg=myDone?T("決定ずみ!相手が{x}を決めるまで待ってね",{x:role==="S"?T("ゴール"):T("スタート")}):T("あなたは {x} 担当。マスをタップして「決定」",{x:role});
 else if(!all)msg=me===placer?T("あなたの番! 壁を1枚置いて「決定」"):T("{p}が壁を置いています…",{p:pn});
 else msg=T("壁が全部置けました。「準備完了」を押してね");
 $("#sinfo").textContent=msg;
 if(DS&&(DS.includes(",")?!canTap:!canEdge))DS="";
 $("#team").innerHTML=m.map(u=>{const r=u===tb.s?"S":"G",ok=x=>`<div class="ok">✓ ${x}</div>`,no=x=>`<div class="wt">${x}</div>`,set=r==="S"?S:G;
  return slip(u,`<div class="wt"><b class="cv r${r}">${r}</b> ${T("担当")}${u===me?T("(自分)"):""}</div>${!both?(set?ok(T("決定ずみ")):no(T("えらんでいます…"))):all?(tb.rd?.[u]?ok(T("準備完了")):no(T("まだ"))):""}`,both&&!all&&u===placer?`<span class="trn">▶ ${T("番")}</span>`:"")}).join("");
 const can=canTap||canEdge;$("#dok").hidden=all;$("#drd").hidden=!all;$("#dok").className=can&&DS?"main":"off";
 $("#dhint").textContent=all?T("2人とも押したら、チームの準備完了です"):canTap?T("「決定」を押すまでは、えらびなおせます"):canEdge?T("「決定」を押すまでは、置きなおせます"):both?T("{p}が「決定」すると、あなたの番です",{p:pn}):"";
 $("#lgd").innerHTML=both?m.map(u=>`<span>${Q.sample(Q.INK,pc(P(u)))}<span>${esc(P(u))}</span></span>`).join(""):`<span>${Q.sample(Q.GRAY,Q.GRAY)}${T("まだ決定前")}</span>`;
 $("#dcnt").innerHTML=cntHtml(n,cnt);
 bd($("#db"),{S,G,w},{all:1,cols:hcols(t),pend:DS,pt:role,
  tap:canTap?c=>{DS=c;draw()}:0,
  edge:canEdge?k=>{if(!w.includes(k)){DS=k;draw()}}:0})}
$("#dok").onclick=async()=>{const t=tOf(me),tb=R.tb?.[t]||{},w=tb.w||[];if(!DS)return alert(T("先にマスや壁をタップしてね"));
 if(DS.includes(",")){const isS=me===tb.s;if(DS===(isS?tb.G:tb.S))return alert(T("同じ場所は選べません"));await put(`tb/${t}/${isS?"S":"G"}`,DS)}
 else{if(!reach(new Set([...w,DS]),tb.S,tb.G))return alert(T("ゴールへの道がなくなるので、そこには置けません"));await put(`tb/${t}/w`,[...w,DS])}
 DS="";draw()};
$("#drd").onclick=()=>put(`tb/${tOf(me)}/rd/${me}`,1);
/* 状態のふせん(1人1枚、その人の色をうすく)。id がチームなら2人の名前 */
const slip=(id,h,top="")=>{const us=id==="tA"||id==="tB"?side(id):[id];return `<div class="sf" style="background:${Q.tint(pc(PN(us[0])),.2)}">${top}<div class="nms">${us.map(u=>who(PN(u),us.length<2&&!DBL())).join("")}</div>${h}</div>`};
const okSlip=id=>slip(id,`<div class="ok">✓ ${T("準備完了")}</div>`);
function wait(F){const u=gids(),spec=R.set.spec,cnt=R.set.walls,coin=!!R.set.coin,bets=R.bets||{},my=bets[me]?.c,mt=tOf(me);
 const made=x=>R.boards?.[x]?.ok?{...R.boards[x],n:(R.boards[x].w||[]).length}:DBL()?{...(R.tb?.[x]||{}),n:(R.tb?.[x]?.w||[]).length}:{...(R.prog?.[x]||{}),n:R.prog?.[x]?.n||0};
 $("#wsub").hidden=!F;if(F)$("#wsub").textContent=MULTI()?(me===u[0]?"":T("出題者が迷路をつくっています")):DBL()&&!R.boards?.[mt]?.ok?T("チームの相手の「準備完了」を待っています"):T("相手が迷路をつくり終わるのを待っています");
 $("#stat").innerHTML=u.filter(Boolean).map(x=>{const t=DBL()&&!R.boards?.[x]?.ok&&F&&x===mt;return R.boards?.[x]?.ok||t?(t?slip(x,`<div class="wt">${T("あと1人…")}</div>`):okSlip(x)):slip(x,`<div class="wt">${T("つくっています…")}</div>${F&&x!==mt?`<small>${T("壁")} ${made(x).n}/${cnt}</small>`:""}`)}).join("");
 $("#vw").hidden=F;
 if(!F){betView=Math.min(betView,u.length-1);const x=u[betView],B=made(x);
  [0,1].forEach(i=>{const b=$("#v"+i),y=u[i];b.hidden=!y;if(!y)return;b.className=betView===i?"on":"";b.innerHTML=DBL()?`${side(y).map(z=>Q.sticker(pc(P(z)),P(z))).join("")}<span>${team(y)}</span>`:who(P(y),1)});
  bd($("#vb"),{S:B.S,G:B.G,w:spec?(B.w||[]):[]},{all:1,cols:hcols(x)});
  $("#vc").textContent=`${T("壁")} ${B.n}/${cnt}`;$("#sec").hidden=!!spec}
 const canBet=coin&&!F&&!MULTI();
 $("#bet").hidden=!canBet;$("#rk").hidden=!coin;
 if(canBet){const no=cn(name)<1;
  $("#bo").innerHTML=[u[0],u[1],"draw"].map(c=>`<button data-c="${esc(c)}" aria-pressed="${my===c}"${no?" disabled":""}>${c==="draw"?T("引き分け"):DBL()?`<span class="who">${side(c).map(z=>Q.sticker(pc(P(z)),P(z))).join("")}<span>${team(c)}</span></span>`:who(P(c),1)}${my===c?Q.ring():""}</button>`).join("");
  $("#bvt").textContent=votes(u[0],u[1]);
  $("#bhint").textContent=(FLM()?T("賭けられるのは1フロアだけです。"):"")+(no?T("コインが0枚なので賭けられません"):T("1枚賭けます。")+(R.set.bonus?T("全員の壁ができるまで変えられます"):T("ゲームが始まるまで変えられます")))}
 if(coin)$("#rk").innerHTML=rankHtml()}
/* 票の数(だれが賭けたかは出さない) */
const votes=(a,b)=>{const c=k=>Object.values(R.bets||{}).filter(x=>x.c===k).length;return T("票 {a} {x}・{b} {y}・引き分け {z}",{a:vname(a),x:c(a),b:vname(b),y:c(b),z:c("draw")})};
$("#v0").onclick=()=>{betView=0;draw()};$("#v1").onclick=()=>{betView=1;draw()};
$("#bo").onclick=e=>{const b=e.target.closest("button");if(!(b&&R.phase==="setup"&&R.set.coin&&!local&&!isF(me)&&cn(name)>=1))return;
 if(FLM()){if(actFl())return;const fl=ROOM.fl||{},lk=Object.keys(fl).find(F=>F!==VF&&fl[F].bets?.[me]&&fl[F].phase!=="setup");
  if(lk)return alert(T("{f}フロアに賭けています(賭けられるのは1フロアだけ)",{f:lk}));for(const F in fl)if(F!==VF&&fl[F].bets?.[me])rput(`fl/${F}/bets/${me}`,null)}
 put("bets/"+me,{c:b.dataset.c,n:name})};
["S","G","W"].forEach(t=>$("#t"+t).onclick=()=>{tool=t;draw()});
$("#rd").onclick=()=>{if(!E.S||!E.G||E.S===E.G||E.W.length!==R.set.walls||!reach(new Set(E.W),E.S,E.G))
 return alert(T("S・G・壁の数を確認してね。SからGへ必ず行ける道が必要です"));put(`boards/${me}`,{S:E.S,G:E.G,w:E.W,ok:1})};
async function startGame(){if(MULTI())return mstartGame();const ids=gids(),[a,b]=[...ids].sort(()=>Math.random()-.5),B=R.boards,d=DBL(),mm=d?{tA:mem("tA"),tB:mem("tB")}:{[a]:[a],[b]:[b]},names={};
 if(d)["tA","tB"].forEach(t=>{names[t]=mem(t).map(P).join("&");mem(t).forEach(u=>names[u]=P(u))});else{names[a]=P(a);names[b]=P(b)}
 await put("g",{order:[a,b],turn:0,stage:"start",names,mem:mm,f:{[a]:Math.random()<.5?0:1,[b]:Math.random()<.5?0:1},cnt:{[a]:0,[b]:0},pos:{[a]:B[b].S,[b]:B[a].S},path:{[a]:[B[b].S],[b]:[B[a].S]},ev:{id:Date.now(),k:""}});
 await psh("log",names[a]+":START");await put("phase","play")}

/* ---- tournament ---- */
let tbusy=0;
const tn=(t,u)=>t.pn?.[u]||P(u);
function tfill(t){for(let r=1;r<t.rr;r++)for(let j=0;j<t.Pw/2**(r+1);j++){const A=t.m[(r-1)+"-"+(2*j)],B=t.m[(r-1)+"-"+(2*j+1)],mm=t.m[r+"-"+j];mm.a=A?.w||"";mm.b=B?.w||""}}
/* 同時に始められる試合(トーナメント)。最大4つ */
function tnextKeys(t){const o=[];for(let r=0;r<t.rr;r++)for(let j=0;j<t.Pw/2**(r+1);j++){const mm=t.m[r+"-"+j];if(mm&&mm.a&&mm.b&&mm.b!=="bye"&&!mm.w&&o.length<4)o.push(r+"-"+j)}return o}
const PAR=()=>R.set?.par!==false;
function tnextKey(t){for(let r=0;r<t.rr;r++)for(let j=0;j<t.Pw/2**(r+1);j++){const mm=t.m[r+"-"+j];if(mm&&mm.a&&mm.b&&mm.b!=="bye"&&!mm.w)return r+"-"+j}return ""}
function tbuild(part,pn){const sh=[...part].sort(()=>Math.random()-.5),N=sh.length,Pw=N<=4?4:8,byes=Pw-N,rr=Math.log2(Pw),m={},kinds=[];
 let nb=byes,nr=Pw/2-byes,i=0;while(nb+nr>0){if(nb>0){kinds.push("b");nb--}if(nr>0){kinds.push("r");nr--}}
 kinds.forEach((k,j)=>{if(k==="b"){const a=sh[i++];m["0-"+j]={a,b:"bye",w:a}}else{const a=sh[i++],c=sh[i++];m["0-"+j]={a,b:c,w:""}}});
 for(let q=1;q<rr;q++)for(let j=0;j<Pw/2**(q+1);j++)m[q+"-"+j]={a:"",b:"",w:""};
 const t={k:"tour",st:"announce",pn,Pw,rr,m,cur:"",champ:""};tfill(t);t.cur=tnextKey(t);return t}
async function trecord(k,w){const t=JSON.parse(JSON.stringify(R.t));t.m[k].w=w;tfill(t);const nk=tnextKey(t);
 if(nk){t.st="announce";t.cur=nk}else{t.st="done";t.cur="";t.champ=w}await put("t",t)}
async function tmatch(a,b){for(const k of["boards","g","log","bets","prog","bonus","bq","bt","bgo","tb"])await put(k,null);
 await put("set/mode","single");await put("slots",{a,b});await put("t/st","match");await put("phase","setup")}
async function tafter(w){const t=R.t;if(tbusy||!t||t.st!=="match"||!t.cur)return;tbusy=1;
 try{await put("slots",null);await trecord(t.cur,w);await put("phase","tour")}finally{tbusy=0}}
const tname=(t,r)=>r===t.rr-1?T("決勝"):r===t.rr-2?T("準決勝"):T("{n}回戦",{n:r+1});
/* 大会の名前と人数、いまの試合 */
const TK={tour:T("トーナメント"),ls:T("リーグ戦"),ld:T("リーグ戦"),off:T("公式戦")},tttl=t=>T("{k}({n}人)",{k:TK[t.k],n:Object.keys(t.pn||{}).length});
const tno=t=>t.batch?.length>1?T("第{i}〜{j}/{n}試合",{i:t.i+1,j:t.i+t.batch.length,n:t.n}):T("第{i}/{n}試合",{i:t.i+1,n:t.n});
const tkeys=t=>t.st==="done"?[]:t.batch?.length?t.batch:t.cur?[t.cur]:[];
/* 大会表の中身: トーナメントは線の表、リーグ戦・公式戦は順位と記録 */
function tdisp(){const t=R.t;if(!t)return "";if(t.k!=="tour")return tdisp2(t);
 const out=new Set(),win={},ms=Object.entries(t.m||{});
 for(const[k,m]of ms)if(m.w){win[k]=m.w===m.a?0:1;[m.a,m.b].forEach(u=>{if(u&&u!==m.w)out.add(u)})}
 const man=u=>({n:tn(t,u),col:pc(tn(t,u)),out:out.has(u)}),rows=[];
 for(let j=0;j<t.Pw/2;j++){const m=t.m["0-"+j];rows.push(man(m.a),m.b==="bye"?null:man(m.b))}
 return Q.bracket({rows,rr:t.rr,win,cur:tkeys(t),note:"▶ "+T(t.st==="match"?"いまの試合":"次の試合"),lab:Array.from({length:t.rr},(_,r)=>tname(t,r)),champ:t.st==="done"&&t.champ?man(t.champ):null,bye:T("(不戦勝)").trim(),top:T("優勝")})}
/* 上の黄色いふせん: 次の試合・優勝 */
const vsl=(a,b)=>`<div class="v">${a}<em>vs</em>${b}</div>`,flt=i=>`<small>${T("{f}フロア",{f:FL[i]})}</small>`;
const champs=a=>`${T("🏆 優勝")}<div class="v win">${a.map((n,i)=>`<span>${who(n)}${i===a.length-1?"!":""}</span>`).join("")}</div>`;
function tour(){const t=R.t;if(!t)return;if(t.k!=="tour")return tour2(t);const adm=R.admin===me,ks=tkeys(t),done=t.st==="done",
  vs=k=>{const m=t.m?.[k]||{};return vsl(who(tn(t,m.a),1),who(tn(t,m.b),1))};
 $("#tmsg2").innerHTML=done?champs([tn(t,t.champ)]):ks.length>1?T("次の試合({n}試合を同時に)",{n:ks.length})+ks.map((k,i)=>`<div class="fr">${flt(i)}${vs(k)}</div>`).join(""):T("次の試合({r})",{r:tname(t,+String(ks[0]).split("-")[0])})+vs(ks[0]);
 $("#tbrd").innerHTML=tdisp();$("#tfmt").hidden=true;
 $("#tstart").hidden=!(adm&&t.st==="announce");$("#tend").hidden=!(adm&&done);
 $("#twait").textContent=adm?"":done?T("管理者が大会を終了するのを待っています…"):T("管理者が「開始」を押すのを待っています…")}
function tctl(rev,g){const t=R.t,on=!!t&&rev&&R.admin===me&&t.st==="match";$("#tpick").hidden=!on;if(!on)return;$("#tfl").innerHTML="";$("#tnx").disabled=false;
 if(t.k!=="tour"){$("#tmsg").textContent=T("第{i}/{n}試合が終わりました",{i:t.i+1,n:t.n});$("#tnx").hidden=false;$("#tw1").hidden=$("#tw2").hidden=$("#twr").hidden=true;return}
 const mt=t.m?.[t.cur]||{},dr=g.res==="draw";
 $("#tmsg").textContent=dr?T("引き分け!勝者を選んでください"):T("{n}の勝ち",{n:PN(g.res)});
 $("#tnx").hidden=dr;$("#tw1").hidden=$("#tw2").hidden=$("#twr").hidden=!dr;
 $("#tw1").innerHTML=who(tn(t,mt.a));$("#tw2").innerHTML=who(tn(t,mt.b))}
$("#tstart").onclick=async()=>{if(R.t.k!=="tour")return tstart2();if(R.t.batch?.length)return tstartF();const t=R.t,mt=t.m[t.cur],pl=R.players||{},ha=!!pl[mt.a],hb=!!pl[mt.b];
 if(!ha||!hb){await trecord(t.cur,ha?mt.a:hb?mt.b:[mt.a,mt.b][Math.floor(Math.random()*2)]);return}
 await tmatch(mt.a,mt.b)};
/* トーナメントをフロアで同時に: いない人がいる試合は不戦勝にして、残りをフロアへ */
async function tstartF(){const t=JSON.parse(JSON.stringify(R.t)),pl=R.players||{},go=[];
 for(const k of t.batch){const m=t.m[k],ha=!!pl[m.a],hb=!!pl[m.b];if(ha&&hb)go.push(k);else{m.w=ha?m.a:hb?m.b:rnd([m.a,m.b]);tfill(t)}}
 if(!go.length){tnextB(t);await put("t",t);return}
 const fl={};go.forEach((k,i)=>{const m=t.m[k];fl[FL[i]]={mode:"single",phase:"setup",slots:{a:m.a,b:m.b},nm:{[m.a]:tn(t,m.a),[m.b]:tn(t,m.b)},mk:k}});
 t.batch=go;t.st="match";await fgo(t,fl)}
function tnextB(t){const nx=tnextKeys(t);if(nx.length){t.st="announce";t.cur=nx[0];t.batch=nx}else{t.st="done";t.cur="";t.batch=null;t.champ=t.m[(t.rr-1)+"-0"].w}}
async function fgo(t,fl){fpick={};for(const k of["boards","g","log","bets","prog","bonus","bq","bt","bgo","tb","slots"])await put(k,null);await put("t",t);await rput("fl",fl);await rput("phase","floor")}
/* 全フロアが終わったら: 結果を大会に入れて次へ */
function ftctl(){const t=R.t,fl=ROOM.fl||{},ks=Object.keys(fl).sort(),on=!!t&&t.st==="match"&&R.admin===me&&ks.every(F=>fdone(fl[F]));
 $("#tpick").hidden=!on;if(!on)return;$("#tw1").hidden=$("#tw2").hidden=$("#twr").hidden=true;
 const nm=(F,u)=>fl[F].g?.names?.[u]||fl[F].nm?.[u]||ROOM.players?.[u]?.name||"?";let need=0,h="";
 ks.forEach(F=>{const g=fl[F].g||{};let x;
  if(g.res!=="draw")x=`<span>${T("{n}の勝ち",{n:(g.mem?.[g.res]||[g.res]).map(u=>who(nm(F,u))).join("")})}</span>`;
  else if(t.k!=="tour")x=`<span>${T("引き分け")}</span>`;
  else{const m=t.m[fl[F].mk],pb=(w,l,on)=>`<button data-f="${F}" data-w="${w}" aria-pressed="${!!on}">${l}${on?Q.ring():""}</button>`;if(!fpick[F])need++;
   x=`<span>${T("引き分け")} →</span><div class="pick">${[m.a,m.b].map(u=>pb(u,who(nm(F,u)),fpick[F]===u)).join("")}${pb("rnd",T("ランダム"))}</div>`}
  h+=`<div class="fr f${F}"><b>${F}</b>${x}</div>`});
 $("#tmsg").textContent=need?T("引き分け!勝者を選んでください"):t.k==="tour"?T("全フロアの試合が終わりました"):ks.length>1?T("第{i}〜{j}/{n}試合が終わりました",{i:t.i+1,j:t.i+ks.length,n:t.n}):T("第{i}/{n}試合が終わりました",{i:t.i+1,n:t.n});
 $("#tfl").innerHTML=h;$("#tnx").hidden=false;$("#tnx").disabled=need>0}
$("#tfl").onclick=e=>{const b=e.target.closest("button");if(!b)return;const F=b.dataset.f,m=R.t.m[ROOM.fl[F].mk];fpick[F]=b.dataset.w==="rnd"?rnd([m.a,m.b]):b.dataset.w;draw()};
async function fnext(){const t0=R.t,fl=ROOM.fl||{},ks=Object.keys(fl).sort();if(tbusy||!t0||t0.st!=="match")return;tbusy=1;
 try{let t;
  if(t0.k==="tour"){t=JSON.parse(JSON.stringify(t0));for(const F of ks){const g=fl[F].g||{},w=g.res==="draw"?fpick[F]:g.res;if(!w)return alert(T("引き分けの勝者を選んでください"));t.m[fl[F].mk].w=w;tfill(t)}tnextB(t)}
  else{t=tcl();for(const F of ks)tapply(t,fl[F].lu,tres(fl[F].lu,fl[F].g||{}));t.i+=ks.length-1;tstep(t)}
  fpick={};await rput("fl",null);await put("t",t);await rput("phase","tour")}finally{tbusy=0}}
$("#tend").onclick=async()=>{await put("set/mode","single");await put("t",null);await put("obs",null);await put("set/tt","");await put("slots",null);await put("phase","lobby")};
$("#tnx").onclick=()=>FLM()?fnext():R.t.k==="tour"?tafter(R.g.res):tnext();
$("#tw1").onclick=()=>tafter(R.t.m[R.t.cur].a);
$("#tw2").onclick=()=>tafter(R.t.m[R.t.cur].b);
$("#twr").onclick=()=>{const mt=R.t.m[R.t.cur];tafter([mt.a,mt.b][Math.floor(Math.random()*2)])};
/* 試合中に開く「大会表」: 右はしのふせん → 方眼の紙を1枚かぶせる */
function tsheet(){const t=R.t;if(!t)return;const now=t.k==="tour"?T("いまは{r}",{r:[...new Set(tkeys(t).map(k=>tname(t,+k.split("-")[0])))].join(T("、"))}):tno(t);
 $("#tps").textContent=tttl(t)+T("・")+now;$("#tpc").innerHTML=tdisp()}
$("#tb").onclick=()=>{$("#tp").hidden=false;$("#tb").hidden=true;tsheet();Q.cover($("#tp>div"),-.8)};
$("#tpx").onclick=()=>{$("#tp").hidden=true;draw()};$("#tp").onclick=e=>{if(e.target.id==="tp")$("#tpx").onclick()};

/* ---- event (league / official) ---- */
const FN={single:T("シングル"),double:T("ダブルス"),multi:T("マルチ")},pk=(a,b)=>[a,b].sort().join("|"),rnd=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>[...a].sort(()=>Math.random()-.5);
let lastTT=null;
function tcfgSync(tt,ad){$("#tcfg").hidden=!(ad&&tt&&tt!=="tour");
 if(tt!==lastTT){lastTT=tt;const s=$("#tnn");s.innerHTML="";const add=(v,t)=>s.add(new Option(t,v));
  if(tt==="ls"){add(0,T("総当たり(全部)"));for(let i=1;i<=28;i++)add(i,T("{n}試合",{n:i}))}
  else if(tt==="ld"){for(let i=3;i<=20;i++)add(i,T("{n}試合",{n:i}))}
  else if(tt==="off"){for(let i=3;i<=10;i++)add(i,T("{n}試合",{n:i}))}}
 if(tt&&tt!=="tour")$("#tnn").value=R.set.tn??(tt==="ls"?0:tt==="ld"?6:3)}
const tcl=()=>{const t=JSON.parse(JSON.stringify(R.t));["rec","apps","qc","pt","pl"].forEach(k=>t[k]=t[k]||{});t.hist=t.hist||[];return t};
const tpres=t=>Object.keys(t.pn).filter(u=>R.players?.[u]);
function tsplit(t,f4){const o=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]],cost=p=>p.reduce((s,[i,j])=>s+(t.pt?.[pk(f4[i],f4[j])]||0),0),mn=Math.min(...o.map(cost)),p=rnd(o.filter(x=>cost(x)===mn));
 return{tA:shuf(p[0].map(i=>f4[i])),tB:shuf(p[1].map(i=>f4[i]))}}
function tpick(t,f,ex=new Set(),plx=t.pl){const pr=tpres(t).filter(u=>!ex.has(u)),few=k=>shuf(pr).sort((x,y)=>(t.apps?.[x]||0)-(t.apps?.[y]||0)).slice(0,k);
 if(f==="single"){if(pr.length<2)return null;
  if(t.k==="ls"){let best=[],bc=1e9;for(let i=0;i<pr.length;i++)for(let j=i+1;j<pr.length;j++){if(plx?.[pk(pr[i],pr[j])])continue;const c=(t.apps?.[pr[i]]||0)+(t.apps?.[pr[j]]||0);if(c<bc){bc=c;best=[[pr[i],pr[j]]]}else if(c===bc)best.push([pr[i],pr[j]])}
   return best.length?{f,ps:shuf(rnd(best))}:null}
  return{f,ps:few(2)}}
 if(f==="double"){if(pr.length<4)return null;return{f,...tsplit(t,few(4))}}
 if(f==="multi"){if(pr.length<3)return null;const q=shuf(pr).sort((x,y)=>(t.qc?.[x]||0)-(t.qc?.[y]||0)||(t.apps?.[x]||0)-(t.apps?.[y]||0))[0];return{f,q,cs:pr.filter(u=>u!==q)}}
 return null}
/* 同時にできる試合をまとめて選ぶ(同じ人が重ならないように。最大4試合、残りの試合数まで) */
function tbatch(t,f){const ex=new Set(),plx={...(t.pl||{})},o=[],mx=Math.min(4,t.n-t.i);
 while(o.length<mx){const lu=tpick(t,f,ex,plx);if(!lu)break;o.push(lu);luIds(lu).forEach(u=>ex.add(u));if(f==="single")plx[pk(lu.ps[0],lu.ps[1])]=1}return o}
function tre(t,f){let lu=null;t.batch=null;if(PAR()&&f!=="multi"){const b=tbatch(t,f);if(b.length){t.batch=b;lu=b[0]}}else lu=tpick(t,f);
 if(lu){t.cur=lu;t.st="announce"}else if(t.k==="off"){t.cur=null;t.st="choose"}else{t.st="done";t.cur=null}}
function tstep(t){t.i++;if(t.i>=t.n){t.st="done";t.cur=null}else if(t.k==="off"){t.st="choose";t.cur=null}else tre(t,t.k==="ls"?"single":"double")}
function tevent(tt,part,pn){const N=part.length,dv=tt==="ls"?0:tt==="ld"?6:3,v=R.set.tn??dv,pairs=N*(N-1)/2,n=tt==="ls"?(v>0?Math.min(v,pairs):pairs):v;
 const t={k:tt,st:"announce",pn,n,i:0,rec:{},apps:{},qc:{},pt:{},pl:{},hist:[],cur:null};
 part.forEach(u=>{t.rec[u]={w:0,l:0,d:0};t.apps[u]=0;t.qc[u]=0});
 if(tt==="off")t.st="choose";else tre(t,tt==="ls"?"single":"double");return t}
const luIds=lu=>lu.f==="single"?lu.ps:lu.f==="double"?[...lu.tA,...lu.tB]:[lu.q,...lu.cs];
/* 次の試合の組み合わせ(黄色いふせんの中) */
const luHtml=(t,lu)=>{const n=u=>who(tn(t,u));return lu.f==="single"?vsl(n(lu.ps[0]),n(lu.ps[1])):lu.f==="double"?`<div class="v"><b>A</b>${lu.tA.map(n).join("")}</div><div class="v"><em>vs</em></div><div class="v"><b>B</b>${lu.tB.map(n).join("")}</div>`:`<div class="v"><small>${T("出題者")}</small>${n(lu.q)}</div><div class="v"><small>${T("挑戦者")}</small>${lu.cs.map(n).join("")}</div>`};
function trank(t){const co=!!R.set.coin,a=Object.keys(t.pn).map(u=>{const r=t.rec?.[u]||{};return{u,n:t.pn[u],c:co?cn(t.pn[u]):0,w:r.w||0,l:r.l||0,d:r.d||0,a:t.apps?.[u]||0}});
 a.sort((x,y)=>(y.c-x.c)||(y.w-x.w)||(y.d-x.d));let rk=0;
 a.forEach((x,i)=>{const p=a[i-1];if(!p||x.c!==p.c||x.w!==p.w||x.d!==p.d)rk=i+1;x.rk=rk});return a}
/* 順位(罫線のメモ)と、試合の記録。1位の王冠は、1試合でも終わってから */
function tdisp2(t){const co=!!R.set.coin,hist=t.hist||[],mk={w:"○",d:"△",l:"●"};
 return `<div class="memo rank${co?" co":""}"><div class="h">${T("🏆 順位")}</div><div class="g hd"><span></span><span></span><span>${T("名前")}</span>${co?"<span>🪙</span>":""}<span>${T("勝-負-分")}</span><span>${T("出場")}</span></div>${trank(t).map(x=>{const top=x.rk===1&&hist.length;return `<div class="g${x.n===name?" me":""}"><b class="${top?"one":""}">${x.rk}</b>${Q.sticker(pc(x.n),x.n)}<span class="n" style="color:${pc(x.n)}"><span>${esc(x.n)}</span>${top?Q.crown:""}</span>${co?`<span class="c">🪙<b>${x.c}</b></span>`:""}<b>${x.w}-${x.l}-${x.d}</b><b>${x.a}</b></div>`}).join("")}</div>`+
  (hist.length?`<div class="memo hist"><div class="h">${T("📝 試合の記録")}</div>${hist.map((e,i)=>`<div class="hl"><small>${T("第{i}試合 {f}",{i:i+1,f:FN[e.f]})}</small> ${["w","d","l"].flatMap(k=>Object.keys(e.r||{}).filter(u=>e.r[u]===k).map(u=>`<span><i class="${k}">${mk[k]}</i>${nh(tn(t,u))}</span>`)).join(" ")}</div>`).join("")}</div>`:"")}
function tour2(t){const adm=R.admin===me,done=t.st==="done",pr=tpres(t).length,bt=t.batch||[];let h;
 if(done)h=champs(trank(t).filter(x=>x.rk===1).map(x=>x.n));
 else if(t.st==="choose"||!t.cur)h=tno({...t,batch:null})+`<div class="v">${T(adm?"形式を選んでください":"管理者が形式を選んでいます…")}</div>`;
 else if(bt.length>1)h=`${tno(t)} ${FN[t.cur.f]}${T("(同時)")}`+bt.map((lu,i)=>`<div class="fr${lu.f==="double"?" db":""}">${flt(i)}<div>${luHtml(t,lu)}</div></div>`).join("");
 else h=`${tno(t)} ${FN[t.cur.f]}`+luHtml(t,t.cur);
 $("#tmsg2").innerHTML=h;$("#tbrd").innerHTML=tdisp2(t);
 $("#tfmt").hidden=!(adm&&t.k==="off"&&!done);[["tf1",2,"single"],["tf2",4,"double"],["tf3",3,"multi"]].forEach(([id,k,f],i)=>{const b=$("#"+id);b.disabled=pr<k;pickOn(b,!done&&t.cur?.f===f,Q.BLUE,9+i)});
 $("#tstart").hidden=!(adm&&t.st==="announce"&&!!t.cur);$("#tend").hidden=!(adm&&done);
 $("#twait").textContent=adm||t.st==="choose"?"":done?T("管理者が大会を終了するのを待っています…"):T("管理者が「開始」を押すのを待っています…")}
async function tchoose(f){const t=tcl();if(t.st==="done"||t.st==="match")return;
 if(PAR()&&f!=="multi"){const b=tbatch(t,f);if(!b.length)return alert(T("その形式を行う人数が足りません"));t.batch=b;t.cur=b[0];t.st="announce";await put("t",t);return}
 const lu=tpick(t,f);if(!lu)return alert(T("その形式を行う人数が足りません"));t.batch=null;t.cur=lu;t.st="announce";await put("t",t)}
$("#tf1").onclick=()=>tchoose("single");$("#tf2").onclick=()=>tchoose("double");$("#tf3").onclick=()=>tchoose("multi");
async function tstart2(){const t=R.t;if(!t.cur||t.st!=="announce")return;
 const bt=t.batch?.length?t.batch:[t.cur];
 if(bt.some(lu=>luIds(lu).some(u=>!R.players?.[u]))){const t2=tcl();tre(t2,t.cur.f);await put("t",t2);return}
 if(!t.batch?.length)return tmatch2(t.cur);
 const fl={};bt.forEach((lu,i)=>{const o={mode:lu.f,phase:"setup",lu,nm:{}};luIds(lu).forEach(u=>o.nm[u]=tn(t,u));
  if(lu.f==="single")o.slots={a:lu.ps[0],b:lu.ps[1]};
  else{o.slots={a:lu.tA[0],a2:lu.tA[1],b:lu.tB[0],b2:lu.tB[1]};o.tb={};for(const[id,mm]of[["tA",lu.tA],["tB",lu.tB]]){const sh=shuf(mm);o.tb[id]={m:mm,s:sh[0],g:sh[1],f:rnd(mm)}}}
  fl[FL[i]]=o});
 const t2=tcl();t2.st="match";await fgo(t2,fl)}
async function tmatch2(lu){for(const k of["boards","g","log","bets","prog","bonus","bq","bt","bgo","tb","slots"])await put(k,null);
 if(lu.f==="single"){await put("set/mode","single");await put("slots",{a:lu.ps[0],b:lu.ps[1]})}
 else if(lu.f==="double"){await put("set/mode","double");await put("slots",{a:lu.tA[0],a2:lu.tA[1],b:lu.tB[0],b2:lu.tB[1]});
  const tb={};for(const[id,mm]of[["tA",lu.tA],["tB",lu.tB]]){const sh=shuf(mm);tb[id]={m:mm,s:sh[0],g:sh[1],f:rnd(mm)}}await put("tb",tb)}
 else{const sl={q:lu.q};lu.cs.forEach((u,i)=>sl["c"+(i+1)]=u);await put("set/mode","multi");await put("slots",sl)}
 await put("t/st","match");await put("phase","setup")}
function tres(lu,g){const rm={};
 if(lu.f==="single"){const[a,b]=lu.ps;if(g.res==="draw"){rm[a]="d";rm[b]="d"}else{rm[a]=g.res===a?"w":"l";rm[b]=g.res===b?"w":"l"}}
 else if(lu.f==="double"){for(const[id,mm]of[["tA",lu.tA],["tB",lu.tB]])mm.forEach(u=>rm[u]=g.res==="draw"?"d":g.res===id?"w":"l")}
 else{const arr=g.arr||[];lu.cs.forEach(u=>rm[u]=!arr.length?"l":arr[0]===u?"w":arr.includes(u)?"d":"l");rm[lu.q]=arr.length?"l":"w"}
 return rm}
function tapply(t,lu,rm){for(const u in rm){const r=t.rec[u]=t.rec[u]||{w:0,l:0,d:0};r[rm[u]]++;t.apps[u]=(t.apps[u]||0)+1}
 if(lu.f==="double")[lu.tA,lu.tB].forEach(p=>{const k=pk(p[0],p[1]);t.pt[k]=(t.pt[k]||0)+1});
 if(lu.f==="single")t.pl[pk(lu.ps[0],lu.ps[1])]=1;
 if(lu.f==="multi")t.qc[lu.q]=(t.qc[lu.q]||0)+1;
 t.hist.push({f:lu.f,r:rm})}
async function tnext(){const t0=R.t,g=R.g;if(tbusy||!t0||t0.st!=="match"||!t0.cur||!g)return;tbusy=1;
 try{const t=tcl(),lu=t.cur;tapply(t,lu,tres(lu,g));tstep(t);await put("slots",null);await put("t",t);await put("phase","tour")}finally{tbusy=0}}
async function tforf(u){const t0=R.t;if(tbusy||!t0||t0.st!=="match"||!t0.cur)return;tbusy=1;
 try{const t=tcl(),lu=t.cur,rm={};
  if(lu.f==="single")lu.ps.forEach(x=>rm[x]=x===u?"l":"w");
  else{const lt=lu.tA.includes(u)?lu.tA:lu.tB,wt=lt===lu.tA?lu.tB:lu.tA;lt.forEach(x=>rm[x]="l");wt.forEach(x=>rm[x]="w")}
  tapply(t,lu,rm);tstep(t);await put("slots",null);await put("t",t);await put("phase","tour")}finally{tbusy=0}}
async function tvoid(){const t0=R.t;if(tbusy||!t0||t0.st!=="match"||!t0.cur)return;tbusy=1;
 try{const t=tcl();tre(t,t.cur.f);await put("slots",null);await put("t",t);await put("phase","tour")}finally{tbusy=0}}

/* ---- bonus wall ---- */
const rankHtml=()=>{const a=Object.values(R.players||{}).map(p=>[p.name,cn(p.name)]).sort((x,y)=>y[1]-x[1]||x[0].localeCompare(y[0]));return `<div class="h">${T("🪙 コインランキング")}</div>`+a.map(x=>`<div class="p"><b class="rkn">${a.findIndex(y=>y[1]===x[1])+1}</b>${who(x[0])}<span class="rgt">🪙<b>${x[1]}</b></span></div>`).join("")};
async function startBonus(){const sp=Object.keys(R.players||{}).filter(u=>FLM()?(!fAny(u)&&!!R.bets?.[u]):!isF(u));
 if(!sp.length)return startGame();
 const q={};sp.forEach(u=>q[u]=R.players[u].name);
 await put("bonus",null);await put("bgo",null);await put("bq",q);await put("bt",Date.now()+so+20000);await put("phase","bonus")}
const claim=async()=>(await runTransaction(ref(db,`rooms/${rid}/${fp("bgo")}`),v=>v?undefined:1)).committed;
const bInfo=()=>{const q=R.bq||{},pk=R.bonus||{},left=Math.ceil(((R.bt||0)-(Date.now()+so))/1000),todo=Object.keys(q).filter(u=>R.players?.[u]&&!pk[u]);return{q,pk,left,todo,sel:!isF(me)&&!!q[me]&&!pk[me]&&left>0}};
/* 0.5秒ごと: 時計と、まだ選んでいる人 */
function bTick(){const i=bInfo(),t=Math.min(20,Math.max(0,i.left)),q=!isF(me)&&!!i.q[me],mine=i.pk[me];
 $(q?"#bclk":"#bclk2").innerHTML=Q.clock(t,20);
 if(q)$("#bmsg").innerHTML=mine?`<span class="ok">★ ${T("決まりました!")}</span><br>${T(i.todo.length?"ほかの人を待っています…":"もうすぐ対戦がはじまります")}`:`${T("当たりそうな壁を1枚タップ")}<br>${T("その壁にぶつかったら 🪙+2")}`;
 $("#bwho").hidden=!i.todo.length;$("#bnm").innerHTML=i.todo.map(u=>who(i.q[u])).join("");
 if(!go2&&((isDrv()&&(i.left<=0||!i.todo.length))||(isF(me)&&i.left<=-4))){go2=1;claim().then(ok=>ok&&startGame())}}
function pickW(o,k){if(bInfo().sel&&(R.boards?.[o]?.w||[]).includes(k))put("bonus/"+me,{o,k,n:name})}
/* 選ぶ人: 2人の迷路(選んだあとも、★をつけて見せておく)。対戦者と、ほかの観戦者: 待つ画面 */
function bonus(){const u=gids(),i=bInfo(),q=!isF(me)&&!!i.q[me],mine=i.pk[me];
 $("#bsel").hidden=!q;$("#bwait").hidden=q;
 if(q)u.forEach((x,n)=>{$("#bt"+(n+1)).innerHTML=side(x).map(z=>Q.sticker(pc(P(z)),P(z))).join("")+`<span>${T("{n}の迷路",{n:esc(vname(x))})}</span>`;
  bd($("#bb"+(n+1)),R.boards?.[x],{all:1,seed:n?5:11,cols:hcols(x),star:mine?.o===x?mine.k:"",edge:i.sel?k=>pickW(x,k):0})});
 else{$("#bh").textContent=T(isF(me)?"準備完了!":"ボーナスウォール");$("#bst").innerHTML=u.filter(Boolean).map(okSlip).join("");$("#brk").innerHTML=rankHtml()}
 bTick()}
setInterval(()=>{if(R.phase==="bonus")bTick()},500);
async function bonusHit(p,k,first){if(!first||local||!R.set.coin||!R.set.bonus)return;const g=R.g,[a,b]=g.order,o=p===a?b:a;
 for(const x of Object.values(R.bonus||{}))if(x.o===o&&x.k===k){await put("coins/"+ck(x.n)+"/n",cn(x.n)+2);await psh("log","💥 "+x.n+"さんのボーナスウォール命中 +2")}}

/* ---- multi ---- */
const MCOL=["#2874a6","#c0392b","#27ae60","#f39c12","#8e44ad","#16a085","#d35400"];
function mwatch(miss,pl,ids,s){const keys=SK();
 for(const k of keys){const u=s[k];if(!u||!miss(u))continue;
  if(R.phase==="lobby"){if(R.admin===me||(!pl[R.admin]&&ids[0]===me))put("slots/"+k,null);continue}
  if(keys.map(x=>s[x]).find(x=>x&&pl[x])!==me)continue;
  const g=R.g;
  if(R.phase==="setup"){put("slots/"+k,null);if(k==="q"||mcnt(s)-1<2){if(R.t?.st==="match")tvoid();else{put("phase","lobby");alert(T("参加者が退出しました"))}}continue}
  if(R.phase==="play"&&g?.multi&&!["end","reveal"].includes(g.stage)){
   put("slots/"+k,null);
   if(k==="q"){if(R.t?.st==="match")tvoid();else{put("phase","lobby");alert(T("出題者が退出したので中止しました"))}continue}
   put("g/left/"+u,1);
   if(!g.order.some(x=>x!==u&&!g.left?.[x]&&!(g.arr||[]).includes(x))){mfinish({...g,left:{...(g.left||{}),[u]:1}});continue}
   if(g.mv===u&&g.stage==="play")mnext(u,{[u]:1})}}}
async function mstartGame(){const s=R.slots,B=R.boards,q=s.q,order=MC.map(k=>s[k]).filter(Boolean).sort(()=>Math.random()-.5),names={},pos={},path={};
 [q,...order].forEach(u=>names[u]=P(u));order.forEach(u=>{pos[u]=B[q].S;path[u]=[B[q].S]});
 await put("g",{multi:1,q,order,names,pos,path,turn:0,mv:order[0],st:0,rn:1,lim:R.set.turns||15,stage:"start",ev:{id:Date.now(),k:""}});
 await psh("log",names[q]+":START(出題者)");await put("phase","play")}
function mstart(){const g=R.g,mv=g.order.find(x=>!g.left?.[x]);if(!mv){mfinish(g);return}
 put("g/stage","play");put("g/mv",mv);put("g/st",0);psh("log","— 第1周 —");psh("log",PN(mv)+":TURN");put("g/tn",{id:Date.now(),u:mv})}
async function mnext(u,extra){const g=R.g,left={...(g.left||{}),...(extra||{})},arr=g.arr||[],ord=g.order,i=ord.indexOf(u),alive=x=>!left[x]&&!arr.includes(x);
 let j=ord.findIndex((x,n)=>n>i&&alive(x)),rn=g.rn||1;
 if(j<0){if(arr.length||rn>=g.lim||!ord.some(alive))return mfinish(g);
  rn++;j=ord.findIndex(alive);await put("g/rn",rn);await psh("log","— 第"+rn+"周 —")}
 const mv=ord[j];await put("g/mv",mv);await put("g/st",0);await psh("log",PN(mv)+":TURN");await put("g/tn",{id:Date.now(),u:mv})}
async function mfinish(g){const arr=g.arr||[];
 await psh("log","🏁 "+(arr.length?arr.map((u,i)=>(i+1)+"位 "+PN(u)).join(", "):"出題者 "+PN(g.q)+" の勝ち(誰もゴールできず)"));await put("g/stage","end")}
async function mstep(u,to){if(busy)return;busy=1;
 try{const g=R.g,B=R.boards[g.q],from=g.pos[u],k=wk(from,to),pre=`${PN(u)}:${cl(from)} to ${cl(to)}...`;
  if((B.w||[]).includes(k)){const h=g.hit||[];if(!h.includes(k))await put("g/hit",[...h,k]);await psh("log",pre+"MISS");await put("g/ev",{id:Date.now(),k:"ng"});await mnext(u)}
  else{await put(`g/pos/${u}`,to);await put(`g/path/${u}`,[...(g.path?.[u]||[]),to]);await psh("log",pre+"OK");await put("g/ev",{id:Date.now(),k:"ok"});
   if(to===B.G){await put("g/arr",[...(g.arr||[]),u]);await psh("log",PN(u)+":GOAL");await put("g/tn",{id:Date.now(),u,m:PN(u)+"さんゴール！！"});await mnext(u)}
   else if((g.st||0)+1>=2)await mnext(u);else await put("g/st",(g.st||0)+1)}
 }finally{busy=0}}
async function msettle(){const g=R.g,arr=g.arr||[],d={},nm={};
 const add=(u,v)=>{const n=g.names[u],k=ck(n);d[k]=(d[k]||0)+v;nm[k]=n};
 if(arr.length){arr.forEach((u,i)=>add(u,i===0?2:1));g.order.filter(u=>!arr.includes(u)).forEach(u=>add(u,-1));add(g.q,-2)}
 else{add(g.q,3);g.order.forEach(u=>add(u,-2))}
 const o=[];for(const k in d){const old=cn(nm[k]),nw=Math.max(0,old+d[k]);if(nw!==old){await put("coins/"+k+"/n",nw);o.push(nm[k]+" "+(nw>old?"+":"")+(nw-old))}}
 if(o.length)await psh("log","🪙 "+o.join(", "))}
/* マルチの、その人の色 */
const mcol=(g,u)=>colOf(PN(u))||MCOL[Math.max(0,g.order.indexOf(u))%7];
function mplay(g){const q=g.q,B=R.boards?.[q]||{w:[]},rev=g.stage==="reveal",isQ=me===q,ch=g.order.includes(me),spec=R.set?.spec,arr=g.arr||[];
 $("#game").classList.add("multi");$("#s2").hidden=true;$("#mst").hidden=false;$("#bs").hidden=true;$("#tpick").hidden=true;$("#fst").hidden=true;
 const cur=g.stage==="start"?g.order[0]:g.stage==="play"?g.mv:"",mine=ch&&g.stage==="play"&&g.mv===me&&!arr.includes(me),cc=cur?mcol(g,cur):"";
 $("#t1").innerHTML=`<b>${Q.sticker(pc(PN(q)),PN(q))}<span>${T("{n}の迷路",{n:nh(PN(q))})}</span></b><small>Crack a Grid</small>`;
 {const e=$("#g1");e.className=cur?"fus":"tag";e.style.background=cur?Q.fusen(cc):"";e.textContent=cur?"▶ "+(cur===me?T("あなたの番"):T("{n}の番",{n:PN(cur)})):""}
 /* 順番の列: ゴールした人は花丸と順位、抜けた人は ✕ */
 $("#mst").innerHTML=`<div class="ord${g.order.length>4?" many":""}">${g.order.map(u=>{const i=arr.indexOf(u),n=PN(u);return `<div class="s${i>=0?" dn":g.left?.[u]?" lf":""}">${u===cur?`<span class="ar">▶ ${T("番")}</span>`:""}${i>=0?Q.wreath():""}${Q.sticker(mcol(g,u),n)}<span class="n${u===me?" me":""}" style="color:${mcol(g,u)}">${esc(n)}</span>${i>=0?`<span class="rk">🏁${T("{n}位 ",{n:i+1}).trim()}</span>`:g.left?.[u]?`<span class="rk">✕</span>`:""}</div>`}).join(`<span class="sep">→</span>`)}</div><div class="rd">${T("<b>{r}</b> 周目 / {l}",{r:g.rn||1,l:g.lim})}${arr.length&&cur?`<br><em>${T("この周で終わり")}</em>`:""}</div>`;
 bd($("#b1"),B,{seed:11,act:cc,paths:g.order.map(u=>({cells:g.path?.[u]||[],col:mcol(g,u)})),hit:g.hit||[],pieces:g.order.filter(u=>!g.left?.[u]||arr.includes(u)).map(u=>({pos:g.pos?.[u],col:mcol(g,u),t:Q.initial(PN(u)),cur:u===cur})),all:rev||isQ||(!ch&&spec),rev:rev&&!isQ&&(ch||!spec)?since("rev"):undefined,can:mine?steps(g.pos[me],g.hit):[],hl:cc&&Q.marker(cc),
  tap:mine?c=>{if(nb(g.pos[me]).includes(c))mstep(me,c)}:0});
 liveLog(mine);
 $("#back").hidden=!(rev&&R.admin===me)||!!R.t;tctl(rev,g);
 if(!local&&R.set.coin&&(g.stage==="end"||g.stage==="reveal")&&!g.hl&&me===q){g.hl=1;put("g/hl",1);msettle()}
 if(g.stage==="start"&&!stT&&me===q)stT=setTimeout(()=>{stT=0;if(R.g?.stage==="start")mstart()},2000)}
/* マルチの終わりの紙: 順位。だれもゴールしなければ、出題者の勝ち */
function mOv(g){const arr=g.arr||[];
 if(!arr.length)return `${Q.crown}<div class="big">${T("{n}<br>の勝ち!!",{n:chip(PN(g.q),31,200)})}</div><span class="sm gr">${T("{n}周、だれもゴールできませんでした",{n:g.rn||g.lim})}</span>`;
 const row=(u,i)=>{const n=PN(u);return `<div class="rr${i===0?" first":i<0?" out":""}"><span class="no">${i<0?"":`${i?"":Q.crown}${T("<b>{n}</b>位",{n:i+1})}`}</span>${Q.sticker(mcol(g,u),n)}<span class="n" style="color:${mcol(g,u)}">${esc(n)}</span><span class="m">${u===me?T("(自分)"):i<0?T("ゴールならず"):""}</span></div>`};
 return `<div class="rh">${T("結果")}<small>${T("マルチ・{n}周目で終わり",{n:g.rn||1})}</small></div><div class="rs">${arr.map(row).join("")}${g.order.filter(u=>!arr.includes(u)).map(u=>row(u,-1)).join("")}</div><div class="qm">${T("出題者")} ${Q.sticker(pc(PN(g.q)),PN(g.q))}<span>${esc(PN(g.q))}</span></div>`}

/* ---- play ---- */
/* 動かす側(チームなら1人目)の色。色が決まっていないときは、自分は青・相手は赤 */
const ucol=(g,id)=>colOf(g.names?.[g.mem?.[id]?.[0]||id]||"")||((g.mem?.[id]||[id]).includes(me)?Q.BLUE:Q.RED);
/* その番に動く人(ダブルスは、チームの2人が交代) */
const mover=(g,t)=>{const mm=g.mem?.[t]||[t];return mm[((g.f?.[t]||0)+(g.cnt?.[t]||0))%mm.length]};
/* 進めるマス(わかっている壁の向こうは除く) */
const steps=(p,hit)=>p?nb(p).filter(c=>!(hit||[]).includes(wk(p,c))):[];
/* この試合で、そのことが始まってからの時間(ミリ秒)。描きなおしても、アニメが最初に戻らないように */
let sinceT={},sinceG="";
const since=k=>{const id=VF+(R.g?.order||[]).join()+Object.keys(R.log||{}).sort()[0];if(id!==sinceG){sinceG=id;sinceT={}}return Date.now()-(sinceT[k]??=Date.now())};
const GOALWAIT=450;   // 〇 が消えるころに花丸を描きはじめる
async function turn(i,last){const g=R.g,t=g.order[i],mv=mover(g,t);
 await put("g/turn",i);await put("g/mv",mv);await put("g/cnt/"+t,(g.cnt?.[t]||0)+1);await psh("log",PN(mv)+(last?":LAST TURN":":TURN"));await put("g/tn",{id:Date.now(),u:mv,last:last?1:0})}
async function step(p,to){if(busy)return;busy=1;
 try{const g=R.g,[a,b]=g.order,B=R.boards[p===a?b:a],from=g.pos[p],k=wk(from,to),pre=`${PN(g.mv||p)}:${cl(from)} to ${cl(to)}...`;
  if((B.w||[]).includes(k)){
   const first=!(g.hit?.[p]||[]).includes(k);await put(`g/hit/${p}`,[...(g.hit?.[p]||[]),k]);await psh("log",pre+"MISS");await bonusHit(p,k,first);await put("g/ev",{id:Date.now(),k:"ng"});
   if(g.sd){await put("g/res",a);await psh("log",PN(a)+":WIN");await put("g/stage","end")}else await turn(1-g.turn)
  }else{
   await put(`g/pos/${p}`,to);await put(`g/path/${p}`,[...(g.path?.[p]||[]),to]);await psh("log",pre+"OK");await put("g/ev",{id:Date.now(),k:"ok"});
   if(to===B.G){await put("g/who",p);await psh("log",PN(p)+":GOAL");
    if(g.sd){await put("g/res","draw");await put("g/after","end")}
    else if(p===a)await put("g/after","sudden");
    else{await put("g/res",p);await put("g/after","end")}
    await put("g/stage","goal")}}
 }finally{busy=0;if(local)cpu()}}
function cpu(){const g=R.g;if(!local||busy||cpuT||!g||g.stage!=="play"||g.order[g.turn]!=="cpu")return;
 cpuT=setTimeout(()=>{cpuT=0;const g=R.g;if(g.stage!=="play"||g.order[g.turn]!=="cpu")return;
  step("cpu",cpuMove(lvl,g.pos.cpu,new Set(g.hit?.cpu||[]),new Set(g.path.cpu),R.boards[me].G))},Math.max(700,fxEnd-Date.now()+250))}
function play(){const g=R.g;if(g.multi)return mplay(g);$("#game").classList.remove("multi");$("#s2").hidden=false;$("#mst").hidden=true;const[a,b]=g.order,mt=Object.keys(g.mem||{}).find(t=>g.mem[t].includes(me)),F=!!mt,rev=g.stage==="reveal",B=R.boards||{},spec=R.set?.spec;
 const[d1,s1,d2,s2]=F?[a===mt?b:a,mt,mt,a===mt?b:a]:[a,b,b,a];
 const t1=ucol(g,s1),t2=ucol(g,s2),on=["start","play"].includes(g.stage),tm=on?g.order[g.turn||0]:"",mv=g.mv||mover(g,tm),myTurn=F&&g.stage==="play"&&g.mv===me,at=s=>g.pos?.[s],
  /* コマに出す人: いま動いている人(番でないチームは、次に動く人)。t1・t2 は跡の色(チームの1人目)、c1・c2 は動かす人の色 */
  man=s=>g.mv&&(g.mem?.[s]||[s]).includes(g.mv)?g.mv:mover(g,s),ch=s=>Q.initial(PN(man(s))),
  flw=(s,d)=>B[d]?.G&&at(s)===B[d].G?since("goal"+s)-GOALWAIT:undefined;
 const c1=idc(g,man(s1)),c2=idc(g,man(s2));
 const ttl=(e,ja,en,id)=>{e.innerHTML=F?`<b>${ja}</b><small>${en}</small>`:`<b>${T("{n}の迷路",{n:nhs(PN(id))})}</b>`},
  tag=(e,s,wait,col)=>{const h=tm===s;e.className=h?"fus":"tag";e.style.background=h?Q.fusen(col):"";e.textContent=!on?"":h?"▶ "+(mv===me?T("あなたの番"):T("{n}の番",{n:PN(mv)})):wait};
 ttl($("#t1"),T("相手の迷路"),"Crack a Grid",d1);ttl($("#t2"),T("自分の迷路"),"Design a Grid",d2);
 tag($("#g1"),s1,T("待機中"),c1);tag($("#g2"),s2,T(F?"相手は待機中":"待機中"),c2);
 bd($("#b1"),B[d1],{seed:11,act:tm===s1?c1:"",path:g.path?.[s1],pcol:t1,cols:hcols(d1),pos:at(s1),col:c1,ch:ch(s1),hit:g.hit?.[s1],all:rev||(!F&&spec),rev:rev&&(F||!spec)?since("rev"):undefined,goal:flw(s1,d1),
  can:myTurn?steps(at(mt),g.hit?.[mt]):[],hl:Q.marker(c1),
  tap:F?c=>{if(g.stage==="play"&&g.mv===me&&nb(g.pos[mt]).includes(c))step(mt,c)}:0});
 bd($("#b2"),B[d2],{seed:5,act:tm===s2?c2:"",path:g.path?.[s2],pcol:t2,cols:hcols(d2),pos:at(s2),col:c2,ch:ch(s2),hit:g.hit?.[s2],all:F||rev||spec,rev:rev&&!F&&!spec?since("rev"):undefined,goal:flw(s2,d2)});
 liveLog(myTurn);
 if(FLM()){const fl=ROOM.fl||{},all=Object.keys(fl).every(F=>fdone(fl[F]));
  $("#back").hidden=!(all&&R.admin===me)||!!R.t;ftctl();
  $("#fst").hidden=false;$("#fst").textContent=all?(R.admin===me?"":R.t?T("管理者が「次へ」を押すのを待っています…"):T("管理者がロビーに戻すのを待っています…")):rev?T("ほかのフロアが終わるのを待っています(下のふせんで観戦できます)"):""}
 else{$("#fst").hidden=true;$("#back").textContent=T(local?"最初の画面に戻る":"ロビーに戻る");$("#back").hidden=!(rev&&(R.admin===me||local))||!!R.t;tctl(rev,g)}
 {const e=$("#bs");e.hidden=local||!R.set.coin;
  if(!e.hidden){const my=(R.bets||{})[me];
   e.textContent=`${votes(...(DBL()?[a,b].sort():[a,b]))} ・ ${F?"":T("あなた:")+(my?(my.c==="draw"?T("引き分け"):vname(my.c)):T("なし"))+" ・ "}🪙${cn(name)}`}}
 if(!local&&R.set.coin&&(g.stage==="end"||g.stage==="reveal")&&g.res&&!g.hl&&me===wr(g,g.res==="draw"?a:g.res)){g.hl=1;put("g/hl",1);settle()}
 if(g.stage==="start"&&!stT&&(local||me===wr(g,a)))stT=setTimeout(()=>{stT=0;if(R.g?.stage==="start"){put("g/stage","play");turn(0)}},2000)}
$("#al").onclick=()=>{$("#flog").hidden=false;fullLog(1)};
$("#flx").onclick=()=>{$("#flog").hidden=true};$("#flog").onclick=e=>{if(e.target.id==="flog")$("#flog").hidden=true};$("#fls").onscroll=thumb;
$("#ftab").onclick=e=>{const b=e.target.closest("button");if(!b||b.disabled||!ROOM.fl?.[b.dataset.f])return;VF=b.dataset.f;const g=ROOM.fl[VF].g;lastEv=g?.ev?.id||0;lastTn=g?.tn?.id||0;betView=0;R=fview(VF);draw()};
{const e=$("#lg"),rel=()=>{lgHold=0;lgTouch=Date.now();setTimeout(()=>{if(!lgHold&&Date.now()-lgTouch>=2900)e.scrollTop=e.scrollHeight},3000)};
 e.addEventListener("touchstart",()=>lgHold=1,{passive:true});e.addEventListener("touchend",rel);e.addEventListener("touchcancel",rel);e.addEventListener("wheel",rel,{passive:true})}
$("#back").onclick=async()=>{if(local)return location.reload();if(FLM()){fpick={};await rput("fl",null);await rput("phase","lobby");return}await put("phase","lobby");await put("g",null);await put("boards",null);await put("bets",null);await put("prog",null);await put("bonus",null);await put("bq",null);await put("bt",null);await put("bgo",null);await put("tb",null)};

/* ---- overlay / fx(ふせん・紙・〇✕) ---- */
let fxEnd=0,ovKey="",ovAt=0,skipTn=0,fxT=0,tnT=0;
const TAPE=`<i class="tape"></i>`,TAP=()=>`<span class="tap">${T("タップで次へ")}</span>`;
/* 名前の字の大きさ: 長い名前でも、ふせん(横 w px)に1行で入るように */
const fit=(n,base,w)=>Math.max(13,Math.min(base,Math.floor(w/[...n].reduce((a,c)=>a+(c.charCodeAt(0)<256?.58:1),0))));
const chip=(n,base=27,w=160)=>`<span class="nm" style="font-size:${fit(n,base,w)}px">${Q.sticker(colOf(n)||Q.BLUE,n)}${nh(n)}</span>`;
/* 人・チームの名前(チームは2人ならべる) */
const chips=(g,id,base,w)=>(g.mem?.[id]||[id]).map(u=>chip(PN(u),base,w)).join("<br>");
const idc=(g,u)=>colOf(PN(u))||(u===me?Q.BLUE:Q.RED);
const note=(h,bg,o,c="")=>{const d=document.createElement("div");d.className="fs "+c;d.style.background=bg;d.innerHTML=TAPE+h;$("#"+o).append(d);return d};
function ov(){const g=R.g||{},st=g.stage,pl=R.phase==="play",e=$("#ov"),k=pl&&(["goal","sudden","end"].includes(st)||st==="start")?[st,VF,g.who,g.res,g.ev?.id].join("|"):"";
 if(k!==ovKey){const was=ovKey.split("|")[0];ovKey=k;ovAt=Date.now();
  if(!k||st==="start"){const x=e.firstElementChild&&[...e.children];if(x){e.style.pointerEvents="none";x.forEach(d=>d.id==="dim"?d.animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"}):Q.leave(d));setTimeout(()=>{if(ovKey===""||ovKey.startsWith("start"))clrOv()},330)}else clrOv()}
  else{clrOv();e.hidden=false;e.style.pointerEvents="";
   if(st==="goal"){ovAt+=GOALWAIT+500;Q.slide(note(`${chip(PN(g.mv||g.who))}<br>${T("ゴール!!")}${TAP()}`,Q.tint(idc(g,g.mv||g.who)),"ov"),{delay:GOALWAIT+500})}
   else if(st==="sudden")Q.slide(note(`${T("サドンデス!!!")}${Q.redline(330)}<span class="sm">${T("{n}、<br>ゴールできなかったら負け!",{n:nhs(PN(g.order[1]))})}</span>${TAP()}`,"#ffc2bb","ov","wide"));
   else{e.innerHTML=`<div id="dim"></div><div class="sheet2">${g.multi?mOv(g):g.res==="draw"?`<div class="big">${T("引き分け!!")}</div><div class="two">${g.order.map(x=>`<div>${chips(g,x,17,110)}</div>`).join("")}</div>`:`${Q.crown}<div class="big">${T("{n}<br>の勝ち!!",{n:chips(g,g.res,31,220)})}</div>`}${TAP()}</div>`;
    const sh=e.lastChild,late=Math.min(1500,Math.max(0,fxEnd-Date.now()-100));ovAt+=late;sh.style.top=Math.max(14,Math.min(innerHeight*.31,(innerHeight-sh.offsetHeight)/2))+"px";e.firstChild.animate([{opacity:0},{opacity:1}],{duration:260,delay:late,fill:"both"});Q.cover(sh,-1.5,late)}}
  if(st==="start"&&pl&&was!=="start")startFx(g)}
 if(g.ev&&g.ev.id!==lastEv){lastEv=g.ev.id;if(g.ev.k){const f=$("#fx"),ng=g.ev.k==="ng",ms=ng?1000:700;f.innerHTML=Q.mark(!ng);f.hidden=false;f.className=g.ev.k;clearTimeout(fxT);fxT=setTimeout(()=>{f.hidden=true;f.innerHTML=""},ms);fxEnd=Date.now()+ms}}}
const clrOv=()=>{const e=$("#ov");e.innerHTML="";e.hidden=true};
/* はじめ: 「〇〇のターン!!」と、黄色いふせん「あなたは先攻です!」(2秒)。最初の番の発表のかわり */
function startFx(g){const u=g.multi?g.order[0]:mover(g,g.order[0]),mt=g.multi?me:Object.keys(g.mem||{}).find(t=>g.mem[t].includes(me)),i=g.order.indexOf(mt);skipTn=1;clearTimeout(tnT);
 const t=$("#tn");t.innerHTML="";t.hidden=false;Q.slide(tnNote(g,u,0),{hold:1700,end:2000});
 if(i>=0){const m=g.multi?T("あなたは<em>{n}番目</em>です!",{n:i+1}):DBL()?T(i?"あなたのチームは<em>後攻</em>です!":"あなたのチームは<em>先攻</em>です!"):T(i?"あなたは<em>後攻</em>です!":"あなたは<em>先攻</em>です!");
  Q.slide(note(m,"#fff3a6","tn",DBL()?"f2 team":g.multi?"f2 mul":"f2"),{delay:380,hold:1320,end:1620,dx:DBL()||g.multi?46:62,dy:-56,rot:-4})}
 tnT=setTimeout(()=>{t.hidden=true;t.innerHTML=""},2050);fxEnd=Date.now()+2000}
const tnNote=(g,u,last)=>note(T(last?"{n}<small>の</small><br>ラストターン!!":"{n}<small>の</small><br>ターン!!",{n:chip(PN(u))})+(last?Q.redline(330):""),last?"#ffc2bb":Q.tint(idc(g,u)),"tn");
$("#ov").onclick=()=>{if(Date.now()-ovAt<300)return;const g=R.g,st=g?.stage,n={goal:g?.after,sudden:"play",end:"reveal"}[st];if(!n)return;
 const lg=async()=>{if(st==="goal")await psh("log",n==="sudden"?"SUDDEN DEATH":g.res==="draw"?"DRAW":PN(g.res)+":WIN");if(st==="end")await psh("log","REVEAL")};
 if(local){lg();if(st==="sudden"&&!g.sd){put("g/sd",1);turn(1,1)}put("g/stage",n);return}
 /* オンライン: 何人かが同時にタップしても、先に取れた1人(g/lg)だけがログを書いて、そのあと画面を進める(賭けやコインの行より前に「勝ち」が入る)。
    その人の接続が切れて止まったときのために、ほかの人のタップでも1秒後に進む
    (そのあいだに、サドンデスで2回目のゴールが入ったり、ほかのフロアに切りかえたりしていたら、何もしない) */
 const first=(p,f)=>runTransaction(ref(db,`rooms/${rid}/${fp(p)}`),f).then(r=>r.committed);
 if(st!=="sudden")first("g/lg",v=>v===n?undefined:n).then(async ok=>{if(ok){await lg();await put("g/stage",n)}else setTimeout(()=>{const x=R.g;if(x?.stage===st&&x.after===g.after&&x.order?.join()===g.order.join())put("g/stage",n)},1000)});
 else if(g.sd){if(g.turn===1)put("g/stage",n)}
 else first("g/sd",v=>v?undefined:1).then(async ok=>{if(ok){await turn(1,1);await put("g/stage",n)}})};
/* ターンの発表。✕ が出ているあいだは、消えるころまで待ってから出す */
function tnfx(){const g=R.g;if(!g?.tn||g.tn.id===lastTn)return;lastTn=g.tn.id;
 if(skipTn&&!g.tn.m&&!g.tn.last){skipTn=0;return}skipTn=0;
 const wait=Math.max(0,fxEnd-Date.now()-200),t=$("#tn"),{u,m,last}=g.tn,ms=last?1300:1100;clearTimeout(tnT);t.innerHTML="";t.hidden=false;
 const d=m?note(`${chip(PN(u))}<br>${T("ゴール!!")}`,Q.tint(idc(g,u)),"tn"):tnNote(g,u,last);
 Q.slide(d,{delay:wait,hold:ms-250,end:ms});fxEnd=Date.now()+wait+ms;tnT=setTimeout(()=>{t.hidden=true;t.innerHTML=""},wait+ms)}
/* 右上: 壁を置く画面は「vs 相手・ルーム番号」、対戦中は2人の名前(番の人にマーカー) */
function tinfo(ph){const e=$("#tinfo"),g=R.g;let h="";
 if(ph==="play"&&g?.order&&!g.multi){const mt=Object.keys(g.mem||{}).find(t=>g.mem[t].includes(me)),o=mt?[mt,g.order.find(x=>x!==mt)]:g.order,tm=["start","play"].includes(g.stage)?g.order[g.turn||0]:"";
  h=o.map(x=>`<span class="pn${x===tm?" on":""}" style="flex-shrink:${vname(x).length>4?1:0};--m:${Q.marker(x===tm?idc(g,g.stage==="play"&&g.mv||mover(g,x)):ucol(g,x))}">${(g.mem?.[x]||[x]).map(u=>Q.sticker(idc(g,u),PN(u))).join("")}<span>${esc(vname(x))}</span></span>`).join("")}
 else if(ph==="lobby")h=`<div class="room"><small>${T("ルームID")}</small><b id="lid">${rid}</b></div>`;
 else{const v=(a,b)=>`<span class="vsn"><span>${a}</span><span>${b}</span></span>`,rm=T("ルーム")+" "+rid,o=gids().find(x=>x&&x!==tOf(me)),fm=`${T(DBL()?"ダブルス":MULTI()?"マルチ":"シングル")}・${T("壁{n}枚",{n:R.set?.walls})}`,see=esc(T("観戦中(あなた: {n})",{n:name}));
  if(local){if(ph==="setup")h=v("vs "+esc(gname(o)),T("強さ")+": "+T(["よわい","ふつう","つよい"][lvl-1]))}
  else if(ph==="tour")h=v(R.t?tttl(R.t):"",rm);
  else if(!isF(me))h=v(see,rm);
  else if(g?.multi&&ph==="play")h=v(me===g.q?T("マルチ・出題者(あなた)"):T("マルチ・挑戦者"),rm);
  else if(ph==="setup"&&!$("#sinfo").hidden&&!MULTI())h=v(o?"vs "+(DBL()?`${team(o)}(${mem(o).map(u=>esc(P(u))).join("・")})`:esc(gname(o))):"",rm);
  else h=v(fm,rm)}
 if(e.innerHTML!==h)e.innerHTML=h}

/* ---- main render ---- */
function draw(){if(!R||!R.phase)return;const ph=R.phase;
 if(!local&&name){const cr=onDisconnect(ref(db,`rooms/${rid}/coins/${ck(name)}/off`));
  if(R.set?.coin&&!cdReg){cdReg=1;cr.set(serverTimestamp())}else if(!R.set?.coin&&cdReg){cdReg=0;cr.cancel()}}
 if(ph!==lastPh){lastPh=ph;if(ph==="setup"){E={S:"",G:"",W:[]};tool="S";DS="";dwr={};pushProg()}}
 if(ph!=="setup")go=0;if(ph!=="bonus")go2=0;
 show(ph==="lobby"?"lobby":ph==="setup"?"setup":ph==="bonus"?"bonus":ph==="tour"?"tour":"game");
 if(ph==="lobby")lobby();else if(ph==="setup")setup();else if(ph==="bonus")bonus();else if(ph==="tour")tour();else if(R.g)play();
 /* 「大会表」のふせんは試合中だけ(大会の画面には同じ表が出ている) */
 if(!R.t||ph==="tour")$("#tp").hidden=true;$("#tb").hidden=!R.t||ph==="tour"||!$("#tp").hidden;if(!$("#tp").hidden)tsheet();
 {const fe=$("#ftab");fe.hidden=!FLM();if(FLM()){const fl=ROOM.fl||{},a=actFl();
  /* フロアの切りかえ: インデックスのふせん(A〜D で色がちがう) */
  fe.innerHTML=Object.keys(fl).sort().map(F=>{const f=fl[F],st=fdone(f)?"🏁":f.phase==="play"?"⚔️":f.phase==="bonus"?"🎯":"🛠";return `<button data-f="${F}" class="f${F}${F===VF?" on":""}" aria-pressed="${F===VF}"${a&&a!==F?" disabled":""}><b>${F}<span>${st}</span></b><small>${T(f.mode==="double"?"ダブルス":"シングル")}</small></button>`}).join("")+Q.edge}}
 tinfo(ph);$("#out").textContent=T(local?"ゲームをやめる":"ルームを出る");if(ph!=="play"&&ph!=="floor")$("#flog").hidden=true;
 document.documentElement.style.setProperty("--ex",(ph==="play"||ph==="floor"?$("#mid").offsetHeight:0)+"px");ov();tnfx();if(local)cpu()}

/* ---- 自動復帰 ---- */
$("#nm").value=LS.get("lab_name")||"";
/* 言語: index.html の文字を置きかえて、タイトル画面に「日本語 / English / 한국어」を出す(i18n.js) */
document.querySelectorAll(".uline").forEach((e,i)=>e.insertAdjacentHTML("beforeend",Q.underline(9+i)));$("#top").insertAdjacentHTML("afterbegin",Q.doodle());cpSync();document.querySelectorAll(".set").forEach(e=>e.insertAdjacentHTML("afterbegin",Q.frame()));
applyStatic(document.body);langSwitch(document.body,()=>{const v=$("#nm").value.trim().slice(0,10);if(v)LS.set("lab_name",v)});
if(LANG!=="ja")$("#wl").textContent=T("壁の枚数");
/* 前に入ったルームの番号を入力欄に残す(「ルームを出る」で出たあとも。間違えて出たときにすぐ入り直せる) */
$("#rid").value=LS.get("lab_last")||"";
(async()=>{const rm=LS.get("lab_room");name=LS.get("lab_name")||"";if(!rm||!name)return;
 try{me??=await C.login();if((await get(ref(db,"rooms/"+rm))).exists())join(rm);else LS.del("lab_room")}catch(e){}})();
$("#out").onclick=async()=>{LS.del("lab_room");try{if(rid)await set(ref(db,`rooms/${rid}/players/${me}`),null)}catch(e){}location.reload()};
