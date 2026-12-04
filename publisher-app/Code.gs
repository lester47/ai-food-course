/* 鯉魚創客作品發布中心 V2。憑證只放指令碼屬性。結尾 _ 的函式不開放學生呼叫。 */
var MAX_BYTES_=2000000;
function doGet(e){
  if(e&&e.parameter&&e.parameter.mode==='admin'){
    try{requireTeacher_();return HtmlService.createHtmlOutputFromFile('Admin').setTitle('教師作品審核');}
    catch(_){return HtmlService.createHtmlOutput('<h1>僅限授權教師</h1><p>請以老師設定的 Google 帳號開啟。無法確認身分時會拒絕存取。</p>');}
  }
  return HtmlService.createHtmlOutputFromFile('Index').setTitle('鯉魚創客作品發布中心');
}
function properties_(){return PropertiesService.getScriptProperties();}
function locked_(fn){var lock=LockService.getScriptLock();if(!lock.tryLock(15000))throw Error('其他作品正在處理，請稍後再試。');try{return fn();}finally{lock.releaseLock();}}
function now_(){return new Date().toISOString();}
function group_(value){var g=String(value||'');if(!/^0[1-6]$/.test(g))throw Error('請選擇第一組至第六組。');return g;}
function text_(value,label,max){var s=String(value||'').trim();if(!s||s.length>max||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(s))throw Error(label+'格式不正確。');return s;}
function sha_(value){return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,value).map(function(b){return ('0'+((b+256)%256).toString(16)).slice(-2);}).join('');}
function sameSecret_(a,b){var x=sha_(String(a)),y=sha_(String(b)),diff=0;for(var i=0;i<x.length;i++)diff|=x.charCodeAt(i)^y.charCodeAt(i);return diff===0;}
function requireTeacher_(){var email=String(Session.getActiveUser().getEmail()||'').toLowerCase();var allowed=String(properties_().getProperty('TEACHER_EMAILS')||'').toLowerCase().split(',').map(function(v){return v.trim();}).filter(Boolean);if(!email||allowed.indexOf(email)<0)throw Error('無法確認教師身分，請使用授權的 Google 帳號。');}
function authenticate_(data){
  var g=group_(data.group),p=properties_(),key='FAIL_'+g,record=JSON.parse(p.getProperty(key)||'{"count":0,"until":0}'),time=Date.now();
  if(record.until>time&&record.count>=5)throw Error('這組驗證暫時鎖定，請五分鐘後再試或通知老師。');
  if(record.until<=time)record={count:0,until:time+300000};
  var expected=p.getProperty('CODE_'+g),given=String(data.code||'');
  if(!expected||expected.length<12||given.length>200||!sameSecret_(given,expected)){record.count++;p.setProperty(key,JSON.stringify(record));throw Error('小組上傳碼不正確或尚未啟用。');}
  p.deleteProperty(key);return g;
}
function settings_(){
  var p=properties_(),owner=p.getProperty('GITHUB_OWNER'),repo=p.getProperty('GITHUB_REPO'),token=p.getProperty('GITHUB_TOKEN'),base=String(p.getProperty('WORKS_BASE_URL')||'').replace(/\/$/,'');
  if(!/^[A-Za-z0-9-]{1,39}$/.test(owner||'')||!/^[A-Za-z0-9_.-]{1,100}$/.test(repo||'')||!token)throw Error('老師尚未完成作品儲存庫設定。');
  if(!/^https:\/\/[a-z0-9.-]+\.workers\.dev$/.test(base))throw Error('老師尚未完成獨立作品網域設定。');
  return {owner:owner,repo:repo,token:token,base:base};
}
function folder_(){var id=properties_().getProperty('QUEUE_FOLDER_ID');if(!id)throw Error('老師尚未初始化收件資料夾。');return DriveApp.getFolderById(id);}
function recordFile_(id){if(!/^0[1-6]-[A-Za-z0-9_-]{8,80}$/.test(String(id||'')))throw Error('提交編號不正確。');var files=folder_().getFilesByName(id+'.json');return files.hasNext()?files.next():null;}
function record_(id){var f=recordFile_(id);if(!f)throw Error('找不到這份提交。');return JSON.parse(f.getBlob().getDataAsString('UTF-8'));}
function saveRecord_(record){var f=recordFile_(record.id),json=JSON.stringify(record);if(f)f.setContent(json);else folder_().createFile(record.id+'.json',json,'application/json');}
function records_(){var files=folder_().getFiles(),all=[];while(files.hasNext()){var f=files.next();if(/^0[1-6]-[A-Za-z0-9_-]{8,80}\.json$/.test(f.getName()))all.push(JSON.parse(f.getBlob().getDataAsString('UTF-8')));}return all.sort(function(a,b){return b.submittedAt.localeCompare(a.submittedAt);});}
function publicRecord_(r){return {id:r.id,group:r.group,title:r.title,theme:r.theme,submittedAt:r.submittedAt,status:r.status,version:r.version||null,versionId:r.versionId||null,digest:r.digest,reason:r.reason||'',url:r.status==='published'?r.url:null};}
function inspectUpload_(data){
  var title=text_(data.title,'作品名稱',80),theme=text_(data.theme,'主題',80),filename=String(data.filename||'');
  if(!/^[^\\/\x00-\x1f]{1,160}\.html?$/i.test(filename))throw Error('只接受單一 HTML 檔。');
  if(data.confirm!==true)throw Error('請先確認公開條件與內容授權。');
  var encoded=String(data.content||'');
  if(!encoded||encoded.length>2666668||encoded.length%4!==0||!/^[A-Za-z0-9+/]*={0,2}$/.test(encoded))throw Error('HTML 編碼錯誤或檔案超過容量。');
  var bytes;try{bytes=Utilities.base64Decode(encoded);}catch(_){throw Error('無法讀取檔案。');}
  if(bytes.length<20||bytes.length>MAX_BYTES_)throw Error('檔案必須在 20 bytes 至 2,000,000 bytes 之間。');
  var html=Utilities.newBlob(bytes).getDataAsString('UTF-8');
  if(html.indexOf('\ufffd')>=0||!/<html\b/i.test(html)||!/<\/html\s*>/i.test(html))throw Error('請使用 UTF-8 編碼的完整 HTML 網頁。');
  return {title:title,theme:theme,filename:filename,bytes:bytes,html:html,digest:sha_(bytes),encoded:Utilities.base64Encode(bytes)};
}
function getPublisherSettings(){return {maxBytes:MAX_BYTES_,uploadsOpen:properties_().getProperty('UPLOADS_OPEN')==='true',configured:!!properties_().getProperty('QUEUE_FOLDER_ID')};}
function submitWork(data){return locked_(function(){
  var g=authenticate_(data),p=properties_();if(p.getProperty('UPLOADS_OPEN')!=='true')throw Error('老師目前暫停收件，請稍後再試。');
  var requestId=String(data.requestId||'');if(!/^[A-Za-z0-9_-]{8,80}$/.test(requestId))throw Error('請重新整理上傳頁後再送出。');
  var upload=inspectUpload_(data),id=g+'-'+requestId,existing=recordFile_(id);
  if(existing){var r=record_(id);if(r.digest!==upload.digest||r.title!==upload.title||r.theme!==upload.theme)throw Error('這個提交編號已使用，請建立新的提交。');return publicRecord_(r);}
  var time=Date.now(),last=Number(p.getProperty('LAST_UPLOAD_'+g)||0);if(time-last<60000)throw Error('每組每分鐘限提交一次，請稍後再試。');
  var day=new Date().toISOString().slice(0,10),dailyKey='DAILY_'+g,counter=JSON.parse(p.getProperty(dailyKey)||'{"day":"","count":0}');if(counter.day!==day)counter={day:day,count:0};if(counter.count>=10)throw Error('本組今日提交已達 10 次，請聯絡老師。');
  var file=folder_().createFile(Utilities.newBlob(upload.bytes,'text/html',id+'.html'));
  var record={id:id,group:g,title:upload.title,theme:upload.theme,filename:upload.filename,digest:upload.digest,fileId:file.getId(),bytes:upload.bytes.length,submittedAt:now_(),status:'pending',events:[{at:now_(),type:'submitted'}]};
  saveRecord_(record);p.setProperty('LAST_UPLOAD_'+g,String(time));counter.count++;p.setProperty(dailyKey,JSON.stringify(counter));return publicRecord_(record);
});}
function getSubmissionStatus(data){return locked_(function(){var g=authenticate_(data),r=record_(data.id);if(r.group!==g)throw Error('不能查看其他組的提交。');if(r.status==='deploying')r=verifyPublication_(r);if(r.status==='withdrawing')r=verifyWithdrawal_(r);return publicRecord_(r);});}
function github_(path,method,body){
  var s=settings_(),url='https://api.github.com/repos/'+s.owner+'/'+s.repo+'/'+path,options={headers:{Authorization:'Bearer '+s.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},muteHttpExceptions:true};
  if(method){options.method=method;options.contentType='application/json';options.payload=JSON.stringify(body);}
  var response;try{response=UrlFetchApp.fetch(url,options);}catch(_){throw Error('GitHub 連線失敗，作品尚未確認發布。');}
  var status=response.getResponseCode();if(status===404&&!method)return null;if(status<200||status>=300)throw Error(status===401||status===403?'GitHub 憑證失效或權限不足，請老師更新設定。':'GitHub 服務暫時無法完成操作，請稍後重試。');
  return JSON.parse(response.getContentText());
}
function readCatalog_(){var file=github_('contents/catalog.json?ref=main');if(!file)return {sha:null,data:{schema:1,groups:[]}};var data=JSON.parse(Utilities.newBlob(Utilities.base64Decode(file.content.replace(/\s/g,''))).getDataAsString('UTF-8'));if(data.schema!==1||!Array.isArray(data.groups))throw Error('作品清單格式錯誤，請老師檢查儲存庫。');return {sha:file.sha,data:data};}
function writeCatalog_(catalog,message){var body={message:message,branch:'main',content:Utilities.base64Encode(JSON.stringify(catalog.data),Utilities.Charset.UTF_8)};if(catalog.sha)body.sha=catalog.sha;return github_('contents/catalog.json','put',body);}
function event_(r,type){r.events.push({at:now_(),type:type});r.events=r.events.slice(-30);}
function verifyPublication_(record){
  var s=settings_();
  try{
    var current=readCatalog_(),item=current.data.groups.filter(function(g){return g.group===record.group;})[0];
    if(!item||item.versionId!==record.versionId){record.status='superseded';event_(record,'superseded');saveRecord_(record);return record;}
    var response=UrlFetchApp.fetch(s.base+'/group'+record.group+'/version.json?v='+encodeURIComponent(record.versionId)+'&t='+Date.now(),{muteHttpExceptions:true});
    if(response.getResponseCode()!==200)return record;
    var version=JSON.parse(response.getContentText());if(version.versionId!==record.versionId||version.digest!==record.digest)return record;
    var game=UrlFetchApp.fetch(s.base+'/group'+record.group+'/?v='+encodeURIComponent(record.versionId)+'&t='+Date.now(),{muteHttpExceptions:true});
    if(game.getResponseCode()!==200||sha_(game.getBlob().getBytes())!==record.digest)return record;
    if(item.status!=='published'){item.status='published';writeCatalog_(current,'Verify group '+record.group+' version '+record.version);}
    var gallery=UrlFetchApp.fetch(s.base+'/catalog.json?t='+Date.now(),{muteHttpExceptions:true});
    if(gallery.getResponseCode()!==200||!JSON.parse(gallery.getContentText()).groups.some(function(g){return g.group===record.group&&g.versionId===record.versionId&&g.status==='published';}))return record;
    records_().filter(function(other){return other.group===record.group&&other.id!==record.id&&other.status==='published';}).forEach(function(other){other.status='superseded';event_(other,'superseded');saveRecord_(other);});
    record.status='published';record.publishedAt=now_();record.url=s.base+'/group'+record.group+'/';event_(record,'published');saveRecord_(record);
  }catch(_){/* 僅保留部署中；不把上游錯誤、Token 或內容寫到學生回應。 */}
  return record;
}
function adminList(){requireTeacher_();return {uploadsOpen:properties_().getProperty('UPLOADS_OPEN')==='true',records:records_().slice(0,200).map(publicRecord_)};}
function adminReadContent(id){requireTeacher_();var r=record_(id);return {record:publicRecord_(r),html:DriveApp.getFileById(r.fileId).getBlob().getDataAsString('UTF-8')};}
function adminReview(data){requireTeacher_();return locked_(function(){
  var r=record_(data.id);if(data.action==='reject'){if(r.status!=='pending')throw Error('這份提交已處理，請重新整理清單。');r.status='returned';r.reason=text_(data.reason,'退回原因',240);event_(r,'returned');saveRecord_(r);return publicRecord_(r);}
  if(data.action!=='approve'||data.confirm!==true)throw Error('請先完成教師審核確認。');
  if(r.status==='published')return publicRecord_(r);if(r.status==='deploying')return publicRecord_(verifyPublication_(r));if(r.status!=='pending'&&r.status!=='publish_failed')throw Error('這份提交無法發布。');
  var s=settings_(),bytes=DriveApp.getFileById(r.fileId).getBlob().getBytes();if(sha_(bytes)!==r.digest)throw Error('待審核檔案已變更，請重新提交。');
  var catalog=readCatalog_(),old=catalog.data.groups.filter(function(g){return g.group===r.group;})[0],path='group'+r.group+'/index.html',previous=github_('contents/'+path+'?ref=main');
  var body={message:'Approve group '+r.group+' submission '+r.id,branch:'main',content:Utilities.base64Encode(bytes)};if(previous)body.sha=previous.sha;
  try{
    var result=github_('contents/'+path,'put',body);r.version=(old?old.version:0)+1;r.versionId=r.id;r.commit=result.commit.sha;r.url=s.base+'/group'+r.group+'/';
    var item={group:r.group,title:r.title,theme:r.theme,version:r.version,versionId:r.id,commit:r.commit,digest:r.digest,updatedAt:now_(),status:'deploying'};
    var stable=old&&(old.status==='published'?old:old.previous&&old.previous.status==='published'?old.previous:null);if(stable){item.previous=JSON.parse(JSON.stringify(stable));delete item.previous.previous;}
    catalog.data.groups=catalog.data.groups.filter(function(g){return g.group!==r.group;});catalog.data.groups.push(item);writeCatalog_(catalog,'Stage group '+r.group+' version '+r.version);
    r.status='deploying';event_(r,'approved');saveRecord_(r);return publicRecord_(verifyPublication_(r));
  }catch(_){r.status='publish_failed';event_(r,'publish_failed');saveRecord_(r);throw Error('這次尚未完成發布。原公開版本保留，請老師檢查 GitHub 設定後重試。');}
});}
function adminVerify(id){requireTeacher_();return locked_(function(){var r=record_(id);if(r.status==='deploying')r=verifyPublication_(r);if(r.status==='withdrawing')r=verifyWithdrawal_(r);return publicRecord_(r);});}
function adminSetUploads(open){requireTeacher_();if(typeof open!=='boolean')throw Error('設定值不正確。');properties_().setProperty('UPLOADS_OPEN',String(open));return {uploadsOpen:open};}
function adminUnlockGroup(group){requireTeacher_();properties_().deleteProperty('FAIL_'+group_(group));return {ok:true};}
function adminHistory(group){requireTeacher_();var g=group_(group);return records_().filter(function(r){return r.group===g;}).map(publicRecord_);}
function adminUnpublish(data){requireTeacher_();return locked_(function(){
  if(data.confirm!==true)throw Error('請確認要下架。');var g=group_(data.group),catalog=readCatalog_(),item=catalog.data.groups.filter(function(r){return r.group===g;})[0];if(!item)return {ok:true};item.status='withdrawn';writeCatalog_(catalog,'Withdraw group '+g);
  var r=record_(item.versionId);r.status='withdrawing';event_(r,'withdrawal_requested');saveRecord_(r);r=verifyWithdrawal_(r);return {ok:r.status==='withdrawn',message:r.status==='withdrawn'?'已確認原網址停止公開；GitHub 歷史仍可能保留。':'已送出下架，正式網址仍在確認中，請稍後重新確認。'};
});}
function verifyWithdrawal_(r){try{var response=UrlFetchApp.fetch(settings_().base+'/group'+r.group+'/?t='+Date.now(),{muteHttpExceptions:true});if(response.getResponseCode()===410){r.status='withdrawn';event_(r,'withdrawn');saveRecord_(r);}}catch(_){}return r;}
// 編輯器不列出底線結尾函式，提供後端驗證教師身分的初始化入口。
function initializePublisher(){requireTeacher_();return setupPublisher_();}
// 僅供授權教師初始化；不會回傳或列印憑證。
function setupPublisher_(){
  var p=properties_();if(!p.getProperty('QUEUE_FOLDER_ID'))p.setProperty('QUEUE_FOLDER_ID',DriveApp.createFolder('鯉魚創客作品_私有待審核').getId());
  if(!p.getProperty('TEACHER_EMAILS')){var email=Session.getEffectiveUser().getEmail();if(email)p.setProperty('TEACHER_EMAILS',email);}
  for(var i=1;i<=6;i++){var g=('0'+i).slice(-2);if(!p.getProperty('CODE_'+g))p.setProperty('CODE_'+g,Utilities.getUuid().replace(/-/g,''));}
  if(!p.getProperty('UPLOADS_OPEN'))p.setProperty('UPLOADS_OPEN','false');
  return '初始化完成。請在指令碼屬性確認教師帳號、GitHub 設定與各組上傳碼，再部署。';
}
