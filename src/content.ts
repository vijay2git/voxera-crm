export type Domain = { id: string; name: string; summary: string; fields: string[]; color: string };
export type JourneyStep = { id: string; label: string; title: string; description: string; crm: string; condition?: string; outcome: string };
export type Automation = { id: string; title: string; trigger: string; condition: string; action: string; safeguard: string };
export type Kpi = { id: string; name: string; definition: string; decision: string };

export const domains: Domain[] = [
  { id: 'identity', name: 'IDENTITY', summary: 'The student’s stable institutional identity.', fields: ['Name', 'Student ID', 'Institutional email', 'Department', 'Year'], color: '#e3f33e' },
  { id: 'role', name: 'ROLE', summary: 'One profile can participate in one or both roles.', fields: ['Learner', 'Tutor', 'Hybrid', 'Role changes update the same profile'], color: '#a9c5ff' },
  { id: 'learning', name: 'LEARNING', summary: 'A record of what the student wants to learn.', fields: ['Requested skills', 'Active learning tracks', 'Sessions attended'], color: '#f1c877' },
  { id: 'teaching', name: 'TEACHING', summary: 'Verified skills the student can share.', fields: ['Offered skills', 'Verification status', 'Weekly availability'], color: '#83d2c0' },
  { id: 'engagement', name: 'ENGAGEMENT', summary: 'Participation and experience over time.', fields: ['Sessions completed', 'Cancellations', 'No-shows', 'Ratings'], color: '#c5a7f5' },
];

export const relatedRecords = [
  { name: 'STUDENT', fields: 'Student ID · email · department · year', purpose: 'One reliable identity across the platform.' },
  { name: 'SKILL ACTIVITY', fields: 'Requested skill · offered skill · status', purpose: 'Compare learner demand with available expertise.' },
  { name: 'SESSION', fields: 'Tutor · learner · time · attendance · outcome', purpose: 'Keep a traceable record of each interaction.' },
  { name: 'FEEDBACK', fields: 'Rating · comment · submitted date', purpose: 'Monitor experience quality and mentor consistency.' },
];

export const learnerJourney: JourneyStep[] = [
  { id: 'join', label: 'JOIN', title: 'Create one profile', description: 'The student registers with Voxera.', crm: 'Create or update the unified profile and send a welcome message with trending campus skills.', outcome: 'A student can take part as a learner, tutor or both.' },
  { id: 'request', label: 'REQUEST', title: 'Choose a skill', description: 'The student selects a skill to learn.', crm: 'Check verified tutor availability; record unmet demand if no tutor is available.', outcome: 'Demand is visible to the team, including gaps in supply.' },
  { id: 'match', label: 'MATCH', title: 'Agree a time', description: 'A tutor accepts and a time is agreed.', crm: 'Save booking details and send calendar information with 24-hour and 2-hour reminders.', outcome: 'Both participants have the same confirmed booking details.' },
  { id: 'learn', label: 'LEARN', title: 'Meet and reflect', description: 'The session takes place.', crm: 'Confirm attendance, request short feedback and suggest the next learning step.', outcome: 'Session health and experience can be reviewed.' },
  { id: 'return', label: 'RETURN', title: 'Continue or contribute', description: 'The learner returns to the community.', crm: 'After 3+ completed sessions, invite the student to consider applying as a beginner-level tutor.', condition: '3+ completed sessions', outcome: 'An engaged learner can be invited to share a skill.' },
];

export const tutorJourney: JourneyStep[] = [
  { id: 'apply', label: 'APPLY', title: 'Submit a skill', description: 'The student submits a teaching application.', crm: 'Create a review task for the club / quality team.', outcome: 'The application enters a human review queue.' },
  { id: 'verify', label: 'VERIFY', title: 'Review capability', description: 'The club team checks the skill and capability.', crm: 'Record the verification decision. Automation routes applications but does not approve tutors.', outcome: 'Only a verified tutor can be published.' },
  { id: 'publish', label: 'PUBLISH', title: 'Make the profile available', description: 'The approved tutor profile is published.', crm: 'Notify learners on the waitlist after approval.', outcome: 'Learners can discover verified teaching capacity.' },
  { id: 'teach', label: 'TEACH', title: 'Host sessions', description: 'The tutor delivers learning sessions.', crm: 'Track teaching hours, session completion and learner ratings.', outcome: 'Teaching activity links back to the student master record.' },
  { id: 'grow', label: 'GROW', title: 'Recognise contribution', description: 'A tutor can qualify for recognition.', crm: 'Mark recognition eligibility for certificates, campus spotlights or badges.', condition: '5+ completed sessions and a rating of at least 4.5/5', outcome: 'Recognition follows recorded, verified activity.' },
];

export const tutorReengagement = {
  condition: 'No session hosted for 30+ days',
  action: 'Send a check-in to refresh availability or pause the tutor listing.',
};

