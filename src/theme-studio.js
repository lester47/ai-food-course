import {UNIVERSAL_BUILD_INSTRUCTIONS} from './data/universal-build.js';
import {makeThemePrompt,promptLessons} from './services/theme-prompt.js';
import {addVoiceInputs} from './services/studio-voice.js';
const KEY='territory-design-v1';
const fields=[['group','小組名稱','例如：星際探險隊'],['date','討論日期',''],['title','我們的遊戲名稱','幫你們的遊戲取個名字'],['theme','我們的主題','海洋、校園生態、太空、美食，或你們的新點子'],['players','玩家扮演誰？','玩家是什麼角色？'],['mission','為什麼要取得領地？','寫下玩家的任務與故事'],['learning','玩完後，玩家能學到什麼？','寫出一項玩家能說出或做到的事'],['roles','我們如何分工？','用座號或暱稱記錄：企畫／調查／程式／測試；記得輪換'],['effect','攻占後，畫面如何改變？','除了紅綠色，也顯示隊名、圖案或文字'],['handoff','競賽要告訴領地模組什麼？','例如：本局勝方是紅隊，發給紅隊一次攻占權'],['rules','我們的勝利條件與特別規則','例如：先取得幾個領地結束？第一版先保持簡單'],['sources','資料與圖片來源','記下網站名稱、網址與查閱日期；原創草圖可註明自繪'],['pitch','一分鐘介紹我們的遊戲','我們的主題是……玩家要……玩完會學到……'],['notes','補充備註','可用語音記下討論重點或尚待解決的問題']];
const checks=['比賽還沒結束，不能攻占','只有本局勝方能攻占','已占領的地方不能再占','一次攻占權只能使用一次','下一局步數歸零，領地保留','兩邊電腦看到相同的領地'];
const empty=()=>({version:1,values:Object.fromEntries(fields.map(([k])=>[k,''])),towns:Array.from({length:6},()=>({name:'',knowledge:''})),checks:checks.map(()=>false),photos:[],aiPrompt:'',promptSource:''});
let data=empty(),saveTimer,cancelVoice=()=>{};
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function validate(d){if(!d||d.version!==1||!d.values||!Array.isArray(d.towns)||d.towns.length!==6||!Array.isArray(d.checks)||d.checks.length!==6||!Array.isArray(d.photos)||d.photos.length>3)throw Error('格式不符，請選擇本頁匯出的備份檔。');const n=empty();for(const[k]of fields){if(k==='notes'&&d.values[k]===undefined)continue;if(typeof d.values[k]!=='string'||d.values[k].length>2000)throw Error('欄位格式或長度不符。');n.values[k]=d.values[k];}n.towns=d.towns.map(t=>{if(!t||typeof t.name!=='string'||typeof t.knowledge!=='string'||t.name.length>100||t.knowledge.length>500)throw Error('領地資料不符。');return {name:t.name,knowledge:t.knowledge};});n.checks=d.checks.map(v=>v===true);n.photos=d.photos.map(p=>{if(typeof p!=='string'||p.length>600000||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p))throw Error('照片格式不符。');return p;});for(const k of ['aiPrompt','promptSource']){if(d[k]!==undefined){if(typeof d[k]!=='string'||d[k].length>40000)throw Error('提示詞格式不符。');n[k]=d[k];}}return n;}
let startup='';try{const raw=localStorage.getItem(KEY);if(raw)data=validate(JSON.parse(raw));}catch{startup='無法讀取本機草稿；請匯入備份，或重新填寫。';}
function input(k){const f=fields.find(f=>f[0]===k);return `<label class="studio-field"><span>${f[1]}</span>${k==='date'?`<input type="date" data-key="${k}" value="${esc(data.values[k])}">`:`<textarea data-key="${k}" maxlength="2000" rows="${['mission','learning','sources','pitch'].includes(k)?3:2}" placeholder="${esc(f[2])}">${esc(data.values[k])}</textarea>`}</label>`;}
const section=(label,title,body)=>`<section class="studio-card"><div class="studio-kicker">${label}</div><h2>${title}</h2>${body}</section>`;
function render(){ cancelVoice();$('#studio-app').innerHTML=`<div class="studio-top"><a href="../index.html">AI 食農大使 · 回課程</a><span>討論・設計・一起實現</span></div><main class="studio-main"><section class="studio-hero"><div class="studio-kicker">小組遊戲設計工作室</div><h1>我們的世界，<br><em>我們來設計。</em></h1><p>把喜歡的主題變成領地戰。先一起討論，再讓紅綠競賽走進你們的世界。</p><div class="studio-tags"><span>自由選主題</span><span>先做 6 個領地</span><span>每人輪流操作</span></div></section><aside class="studio-rule"><strong>共同遊戲機制</strong><p>紅綠競賽 → 本局勝方取得一次攻占權 → 選擇未占領的領地 → 記錄歸屬 → 下一局保留領地</p><small>先到 20 步為本局勝方。主題、故事與領地內容由你們決定。</small></aside><div class="studio-toolbar"><button type="button" id="generate-prompt">一鍵生成提示詞</button><a class="button secondary" href="../theme-demo/">試玩六領地示範</a><a class="button secondary" href="../world-travel/">世界文化旅行示範</a><button type="button" id="preview" class="secondary">預覽成果</button><button type="button" class="secondary" id="blank">空白 A4 設計單</button><a class="button secondary" href="./theme-design-a4.pdf" download>下載空白 PDF</a><span id="status" role="status" aria-live="polite">${esc(startup||'草稿會自動存在這台裝置的瀏覽器。')}</span></div><form id="design-form">${section('一起出發','先認識我們這一組',`<div class="studio-grid">${input('group')}${input('date')}</div>${input('roles')}`)}${section('主題提案','你們想打造什麼世界？',`<p class="studio-tip">先每人提一個想法，再選出大家有興趣、找得到資料、做得完的主題。</p><div class="studio-grid">${input('title')}${input('theme')}${input('players')}${input('mission')}</div>${input('learning')}`)}${section('領地設計','六個據點，六個發現',`<p class="studio-tip">領地可以是島嶼、星球、美食據點或校園角落。每個地方都放進一項知識。</p><div class="studio-town-grid">${data.towns.map((t,i)=>`<fieldset><legend>領地 ${i+1}</legend><label>領地名稱<input data-town="${i}" data-prop="name" maxlength="100" value="${esc(t.name)}"></label><label>玩家會認識什麼？<textarea data-town="${i}" data-prop="knowledge" maxlength="500" rows="3">${esc(t.knowledge)}</textarea></label></fieldset>`).join('')}</div>`)}${section('模組串接','把競賽結果交給領地',`${input('handoff')}${input('effect')}${input('rules')}<div class="studio-checks">${checks.map((c,i)=>`<label><input type="checkbox" data-check="${i}" ${data.checks[i]?'checked':''}>${c}</label>`).join('')}</div><p class="studio-tip">實作並測試通過後才勾選；現在可以先討論怎麼測。</p>`)}${section('草圖與證據','把紙上的點子帶進來',`<p class="studio-tip">拍下設計單或草圖，或從相簿加入圖片。最多 3 張；請以作品為主，避免拍入同學姓名與臉部。</p><label class="studio-upload">拍攝草圖<input id="camera" type="file" accept="image/*" capture="environment"></label><label class="studio-upload">從相簿選取<input id="photos" type="file" accept="image/*" multiple></label><div id="photo-list" class="studio-photos"></div>${input('sources')}`)}${section('準備發表','用一分鐘介紹你們的世界',input('pitch'))}</form><section class="studio-card studio-save"><h2>把今天的討論帶走</h2><p>先下載備份，換平板時匯入即可繼續編輯。這個頁面不會自動交作業，也不會同步到其他裝置。</p><div class="studio-buttons"><button id="png">下載成果圖片</button><button id="print" class="secondary">列印／另存 PDF</button><button id="backup" class="secondary">下載可編輯備份</button><label class="studio-upload">匯入備份<input id="restore" type="file" accept=".json,application/json"></label><button id="clear" class="secondary">清空這份草稿</button></div><p class="studio-tip">iPad 可在列印預覽用雙指放大，再按分享儲存 PDF；圖片也可開啟後長按儲存。離開共用平板前，先下載備份再清空草稿。</p></section><footer class="studio-footer">小組共創 · 主題自由，規則清楚，知識有來源。</footer></main><dialog id="preview-dialog"><div class="studio-dialog-tools"><button id="close-preview">繼續編輯</button></div><div id="report-preview"></div></dialog><div id="print-area"></div>`;bind();photos();setupSteps();}

