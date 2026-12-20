'use strict';
const invite=window.WeddingInvitation;
// Remove other guests' event cards, then fill every detail from the shared schedule.
document.querySelectorAll('[data-event]').forEach(card=>{
 const id=card.dataset.event;
 if(!invite.eventIds.includes(id)){card.remove();return;}
 const event=invite.events[id];
 card.querySelector('.event-day').textContent=event.dayLabel;
 card.querySelector('h2').textContent=event.name;
 card.querySelector('.event-time').textContent=event.timeLabel;
 card.querySelector('.event-venue-name').textContent=event.venue.name;
 card.querySelector('.event-venue-address').textContent=event.venue.address;
 card.querySelector('.event-directions').href=event.venue.mapUrl;
});
document.querySelector('#eventSummary').textContent=invite.summary;
document.querySelector('#eventIntro').textContent=invite.receptionOnly?'Please join us for an evening celebrating our marriage.':'You’re invited to share these moments with us.';
if(invite.receptionOnly)document.querySelector('.event-page-title').textContent='An evening with you';
for(const id of ['backLink','backWelcome'])document.querySelector('#'+id).href=invite.homeUrl;
document.title=`Amod & Veda · ${invite.receptionOnly?'Reception invitation':'Your invitation'}`;
try{sessionStorage.setItem(invite.returnKey,'1');}catch{}
