import {publisherConfig} from './config/publisher.js';
const link=document.querySelector('#publisher-open'),status=document.querySelector('#publisher-availability');
if(/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(publisherConfig.publisherUrl)){link.href=publisherConfig.publisherUrl;link.hidden=false;status.textContent='老師已設定提交服務。請在正式提交頁確認收件狀態，送交後記下提交編號。';}
else status.textContent='老師尚未啟用正式提交服務。請先完成自評並保留檔案；目前尚不能提交作品。';