const stepNames=['小組分工','主題提案','領地設計','競賽串接','草圖與來源','準備發表','儲存成果','AI 提示詞'];
let currentStep=0;
try{const remembered=Number(sessionStorage.getItem('territory-design-step'));if(Number.isInteger(remembered)&&remembered>=0&&remembered<stepNames.length)currentStep=remembered;}catch{}
const launchStep=Number(new URLSearchParams(location.search).get('step'));
if(Number.isInteger(launchStep)&&launchStep>=1&&launchStep<=stepNames.length)currentStep=launchStep-1;
function promptPanel(){
  return `<section class="studio-card studio-prompt"><div class="studio-kicker">把設計說清楚</div><h2>讓 AI 看懂我們的遊戲</h2><p>把前面討論的內容整理成提示詞，再看懂關鍵字為什麼重要。</p><p class="studio-tip">本頁依學習單內容整理文字，不會呼叫 AI 或自動傳送資料。請由老師操作 AI，或使用學校核准的教育帳號。</p><div class="studio-buttons"><button type="button" id="regenerate-prompt">一鍵生成提示詞</button><button type="button" id="copy-prompt" class="secondary">複製提示詞</button><button type="button" id="download-prompt" class="secondary">下載提示詞 TXT</button></div><p id="prompt-message" class="studio-prompt-message" role="status" aria-live="polite"></p><section class="studio-prompt-feedback" aria-labelledby="prompt-feedback-heading"><h3 id="prompt-feedback-heading">給我們這一組的回饋</h3><div id="prompt-feedback"></div></section><label class="studio-field"><span>可以複製給 AI 的提示詞（也可以自行修改）</span><textarea id="prompt-editor" rows="18" maxlength="40000" placeholder="按「一鍵生成提示詞」，將討論成果變成清楚的指令。">${esc(data.aiPrompt)}</textarea></label><section class="studio-prompt-learning"><h3>關鍵字：為什麼這樣下提示詞？</h3><p class="studio-tip">提示詞不只是說「幫我做遊戲」。以下七種說法，讓 AI 知道要做什麼、遵守什麼，以及怎麼確認有做好。</p><div class="studio-prompt-lessons">${promptLessons.map(item=>`<article><h4>${esc(item.keyword)}</h4><p class="studio-prompt-example">${esc(item.example)}</p><p>${esc(item.why)}</p><details><summary>想一想</summary><p>${esc(item.try)}</p></details></article>`).join('')}</div></section><p class="studio-tip">生成後先一起讀一遍，檢查是否符合你們的想法，再交給老師使用。AI 的回答仍需要小組測試與查證。</p>${buildInstructionsPanel()}</section>`;
}

