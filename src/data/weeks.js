export const weeks = [
 {id:'w1',title:'鄉鎮走訪計步器：從搖一搖到紅綠雙隊',short:'搖一搖，走向第一個鄉鎮',tag:'程式啟蒙',icon:'▦',description:'用事件、變數和條件，做出搖一搖就計步、走滿 10 步抵達鄉鎮的計步器，打造領地戰的第一個零件。',equipment:'電腦、網路、MakeCode 瀏覽器模擬器；實體 micro:bit 選用（可綁在手腕上踏步）。',prior:'不需要程式經驗。',submission:'MakeCode 分享連結（或積木與模擬器截圖），加上大使日誌三題。',output:'鄉鎮走訪計步器'},
 {id:'w2',title:'一塊板子兩支隊伍：USB 資料進網頁',short:'把步數送進網頁，紅綠雙隊一起跑',tag:'感測連線',icon:'↗',description:'用序列和字串組合把步數送進網頁，再用 R、G 標籤分出紅綠兩隊，做出雙隊進度條。',equipment:'micro:bit、可傳輸資料的 USB 線、Chrome／Edge 桌機與 HTTPS 網頁；沒有板子可用模擬器與示範模式。',prior:'完成第一週：步數變數、搖晃事件、一機紅綠雙隊。',submission:'雙隊進度條的截圖或影片、STEP 與 R、G 格式說明，以及測試紀錄。',output:'一板雙隊競跑網頁'},
 {id:'w3',title:'雙人競賽實驗室：兩台電腦即時對戰',short:'兩台電腦、兩塊板子，連線對決',tag:'連線對戰',icon:'⚑',description:'學會一步亮一顆燈，寫出競賽版程式並看懂每塊積木與序列，用房號配對紅綠隊，兩台電腦即時比賽，並處理斷線與公平規則。',equipment:'每人一台 Chrome／Edge 桌機與一塊 micro:bit；沒有板子可用「模擬按鈕」連線測試。',prior:'完成第二週：序列寫入、字串組合、Web Serial 連線。',submission:'比賽結果截圖、2 條公平規則與至少 3 項測試紀錄。',output:'雙人連線對戰'},
 {id:'w4',title:'主題領地戰：AI 協作與作品發布',short:'把小組的世界做成可分享的網站',tag:'主題創作',icon:'❋',description:'自主選題，設計六個領地與知識題，讓 AI 協助生成單一 HTML，完成試玩、教師審核、發布與同儕回饋。',equipment:'電腦或平板、Chrome／Edge、網路、老師指定的 AI 與小組上傳碼；不需安裝開發工具。',prior:'完成第三週競賽，理解步數、勝方與畫面更新。',submission:'小組學習單、單一 HTML、來源查核、測試紀錄與提交編號；審核上線後補正式網址及改版紀錄。',output:'可試玩與經審核發布的主題領地戰'},
 {id:'w5',title:'AI 食農大使：領地爭霸戰',short:'讓學過的能力一起發揮',tag:'整合創作',icon:'✳',description:'結合競跑與食農知識，完成屬於小組的期末作品。',equipment:'電腦與網路；USB 設備選用，保留手動示範模式。',prior:'理解雙隊進度與鄉鎮選取。',submission:'作品網址、截圖或影片連結、小組心得與測試紀錄。',output:'食農領地挑戰'}
].map((w,i)=>({...w,number:i+1,durationMinutes:180}));
export const towns=['南投市','草屯鎮','埔里鎮','竹山鎮','集集鎮','名間鄉','鹿谷鄉','中寮鄉','魚池鄉','國姓鄉','水里鄉','信義鄉','仁愛鄉'];
// 不虛構農產配對：由教師依官方資料補入並註明來源後再公開。
export const foods=towns.map((name,i)=>({id:`town-${i}`,name,product:'待教師核對',feature:'請查找官方農業或鄉鎮公所資料，記下農產特色及資料日期。',source:'',image:''}));
