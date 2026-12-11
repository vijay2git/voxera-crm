import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode, TouchEvent as ReactTouchEvent, WheelEvent as ReactWheelEvent } from 'react';
import {
  ArrowDown, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUp, BadgeCheck, BookOpen, Box, Check, ChevronDown, CircleHelp,
  Compass, Download, Expand, FileDown, Fingerprint, GraduationCap, Map, Minus, MousePointer2,
  Pause, Play, Plus, RotateCcw, ShieldCheck, Sparkles, UsersRound, X,
} from 'lucide-react';
import {
  automations, cadence, dashboardCaveat, dashboardViews, domains, implementationFlow, kpis,
  learnerJourney, ownership, pilotCriteria, platformCaveat, relatedRecords, rollout, sceneNames,
  skillDemand, tutorJourney, tutorReengagement,
} from './content';
import { spatialModels } from './model-data';
import type { SpatialNode } from './model-data';
import type { CameraActions } from './SpatialSceneCanvas';

const SpatialSceneCanvas = lazy(() => import('./SpatialSceneCanvas'));
const OceanWorldCanvas = lazy(() => import('./OceanWorldCanvas'));
const SkillDemandChart = lazy(() => import('./SkillDemandChart'));

type Point = { x: number; y: number };
type Camera = Point & { zoom: number };
type ZoneBox = { x: number; y: number; width: number; height: number };
type Geometry = { boxes: ZoneBox[]; worldWidth: number; worldHeight: number; zoneWidth: number; zoneHeight: number };
type FilterState = { semester: string; department: string; skill: string; role: string };

const zoneKickers = [
  'VOXERA / A CAMPUS LEARNING NETWORK',
  '01 / PLATFORM FOUNDATION',
  '02 / PARTICIPATION JOURNEYS',
  '03 / WORKFLOW AUTOMATION',
  '04 / PERFORMANCE INTELLIGENCE',
  '05 / IMPLEMENTATION PLAN',
  '06 / GOVERNANCE & OPERATIONS',
];
const dashboardsSignals = [
  { title: 'MATCH SPEED', note: 'Request → confirmed booking', icon: <ArrowDownRight size={15} /> },
  { title: 'TUTOR COVERAGE', note: 'Verified supply vs. learner demand', icon: <UsersRound size={15} /> },
  { title: 'SESSION HEALTH', note: 'Completion · cancellations · no-shows', icon: <ShieldCheck size={15} /> },
];


function makeGeometry(viewWidth: number, viewHeight: number): Geometry {
  const zoneWidth = Math.min(Math.max(viewWidth * (viewWidth < 700 ? 0.9 : 0.86), 320), 1540);
  const zoneHeight = Math.min(Math.max(viewHeight * (viewWidth < 700 ? 0.84 : 0.82), 580), 910);
  const padX = zoneWidth * 0.22;
  const padY = zoneHeight * 0.18;
  const gapX = zoneWidth * 0.2;
  const gapY = zoneHeight * 0.18;
  const route = [
    [0, 0], [1, 0], [2, 0], [3, 0],
    [3, 1], [2, 1], [1, 1],
  ];
  const boxes = route.slice(0, sceneNames.length).map(([column, row]) => ({
    x: padX + column * (zoneWidth + gapX),
    y: padY + row * (zoneHeight + gapY),
    width: zoneWidth,
    height: zoneHeight,
  }));
  return {
    boxes,
    zoneWidth,
    zoneHeight,
    worldWidth: padX * 2 + 4 * zoneWidth + 3 * gapX,
    worldHeight: padY * 2 + 2 * zoneHeight + gapY,
  };
}

function zoneCamera(index: number, geometry: Geometry, viewport: Point): Camera {
  const box = geometry.boxes[index];
  const zoom = Math.min(viewport.x / box.width, Math.max(360, viewport.y - 158) / box.height) * 0.94;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, zoom: zoom * 0.98 };
}

function overviewCamera(geometry: Geometry, viewport: Point): Camera {
  const zoom = Math.min(viewport.x / geometry.worldWidth, Math.max(300, viewport.y - 104) / geometry.worldHeight) * 0.9;
  return { x: geometry.worldWidth / 2, y: geometry.worldHeight / 2, zoom };
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="eyebrow"><i />{children}</div>;
}

function SceneHeading({ title, note }: { title: string; note: string }) {
  return <div className="scene-heading"><Eyebrow>{note}</Eyebrow><h2>{title}</h2></div>;
}

function Brand() {
  return <div className="brand-lockup" aria-label="VOXERA"><span className="brand-symbol"><svg viewBox="0 0 36 36" aria-hidden="true"><path d="M4 9c8 0 8 18 16 18S28 9 34 9" /><path d="M4 15c6 0 7 12 13 12s7-12 13-12" /><circle cx="20" cy="27" r="2.2" /></svg></span><b>VOXERA</b></div>;
}

function DomainGlyph({ name }: { name: string }) {
  if (name === 'IDENTITY') return <Fingerprint size={15} />;
  if (name === 'ROLE') return <UsersRound size={15} />;
  if (name === 'LEARNING') return <BookOpen size={15} />;
  if (name === 'TEACHING') return <GraduationCap size={15} />;
  return <Sparkles size={15} />;
}

function VisionZone({ onBegin }: { onBegin: () => void }) {
  const points = [
    { name: 'IDENTITY', x: 50, y: 8 }, { name: 'ROLE', x: 88, y: 28 },
    { name: 'LEARNING', x: 78, y: 78 }, { name: 'TEACHING', x: 22, y: 78 },
    { name: 'ENGAGEMENT', x: 12, y: 28 },
  ];
  return <div className="vision-layout">
    <div className="vision-copy">
      <Eyebrow>VOXERA / A CAMPUS LEARNING NETWORK</Eyebrow>
      <p className="vision-kicker">CRM SYSTEM BLUEPRINT</p>
      <h1>A campus that<br /><em>teaches itself.</em></h1>
      <p className="vision-lede">A peer-to-peer skill-sharing platform where students learn, teach or do both through one connected community.</p>
      <div className="vision-credit"><span /> <div><b>PREPARED BY VIJAYARAGHAVAN</b><small>MEMBER, ANALYTICS TEAM</small></div></div>
      <button className="primary-action" onClick={onBegin}>EXPLORE THE SYSTEM <ArrowRight size={15} /></button>
    </div>
    <div className="vision-art" aria-label="A student identity connected to five data domains">
      <span className="art-index">FIG 00 <i>STUDENT NETWORK</i></span>
      <div className="orbit-stage">
        <svg className="orbit-lines" viewBox="0 0 600 500" aria-hidden="true">
          <circle cx="300" cy="250" r="184" /><circle cx="300" cy="250" r="126" />
          <path d="M300 250 300 42M300 250 486 178M300 250 414 424M300 250 186 424M300 250 114 178" />
          {[['300','42'],['486','178'],['414','424'],['186','424'],['114','178']].map(([cx, cy]) => <circle key={cx + cy} className="orbit-dot" cx={cx} cy={cy} r="3" />)}
        </svg>
        <div className="orbit-core"><span><Fingerprint size={27} /></span><small>ONE STUDENT</small><b>ONE IDENTITY</b></div>
        {points.map((point) => <span className="orbit-domain" key={point.name} style={{ left: `${point.x}%`, top: `${point.y}%` }}>{point.name}</span>)}
        <div className="orbit-caption">FIVE CONNECTED DATA DOMAINS</div>
      </div>
      <div className="art-footer"><span>LEARN ↔ TEACH</span><span>ONE COMMUNITY</span></div>
    </div>
  </div>;
}