function buildInstructionsPanel(){
  return `<section class="studio-build-instructions" aria-labelledby="build-heading"><div class="studio-kicker">第八關的最後一步 · 從設計走向製作</div><h3 id="build-heading">通用版「開始製作指令」</h3><p>學習單告訴 AI「我們要做什麼」，這段指令告訴 AI「請怎麼交出可以玩的作品」。可搭配不同家的 LLM 使用。</p><p>把兩份文字交給具備程式生成能力的 LLM，可以請它產生可試玩的第一版。完成條件是：小組實際試玩、回報問題、修正並通過驗收。題目知識與答案也要核對。</p><p class="studio-tip">第一版使用按鈕模擬步數。要接 micro:bit 或兩台電腦同步，需再提供第三週的原程式與實際訊息格式，另外完成串接測試。</p><ol class="studio-build-flow"><li>先生成並檢查上方的學習單提示詞。</li><li>把學習單提示詞放前面，再把下面的製作指令接在最後。</li><li>交給老師指定的 AI，先製作每站 2 題的單機版，試玩通過後再擴充題庫。</li></ol><p class="studio-build-rule">這份通用版採用「勝方先答題，答對才攻占」；如果前面的提示詞寫成直接攻占，會明確要求以這裡的規則為準。</p><label class="studio-field"><span>可附在學習單提示詞最後的通用製作指令</span><textarea id="universal-build-instructions" rows="20" readonly>${esc(UNIVERSAL_BUILD_INSTRUCTIONS)}</textarea></label><div class="studio-buttons"><button type="button" id="copy-build-instructions">只複製通用製作指令</button><button type="button" id="copy-combined-build" class="secondary">合併複製：學習單＋製作指令</button></div><p id="build-copy-status" role="status" aria-live="polite"></p><div id="build-copy-fallback" class="studio-build-fallback" hidden><label class="studio-field"><span>手動複製區</span><textarea id="build-copy-output" rows="12" readonly></textarea></label></div><details class="studio-build-platforms"><summary>不同平台，補哪一句？</summary><ul><li><strong>有網頁預覽：</strong>請使用目前平台的網頁預覽功能，讓我直接試玩。</li><li><strong>只有文字對話：</strong>請輸出完整 index.html，不要省略程式或使用「其餘同上」。</li><li><strong>能編輯專案檔案：</strong>請先閱讀專案規範，沿用現有架構建立獨立頁面，再執行測試。</li></ul></details><p class="studio-tip">只會複製文字，不會自動生成提示詞、呼叫其他 AI、建立網站或發布作品。由老師或學校核准的帳號帶領操作。</p></section>`;
}
async function copyBuildText(text){
  try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(text);$('#build-copy-status').textContent='已複製。請貼到老師指定的 AI，檢查內容後再送出。';$('#build-copy-fallback').hidden=true;}
  catch{$('#build-copy-fallback').hidden=false;$('#build-copy-output').value=text;$('#build-copy-output').focus();$('#build-copy-output').select();$('#build-copy-status').textContent='瀏覽器未允許自動複製，已選取文字，請手動複製。';}
}

