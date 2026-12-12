import { automations, cadence, domains, implementationFlow, learnerJourney, ownership, relatedRecords, skillDemand, tutorJourney } from './content';

export type SpatialNode = {
  id: string;
  label: string;
  detail: string;
  color?: string;
  value?: number;
  lane?: 'learner' | 'tutor';
};
export type SpatialModelDefinition = {
  title: string;
  center: string;
  layout: 'orbit' | 'architecture' | 'journey' | 'automation' | 'bars' | 'pipeline' | 'ownership';
  nodes: SpatialNode[];
};

const domainNodes: SpatialNode[] = domains.map((item) => ({
  id: item.id, label: item.name, detail: `${item.summary} Fields: ${item.fields.join(', ')}.`, color: item.color,
}));

export const spatialModels: SpatialModelDefinition[] = [
  { title: 'CAMPUS LEARNING NETWORK', center: 'ONE STUDENT', layout: 'orbit', nodes: domainNodes },
  { title: 'STUDENT MASTER RECORD', center: 'SINGLE IDENTITY', layout: 'architecture', nodes: [...domainNodes, ...relatedRecords.map((item) => ({ id: `record-${item.name}`, label: item.name, detail: `${item.fields}. ${item.purpose}`, color: '#a6b6d1' }))] },
  { title: 'LEARNER + TUTOR JOURNEYS', center: 'MATCH + SESSION', layout: 'journey', nodes: [
    ...learnerJourney.map((item) => ({ id: `learner-${item.id}`, label: item.label, detail: `${item.title}. ${item.crm}`, lane: 'learner' as const })),
    ...tutorJourney.map((item) => ({ id: `tutor-${item.id}`, label: item.label, detail: `${item.title}. ${item.crm}`, lane: 'tutor' as const })),
  ] },
  { title: 'EVENT-DRIVEN AUTOMATION', center: 'HUMAN APPROVAL', layout: 'automation', nodes: [...automations.map((item) => ({ id: item.id, label: item.title, detail: `Trigger: ${item.trigger} Condition: ${item.condition} Action: ${item.action}` })), { id: 'exceptions', label: 'EXCEPTIONS', detail: 'Coordinators can correct records, pause messages, resolve exceptions and review failures.', color: '#e3f33e' }] },
  { title: 'ILLUSTRATIVE SKILL DEMAND', center: 'NOT LIVE DATA', layout: 'bars', nodes: skillDemand.map((item) => ({ id: item.name, label: item.name, value: item.value, detail: `${item.value} illustrative learner requests from the supplied blueprint. This is not a live CRM result.` })) },
  { title: 'IMPLEMENTATION PIPELINE', center: '15-20 STUDENT PILOT', layout: 'pipeline', nodes: implementationFlow.map((item, index) => ({ id: item.name, label: item.name, detail: item.description, color: index === 2 ? '#e3f33e' : '#a9c5ff' })) },
  { title: 'GOVERNANCE OWNERSHIP', center: 'CLEAR OWNERSHIP', layout: 'ownership', nodes: [...ownership.map((item) => ({ id: item.area, label: item.area, detail: `${item.owner}: ${item.responsibility}` })), ...cadence.map((item) => ({ id: `review-${item.period}`, label: item.period, detail: item.focus, color: '#a9c5ff' }))] },
];
