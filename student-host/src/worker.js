import qrcode from '../../src/vendor/qrcode.mjs';
const digest=async bytes=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
const baseHeaders={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'no-store','Cross-Origin-Opener-Policy':'same-origin'};
export const GAME_CSP="sandbox allow-scripts allow-modals allow-downloads allow-popups; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; connect-src 'none'; frame-src 'none'; worker-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
// 第三組使用獨立對手視窗；新文件仍由自己的回應標頭強制隔離。
export const GAME_POPUP_CSP=GAME_CSP.replace('allow-popups;','allow-popups allow-popups-to-escape-sandbox;');
function reply(body,status=200,type='application/json; charset=utf-8',headers={}){return new Response(typeof body==='string'?body:JSON.stringify(body),{status,headers:{...baseHeaders,'Content-Type':type,...headers}});}
const validItem=g=>g&&/^0[1-8]$/.test(g.group)&&['deploying','published','withdrawn'].includes(g.status)&&typeof g.title==='string'&&g.title.length<=80&&typeof g.theme==='string'&&g.theme.length<=80&&/^[a-f0-9]{40}$/.test(g.commit)&&/^[a-f0-9]{64}$/.test(g.digest)&&/^[a-zA-Z0-9_-]{8,100}$/.test(g.versionId)&&Number.isInteger(g.version)&&g.version>0;
const publishedItem=g=>g.status==='published'?g:g.status==='deploying'&&validItem(g.previous)&&g.previous.status==='published'&&g.previous.group===g.group?g.previous:null;
async function catalog(env,fetcher){
  // Git 的公開 ref advertisement 不經 branch raw CDN；再以不可變 commit 讀取目錄。
  const options={headers:{'Cache-Control':'no-cache','Pragma':'no-cache'},cf:{cacheTtl:-1,cacheEverything:false}};
  const refs=await fetcher(`https://github.com/${env.GITHUB_OWNER}/${env.GITHUB_REPO}.git/info/refs?service=git-upload-pack`,options);
  if(!refs.ok)throw Error('refs unavailable');
  const advertisement=await refs.text();if(advertisement.length>2000000)throw Error('refs too large');
  const head=advertisement.match(/([a-f0-9]{40}) refs\/heads\/main(?:\n|\0)/)?.[1];
  if(!head)throw Error('main unavailable');
  const response=await fetcher(`https://raw.githubusercontent.com/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/${head}/catalog.json`,options);
  if(!response.ok)throw Error('catalog unavailable');
  const data=await response.json();if(data.schema!==1||!Array.isArray(data.groups))throw Error('invalid catalog');
  return data.groups.filter(validItem);
}
const landing=`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>鯉魚創客學生作品展</title><style>body{margin:0;background:#eef5f5;color:#153d49;font:18px/1.7 system-ui,sans-serif}header,main{max-width:1050px;margin:auto;padding:30px 22px}header{padding-top:55px}h1{font-size:clamp(30px,5vw,48px)}#cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px}.card{padding:25px;background:white;border:1px solid #cbdfe1;border-radius:18px}.card h2{margin:8px 0}a,button{display:inline-block;padding:11px 20px;background:#185c40;color:white;border:0;border-radius:10px;font:inherit;text-decoration:none}small{color:#526e77}img{display:block;width:160px;height:160px;margin-top:20px}#status{color:#526e77}footer{margin-top:35px;font-size:14px}a:focus-visible{outline:3px solid #d79c38;outline-offset:4px}</style><header><small>LIYU MAKER · 學生創作</small><h1>每一組，都有自己的世界。</h1><p>老師審核並確認上線後，作品才會出現在這裡。</p></header><main><p id="status" role="status">正在取得已發布作品……</p><div id="cards"></div><footer>這裡是學生作品專用網域。作品由各組創作，請只使用遊戲功能，不輸入帳號或個人資料。</footer></main><script>fetch('./catalog.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{document.querySelector('#status').textContent=d.groups.length?'已確認上線的作品':'目前還沒有已發布作品。';for(let i=1;i<=8;i++){const key=String(i).padStart(2,'0'),g=d.groups.find(g=>g.group===key),article=document.createElement('article');article.className='card';const label=document.createElement('small');label.textContent='第 '+i+' 組';const h=document.createElement('h2');h.textContent=g?g.title:'作品開發中';article.append(label,h);if(g){const p=document.createElement('p');p.textContent=g.theme+' · 第 '+g.version+' 版';const updated=document.createElement('small');updated.textContent='更新：'+new Date(g.updatedAt).toLocaleString('zh-TW');const a=document.createElement('a');a.textContent='開啟試玩';a.href='./group'+key+'/';a.target='_blank';a.rel='noopener noreferrer';const img=document.createElement('img');img.alt='第 '+i+' 組作品網址 QR Code';img.src='./qr/group'+key+'.svg';article.append(p,updated,document.createElement('br'),a,img);}document.querySelector('#cards').append(article);}}).catch(()=>{document.querySelector('#status').textContent='作品清單暫時無法載入，請稍後重新整理。';});</script></html>`;
export async function handleRequest(request,env,fetcher=fetch){
  const url=new URL(request.url),path=url.pathname;
  if(!['GET','HEAD'].includes(request.method))return reply({error:'method not allowed'},405);
  if(path==='/health')return reply({ok:true,service:'liyu-student-games',isolation:'opaque-sandbox',writes:false,build:'2026-12-05-catalog-fresh'});
  if(path==='/')return reply(landing,200,'text/html; charset=utf-8',{'Content-Security-Policy':"default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self'; connect-src 'self'; frame-src 'none'; base-uri 'none'; frame-ancestors 'none'"});
  if(!['/catalog.json'].includes(path)&&!/^\/group0[1-8]\/(?:index\.html|version\.json)?$/.test(path)&&!/^\/qr\/group0[1-8]\.svg$/.test(path))return reply({error:'not found'},404);
  let groups;try{groups=await catalog(env,fetcher);}catch{return reply({error:'作品清單暫時無法取得'},503);}
  const cors={'Access-Control-Allow-Origin':env.COURSE_ORIGIN||'https://lester47.github.io','Vary':'Origin'};
  if(path==='/catalog.json')return reply({schema:1,groups:groups.map(publishedItem).filter(Boolean).map(g=>({...g,url:`${url.origin}/group${g.group}/`}))},200,undefined,cors);
  const group=path.match(/group(0[1-8])/)[1],candidate=groups.find(g=>g.group===group);
  const item=candidate?.status==='deploying'&&url.searchParams.get('v')!==candidate.versionId?(publishedItem(candidate)||candidate):candidate;
  if(!item||item.status==='withdrawn')return reply({error:'作品尚未發布或已下架'},410);
  if(path.startsWith('/qr/')){if(item.status!=='published')return reply({error:'作品尚未完成發布'},404);const qr=qrcode(0,'M');qr.addData(`${url.origin}/group${group}/`);qr.make();return reply(qr.createSvgTag({cellSize:6,margin:24}),200,'image/svg+xml',cors);}
  let bytes;try{const raw=await fetcher(`https://raw.githubusercontent.com/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/${item.commit}/group${group}/index.html`,{cf:{cacheTtl:0}});if(!raw.ok)throw Error();bytes=await raw.arrayBuffer();if(bytes.byteLength>2000000||await digest(bytes)!==item.digest)throw Error();}catch{return reply({error:'這個版本尚未就緒，請稍後再試'},503);}
  if(path.endsWith('/version.json'))return reply({group,version:item.version,versionId:item.versionId,digest:item.digest,status:item.status},200,undefined,cors);
  return new Response(request.method==='HEAD'?null:bytes,{headers:{...baseHeaders,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':group==='03'?GAME_POPUP_CSP:GAME_CSP,'Permissions-Policy':'camera=(), microphone=(), geolocation=(), usb=(), serial=()','X-Work-Version':item.versionId,'X-Work-Digest':item.digest}});
}
// Cloudflare 的第三參數是 ExecutionContext，不是測試用 fetcher。
export default {fetch(request,env){return handleRequest(request,env);}};

