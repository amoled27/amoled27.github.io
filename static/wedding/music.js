'use strict';
(() => {
 const audio=document.querySelector('#backgroundMusic');
 const button=document.querySelector('#sound');
 if(!audio||!button)return;
 const storageKey='am-invitation-music-manasulone';
 audio.volume=0.45;
 let saved=null;
 try{saved=JSON.parse(sessionStorage.getItem(storageKey));}catch{}
 // Music starts enabled; an explicit pause is remembered between invitation pages.
 let enabled=saved?.enabled!==false;
 audio.autoplay=enabled;
 function syncButton(){
  const playing=!audio.paused&&!audio.ended;
  button.setAttribute('aria-pressed',String(playing));
  button.setAttribute('aria-label',playing?'Pause music':'Play music');
 }
 function savePlayback(){
  // Preserve the guest's choice even when their browser has blocked autoplay.
  try{sessionStorage.setItem(storageKey,JSON.stringify({enabled,time:audio.currentTime||0}));}catch{}
 }
 function removeGestureListeners(){
  document.removeEventListener('click',onGesture,true);
  document.removeEventListener('keydown',onGesture,true);
 }
 async function startMusic(showError=false){
  if(!enabled)return;
  try{
   await audio.play();
   if(!enabled)audio.pause();
   else removeGestureListeners();
  }catch{
   if(showError){
    const status=document.querySelector('#toast');
    if(status){status.textContent='Tap the music button again to start the song.';status.hidden=false;setTimeout(()=>{status.hidden=true;},3500);}
   }
  }finally{syncButton();}
 }
 function onGesture(event){
  // The music button handles its own action, so one tap never toggles twice.
  if(event.target.closest?.('#sound'))return;
  if(event.type==='keydown'&&!['Enter',' '].includes(event.key))return;
  if(enabled)startMusic();
 }
 for(const name of ['play','pause','ended','error'])audio.addEventListener(name,syncButton);
 button.addEventListener('click',async()=>{
  button.disabled=true;
  try{
   if(audio.paused){enabled=true;await startMusic(true);}
   else{enabled=false;audio.autoplay=false;removeGestureListeners();audio.pause();}
   savePlayback();
  }finally{button.disabled=false;syncButton();}
 });
 function restorePosition(){
  if(Number.isFinite(saved?.time)&&saved.time>=0&&Number.isFinite(audio.duration)&&audio.duration>0){audio.currentTime=saved.time%audio.duration;}
 }
 if(audio.readyState>=1)restorePosition();else audio.addEventListener('loadedmetadata',restorePosition,{once:true});
 if(enabled){
  document.addEventListener('click',onGesture,true);
  document.addEventListener('keydown',onGesture,true);
  startMusic();
 }
 window.addEventListener('pagehide',savePlayback);
 syncButton();
})();
