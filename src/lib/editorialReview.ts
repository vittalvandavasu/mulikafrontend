import {englishHerbName} from './herbNames';
import type {AyurvedicEntry} from '../types';
import type {DiscoveryEntity} from './experience';

export function preparationTitle(entry:AyurvedicEntry) {
  return [englishHerbName(entry),entry.preparation_type || 'archival record'].join(' · ');
}
export function preparationAction(entity:DiscoveryEntity) {
  if(!entity.recordIds.length) return null;
  if(entity.kind==='formulation')return 'View historical record';
  if(entity.kind==='herb' || entity.kind==='ailment')return 'Explore related records';
  return null;
}

export interface ContemporarySafetyReview {
  status:'pending'|'reviewed'; reviewerId?:string; reviewedAt?:string;
  sourceIds:readonly string[]; general?:string; contraindications?:string;
  medicationInteractions?:string; pregnancy?:string; pediatric?:string; existingConditions?:string;
  selfPreparation:'unreviewed'|'restricted'|'eligible';
  commerce:'unreviewed'|'restricted'|'eligible';
}
export const pendingSafety:ContemporarySafetyReview={
  status:'pending',sourceIds:[],selfPreparation:'unreviewed',commerce:'unreviewed',
};
