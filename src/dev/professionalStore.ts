import {useSyncExternalStore} from 'react';
import type {AppointmentSlot, ConsultationService, FormulationAuthorization, PractitionerProfile, PractitionerRecommendation, ProfessionalAppointment, SlotHold, ConsentRecord, VerificationStatus} from '../lib/professional';

const profiles:PractitionerProfile[]=[
  {id:'sample-1',name:'Anaya Rao · fictional',credentials:[{id:'credential-1',qualification:'Sample Ayurveda qualification'}],verification:{status:'pending'},languages:['English','Telugu'],practiceAreas:['Preparation questions'],location:'Hyderabad',overview:'Sample profile for exploring preparation questions.'},
  {id:'sample-2',name:'Kiran Sen · fictional',credentials:[{id:'credential-2',qualification:'Sample Ayurveda qualification'}],verification:{status:'submitted'},languages:['English','Hindi'],practiceAreas:['Ingredient questions'],location:'Pune',overview:'Sample profile for navigating botanical information.'},
];
export const services:ConsultationService[]=profiles.flatMap(person=>(['video','audio','clinic'] as const).map(format=>({
  id:person.id+'-'+format,practitionerId:person.id,format,durationMinutes:30,feeMinor:45000,
})));
const slots:AppointmentSlot[]=services.flatMap(service=>[1,2].map((day,index)=>({
  id:service.id+'-'+day,serviceId:service.id,startsAt:new Date(Date.now()+day*86400000+index*3600000).toISOString(),
})));
let state={profiles,slots, appointments:[] as ProfessionalAppointment[], recommendations:[] as PractitionerRecommendation[],
  authorizations:[] as FormulationAuthorization[], audit:[] as {profileId:string;status:VerificationStatus;at:string;reviewerId:string}[]};
const holds=new Map<string,SlotHold>();
const bookings=new Map<string,ProfessionalAppointment>();
const listeners=new Set<()=>void>();
function update(next:typeof state){state=next;listeners.forEach(fn=>fn());}
function subscribe(fn:()=>void){listeners.add(fn);return ()=>{listeners.delete(fn);};}
export function useProfessional(){return useSyncExternalStore(subscribe,()=>state);}
export function openSlots(serviceId:string, now=Date.now()){
  return state.slots.filter(slot=>slot.serviceId===serviceId && Date.parse(slot.startsAt)>now &&
    !state.appointments.some(item=>item.slotId===slot.id&&item.status!=='cancelled') &&
    ![...holds.values()].some(hold=>hold.slotId===slot.id&&hold.expiresAt>now));
}
export function holdSlot(slotId:string, now=Date.now()){
  const slot=state.slots.find(item=>item.id===slotId);
  if(!slot || !openSlots(slot.serviceId,now).some(item=>item.id===slotId))return;
  for(const [id,hold] of holds) if(hold.expiresAt<=now) holds.delete(id);
  const hold:SlotHold={id:crypto.randomUUID(),slotId,expiresAt:now+180000};
  holds.set(hold.id,hold);update({...state});return hold;
}
export function releaseHold(id:string){if(holds.delete(id))update({...state});}
export function confirmDemo(holdId:string, key:string, topic:string, consent?:ConsentRecord, now=Date.now()){
  const cached=bookings.get(holdId+':'+key);
  if(cached)return cached;
  const hold=holds.get(holdId),slot=state.slots.find(item=>item.id===hold?.slotId);
  if(!hold || !slot || hold.expiresAt<=now || Date.parse(slot.startsAt)<=now ||
    (topic && (!['Explore an herb profile','Discuss a historical record'].includes(topic) || consent?.purpose!=='share-synthetic-context')))return;
  const item:ProfessionalAppointment={id:crypto.randomUUID(),slotId:slot.id,serviceId:slot.serviceId,status:'confirmed',sampleTopic:topic||undefined,consent};
  holds.delete(holdId);bookings.set(holdId+':'+key,item);update({...state,appointments:[...state.appointments,item]});return item;
}
export function changeAppointment(id:string,status:'cancelled'|'completed'){
  update({...state,appointments:state.appointments.map(item=>item.id===id && item.status==='confirmed'?{...item,status}:item)});
}
export function setSlot(slot:AppointmentSlot){
  if(!services.some(item=>item.id===slot.serviceId)||Date.parse(slot.startsAt)<=Date.now()||!Number.isFinite(Date.parse(slot.startsAt))||
    state.slots.some(item=>item.serviceId===slot.serviceId&&item.startsAt===slot.startsAt))return false;
  update({...state,slots:[...state.slots,slot]});return true;
}
export function removeSlot(id:string){
  if(state.appointments.some(item=>item.slotId===id&&item.status!=='cancelled')||[...holds.values()].some(item=>item.slotId===id&&item.expiresAt>Date.now()))return;
  update({...state,slots:state.slots.filter(item=>item.id!==id)});
}
export function reviewCredential(profileId:string,status:VerificationStatus){
  if(!state.profiles.some(person=>person.id===profileId))return;
  const at=new Date().toISOString(), reviewerId='sample-reviewer';
  update({...state,profiles:state.profiles.map(person=>person.id===profileId?{...person,verification:{status,reviewerId,reviewedAt:at}}:person),
    audit:[{profileId,status,at,reviewerId},...state.audit]});
}
export function addRecommendation(appointmentId:string,kind:'education'|'follow-up'|'eligible-product',referenceId:string){
  const appointment=state.appointments.find(item=>item.id===appointmentId&&item.status==='completed');
  const service=services.find(item=>item.id===appointment?.serviceId);
  if(!appointment||!service||!referenceId||state.recommendations.some(item=>item.appointmentId===appointmentId && item.kind===kind && item.referenceId===referenceId))return;
  const record:PractitionerRecommendation={id:crypto.randomUUID(),appointmentId,practitionerId:service.practitionerId,
    createdAt:new Date().toISOString(),kind,referenceId,limitations:'Fictional workspace entry for this sample appointment.',status:'released'};
  update({...state,recommendations:[...state.recommendations,record]});
  return record;
}
export function draftAuthorization(appointmentId:string){
  const appointment=state.appointments.find(item=>item.id===appointmentId&&item.status==='completed');
  const service=services.find(item=>item.id===appointment?.serviceId);
  if(!appointment||!service)return;
  if(state.authorizations.some(item=>item.recipientId===appointmentId))return;
  const draft:FormulationAuthorization={id:crypto.randomUUID(),practitionerId:service.practitionerId,recipientId:appointmentId,
    formulationId:'sample-formulation',expiresAt:new Date(Date.now()+86400000).toISOString(),status:'draft'};
  update({...state,authorizations:[...state.authorizations,draft]});
  return draft;
}

export function getReleasedRecommendation(appointmentId:string,id:string){
  const appointment=state.appointments.find(item=>item.id===appointmentId && item.status==='completed');
  const service=services.find(item=>item.id===appointment?.serviceId);
  if(!service)return;
  return state.recommendations.find(item=>item.appointmentId===appointmentId && item.id===id &&
    item.practitionerId===service.practitionerId && item.status==='released');
}

export function rescheduleDemo(appointmentId:string,slotId:string){
  const appointment=state.appointments.find(item=>item.id===appointmentId && item.status==='confirmed');
  if(!appointment || !openSlots(appointment.serviceId).some(item=>item.id===slotId))return false;
  update({...state,appointments:state.appointments.map(item=>item.id===appointmentId?{...item,slotId}:item)});
  return true;
}