function FoundationZone() {
  const [selected, setSelected] = useState(0);
  const anchors = [
    { x: 50, y: 5 }, { x: 89, y: 35 }, { x: 75, y: 86 }, { x: 25, y: 86 }, { x: 11, y: 35 },
  ];
  return <div className="zone-flow foundation-flow">
    <SceneHeading title="One student. A complete learning profile." note={zoneKickers[1]} />
    <p className="scene-intro">Voxera follows each student through learning, teaching—or both—without splitting their activity across separate profiles.</p>
    <div className="student-network">
      <svg viewBox="0 0 1000 330" preserveAspectRatio="none" aria-hidden="true">
        {anchors.map((point, index) => {
          const startX = 500;
          const startY = 174;
          const endX = point.x * 10;
          const endY = point.y * 2.6;
          return <path key={index} className={selected === index ? 'network-path selected' : 'network-path'} d={`M ${startX} ${startY} Q ${(startX + endX) / 2} ${(startY + endY) / 2 - 15} ${endX} ${endY}`} />;
        })}
      </svg>
      <div className="student-core"><Fingerprint size={19} /><span>MASTER RECORD</span><b>STUDENT</b><small>one identity · many activities</small></div>
      {domains.map((domain, index) => <button className={`domain-node node-${index + 1} ${selected === index ? 'active' : ''}`} key={domain.id} onClick={() => setSelected(index)} aria-pressed={selected === index} style={{ '--domain-color': domain.color } as CSSProperties}>
        <small>0{index + 1} / DOMAIN</small><b>{domain.name}</b><span><DomainGlyph name={domain.name} /></span>
      </button>)}
    </div>
    <div className="domain-inspector" style={{ '--domain-color': domains[selected].color } as CSSProperties}>
      <span className="inspector-no">0{selected + 1}</span><div><b>{domains[selected].name}</b><p>{domains[selected].summary}</p></div>
      <div className="field-list">{domains[selected].fields.map((field) => <span key={field}><i />{field}</span>)}</div>
    </div>
    <div className="records-section">
      <div className="records-title"><Eyebrow>CONNECTED ACTIVITY</Eyebrow><b>One identity.<br />A traceable story.</b></div>
      <div className="records-table">{relatedRecords.map((record) => <div className="record-line" key={record.name}><b>{record.name}</b><span>{record.fields}</span><small>{record.purpose}</small></div>)}</div>
    </div>
    <div className="principle-note"><Check size={15} /><p><b>CORE RULE</b> Keep the student as the master record. Sessions, skills and feedback are linked activity records, not duplicate student profiles.</p></div>
  </div>;
}

function JourneyLane({ label, tone, data, selected, onSelect }: {
  label: string; tone: 'learner' | 'tutor'; data: typeof learnerJourney; selected: string;
  onSelect: (step: (typeof learnerJourney)[number]) => void;
}) {
  return <div className={`journey-lane ${tone}`}>
    <div className="lane-label"><span /><b>{label}</b><small>{tone === 'learner' ? 'DEMAND' : 'CAPACITY'}</small></div>
    <div className="journey-stages">
      {data.map((step, index) => <button className={`journey-stage ${selected === `${tone}-${step.id}` ? 'selected' : ''}`} key={step.id} onClick={() => onSelect(step)} aria-pressed={selected === `${tone}-${step.id}`}>
        <span className="stage-index">0{index + 1}</span><b>{step.label}</b><small>{step.title}</small><i />
      </button>)}
    </div>
  </div>;
}

function JourneysZone() {
  const [selectedId, setSelectedId] = useState('learner-join');
  const [selected, setSelected] = useState(learnerJourney[0]);
  const selectStep = (step: (typeof learnerJourney)[number], tone: 'learner' | 'tutor') => {
    setSelected(step);
    setSelectedId(`${tone}-${step.id}`);
  };
  return <div className="zone-flow journey-flow">
    <SceneHeading title="Two pipelines. One shared community." note={zoneKickers[2]} />
    <div className="journey-intro"><p>Learners create demand. Tutors make knowledge available. The CRM brings both paths together at matching and session delivery.</p><div className="converge-note"><small>THE SHARED MOMENT</small><b>MATCH → SESSION</b></div></div>
    <div className="journey-map">
      <JourneyLane label="LEARNER JOURNEY" tone="learner" data={learnerJourney} selected={selectedId} onSelect={(step) => selectStep(step, 'learner')} />
      <div className="shared-axis"><span /> MATCHING + SESSION DELIVERY <span /></div>
      <JourneyLane label="TUTOR JOURNEY" tone="tutor" data={tutorJourney} selected={selectedId} onSelect={(step) => selectStep(step, 'tutor')} />
    </div>
    <div className="journey-detail">
      <div className="detail-title"><small>SELECTED STAGE / {selected.label}</small><h3>{selected.title}</h3><p>{selected.description}</p></div>
      <div className="detail-response"><span>CRM RESPONSE</span><p>{selected.crm}</p></div>
      <div className="detail-outcome"><span>{selected.condition ? 'CONDITION' : 'EXPECTED OUTCOME'}</span><p>{selected.condition ?? selected.outcome}</p></div>
    </div>
    <div className="journey-thresholds">
      <div><span className="threshold-mark">03+</span><p><b>LEARNER → TUTOR</b><small>Invite after 3+ completed sessions.</small></p></div>
      <div><span className="threshold-mark">4.5</span><p><b>TUTOR RECOGNITION</b><small>5+ sessions and rating ≥4.5/5.</small></p></div>
      <div><span className="threshold-mark"><RotateCcw size={15} /></span><p><b>RE-ENGAGEMENT</b><small>{tutorReengagement.condition}: {tutorReengagement.action}</small></p></div>
    </div>
  </div>;
}

