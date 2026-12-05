鯉魚創客作品發布中心 V2（Apps Script）

檔案：Code.gs、Index.html、Admin.html、appsscript.json。
所有設定都在老師自己的「指令碼屬性」，此交付包不包含憑證。

1. 建立 Apps Script 專案，加入上述檔案。先在指令碼屬性設定 TEACHER_EMAILS 為本人的 Google 帳號，再由編輯器執行 initializePublisher，初始化私有待審核資料夾與八組上傳碼；預設暫停收件。
2. 指令碼屬性：
   GITHUB_OWNER = lester47
   GITHUB_REPO = student-games
   WORKS_BASE_URL = https://liyu-student-games.lester47.workers.dev
   GITHUB_TOKEN = 老師親自在 GitHub 建立的 Fine-grained Token，只限定 student-games，Contents 讀寫，短期到期。
   TEACHER_EMAILS = 可審核作品的 Google 帳號，逗號分隔。
   QUEUE_FOLDER_ID = 初始化自動產生，不公開。
   CODE_01 至 CODE_08 = 初始化自動產生，各組不同，私下發給對應小組。
3. 部署為網頁應用程式，執行身分為老師。存取範圍依校內政策；由老師本人完成 Google 授權。取得 /exec 網址。
4. 教師頁為 /exec?mode=admin；後端必須能讀到授權教師 email。無法確認身分會拒絕操作，不能改成只隱藏按鈕。
5. 課程 src/config/publisher.js 的 publisherUrl 必須在完成正式測試後填入 /exec 網址。
6. 學生提交只進待審核，原始 HTML 存老師私有 Drive。教師核准後，內容寫入專用儲存庫，由獨立 Cloudflare 網域依固定 commit 與 SHA-256 取出並提供 opaque sandbox 試玩。
7. GitHub 寫入成功不等於已發布。後端會驗證正式網址的版本與內容，再標示 published；失敗保留 deploying，可按重新確認。
8. 每組每分鐘一次、每天最多10份新提交；相同 requestId 與內容去重。錯碼五次暫停該組五分鐘，教師可解鎖。
9. 下架會先改作品清單，再確認正式網址停止提供。GitHub公開歷史與已下載副本可能仍保留。
10. 正式開放前，務必在真實 Apps Script 測第一次提交、教師審核、版本更新、錯碼、下架與平板 QR 掃描。本地模擬測試不等於完成這些驗收。

不要把 Token、組碼、教師帳號、Drive 編輯網址或學生個資寫入公開程式或貼進聊天。
學生不需要 GitHub 帳號、安裝套件、使用終端機或購買付費服務。
