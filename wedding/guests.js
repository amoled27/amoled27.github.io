'use strict';
// Edit wedding dates, event names, and venues here; both pages and calendars use this data.
window.WeddingInvitation = (() => {
 const venues={
  padiyar:{name:"Padiyar’s House",address:'Cuncolim',mapUrl:'https://maps.app.goo.gl/MqkSDPB559r4QtE17'},
  bandora:{name:'Shree Mahalaxmi Sabhagriha',address:'Mahalaxmi Sausthan, Bandora',mapUrl:'https://maps.app.goo.gl/Ta1wHETttLCZyUmq9'},
  marVista:{name:'Mar vista beach house',address:'Sernabhatim',mapUrl:'https://maps.app.goo.gl/Xoij853yPDJtaxyy6'}
 };
 const events={
  mehendi:{name:'Mehendi',date:'2027-02-09',dayLabel:'Tuesday, 9 February 2027',timeLabel:'5:00 PM',start:'2027-02-09T17:00:00+05:30',venue:venues.padiyar},
  vedaDevakarya:{name:'Veda’s Devakarya',date:'2027-02-10',dayLabel:'Wednesday, 10 February 2027',timeLabel:'11:00 AM',start:'2027-02-10T11:00:00+05:30',venue:venues.padiyar},
  amodDevakarya:{name:'Amod’s Devakarya',date:'2027-02-11',dayLabel:'Thursday, 11 February 2027',timeLabel:'11:00 AM',start:'2027-02-11T11:00:00+05:30',venue:venues.bandora},
  wedding:{name:'Wedding',date:'2027-02-12',dayLabel:'Friday, 12 February 2027',timeLabel:'5:42 PM',start:'2027-02-12T17:42:00+05:30',venue:venues.marVista},
  reception:{name:'Reception',date:'2027-02-12',dayLabel:'Friday, 12 February 2027',timeLabel:'7:30 PM onwards',start:'2027-02-12T19:30:00+05:30',venue:venues.marVista}
 };
 const groups={all:['mehendi','vedaDevakarya','amodDevakarya','wedding','reception'],'mehendi-veda':['mehendi','vedaDevakarya','wedding','reception'],'mehendi-amod':['mehendi','amodDevakarya','wedding','reception'],haldi:['vedaDevakarya','amodDevakarya','wedding','reception'],veda:['vedaDevakarya','wedding','reception'],amod:['amodDevakarya','wedding','reception'],wedding:['wedding','reception'],reception:['reception']};
 const requested=new URLSearchParams(location.search).get('guests');
 const group=Object.hasOwn(groups,requested)?requested:'all';
 const eventIds=groups[group];
 const summary=eventIds.map(id=>events[id].name).join(' · ');
 const homeUrl=new URL('./',location.href);homeUrl.searchParams.set('guests',group);
 const eventUrl=new URL('invitation.html',location.href);eventUrl.searchParams.set('guests',group);
 const rsvpUrl=new URL(eventUrl);rsvpUrl.hash='rsvp';
 const returnKey='am-return-'+homeUrl.pathname+group;
 // Save the date always starts at the reception; the welcome countdown is separate.
 const calendarEvent=events.reception;
 const calendarStart=new Date(calendarEvent.start).toISOString().replace(/[-:]/g,'').replace('.000','');
 const googleCalendarUrl=new URL('https://calendar.google.com/calendar/render');
 googleCalendarUrl.search=new URLSearchParams({
  action:'TEMPLATE',
  text:'Amod & Veda — '+(group==='reception'?'Reception':'Wedding & Reception'),
  // No end time has been announced; save a reminder at the event's start.
  dates:calendarStart+'/'+calendarStart,
  ctz:'Asia/Kolkata',
  location:calendarEvent.venue.name+', '+calendarEvent.venue.address,
  details:eventIds.map(id=>{const event=events[id];return event.name+' — '+event.dayLabel+' · '+event.timeLabel+'\n'+event.venue.name+', '+event.venue.address+'\n'+event.venue.mapUrl;}).join('\n\n')+'\n\nAll times are in India Standard Time.\nInvitation: '+homeUrl.href
 }).toString();
 return Object.freeze({group,eventIds,events,venues,summary,returnKey,homeUrl:homeUrl.href,eventUrl:eventUrl.href,rsvpUrl:rsvpUrl.href,receptionOnly:group==='reception',googleCalendarUrl:googleCalendarUrl.href});
})();