function AutomationZone() {
  const [selected, setSelected] = useState(0);
  const item = automations[selected];
  return <div className="zone-flow automation-flow">
    <SceneHeading title="Small triggers. Useful actions." note={zoneKickers[3]} />
    <div className="automation-lede"><p>Automate the repeatable.<br /><b>Keep judgement human.</b></p><span className="live-signal"><i /> EVENT-DRIVEN CRM / 04 SYSTEMS</span></div>
    <div className="automation-system">
      <div className="automation-list" role="tablist" aria-label="Automation pathways">
        {automations.map((automation, index) => <button role="tab" aria-selected={selected === index} className={`automation-tab ${selected === index ? 'active' : ''}`} key={automation.id} onClick={() => setSelected(index)}>
          <span className="automation-number">0{index + 1}</span><span className="automation-tab-copy"><b>{automation.title}</b><small>{automation.trigger}</small></span><ArrowRight size={14} />
        </button>)}
      </div>
      <div className="automation-detail" role="tabpanel">
        <div className="event-track"><span>EVENT / TRIGGER</span><i /><span>CONDITION</span><i /><span>ACTION</span></div>
        <small className="detail-code">PATHWAY 0{selected + 1} / {item.title}</small>
        <h3>{item.title}</h3>
        <div className="flow-step"><b>TRIGGER</b><p>{item.trigger}</p></div>
        <div className="flow-step"><b>CONDITION</b><p>{item.condition}</p></div>
        <div className="flow-step action-step"><b>ACTION</b><p>{item.action}</p></div>
        <div className="safeguard-note"><ShieldCheck size={15} /><p><b>SAFETY / APPROVAL</b>{item.safeguard}</p></div>
      </div>
    </div>
    <div className="approval-route"><div className="approval-icon"><BadgeCheck size={18} /></div><div><small>HUMAN APPROVAL GATE · TUTOR VERIFICATION</small><b>Application → club team review → capability verified → profile may be published</b><p>Automation routes applications and invitations; it does not approve tutors. This gate applies to tutor verification.</p></div><span>HUMAN<br />DECISION</span></div>
    <div className="automation-rules"><span>COORDINATOR CONTROLS</span><i>Correct records</i><i>Pause messages</i><i>Resolve exceptions</i><i>Review failures</i></div>
  </div>;
}

