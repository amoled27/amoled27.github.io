'use strict';
const $ = s => document.querySelector(s);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const invite=window.WeddingInvitation;
const countdownEvent=invite.receptionOnly?invite.events.reception:invite.events.wedding;
const weddingDate = new Date(countdownEvent.start);
let opened = false;
let introTimeout;
let journeyStatusTimeout;
function openInvitation() {
 if(opened)return;
 opened=true;clearTimeout(introTimeout);clearTimeout(journeyStatusTimeout);
 $('#cover').classList.add('departed');
 $('#main').inert=false;
 document.body.classList.remove('closed');
 document.body.classList.add('js-ready');
 $('#journeyStatus').textContent='Your invitation is ready.';
 $('#together').setAttribute('tabindex','-1');
 $('#together').focus({preventScroll:true});
 window.setTimeout(()=>{$('#cover').hidden=true;},reducedMotion?0:650);
 observeSections();
}
$('#skipIntro').addEventListener('click',openInvitation);
$('.car-track').addEventListener('animationend',openInvitation);
$('.wedding-date strong').textContent='12';
$('.wedding-date>span').textContent='FRIDAY';
$('.topbar>.eyebrow').textContent='12 FEBRUARY 2027';
$('.journey-date strong').textContent='12';
$('#viewInvitation').href=invite.eventUrl;
$('#eventsLink').href=invite.eventUrl;
const homeTime=$('#mainTime');
homeTime.hidden=!invite.receptionOnly;
if(invite.receptionOnly)homeTime.textContent='Reception · '+countdownEvent.timeLabel+' IST';
$('#countdown').setAttribute('aria-label','Countdown to '+countdownEvent.name);
if(invite.receptionOnly){
 $('#invitationLine').innerHTML='invite you to an evening<br>celebrating our marriage.';
 $('#venueKicker').textContent='AN EVENING BY THE SEA';
 document.title='Amod & Veda · Reception invitation';
 document.querySelector('meta[name=description]').content='Join Amod and Veda for their reception. Friday, 12 February 2027, 7:30 PM onwards, Mar vista beach house, Sernabhatim.';
}
let returning=false;
try{returning=sessionStorage.getItem(invite.returnKey)==='1';sessionStorage.removeItem(invite.returnKey);}catch{}
if(reducedMotion||returning||location.hash){openInvitation();}else{
 requestAnimationFrame(()=>requestAnimationFrame(()=>$('#cover').classList.add('driving')));
 journeyStatusTimeout=setTimeout(()=>{$('#journeyStatus').textContent='The wedding car is making its way through the palace courtyard.';},2500);
 introTimeout=setTimeout(openInvitation,7600);
}
function updateCountdown(){
 const seconds=Math.max(0,Math.floor((weddingDate-Date.now())/1000));
 const values=[Math.floor(seconds/86400),Math.floor(seconds%86400/3600),Math.floor(seconds%3600/60),seconds%60];
 ['days','hours','minutes','seconds'].forEach((id,i)=>{$('#'+id).textContent=String(values[i]).padStart(2,'0');});
 if(seconds===0) $('.script-kicker').textContent='The day we’ve been waiting for';
}
updateCountdown();setInterval(updateCountdown,1000);
function observeSections(){
 if(!('IntersectionObserver' in window)){document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'));return;}
 const reveals=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');reveals.unobserve(e.target);}}),{threshold:.1});
 document.querySelectorAll('.reveal').forEach(el=>reveals.observe(el));
 const nav=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){document.querySelectorAll('.bottom-nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id));}}),{rootMargin:'-15% 0px -55% 0px',threshold:0});
 ['together','venue'].forEach(id=>nav.observe($('#'+id)));
}
function toast(message){const el=$('#toast');el.textContent=message;el.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>{el.hidden=true;},3500);}
$('#calendar').href=invite.googleCalendarUrl;
$('#share').addEventListener('click',()=>{
 $('#shareUrl').value=invite.homeUrl;
 $('#shareGroup').textContent='Amod & Veda · Friday, 12 February 2027';
 $('#shareDialog').showModal();
});
$('#copyLink').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(invite.homeUrl);$('#copyStatus').textContent='Invitation link copied.';}catch{
  $('#shareUrl').focus();$('#shareUrl').select();$('#copyStatus').textContent='Select and copy this invitation link.';
 }
});
if(location.hash&&['#together','#venue'].includes(location.hash)){requestAnimationFrame(()=>$(location.hash).scrollIntoView({behavior:'instant'}));}