function promptFeedback(){
  const result=makeThemePrompt(data),personal=[['主題',data.values.theme],['角色',data.values.players],['目標',data.values.learning]].filter(([,value])=>value?.trim()),ready=data.towns.filter(t=>t.name.trim()&&t.knowledge.trim()).length;
  $('#prompt-feedback').innerHTML=`${personal.length?`<p>從你們設計帶入的重點：</p><div class="studio-personal-keywords">${personal.map(([label,value])=>`<span title="${esc(value)}">${label}：${esc(value.length>80?value.slice(0,80)+'…':value)}</span>`).join('')}</div>`:''}<p>你們已完成 <strong>${ready}／6 個領地的名稱與知識</strong>。${result.missing.length?'還有以下內容值得先討論；生成時會標成待補，不會幫你們猜答案。':'主要欄位都有填寫，可以先生成，再由小組核對規則和知識是否正確。'}</p>${result.missing.length?`<ul>${result.missing.map(m=>`<li><button type="button" class="studio-feedback-link" data-fill-step="${m.step}">回去補充：${esc(m.label)}</button></li>`).join('')}</ul>`:''}<p class="studio-tip">這是依填寫狀態提供的提醒，不代表知識已查證或程式已通過測試。</p>${data.photos.length?'<p>你們有加入草圖照片。文字提示詞不會自動帶入照片，使用 AI 看圖時要另外附上。</p>':''}`;
  document.querySelectorAll('[data-fill-step]').forEach(button=>button.onclick=()=>selectStep(Number(button.dataset.fillStep),true));
  return result;
}
function markPromptStale(){
  if(!$('#prompt-editor'))return;
  if(data.aiPrompt&&makeThemePrompt(data).text!==data.promptSource)$('#prompt-message').textContent='學習單已有更新，請再按「一鍵生成提示詞」帶入新內容。重新生成會取代你手動修改的提示詞。';
}
function generatePrompt(){
  cancelVoice();
  if(data.aiPrompt&&data.aiPrompt!==data.promptSource&&!confirm('你已手動修改提示詞。重新生成會取代這些修改，要繼續嗎？'))return;
  const result=promptFeedback();
  data.aiPrompt=result.text;data.promptSource=result.text;$('#prompt-editor').value=result.text;save();
  $('#prompt-message').textContent=result.missing.length?'已生成提示詞。請先看下方回饋，補充待討論的內容後可重新生成。':'已生成提示詞。請檢查內容，再複製給老師指定的 AI。';
}
function bindPromptPanel(){
  $('#copy-build-instructions').onclick=()=>copyBuildText(UNIVERSAL_BUILD_INSTRUCTIONS);
  $('#copy-combined-build').onclick=()=>{const prompt=$('#prompt-editor').value.trim();if(!prompt){$('#build-copy-status').textContent='請先在上方按「一鍵生成提示詞」並檢查內容，再合併複製。本次尚未生成任何提示詞。';return;}if(makeThemePrompt(data).text!==data.promptSource){$('#build-copy-status').textContent='學習單已有更新，請先重新生成並核對提示詞，再合併複製。';return;}copyBuildText(prompt+'\n\n【以下是開始製作指令】\n'+UNIVERSAL_BUILD_INSTRUCTIONS);};
  $('#regenerate-prompt').onclick=generatePrompt;
  $('#copy-prompt').onclick=async()=>{
    const editor=$('#prompt-editor');
    if(!editor.value.trim()){ $('#prompt-message').textContent='請先按「一鍵生成提示詞」。';return; }
    try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(editor.value);$('#prompt-message').textContent='已複製提示詞，請貼到老師指定的 AI。草圖照片需另外附上。';}
    catch{editor.focus();editor.select();$('#prompt-message').textContent='瀏覽器未允許自動複製，已選取文字，請使用「複製」或 Ctrl+C。';}
  };
  $('#download-prompt').onclick=()=>{if(!$('#prompt-editor').value.trim()){$('#prompt-message').textContent='請先按「一鍵生成提示詞」。';return;}download(new Blob([$('#prompt-editor').value],{type:'text/plain;charset=utf-8'}),filename()+'_AI提示詞.txt');};
  promptFeedback();markPromptStale();
}
function setupSteps(){
  const form=$('#design-form');
  form.append($('.studio-save'));
  $('.studio-save').insertAdjacentHTML('beforeend',input('notes'));
  form.insertAdjacentHTML('beforeend',promptPanel());
  bindPromptPanel();
  [...form.children].forEach((panel,i)=>{
    panel.id='studio-panel-'+i;
    panel.setAttribute('role','tabpanel');
    panel.setAttribute('aria-labelledby','studio-tab-'+i);
    panel.querySelector('h2').tabIndex=-1;
  });
  const navigation=document.createElement('div');
  navigation.className='studio-step-navigation';
  navigation.innerHTML=`<div class="studio-step-summary"><strong id="step-position" aria-live="polite"></strong><span>可按頁簽跳到任何步驟，內容會保留。</span></div><div class="studio-step-tabs" role="tablist" aria-label="設計單步驟">${stepNames.map((name,i)=>`<button type="button" role="tab" id="studio-tab-${i}" aria-controls="studio-panel-${i}" data-step="${i}"><span>${i+1}</span>${name}</button>`).join('')}</div>`;
  form.before(navigation);
  const controls=document.createElement('div');
  controls.className='studio-step-controls';
  controls.innerHTML='<button type="button" class="secondary" id="step-back">上一步</button><span id="step-caption"></span><button type="button" id="step-next">下一步</button>';
  form.after(controls);
  navigation.querySelectorAll('[data-step]').forEach((tab,i)=>{
    tab.onclick=()=>selectStep(i,true);
    tab.onkeydown=e=>{
      let next=i;
      if(e.key==='ArrowRight')next=(i+1)%stepNames.length;
      else if(e.key==='ArrowLeft')next=(i+stepNames.length-1)%stepNames.length;
      else if(e.key==='Home')next=0;
      else if(e.key==='End')next=stepNames.length-1;
      else return;
      e.preventDefault();selectStep(next);$('#studio-tab-'+next).focus();
    };
  });
  $('#step-back').onclick=()=>selectStep(currentStep-1,true);
  $('#step-next').onclick=()=>selectStep(currentStep+1,true);
  cancelVoice=addVoiceInputs([...form.children]);
  selectStep(currentStep);
}
function selectStep(index,focus=false){
  if(index<0||index>=stepNames.length)return;
  if(index!==currentStep)cancelVoice();
  if(index===7){promptFeedback();markPromptStale();}
  if(saveTimer)save();
  currentStep=index;
  try{sessionStorage.setItem('territory-design-step',String(index));}catch{}
  document.querySelectorAll('#design-form>[role="tabpanel"]').forEach((panel,i)=>{panel.hidden=i!==index;});
  document.querySelectorAll('.studio-step-tabs [role="tab"]').forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;});
  $('#step-position').textContent=`第 ${index+1} 步，共 ${stepNames.length} 步`;
  $('#step-caption').textContent=stepNames[index];
  $('#step-back').disabled=index===0;
  $('#step-next').hidden=index===stepNames.length-1;
  if(focus){const heading=$('#studio-panel-'+index+' h2');heading.focus({preventScroll:true});$('.studio-step-navigation').scrollIntoView({behavior:'auto',block:'start'});}
}

