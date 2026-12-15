export type ConsultationFormat = 'video' | 'audio' | 'clinic';
export type VerificationStatus = 'submitted' | 'pending' | 'approved' | 'rejected';
export interface PractitionerCredential { id:string; qualification:string; issuer?:string; registrationReference?:string; source?:string }
export interface RegistrationVerification { status:VerificationStatus; reviewerId?:string; reviewedAt?:string; reviewBy?:string }
export interface PractitionerProfile {
  id:string; name:string; credentials:PractitionerCredential[]; verification:RegistrationVerification;
  languages:string[]; practiceAreas:string[]; location:string; overview:string;
}
export interface ConsultationService { id:string; practitionerId:string; format:ConsultationFormat; durationMinutes:number; feeMinor?:number }
export interface AppointmentSlot { id:string; serviceId:string; startsAt:string }
export interface SlotHold { id:string; slotId:string; expiresAt:number }
export interface ConsentRecord { purpose:'share-synthetic-context'; grantedAt:string }
export interface ProfessionalAppointment { id:string; slotId:string; serviceId:string; status:'confirmed'|'completed'|'cancelled'; consent?:ConsentRecord; sampleTopic?:string }
export interface PractitionerRecommendation {
  id:string; appointmentId:string; practitionerId:string; createdAt:string;
  kind:'education'|'follow-up'|'eligible-product'|'authorized-formulation';
  referenceId:string; limitations:string; status:'draft'|'released'; authorizationId?:string;
}
export interface FormulationAuthorization {
  id:string; practitionerId:string; recipientId:string; formulationId:string; approvedPartnerId?:string;
  expiresAt:string; status:'draft'|'active'|'revoked';
}
export interface ProfessionalProvider {
  profiles():Promise<PractitionerProfile[]>;
  slots(serviceId:string):Promise<AppointmentSlot[]>;
  hold(slotId:string):Promise<SlotHold | undefined>;
  confirm(holdId:string,idempotencyKey:string,consent?:ConsentRecord):Promise<ProfessionalAppointment | undefined>;
}
