export function addVoiceInputs(panels,{onBeforeStart=()=>{}}={}){
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  let active=null;
  function cancel(){if(!active)return;const item=active;active=null;item.recognition.abort();item.reset();item.message.textContent='已停止語音輸入，已辨識的文字保留。';}
  panels.forEach((panel,index)=>{
    const targets=[...panel.querySelectorAll('textarea,input[type=text],input:not([type])')].filter(t=>!t.readOnly);
    if(!targets.length)return;
    const block=document.createElement('div');block.className='studio-voice';
    const label=document.createElement('label');label.textContent='語音填入欄位';
    const select=document.createElement('select');select.id='voice-target-'+index;label.htmlFor=select.id;
    targets.forEach((target,i)=>{if(!target.id)target.id=`voice-field-${index}-${i}`;const option=document.createElement('option');option.value=String(i);const fieldset=target.closest('fieldset');const title=target.closest('label')?.querySelector('span')?.textContent||target.closest('label')?.childNodes[0]?.textContent||'提示詞內容';option.textContent=(fieldset?fieldset.querySelector('legend').textContent+'・':'')+title.trim();select.append(option);});
    label.append(select);
    const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent='開始語音輸入';button.setAttribute('aria-pressed','false');
    const message=document.createElement('p');message.className='studio-voice-status';message.setAttribute('role','status');message.setAttribute('aria-live','polite');
    const note=document.createElement('p');note.className='studio-tip';note.textContent='按下後允許麥克風，以中文說話；文字會附加到選定欄位。語音辨識可能透過瀏覽器服務處理，需要網路；本頁不儲存錄音。';
    block.append(label,button,message,note);panel.querySelector('h2').after(block);
    const reset=()=>{button.textContent='開始語音輸入';button.setAttribute('aria-pressed','false');select.disabled=false;};
    if(!Recognition){button.disabled=true;message.textContent='此瀏覽器不支援頁面語音辨識。請點欄位，使用平板鍵盤上的麥克風輸入。';return;}
    select.onchange=cancel;
    button.onclick=()=>{
      if(active?.button===button){active.recognition.stop();message.textContent='正在結束辨識……';return;}
      cancel();onBeforeStart();
      const target=targets[Number(select.value)],recognition=new Recognition(),processed=new Set();let heard=false,failed=false;
      recognition.lang='zh-TW';recognition.continuous=false;recognition.interimResults=true;
      active={recognition,button,message,reset};select.disabled=true;button.textContent='停止語音輸入';button.setAttribute('aria-pressed','true');message.textContent='正在啟動麥克風，請允許使用權限……';
      recognition.onstart=()=>{if(active?.recognition===recognition)message.textContent='正在聆聽，請說出要加入的內容。';};
      recognition.onresult=e=>{
        if(active?.recognition!==recognition)return;
        let interim='';
        for(let i=e.resultIndex;i<e.results.length;i++){
          const result=e.results[i],text=result[0].transcript.trim();
          if(result.isFinal&&text&&!processed.has(i)){processed.add(i);const separator=target.value.trim()?(target.tagName==='TEXTAREA'?'\n':' '):'';const value=target.value+separator+text;const limit=target.maxLength>0?target.maxLength:40000;target.value=value.slice(0,limit);target.dispatchEvent(new Event('input',{bubbles:true}));heard=true;message.textContent=value.length>limit?'已加入文字，但已達欄位字數上限，請檢查內容。':'已加入文字，請檢查辨識結果。';}
          else interim+=text;
        }
        if(interim)message.textContent='辨識中：'+interim;
      };
      recognition.onerror=e=>{if(active?.recognition!==recognition)return;failed=true;const errors={'not-allowed':'麥克風未獲允許。請在瀏覽器開放權限，或使用鍵盤麥克風。','service-not-allowed':'瀏覽器未開放辨識服務，請改用鍵盤麥克風。','audio-capture':'找不到可用麥克風，請確認裝置設定。','no-speech':'沒有聽到說話，請再按一次並靠近麥克風。','network':'語音辨識連線失敗，請確認網路或改用鍵盤麥克風。','aborted':'語音輸入已停止。'};message.textContent=errors[e.error]||'無法完成辨識，請再試一次或使用鍵盤麥克風。';reset();active=null;};
      recognition.onend=()=>{if(active?.recognition!==recognition)return;active=null;reset();if(!failed)message.textContent=heard?'語音輸入已結束，請檢查辨識結果與字數。':'尚未加入文字，請再按一次說話，或使用鍵盤麥克風。';};
      try{recognition.start();}catch{active=null;reset();message.textContent='無法啟動語音辨識，請再試一次或使用鍵盤麥克風。';}
    };
  });
  return cancel;
}