function AnalyticsZone({ interactive }: { interactive: boolean }) {
  const [view, setView] = useState(dashboardViews[0].id);
  const [selectedKpi, setSelectedKpi] = useState(0);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [filters, setFilters] = useState<FilterState>({ semester: 'All semesters', department: 'All departments', skill: 'All skills', role: 'All roles' });
  const changeFilter = (key: keyof FilterState, value: string) => setFilters((current) => {
    const next = { ...current, [key]: value };
    window.dispatchEvent(new CustomEvent('voxera:analytics-filters', { detail: next }));
    return next;
  });
  const currentView = dashboardViews.find((item) => item.id === view)!;
  const chosenFilters = Object.values(filters).filter((value) => !value.startsWith('All '));
  return <div className="zone-flow analytics-flow">
    <SceneHeading title="Turn platform activity into decisions." note={zoneKickers[4]} />
    <div className="signal-strip">{dashboardsSignals.map((signal) => <div key={signal.title}><span>{signal.icon}</span><b>{signal.title}</b><small>{signal.note}</small></div>)}</div>
    <div className="dashboard-tabs" role="tablist" aria-label="Dashboard views">
      {dashboardViews.map((item) => <button role="tab" aria-selected={view === item.id} className={view === item.id ? 'active' : ''} key={item.id} onClick={() => setView(item.id)}>{item.label}</button>)}
    </div>
    <div className="analytics-main">
      <section className="demand-panel" aria-label="Illustrative skill demand chart">
        <div className="demand-heading"><div><small>SKILL SIGNAL / DEMAND</small><h3>Where curiosity<br />is gathering.</h3></div><span className="example-stamp">SUPPLIED<br />ILLUSTRATION</span></div>
        <div className="illustrative-caveat"><i />{dashboardCaveat}</div>
        {interactive
          ? <Suspense fallback={<div className="chart-loading">Loading interactive chart…</div>}>
              <SkillDemandChart data={skillDemand} scope={filters} selectedSkill={selectedSkill} onSelect={(name) => setSelectedSkill(selectedSkill === name ? '' : name)} />
            </Suspense>
          : <div className="chart-loading" aria-label="Interactive chart loads when this section opens">Open this section to load the interactive chart.</div>}
        <div className="chart-caption">{selectedSkill ? `${selectedSkill}: illustrative request volume from the source brief.` : 'Values remain the supplied illustration; filters do not create or imply operational results.'}</div>
      </section>
      <section className="analytics-readout">
        <div className="readout-heading"><div><small>{currentView.label} / DASHBOARD VIEW</small><h3>{currentView.description}</h3></div><CircleHelp size={18} /></div>
        <p className="empty-state"><span>NO LIVE DATASET</span><b>Definitions only</b><small>Operational values require connected CRM records. No rates, counts or match times are fabricated here.</small></p>
        <div className="kpi-selector" aria-label="KPI definitions">
          {kpis.map((kpi, index) => <button key={kpi.id} className={selectedKpi === index ? 'active' : ''} onClick={() => setSelectedKpi(index)} aria-pressed={selectedKpi === index}><span>0{index + 1}</span><b>{kpi.name}</b><ArrowRight size={12} /></button>)}
        </div>
      </section>
    </div>
    <div className="analytics-support-grid" aria-label="Additional dashboard data requirements">
      <div><small>DEMAND VS. SUPPLY</small><b>CRM data required</b><p>Needs active requests and verified tutor availability by skill.</p></div>
      <div><small>SESSION COMPLETION TREND</small><b>CRM data required</b><p>Needs dated bookings, attendance and cancellation records.</p></div>
      <div><small>DEPARTMENT PARTICIPATION</small><b>CRM data required</b><p>Needs student department fields linked to activity records.</p></div>
    </div>
    <div className="kpi-definition"><span>{kpis[selectedKpi].name}</span><p><b>MEASURE</b>{kpis[selectedKpi].definition}</p><p><b>SUPPORTS</b>{kpis[selectedKpi].decision}</p></div>
    <div className="filter-bar"><span>FILTER SCOPE / DEMONSTRATION</span>
      {(['semester', 'department', 'skill', 'role'] as const).map((key) => {
        const options: Record<keyof FilterState, string[]> = {
          semester: ['All semesters', 'Semester 1', 'Semester 2'],
          department: ['All departments', 'Engineering', 'Design', 'Business'],
          skill: ['All skills', ...skillDemand.map((item) => item.name)],
          role: ['All roles', 'Learner', 'Tutor', 'Hybrid'],
        };
        return <label className="scope-filter" key={key}><span>{key}</span><select value={filters[key]} onChange={(event) => changeFilter(key, event.target.value)} aria-label={`Demonstration filter: ${key}`}>{options[key].map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={12} /></label>;
      })}
      <small className="filter-disclosure">{chosenFilters.length ? `Scope selected: ${chosenFilters.join(' · ')}. ` : ''}Illustrative values stay unchanged; no live records were supplied.</small>
    </div>
  </div>;
}

function ImplementationZone() {
  const [activeStage, setActiveStage] = useState(3);
  return <div className="zone-flow implementation-flow">
    <SceneHeading title="Build in stages. Validate before launch." note={zoneKickers[5]} />
    <div className="platform-caveat"><span>PLATFORM NOTE</span><p>{platformCaveat}</p></div>
    <div className="system-pipeline"><small>SYSTEM FLOW</small><div>{implementationFlow.map((item, index) => <div className="pipeline-step" key={item.name}><b>{item.name}</b><span>{item.description}</span>{index < implementationFlow.length - 1 && <ArrowRight size={15} />}</div>)}</div><p>Data moves forward. Exceptions are reviewed by the team.</p></div>
    <div className="rollout-heading"><Eyebrow>FIVE-STAGE ROLLOUT</Eyebrow><span>SELECT A STAGE TO INSPECT</span></div>
    <div className="rollout-stages">
      {rollout.map((stage, index) => <button key={stage.number} className={`rollout-stage ${activeStage === index ? 'active' : ''}`} onClick={() => setActiveStage(index)} aria-pressed={activeStage === index}>
        <span>{stage.number}</span><b>{stage.name}</b><i>{index === 3 ? 'VALIDATE' : index === 4 ? 'GO LIVE' : 'STAGE'}</i>
      </button>)}
    </div>
    <div className="stage-inspector"><span>STAGE {rollout[activeStage].number} / {rollout[activeStage].name}</span><p>{rollout[activeStage].description}</p><small>{activeStage === 3 ? 'PILOT SCALE · 15–20 STUDENTS' : 'IMPLEMENTATION WORK'}</small></div>
    <div className="acceptance-section"><div><Eyebrow>PILOT ACCEPTANCE</Eyebrow><h3>Validate the CRM before launch.</h3></div><div className="acceptance-list">{pilotCriteria.map((criterion, index) => <div key={criterion}><span>0{index + 1}</span><p>{criterion}</p><Check size={13} /></div>)}</div></div>
    <div className="implementation-footer"><span>DECISION STATUS</span><b>Confirm the platform and deployment details with the Voxera team.</b></div>
  </div>;
}

function GovernanceZone() {
  const [period, setPeriod] = useState(0);
  const responsibility = [
    'Profile accuracy, institutional details and role status.',
    'Application review, verification records and outdated listings.',
    'Attendance confirmation, cancellations and submitted feedback.',
    'Thresholds, templates, delivery failures and exception logs.',
    'Definitions, trend investigation and recommendations.',
  ];
  return <div className="zone-flow governance-flow">
    <SceneHeading title="Clear ownership keeps the CRM trustworthy." note={zoneKickers[6]} />
    <p className="scene-intro">The CRM depends on operating habits as much as configuration. Give each process an owner and review it on a predictable cadence.</p>
    <div className="ownership-heading"><span>OWNERSHIP MAP</span><span>OWNER</span><span>RESPONSIBILITY</span></div>
    <div className="ownership-list">{ownership.map((item, index) => <article className="ownership-row" key={item.area}>
      <span className="owner-index">0{index + 1}</span><b>{item.area}</b><span className="owner-name">{item.owner}</span><span className="owner-duty">{item.responsibility}</span>
    </article>)}</div>
    <div className="operations-responsibility"><span>OPERATING RESPONSIBILITIES</span><div>{ownership.map((item, index) => <p key={item.area}><b>{item.area}</b>{responsibility[index]}</p>)}</div></div>
    <div className="cadence-section"><div className="cadence-heading"><div><Eyebrow>REVIEW RHYTHM</Eyebrow><h3>Keep the system current.</h3></div><div className="cadence-tabs" role="tablist" aria-label="Operational review cadence">{cadence.map((item, index) => <button key={item.period} role="tab" aria-selected={period === index} className={period === index ? 'active' : ''} onClick={() => setPeriod(index)}>{item.period}</button>)}</div></div><div className="cadence-focus"><span>0{period + 1} / {cadence[period].period}</span><p>{cadence[period].focus.split(' · ').map((focus, index) => <b key={focus}>{focus}{index < cadence[period].focus.split(' · ').length - 1 ? ' · ' : ''}</b>)}</p></div></div>
    <div className="governance-bottom"><div><small>SYSTEM PURPOSE</small><p>Connect student identity, learning demand, verified teaching capacity, session delivery and community outcomes.</p></div><div><small>OPERATING PRINCIPLE</small><p>Use trusted records, transparent rules and clear ownership to make peer learning easier to coordinate and improve.</p></div><small className="deployment-note">DOCUMENT NOTE / Confirm implementation details with the Voxera team before deployment.</small></div>
  </div>;
}

const sceneNarratives = [
  'THE FUTURE OF INTELLIGENT CAMPUS. One student identity anchors five connected learning and teaching domains.',
  'Explore the master record, its five domains and linked activity layers.',
  'Learner demand and tutor capacity converge at matching and session delivery.',
  'Events move through rules, coordinator review and exception handling.',
  'The bars are supplied illustrative requests. Operational KPIs remain unavailable without CRM records.',
  'Follow the five-stage route from clean data through a validated pilot to launch.',
  'Connect process owners to a weekly, monthly and semester-end review rhythm.',
];

function SceneHero({ scene, interactive, selectedNode, cameraActions }: { scene: number; interactive: boolean; selectedNode: SpatialNode | null; cameraActions: React.MutableRefObject<CameraActions | null> }) {
  const baseModel = spatialModels[scene];
  const [analyticsFilters, setAnalyticsFilters] = useState<FilterState>({ semester: 'All semesters', department: 'All departments', skill: 'All skills', role: 'All roles' });
  useEffect(() => {
    const listen = (event: Event) => setAnalyticsFilters((event as CustomEvent<FilterState>).detail);
    window.addEventListener('voxera:analytics-filters', listen);
    return () => window.removeEventListener('voxera:analytics-filters', listen);
  }, []);
  const unavailableScope = scene === 4 && (analyticsFilters.semester !== 'All semesters' || analyticsFilters.department !== 'All departments' || analyticsFilters.role !== 'All roles');
  const model = scene === 4
    ? { ...baseModel, center: unavailableScope ? 'NO SOURCE BREAKDOWN' : baseModel.center, nodes: unavailableScope ? [] : baseModel.nodes.filter((node) => analyticsFilters.skill === 'All skills' || node.id === analyticsFilters.skill) }
    : baseModel;
  const narrative = unavailableScope ? 'No source breakdown exists for the selected scope. Sample volumes remain illustrative and are not transformed into live results.' : sceneNarratives[scene];
  const selected = selectedNode && model.nodes.some((node) => node.id === selectedNode.id) ? selectedNode : null;
  return <section className={`scene-hero scene-hero-${scene}`} aria-label={`Interactive 3D scene: ${model.title}`}>
    <div className="scene-hero-stage">
      <span className="scene-hero-stamp">{interactive ? 'LIVING OCEAN / ACTIVE WORLD' : 'VOXERA / OCEAN ROUTE'}</span>
      <span className="scene-hero-status">{selected ? `SELECTED / ${selected.label}` : 'DRAG TO EXPLORE / SELECT A STRUCTURE'}</span>
    </div>
    <aside key={`${scene}-${interactive ? 'active' : 'idle'}`} className="scene-hero-copy">
      <Eyebrow>VOXERA / {sceneNames[scene].toUpperCase()}</Eyebrow>
      <h2>{model.title}</h2>
      <p>{narrative}</p>
      <div className="scene-hero-inspector" aria-live="polite">
        <small>{selected ? 'OBJECT DETAIL' : 'SCENE FOCUS'}</small>
        <b>{selected?.label ?? model.center}</b>
        <span>{selected?.detail ?? narrative}</span>
      </div>
      <div className="scene-hero-controls" aria-label="3D scene controls">
        <button disabled={!interactive} onClick={() => cameraActions.current?.reset()} title="Reset camera"><RotateCcw size={16} /> RESET</button>
        <button disabled={!interactive} onClick={() => cameraActions.current?.zoom(.88)} title="Zoom in"><Plus size={17} /> ZOOM</button>
      </div>
    </aside>
  </section>;
}

function ZoneContent({ index, onBegin, interactive, selectedNode, cameraActions }: { index: number; onBegin: () => void; interactive: boolean; selectedNode: SpatialNode | null; cameraActions: React.MutableRefObject<CameraActions | null> }) {
  let content: ReactNode;
  switch (index) {
    case 0: content = <VisionZone onBegin={onBegin} />; break;
    case 1: content = <FoundationZone />; break;
    case 2: content = <JourneysZone />; break;
    case 3: content = <AutomationZone />; break;
    case 4: content = <AnalyticsZone interactive={interactive} />; break;
    case 5: content = <ImplementationZone />; break;
    default: content = <GovernanceZone />;
  }
  return <div className="zone-presentation"><SceneHero scene={index} interactive={interactive} selectedNode={selectedNode} cameraActions={cameraActions} /><div className="zone-content-detail">{content}</div></div>;
}

function MiniMap({ active, onSelect }: { active: number; onSelect: (index: number) => void }) {
  return <div className="minimap" aria-label="Presentation minimap">
    <div className="minimap-title"><Map size={13} /><span>JOURNEY MAP</span><small>07 ZONES</small></div>
    <svg viewBox="0 0 300 75" preserveAspectRatio="none" aria-hidden="true">
      <path d="M24 23 H276 Q291 23 291 38 V52 Q291 63 276 63 H87" />
      <path className="map-progress" pathLength="1" style={{ strokeDashoffset: `${1 - active / (sceneNames.length - 1)}` }} d="M24 23 H276 Q291 23 291 38 V52 Q291 63 276 63 H87" />
      {sceneNames.map((name, index) => {
        const coords = index < 4 ? { x: 24 + index * 84, y: 23 } : { x: 291 - (index - 3) * 68, y: 63 };
        return <g key={name} className={`map-node ${active === index ? 'active' : ''}`} onClick={() => onSelect(index)} role="button" tabIndex={0} aria-label={`Go to ${name}`} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') onSelect(index); }}>
          <circle cx={coords.x} cy={coords.y} r={active === index ? 6 : 4} /><text x={coords.x} y={coords.y + (index < 4 ? -12 : 19)} textAnchor="middle">{String(index).padStart(2, '0')}</text>
        </g>;
      })}
    </svg>
    <div className="minimap-nodes" aria-label="Select a presentation zone">
      {sceneNames.map((name, index) => <button key={name} className={active === index ? 'active' : ''} aria-label={`Go to zone ${String(index).padStart(2, '0')}: ${name}`} aria-current={active === index ? 'step' : undefined} onClick={() => onSelect(index)}>{String(index).padStart(2, '0')}</button>)}
    </div>
    <div className="minimap-current"><span>{String(active).padStart(2, '0')}</span>{sceneNames[active]}</div>
  </div>;
}

function SpatialModel({ scene, onClose, motionEnabled }: { scene: number; onClose: () => void; motionEnabled: boolean }) {
  const model = spatialModels[scene];
  const [selected, setSelected] = useState<SpatialNode | null>(null);
  const cameraActions = useRef<CameraActions | null>(null);
  useEffect(() => { setSelected(null); }, [scene]);

  return <aside className="model-panel" role="dialog" aria-label={`Interactive 3D ${model.title}`}>
    <div className="model-panel-head"><div><small>WEBGL / INTERACTIVE CRM SCENE {String(scene).padStart(2, '0')}</small><b>{model.title}</b></div><button onClick={() => { cameraActions.current?.reset(); setSelected(null); }} aria-label="Reset 3D camera"><RotateCcw size={14} /></button><button onClick={onClose} aria-label="Close 3D model"><X size={16} /></button></div>
    <div className="model-stage">
      <Suspense fallback={<div className="webgl-fallback">Loading the WebGL scene…</div>}>
        <SpatialSceneCanvas model={model} selected={selected?.id ?? null} onSelect={setSelected} actionsRef={cameraActions} motionEnabled={motionEnabled} />
      </Suspense>
      <div className="model-controls" aria-label="3D camera controls">
        <button onClick={() => cameraActions.current?.pan(-.3, 0)} aria-label="Pan left"><ArrowLeft size={12} /></button>
        <button onClick={() => cameraActions.current?.pan(0, .3)} aria-label="Pan up"><ArrowUp size={12} /></button>
        <button onClick={() => cameraActions.current?.zoom(1.12)} aria-label="Zoom out"><Minus size={12} /></button>
        <button onClick={() => cameraActions.current?.zoom(.9)} aria-label="Zoom in"><Plus size={12} /></button>
        <button onClick={() => cameraActions.current?.pan(.3, 0)} aria-label="Pan right"><ArrowRight size={12} /></button>
        <button onClick={() => cameraActions.current?.pan(0, -.3)} aria-label="Pan down"><ArrowDown size={12} /></button>
      </div>
    </div>
    <div className="model-readout"><div><small>{selected ? 'SELECTED OBJECT' : 'OVERVIEW / SELECT A NODE'}</small><b>{selected?.label ?? model.center}</b></div><p>{selected?.detail ?? 'Drag to orbit. Use the wheel or controls to zoom. Right-drag to pan. Select any 3D object for its CRM fields or workflow details.'}</p><button onClick={() => { cameraActions.current?.overview(); setSelected(null); }} disabled={selected === null}>OVERVIEW</button></div>
  </aside>;
}

function App() {
  const [viewport, setViewport] = useState<Point>(() => ({ x: window.innerWidth, y: window.innerHeight }));
  const geometry = useMemo(() => makeGeometry(viewport.x, viewport.y), [viewport.x, viewport.y]);
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);
  const [selectedWorldNode, setSelectedWorldNode] = useState<{ scene: number; node: SpatialNode } | null>(null);
  const [analyticsScope, setAnalyticsScope] = useState<FilterState>({ semester: 'All semesters', department: 'All departments', skill: 'All skills', role: 'All roles' });
  const [overview, setOverview] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [camera, setCamera] = useState<Camera>(() => zoneCamera(0, makeGeometry(window.innerWidth, window.innerHeight), { x: window.innerWidth, y: window.innerHeight }));
  const [mode, setMode] = useState<'guided' | 'free'>('guided');
  const [menuOpen, setMenuOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [busyExport, setBusyExport] = useState('');
  const [exportError, setExportError] = useState('');
  const [motionPaused, setMotionPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const transitionLock = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const activeRef = useRef(active);
  const overviewRef = useRef(overview);
  const touchStart = useRef<Point | null>(null);
  const dragStart = useRef<{ point: Point; camera: Camera } | null>(null);
  const reducedMotion = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const oceanCameraActions = useRef<CameraActions | null>(null);
  const worldWidth = geometry.worldWidth;
  const worldHeight = geometry.worldHeight;
  const oceanModels = useMemo(() => spatialModels.map((model, index) => {
    if (index !== 4) return model;
    const unavailable = analyticsScope.semester !== 'All semesters' || analyticsScope.department !== 'All departments' || analyticsScope.role !== 'All roles';
    return { ...model, center: unavailable ? 'NO SOURCE BREAKDOWN' : model.center, nodes: unavailable ? [] : model.nodes.filter((node) => analyticsScope.skill === 'All skills' || node.id === analyticsScope.skill) };
  }), [analyticsScope]);

  useEffect(() => {
    const resize = () => setViewport({ x: window.innerWidth, y: window.innerHeight });
    window.addEventListener('resize', resize);
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => { reducedMotion.current = media.matches; setPrefersReducedMotion(media.matches); };
    media.addEventListener('change', onMotionChange);
    return () => { window.removeEventListener('resize', resize); media.removeEventListener('change', onMotionChange); window.clearTimeout(timer.current); };
  }, []);

  useEffect(() => {
    const listen = (event: Event) => setAnalyticsScope((event as CustomEvent<FilterState>).detail);
    window.addEventListener('voxera:analytics-filters', listen);
    return () => window.removeEventListener('voxera:analytics-filters', listen);
  }, []);

  useEffect(() => {
    setCamera(overviewRef.current ? overviewCamera(geometry, viewport) : zoneCamera(activeRef.current, geometry, viewport));
  }, [geometry, viewport]);

  const goTo = useCallback((index: number) => {
    const next = Math.max(0, Math.min(sceneNames.length - 1, index));
    if (transitionLock.current) return;
    transitionLock.current = true;
    activeRef.current = next;
    overviewRef.current = false;
    setActive(next);
    setSelectedWorldNode(null);
    setOverview(false);
    setCamera(zoneCamera(next, geometry, viewport));
    setMenuOpen(false);
    setExportOpen(false);
    const delay = reducedMotion.current ? 30 : 760;
    timer.current = window.setTimeout(() => { transitionLock.current = false; }, delay);
  }, [geometry, viewport]);

  const showOverview = useCallback(() => {
    if (transitionLock.current) return;
    transitionLock.current = true;
    overviewRef.current = true;
    setOverview(true);
    oceanCameraActions.current?.overview();
    setCamera(overviewCamera(geometry, viewport));
    timer.current = window.setTimeout(() => { transitionLock.current = false; }, reducedMotion.current ? 30 : 760);
  }, [geometry, viewport]);

  const focusCurrent = useCallback(() => { oceanCameraActions.current?.reset(); goTo(activeRef.current); }, [goTo]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && (['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName) || target.isContentEditable)) return;
      if (event.key === 'Escape') { setMenuOpen(false); setExportOpen(false); return; }
      if (event.key === 'Home') { event.preventDefault(); goTo(0); return; }
      if (event.key === 'End') { event.preventDefault(); goTo(sceneNames.length - 1); return; }
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight' || event.key === 'PageDown' || event.key === ' ') {
        if (event.key === ' ' && target instanceof HTMLElement && target.closest('button')) return;
        event.preventDefault(); goTo(activeRef.current + 1); return;
      }
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft' || event.key === 'PageUp') { event.preventDefault(); goTo(activeRef.current - 1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo]);

  useEffect(() => {
    const onFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreen);
    return () => document.removeEventListener('fullscreenchange', onFullscreen);
  }, []);

  const onWheel = (event: ReactWheelEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!entered && event.deltaY > 24) { event.preventDefault(); setEntered(true); goTo(0); return; }
    if (target instanceof Element && target.closest('select, input, textarea, [data-wheel-lock="true"]')) return;
    if (target instanceof Element && target.closest('.ocean-webgl')) {
      if (Math.abs(event.deltaY) > 32) { event.preventDefault(); goTo(activeRef.current + (event.deltaY > 0 ? 1 : -1)); }
      return;
    }
    if (target instanceof Element && target.closest('.zone-scroll')) {
      const scroller = target.closest('.zone-scroll') as HTMLElement;
      const atTop = scroller.scrollTop <= 0;
      const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
      if ((event.deltaY < 0 && !atTop) || (event.deltaY > 0 && !atBottom)) return;
    }
    if (Math.abs(event.deltaY) < 20 && Math.abs(event.deltaX) < 20) return;
    event.preventDefault();
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) goTo(activeRef.current + (event.deltaX > 0 ? 1 : -1));
    else goTo(activeRef.current + (event.deltaY > 0 ? 1 : -1));
  };

  const beginPan = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (mode !== 'free' || overview || event.pointerType !== 'mouse' || event.button !== 0 || transitionLock.current) return;
    if (event.target instanceof Element && event.target.closest('button, a, input, select, textarea, [data-interactive="true"]')) return;
    dragStart.current = { point: { x: event.clientX, y: event.clientY }, camera };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const movePan = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    const drag = dragStart.current;
    setCamera({
      ...drag.camera,
      x: drag.camera.x - (event.clientX - drag.point.x) / drag.camera.zoom,
      y: drag.camera.y - (event.clientY - drag.point.y) / drag.camera.zoom,
    });
  };

  const endPan = () => { dragStart.current = null; };

  const beginTouch = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (event.touches.length === 1) touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  };
  const endTouch = (event: ReactTouchEvent<HTMLDivElement>) => {
    if (!touchStart.current || event.changedTouches.length === 0) return;
    const end = { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY };
    const dx = end.x - touchStart.current.x;
    const dy = end.y - touchStart.current.y;
    const target = event.target;
    const inScroller = target instanceof Element && Boolean(target.closest('.zone-scroll'));
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy)) goTo(activeRef.current + (dx < 0 ? 1 : -1));
    else if (!inScroller && Math.abs(dy) > 90) goTo(activeRef.current + (dy < 0 ? 1 : -1));
    touchStart.current = null;
  };

  const zoomBy = (factor: number) => oceanCameraActions.current?.zoom(1 / factor);
  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
    else await document.exitFullscreen?.();
  };

  const captureSceneSlides = async () => {
    const originalIndex = activeRef.current;
    const originalOverview = overviewRef.current;
    const originalModelOpen = modelOpen;
    const scrollPositions = Array.from(document.querySelectorAll<HTMLElement>('.zone-scroll'), (element) => element.scrollTop);
    const captures: string[] = [];
    setOverview(false); overviewRef.current = false; setModelOpen(false);
    try {
      const { default: html2canvas } = await import('html2canvas');
      await new Promise((resolve) => window.setTimeout(resolve, 180));
      for (let index = 0; index < sceneNames.length; index++) {
        goTo(index);
        await new Promise((resolve) => window.setTimeout(resolve, 920));
        const zone = document.querySelector<HTMLElement>(`#zone-${index}`);
        const scroller = zone?.querySelector<HTMLElement>('.zone-scroll');
        if (scroller) scroller.scrollTop = 0;
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        const hero = zone?.querySelector<HTMLElement>('.scene-hero');
        if (!hero?.querySelector('canvas')) throw new Error(`The interactive 3D scene for slide ${index + 1} did not finish loading.`);
        await document.fonts.ready;
        const image = await html2canvas(hero, { scale: 2, backgroundColor: '#06122E', useCORS: true, logging: false });
        captures.push(image.toDataURL('image/png'));
      }
      return captures;
    } finally {
      goTo(originalIndex);
      await new Promise((resolve) => window.setTimeout(resolve, 850));
      document.querySelectorAll<HTMLElement>('.zone-scroll').forEach((element, index) => { element.scrollTop = scrollPositions[index] ?? 0; });
      setOverview(originalOverview); overviewRef.current = originalOverview;
      if (originalOverview) setCamera(overviewCamera(geometry, viewport));
      setModelOpen(originalModelOpen);
    }
  };

  const runExport = async (kind: 'pdf' | 'pptx' | 'offline') => {
    setExportError('');
    setBusyExport(kind);
    try {
      if (kind === 'pdf') { const captures = await captureSceneSlides(); const module = await import('./exporters'); await module.exportPdf(captures); }
      else if (kind === 'pptx') { const captures = await captureSceneSlides(); const module = await import('./exporters'); await module.exportPptx(captures); }
      else { const module = await import('./exporters'); await module.downloadOffline(); }
      setExportOpen(false);
    } catch (error) {
      setExportError(error instanceof Error ? error.message : 'Export could not be generated.');
    } finally { setBusyExport(''); }
  };

  const worldStyle: CSSProperties = {
    width: `${worldWidth}px`, height: `${worldHeight}px`,
    transform: `translate(${viewport.x / 2 - camera.x * camera.zoom}px, ${viewport.y / 2 - camera.y * camera.zoom}px) scale(${camera.zoom})`,
    transitionDuration: motionPaused || reducedMotion.current ? '1ms' : '720ms',
  };

  return <div className={`presentation ${entered ? 'entered' : 'landing-mode'} ${motionPaused ? 'motion-paused' : ''}`} onWheel={onWheel} onPointerDown={beginPan} onPointerMove={movePan} onPointerUp={endPan} onPointerCancel={endPan} onTouchStart={beginTouch} onTouchEnd={endTouch}>
    <a className="skip-link" href="#zone-0">Skip to presentation</a>
    <div className="ambient-grid" aria-hidden="true" />
    <header className="topbar">
      <button className="brand-button" onClick={showOverview} aria-label="Show presentation overview"><Brand /></button>
      <div className="topbar-context"><span>CRM SYSTEM BLUEPRINT</span><i />{overview ? 'SYSTEM OVERVIEW' : sceneNames[active].toUpperCase()}</div>
      <div className="topbar-actions">
        <div className="mode-switch" role="group" aria-label="Presentation mode"><button className={mode === 'guided' ? 'active' : ''} onClick={() => setMode('guided')} title="Guided presentation mode"><Play size={12} />GUIDED</button><button className={mode === 'free' ? 'active' : ''} onClick={() => setMode('free')} title="Free pan mode"><MousePointer2 size={12} />FREE</button></div>
        <button className="icon-action motion-toggle" onClick={() => setMotionPaused(!motionPaused)} aria-label={motionPaused ? 'Resume motion' : 'Pause motion'} title={motionPaused ? 'Resume motion' : 'Pause motion'}>{motionPaused ? <Play size={16} /> : <Pause size={16} />}</button>
        <button className="label-action return-landing" onClick={() => { setEntered(false); setSelectedWorldNode(null); goTo(0); }} title="Return to the ocean entrance"><ArrowUp size={14} /><span>EXIT DIVE</span></button>
        <button className="label-action scene-menu-launch" onClick={() => { setMenuOpen(true); setExportOpen(false); }} aria-haspopup="dialog" title="Open scene list"><Compass size={15} /><span>SCENES</span></button>
        <button className="label-action model-launch" onClick={() => setModelOpen(!modelOpen)} aria-expanded={modelOpen} title={modelOpen ? 'Close 3D model' : 'Open 3D model'}><Box size={15} /><span>3D MODEL</span></button>
        <div className="export-wrap"><button className="export-trigger" onClick={() => { setExportOpen(!exportOpen); setMenuOpen(false); }} aria-expanded={exportOpen} title="Export presentation"><Download size={15} /><span>EXPORT</span><ChevronDown size={13} /></button>
          {exportOpen && <div className="export-menu" role="menu" aria-label="Export presentation"><button role="menuitem" onClick={() => runExport('pdf')} disabled={Boolean(busyExport)}><FileDown size={15} /><span><b>{busyExport === 'pdf' ? 'PREPARING PDF…' : 'EXPORT PDF'}</b><small>Seven captured 3D scenes</small></span></button><button role="menuitem" onClick={() => runExport('pptx')} disabled={Boolean(busyExport)}><FileDown size={15} /><span><b>{busyExport === 'pptx' ? 'PREPARING PPTX…' : 'EXPORT POWERPOINT'}</b><small>Seven static WebGL slides</small></span></button><button role="menuitem" onClick={() => runExport('offline')} disabled={Boolean(busyExport)}><Download size={15} /><span><b>{busyExport === 'offline' ? 'PREPARING ZIP…' : 'DOWNLOAD OFFLINE'}</b><small>Self-contained production build</small></span></button>{exportError && <p role="alert">{exportError}</p>}</div>}
        </div>
        <button className="icon-action fullscreen-toggle" onClick={toggleFullscreen} aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}><Expand size={15} /></button>
      </div>
    </header>

    <main className={`spatial-viewport ${mode === 'free' && !overview ? 'can-pan' : ''}`} aria-label="Spatial VOXERA presentation canvas" onDoubleClick={(event) => { if (event.target === event.currentTarget) showOverview(); }}>
      <div className="ocean-canvas-layer" aria-label="Continuous underwater CRM world">
        <Suspense fallback={<div className="webgl-fallback ocean-loading">Preparing the ocean world…</div>}>
          <OceanWorldCanvas active={active} entered={entered} selected={selectedWorldNode?.scene === active ? selectedWorldNode.node.id : null} models={oceanModels} motionEnabled={!motionPaused && !prefersReducedMotion} onSelect={(scene, node) => setSelectedWorldNode({ scene, node })} actionsRef={oceanCameraActions} />
        </Suspense>
      </div>
      <div className="spatial-world" style={worldStyle}>
        <svg className="world-path" viewBox={`0 0 ${worldWidth} ${worldHeight}`} aria-hidden="true">
          <path d={geometry.boxes.slice(0, sceneNames.length).map((box, index) => `${index === 0 ? 'M' : 'L'} ${box.x + box.width / 2} ${box.y + box.height / 2}`).join(' ')} />
        </svg>
        {geometry.boxes.map((box, index) => <section className={`zone ${active === index ? 'active' : ''} ${index === 0 ? 'cover-zone' : ''}`} id={`zone-${index}`} key={index} aria-label={`Zone ${String(index).padStart(2, '0')}: ${sceneNames[index]}`} style={{ left: box.x, top: box.y, width: box.width, height: box.height }}>
          <div className="zone-frame"><div className="zone-head"><span><i />{zoneKickers[index]}</span><b>{String(index).padStart(2, '0')} <small>/ {String(sceneNames.length - 1).padStart(2, '0')}</small></b></div><div className="zone-scroll" key={index}><ZoneContent index={index} onBegin={() => { setEntered(true); goTo(1); }} interactive={active === index && !overview} selectedNode={selectedWorldNode?.scene === active ? selectedWorldNode.node : null} cameraActions={oceanCameraActions} /></div><div className="zone-foot"><span>VOXERA / CRM SYSTEM & OPERATIONS</span><span>{String(index).padStart(2, '0')} — {sceneNames[index].toUpperCase()}</span></div></div>
        </section>)}
      </div>
      {overview && <button className="overview-dismiss" onClick={focusCurrent}><span>OVERVIEW</span><b>Select a zone from the map or scene menu.</b><small>Return to focused presentation</small><X size={14} /></button>}
      {modelOpen && <SpatialModel scene={active} onClose={() => setModelOpen(false)} motionEnabled={!motionPaused && !prefersReducedMotion} />}
    </main>

    <MiniMap active={active} onSelect={goTo} />
    <div className="presentation-controls" aria-label="Presentation controls">
      <button onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Previous zone"><ArrowLeft size={16} /></button>
      <span><b>{String(active).padStart(2, '0')}</b><i>/</i>{String(sceneNames.length - 1).padStart(2, '0')}</span>
      <button onClick={() => goTo(active + 1)} disabled={active === sceneNames.length - 1} aria-label="Next zone"><ArrowRight size={16} /></button>
    </div>
    <div className="camera-controls" aria-label="Camera controls"><button onClick={() => zoomBy(0.84)} aria-label="Zoom out"><Minus size={14} /></button><button onClick={showOverview} aria-label="Show overview"><Map size={14} /></button><button onClick={() => zoomBy(1.18)} aria-label="Zoom in"><Plus size={14} /></button></div>
    {mode === 'free' && !overview && <div className="pan-hint"><MousePointer2 size={12} />Drag the open canvas to pan</div>}
    <div className="progress-line"><span style={{ width: `${((active + 1) / sceneNames.length) * 100}%` }} /></div>

    {!entered && <section className="landing-screen" aria-label="VOXERA ocean experience">
      <Brand />
      <div className="landing-copy"><p>THE LIVING OCEAN / CAMPUS CRM BLUEPRINT</p><h1>One campus.<br /><em>Endless currents.</em></h1><span>Explore a connected learning community beneath the surface.</span>
        <button className="landing-explore" onClick={() => { setEntered(true); setSelectedWorldNode(null); goTo(0); }}>EXPLORE VOXERA <ArrowDown size={16} /></button>
      </div>
      <div className="landing-marker"><span>01</span><i /><b>DESCEND INTO THE CAMPUS NETWORK</b></div>
      <div className="landing-bottom"><span>VOXERA / THE FUTURE OF INTELLIGENT CAMPUS</span><span>SCROLL TO DIVE ↓</span></div>
    </section>}

          {menuOpen && <div className="scene-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setMenuOpen(false); }}><div className="scene-dialog" role="dialog" aria-modal="true" aria-labelledby="scene-menu-title"><div className="dialog-head"><div><small>VOXERA / PRESENTATION INDEX</small><h2 id="scene-menu-title">Move through<br /><em>the system.</em></h2></div><button onClick={() => setMenuOpen(false)} aria-label="Close scene menu"><X size={18} /></button></div>{sceneNames.map((name, index) => <button className={`scene-menu-row ${active === index ? 'active' : ''}`} key={name} onClick={() => goTo(index)}><span>{String(index).padStart(2, '0')}</span><b>{name}</b><ArrowRight size={14} /></button>)}<p>Arrow keys · Space · mouse wheel · minimap</p></div></div>}
  </div>;
}

export default App;