export const automations: Automation[] = [
  { id: 'zero-supply', title: 'ZERO-SUPPLY ALERT', trigger: 'Five or more learner requests for one skill.', condition: 'The skill has zero verified tutors.', action: 'Notify the outreach team with the skill and department.', safeguard: 'The team reviews the gap and decides how to recruit capacity.' },
  { id: 'reminders', title: 'SESSION REMINDERS', trigger: 'A confirmed booking is approaching.', condition: 'The booking record is confirmed and has a valid time.', action: 'Send email or WhatsApp reminders 24 hours and 2 hours before the booking, with a reschedule route.', safeguard: 'Reminders come from confirmed booking records; coordinators can correct data or pause messages.' },
  { id: 'learner-tutor', title: 'LEARNER → TUTOR', trigger: 'An engaged learner has positive feedback.', condition: 'A high-demand skill may benefit from beginner-level teaching capacity.', action: 'Invite the learner to apply as a beginner-level tutor.', safeguard: 'The invitation is not an approval. The club team verifies capability before publishing a tutor profile.' },
  { id: 'certification', title: 'SEMESTER CERTIFICATION', trigger: 'A reporting period begins.', condition: 'Session and skill activity is recorded and verified.', action: 'Compile verified sessions taught and skills completed for accurate certificates and badges.', safeguard: 'The team checks records and exceptions before issuing recognition.' },
];

export const kpis: Kpi[] = [
  { id: 'match-speed', name: 'TIME TO FIRST MATCH', definition: 'Average time from skill request to confirmed booking.', decision: 'Shows how quickly learners are connected to tutors.' },
  { id: 'coverage', name: 'SUPPLY-TO-DEMAND RATIO', definition: 'Verified tutors compared with active requests, by skill.', decision: 'Identifies topics that need tutor recruitment.' },
  { id: 'session-health', name: 'SESSION COMPLETION RATE', definition: 'Completed bookings compared with cancelled / no-show sessions.', decision: 'Indicates scheduling reliability and reminder effectiveness.' },
  { id: 'conversion', name: 'LEARNER-TO-TUTOR CONVERSION', definition: 'Share of learners who later register as tutors.', decision: 'Measures the community’s ability to develop new mentors.' },
  { id: 'reach', name: 'DEPARTMENTAL PENETRATION', definition: 'Active users grouped by department and year.', decision: 'Guides outreach to under-represented campus groups.' },
];

export const skillDemand = [
  { name: 'Python', value: 88 },
  { name: 'Design', value: 66 },
  { name: 'Video editing', value: 53 },
  { name: 'Data analytics', value: 39 },
];

export const dashboardViews = [
  { id: 'overview', label: 'OVERVIEW', description: 'Active learners, verified tutors, sessions and open skill requests.' },
  { id: 'skill-health', label: 'SKILL HEALTH', description: 'Demand vs. supply, unfilled requests and tutor availability.' },
  { id: 'experience', label: 'EXPERIENCE', description: 'Completion, cancellations, no-shows and average ratings.' },
  { id: 'campus-reach', label: 'CAMPUS REACH', description: 'Adoption by department, year and semester.' },
];

export const implementationFlow = [
  { name: 'WEBSITE', description: 'Forms and booking' },
  { name: 'API / WEBHOOK', description: 'Validate events' },
  { name: 'CRM DATA', description: 'Linked records' },
  { name: 'RULES', description: 'Alerts and tasks' },
  { name: 'ANALYTICS', description: 'KPI dashboard' },
];

export const rollout = [
  { number: '01', name: 'CLEAN', description: 'Deduplicate student records and standardise skill names.' },
  { number: '02', name: 'CONFIGURE', description: 'Create linked tables for students, skills, tutor applications, requests, sessions and feedback.' },
  { number: '03', name: 'CONNECT', description: 'Connect registration, skill-request and booking forms to the CRM.' },
  { number: '04', name: 'PILOT', description: 'Test with 15–20 students. Validate matching, reminders, role changes and reporting.' },
  { number: '05', name: 'LAUNCH', description: 'Enable agreed automations, publish the KPI dashboard and train coordinators.' },
];

export const pilotCriteria = [
  'One student remains one profile across learner and tutor roles.',
  'Only verified tutors with current availability can be selected.',
  'Both participants receive correct booking details and reminders.',
  'Dashboard totals reconcile with profile and session records.',
];

export const ownership = [
  { area: 'STUDENT DATA', owner: 'Operations coordinator', responsibility: 'Resolve duplicates, maintain institutional details and role status.' },
  { area: 'TUTOR REVIEW', owner: 'Quality / club team', responsibility: 'Review applications, record verification and revisit outdated listings.' },
  { area: 'SESSIONS', owner: 'Participants + coordinator oversight', responsibility: 'Confirm attendance, record cancellations and submit feedback.' },
  { area: 'AUTOMATIONS', owner: 'CRM administrator', responsibility: 'Review thresholds, message templates, failures and exception logs.' },
  { area: 'ANALYTICS', owner: 'Product & analytics team', responsibility: 'Validate KPI definitions, investigate trends and recommend actions.' },
];

export const cadence = [
  { period: 'WEEKLY', focus: 'Unfilled skill requests · tutor availability · upcoming sessions' },
  { period: 'MONTHLY', focus: 'No-show patterns · inactive tutors · feedback · department participation' },
  { period: 'SEMESTER END', focus: 'Validate activity totals · prepare recognition records · set skill priorities' },
];

export const dashboardCaveat = 'ILLUSTRATIVE SKILL REQUEST VOLUME — NOT LIVE RESULTS';
export const platformCaveat = 'Airtable is a practical starting option, not a confirmed platform decision. Confirm implementation details with the Voxera team before deployment.';

export const sceneNames = [
  'The vision',
  'Platform foundation',
  'Participation journeys',
  'Workflow automation',
  'Performance intelligence',
  'Implementation plan',
  'Governance & operations',
];
