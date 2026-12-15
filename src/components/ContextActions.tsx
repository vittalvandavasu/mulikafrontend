import React, { createContext, useContext } from 'react';
import { BookOpen } from 'lucide-react';
import { DiscoveryEntity, Journey } from '../lib/experience';
import {preparationAction} from '../lib/editorialReview';

export const ExperienceContext = createContext<{open: (journey: Journey, entity: DiscoveryEntity, ingredient?: string) => void}>({open: journey => { window.location.hash = journey; }});
export function ContextActions({ entity, make = true }: { entity: DiscoveryEntity; make?: boolean; buy?: boolean }) {
  const {open} = useContext(ExperienceContext);
  const label = make ? preparationAction(entity) : null;
  return label ? <div className="context-actions"><button onClick={() => open('make',entity)}><BookOpen size={17}/><span>{label}</span></button></div> : null;
}