function status(s){$('#status').textContent=s;}
function save(){clearTimeout(saveTimer);try{localStorage.setItem(KEY,JSON.stringify(data));status('已儲存在此裝置 · '+new Date().toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit'}));}catch{status('此裝置無法儲存草稿，請立即下載可編輯備份。');}}
function bind(){ $('#generate-prompt').onclick=()=>{selectStep(7,true);generatePrompt();};$('#design-form').addEventListener('submit',e=>e.preventDefault());$('#design-form').addEventListener('input',e=>{const t=e.target;if(t.id==='prompt-editor'){data.aiPrompt=t.value;}else if(t.dataset.key)data.values[t.dataset.key]=t.value;if(t.dataset.town!==undefined)data.towns[+t.dataset.town][t.dataset.prop]=t.value;if(t.dataset.check!==undefined)data.checks[+t.dataset.check]=t.checked;clearTimeout(saveTimer);saveTimer=setTimeout(save,300);if(t.id!=='prompt-editor')markPromptStale();});$('#photos').onchange=addPhotos;$('#camera').onchange=addPhotos;$('#preview').onclick=()=>{$('#report-preview').innerHTML=report(false);$('#preview-dialog').showModal();};$('#close-preview').onclick=()=>$('#preview-dialog').close();$('#blank').onclick=()=>print(true);$('#print').onclick=()=>print(false);$('#backup').onclick=()=>download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),filename()+'.json');$('#restore').onchange=restore;$('#clear').onclick=()=>{if(confirm('已下載備份了嗎？確定要清空這台裝置上的草稿與照片？')){data=empty();save();render();status('已清空草稿。');}};$('#png').onclick=exportPNG;}
function filename(){return ('領地設計_'+(data.values.group||'小組')).replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,70);}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.textContent='下載';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
async function restore(e){const file=e.target.files[0];if(!file)return;try{if(file.size>2500000)throw Error('檔案太大，請選擇本頁匯出的 JSON 備份。');const next=validate(JSON.parse(await file.text()));if(!confirm('匯入會取代目前草稿。已先下載目前的備份了嗎？'))return;data=next;save();render();status('已匯入備份。');}catch(err){status('匯入失敗：'+err.message);}finally{e.target.value='';}}
async function addPhotos(e){const files=[...e.target.files];for(const f of files){if(data.photos.length>=3){status('最多保留 3 張，請先移除不要的照片。');break;}try{if(!f.type.startsWith('image/')||f.size>20000000)throw Error('請選擇小於 20 MB 的圖片');const img=await createImageBitmap(f),ratio=Math.min(1,1200/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*ratio);c.height=Math.round(img.height*ratio);const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);img.close();data.photos.push(c.toDataURL('image/jpeg',.72));save();photos();markPromptStale();}catch{status('這張照片無法讀取。請改用 JPG／PNG，或先轉成 JPG 再加入。');}}e.target.value='';}
function photos(){$('#photo-list').innerHTML=data.photos.map((p,i)=>`<figure><img src="${p}" alt="小組草圖 ${i+1}"><button type="button" class="secondary" data-remove="${i}">移除草圖 ${i+1}</button></figure>`).join('');document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{data.photos.splice(+b.dataset.remove,1);save();photos();markPromptStale();});}
function box(k,blank=false){const f=fields.find(f=>f[0]===k);return `<div class="studio-answer"><h3>${f[1]}</h3><div>${blank?'':esc(data.values[k]||'（尚未填寫）')}</div></div>`;}
function report(blank){const d=blank?empty():data;return `<article class="studio-sheet"><div class="studio-sheet-head"><span>小組遊戲設計工作室 / 主題提案</span><b>01</b></div><h1>我們的主題領地戰</h1><p class="studio-sheet-sub">把喜歡的事，變成值得探索的世界。</p><div class="studio-grid">${box('group',blank)}${box('date',blank)}</div>${box('roles',blank)}<div class="studio-grid">${box('title',blank)}${box('theme',blank)}${box('players',blank)}${box('mission',blank)}</div>${box('learning',blank)}${box('pitch',blank)}${!blank&&d.values.notes?.trim()?box('notes'):''}<div class="studio-sheet-note">先各自提案 → 分享想法 → 選出共同主題 → 分工實作<br>我們的主題：大家有興趣 □　找得到資料 □　做得完 □</div></article><article class="studio-sheet"><div class="studio-sheet-head"><span>小組遊戲設計工作室 / 領地與串接</span><b>02</b></div><h1>六個領地，一起實現。</h1><p class="studio-sheet-sub">小組：${blank?'________________':esc(d.values.group||'（尚未填寫）')}</p><table><thead><tr><th>領地</th><th>名稱</th><th>玩家會認識什麼？</th></tr></thead><tbody>${d.towns.map((t,i)=>`<tr><td>${i+1}</td><td>${esc(t.name)}</td><td>${esc(t.knowledge)}</td></tr>`).join('')}</tbody></table><div class="studio-grid">${box('handoff',blank)}${box('effect',blank)}</div>${box('rules',blank)}<div class="studio-sketch">${blank||!d.photos.length?'<span>畫出你們的領地配置（地圖、島嶼、星球或卡片皆可）</span>':d.photos.map((p,i)=>`<img src="${p}" alt="草圖 ${i+1}">`).join('')}</div>${box('sources',blank)}<div class="studio-sheet-checks">${checks.map((c,i)=>`<span>${d.checks[i]?'☑':'□'} ${c}</span>`).join('')}</div><div class="studio-sheet-note">共同機制：先到 20 步 → 勝方取得一次攻占權 → 選未占領地 → 下一局保留領地</div></article>`;}
function print(blank){document.body.classList.toggle('studio-blank',blank);$('#print-area').innerHTML=report(blank);window.print();}
async function exportPNG(){const b=$('#png');b.disabled=true;status('正在製作成果圖片……');try{await document.fonts.ready;const c=document.createElement('canvas');c.width=1400;let ctx=c.getContext('2d');ctx.font='26px "Microsoft JhengHei",sans-serif';const blocks=[];function textBlock(title,text){const lines=[];for(const p of text.split('\n')){let line='';for(const ch of p){if(ctx.measureText(line+ch).width>1190){lines.push(line);line='';}line+=ch;}lines.push(line);}blocks.push({title,lines});}for(const[k,label]of fields)textBlock(label,data.values[k]||'（尚未填寫）');data.towns.forEach((t,i)=>textBlock('領地 '+(i+1)+'｜'+(t.name||'未命名'),t.knowledge||'（尚未填寫知識）'));textBlock('規則測試',checks.map((v,i)=>(data.checks[i]?'✓ 已通過：':'□ 待測試：')+v).join('\n'));const imgs=await Promise.all(data.photos.map(src=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src;})));let height=250+blocks.reduce((n,b)=>n+85+b.lines.length*42,0)+imgs.reduce((n,im)=>n+Math.min(850,im.height*1200/im.width)+70,0);if(height>28000)throw Error('內容較長，請使用 PDF 匯出以完整保留。');c.height=Math.ceil(height);ctx=c.getContext('2d');ctx.fillStyle='#f3f6f1';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#185c40';ctx.fillRect(0,0,1400,200);ctx.fillStyle='#fff';ctx.font='bold 52px "Microsoft JhengHei",sans-serif';ctx.fillText('我們的主題領地戰',80,100);ctx.font='25px "Microsoft JhengHei",sans-serif';ctx.fillText('小組設計成果 · '+new Date().toLocaleDateString('zh-TW'),80,155);let y=250;for(const block of blocks){ctx.fillStyle='#185c40';ctx.font='bold 28px "Microsoft JhengHei",sans-serif';ctx.fillText(block.title,80,y);y+=46;ctx.fillStyle='#203e35';ctx.font='26px "Microsoft JhengHei",sans-serif';for(const line of block.lines){ctx.fillText(line,80,y);y+=42;}y+=39;}for(const im of imgs){const scale=Math.min(1200/im.width,850/im.height);ctx.drawImage(im,80,y,im.width*scale,im.height*scale);y+=im.height*scale+70;}const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)throw Error('圖片產生失敗，請改用 PDF。');download(blob,filename()+'.png');status('已產生成果圖片；若未下載，請改用列印／另存 PDF。');}catch(e){status(e.message);}finally{b.disabled=false;}}
render();
if(new URLSearchParams(location.search).has('blank')){document.body.classList.add('studio-blank');$('#print-area').innerHTML=report(true);}
