'use strict';
(() => {
 const card=document.querySelector('[data-event="mehendi"]');
 if(!card)return;
 const $=selector=>card.querySelector(selector);
 const invite=window.WeddingInvitation;
 const storage=window.MehendiRsvpStorage;
 const responseKey='am-rsvp-mehendi-v1';
 const form=$('#rsvpForm');
 const submit=form.querySelector('[type=submit]');
 const status=$('#rsvpStatus');
 let saved;
 try{saved=JSON.parse(localStorage.getItem(responseKey));}catch{}
 const credentials=saved&&/^[a-f0-9]{32}$/.test(saved.id)&&/^[a-f0-9]{64}$/.test(saved.editToken)
  ?{id:saved.id,editToken:saved.editToken}:{id:storage.randomHex(16),editToken:storage.randomHex(32)};
 try{localStorage.setItem(responseKey,JSON.stringify({...credentials,...(saved?.response?{response:saved.response}:{})}));}catch{}
 function syncAttendance(){const declined=form.querySelector('[name=attendance]:checked').value==='no';$('#guestCount').hidden=declined;$('#guestCountLabel').hidden=declined;$('#mealPreference').hidden=declined;$('#mealPreferenceLabel').hidden=declined;$('#mealPreference').required=!declined;$('#mealPreference').disabled=declined;}
 form.querySelectorAll('input[name=attendance]').forEach(input=>input.addEventListener('change',syncAttendance));
 function showResponse(data){
  form.hidden=true;$('#rsvpSuccess').hidden=false;
  $('#successTitle').textContent=data.attendance==='yes'?'See you at Mehendi!':'You’ll be there in spirit.';
  $('#successMessage').textContent=data.attendance==='yes'?`Thank you, ${data.name}. Your Mehendi RSVP is confirmed for ${data.guests} ${data.guests===1?'guest':'guests'}. Meal preference: ${data.mealPreference==='veg'?'Veg':'Non-veg'}.`:`Thank you for letting us know, ${data.name}. We’ll miss you.`;
  $('#rsvpSuccess').focus({preventScroll:true});
 }
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(submit.disabled)return;
  const fields=new FormData(form);const name=String(fields.get('name')||'').trim();
  if(!name){$('#guestName').setCustomValidity('Please enter your name.');$('#guestName').reportValidity();return;}
  if(!form.reportValidity())return;
  const attendance=fields.get('attendance');
  const mealPreference=attendance==='yes'?String(fields.get('mealPreference')||''):'';
  if(attendance==='yes'&&!['veg','non-veg'].includes(mealPreference)){$('#mealPreference').reportValidity();return;}
  const response={name,attendance,mealPreference,guests:attendance==='no'?0:Number(fields.get('guests')),message:String(fields.get('message')||'').trim(),group:invite.group,events:['mehendi']};
  status.hidden=false;status.textContent='Sending your RSVP…';submit.disabled=true;form.setAttribute('aria-busy','true');
  try{
   // Include the meal choice in Message so the existing deployed receiver saves it.
   const message=response.attendance==='yes'?('Meal preference: '+(response.mealPreference==='veg'?'Veg':'Non-veg')+'\n\n'+response.message).trim():response.message;
   // Every invitation containing Mehendi uses the existing shared RSVP receiver.
   await storage.save({...credentials,...response,group:'all',message});
   try{localStorage.setItem(responseKey,JSON.stringify({...credentials,response}));}catch{}
   status.hidden=true;showResponse(response);
  }catch(error){
   status.textContent=error.message==='not_configured'?'RSVP is not open yet. Please try again once the hosts have enabled it.':'We couldn’t confirm your RSVP was saved. Please try again. Your details are still here.';
  }finally{submit.disabled=false;form.removeAttribute('aria-busy');}
 });
 $('#guestName').addEventListener('input',()=>$('#guestName').setCustomValidity(''));
 $('#editRsvp').addEventListener('click',()=>{form.hidden=false;$('#rsvpSuccess').hidden=true;$('#guestName').focus({preventScroll:true});});
 if(saved?.response){const data=saved.response;$('#guestName').value=typeof data.name==='string'?data.name:'';$('#guestCount').value=String(data.guests||1);$('#message').value=typeof data.message==='string'?data.message:'';$('#mealPreference').value=['veg','non-veg'].includes(data.mealPreference)?data.mealPreference:'';form.querySelector('[name=attendance][value="'+(data.attendance==='no'?'no':'yes')+'"]').checked=true;syncAttendance();}
 if(!storage.configured){status.hidden=false;status.textContent='RSVP will open here soon.';submit.disabled=true;}
 if(location.hash==='#rsvp'||location.hash==='#mehendiRsvp'){
  $('#mehendiRsvp').open=true;
  requestAnimationFrame(()=>$('#rsvp').scrollIntoView({behavior:'instant',block:'start'}));
 }
})();
