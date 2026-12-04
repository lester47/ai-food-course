import {demoDesign} from './data/theme-demo.js';
import {makeThemePrompt} from './services/theme-prompt.js';
import {createDemoState,reduceDemo,demoCounts,DEMO_TARGET} from './services/theme-demo-core.js';
const $=s=>document.querySelector(s),teamName=t=>t==='red'?'紅隊':'綠隊',symbol=t=>t==='red'?'▲':'●';
let state=createDemoState();
function instruction(){
  if(state.phase==='racing')return '比賽進行中：兩隊按「走一步」，途中暫時領先仍不能攻占。';
  if(state.phase==='claiming')return `${teamName(state.winner)}先到 ${DEMO_TARGET} 步，取得一次攻占權！請由勝方選一個未占領的領地。`;
  if(state.phase==='finished'){const c=demoCounts(state);return c.red===c.green?'六個領地都已占領！3 比 3，兩隊平手。':`六個領地都已占領！${teamName(c.red>c.green?'red':'green')}取得較多領地，贏得整場。`;}
  return state.lastClaim===null?'準備好了嗎？開始第一局，兩隊各自按步數按鈕。':`${teamName(state.winner)}攻占了「${demoDesign.towns[state.lastClaim].name}」。準備下一局，領地會保留。`;
}
function act(action){
  const next=reduceDemo(state,action);if(next===state)return;
  const previous=state.phase,focused=document.activeElement?.id;state=next;render();
  let target=focused;
  if(state.phase!==previous){if(state.phase==='claiming')target='demo-town-'+state.owners.findIndex(x=>x===null);else if(state.phase==='ready')target='demo-start';else if(state.phase==='racing')target='demo-red-step';else target='demo-result';}
  const element=target?document.getElementById(target):null;element?.focus({preventScroll:true});
}
function render(){
  const c=demoCounts(state),claimed=c.red+c.green,canClaim=state.phase==='claiming';
  $('#demo-game').innerHTML=`<section class="demo-status studio-card"><div><div class="studio-kicker">${state.phase==='finished'?'整場結束':`第 ${state.round} 局，共 6 局`}</div><h2 id="demo-result" tabindex="-1" role="status" aria-live="polite">${instruction()}</h2></div><div class="demo-counts"><span class="demo-red">▲ 紅隊 ${c.red} 塊</span><span class="demo-green">● 綠隊 ${c.green} 塊</span><span>已占 ${claimed}／6</span></div></section><div class="demo-play-grid"><section class="studio-card demo-race"><h2>紅綠競賽</h2><p class="studio-tip">每局先到 20 步，再選領地。</p>${['red','green'].map(t=>`<div class="demo-runner demo-${t}"><div class="demo-runner-title"><strong>${symbol(t)} ${teamName(t)}</strong><b>${state.steps[t]}／${DEMO_TARGET} 步</b></div><progress value="${state.steps[t]}" max="${DEMO_TARGET}" aria-label="${teamName(t)}步數">${state.steps[t]}</progress><button type="button" class="demo-step" data-step-team="${t}" id="demo-${t}-step" ${state.phase!=='racing'?'disabled':''}>${teamName(t)}走一步</button></div>`).join('')}${state.phase==='ready'?`<button id="demo-start" type="button">開始第 ${state.round} 局</button>`:''}<p class="studio-tip">${state.phase==='racing'?'也可按鍵盤 R 替紅隊加一步、G 替綠隊加一步。':canClaim?'步數已鎖定，現在由本局勝方選領地。':'每局只會發出一次攻占權。'}</p><button type="button" class="secondary" id="demo-reset">重新示範整場</button></section><section class="studio-card demo-territories"><h2>探索六個領地</h2><p class="studio-tip">${canClaim?`${teamName(state.winner)}請點選一個空領地；攻占後會揭開知識。`:'先競賽，再攻占；尚未取得攻占權時不能點領地。'}</p><div class="demo-islands">${demoDesign.towns.map((t,i)=>{const owner=state.owners[i];return `<button type="button" class="demo-island ${owner?'demo-owned demo-'+owner:''}" id="demo-town-${i}" data-town="${i}" ${!canClaim||owner?'disabled':''}><span class="demo-island-number">${String(i+1).padStart(2,'0')}</span><strong>${t.name}</strong><span>${owner?`${symbol(owner)} ${teamName(owner)}領地`:'未占領'}</span></button>`;}).join('')}</div><p class="demo-map-caption">全部占完後比領地數，3 比 3 為平手。</p>${state.lastClaim!==null?`<aside class="demo-discovery"><strong>新發現：${demoDesign.towns[state.lastClaim].name}</strong><p>${demoDesign.towns[state.lastClaim].knowledge}</p></aside>`:''}</section></div>${claimed?`<section class="studio-card demo-log"><h2>已揭開的程式知識</h2><div>${demoDesign.towns.map((t,i)=>state.owners[i]?`<article><h3>${symbol(state.owners[i])} ${t.name} · ${teamName(state.owners[i])}</h3><p>${t.knowledge}</p></article>`:'').join('')}</div></section>`:''}`;
  $('#demo-start')?.addEventListener('click',()=>act({type:'start'}));
  document.querySelectorAll('[data-step-team]').forEach(b=>b.onclick=()=>act({type:'step',team:b.dataset.stepTeam}));
  document.querySelectorAll('[data-town]').forEach(b=>b.onclick=()=>act({type:'claim',team:state.winner,town:Number(b.dataset.town)}));
  $('#demo-reset').onclick=()=>{if(confirm('確定要重置步數與六個領地，從第一局重新示範嗎？'))act({type:'reset'});};
}
const specText=`學生版示範規格書｜${demoDesign.values.title}\n\n${['theme','players','mission','learning','handoff','effect','rules','sources'].map(k=>({theme:'主題',players:'玩家',mission:'任務',learning:'學習目標',handoff:'模組串接',effect:'攻占畫面',rules:'規則與結束條件',sources:'內容來源'}[k])+'：'+demoDesign.values[k]).join('\n\n')}\n\n六個領地\n${demoDesign.towns.map((t,i)=>`${i+1}. ${t.name}：${t.knowledge}`).join('\n')}\n\n操作與驗收\n1. 開始本局後，R／G 按鈕各加一步。\n2. 先到 20 步鎖定勝方與步數。\n3. 勝方只選一個未占領地，不能重複占領。\n4. 下一局歸零步數，保留領地。\n5. 六塊占完計算勝負；重新示範清空整場。\n\n實作範圍\n這是單機模擬；尚未接 micro:bit 或雙人連線，不能拿來證明跨裝置同步已完成。`;
function download(text,name){const u=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);}
$('#demo-spec-content').innerHTML=`<div class="studio-kicker">學生版 · 完整填寫範例</div><h2>程式探險島規格書</h2><p>先試玩，再對照規格書：哪一條規則對應哪一個程式行為？這份示範不會取代你們的小組草稿。</p><div class="studio-buttons"><button type="button" id="spec-download">下載規格書 TXT</button><button type="button" class="secondary" id="spec-copy-prompt">複製示範 AI 提示詞</button></div><p id="spec-copy-status" role="status" aria-live="polite"></p><pre id="spec-text"></pre><details><summary>展開對應的 AI 提示詞</summary><label class="studio-field"><span>示範提示詞</span><textarea id="spec-prompt" rows="16" readonly></textarea></label></details><div class="studio-sheet-note">觀察任務：找出勝方在哪裡產生、攻占權何時被收回，以及領地如何保留到下一局。</div>`;
$('#spec-text').textContent=specText;$('#spec-prompt').value=makeThemePrompt(demoDesign).text;
$('#open-spec').onclick=()=>$('#demo-spec').showModal();$('#close-spec').onclick=()=>$('#demo-spec').close();
$('#spec-download').onclick=()=>download(specText,'學生版六領地戰_示範規格書.txt');
$('#spec-copy-prompt').onclick=async()=>{try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText($('#spec-prompt').value);$('#spec-copy-status').textContent='已複製，請交給老師指定的 AI 使用。';}catch{$('#spec-prompt').closest('details').open=true;$('#spec-prompt').focus();$('#spec-prompt').select();$('#spec-copy-status').textContent='已選取提示詞，請手動複製。';}};
document.addEventListener('keydown',e=>{if($('#demo-spec').open||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,textarea,select'))return;const key=e.key.toLowerCase();if(['r','g'].includes(key)){e.preventDefault();act({type:'step',team:key==='r'?'red':'green'});}});
render();
