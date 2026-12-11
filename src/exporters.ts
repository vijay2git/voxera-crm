import type PptxGenJS from 'pptxgenjs';
import { automations, cadence, dashboardCaveat, dashboardViews, domains, implementationFlow, kpis, learnerJourney, ownership, pilotCriteria, platformCaveat, relatedRecords, rollout, skillDemand, tutorJourney, tutorReengagement } from './content';

const NAVY = '#06122E';
const BLUE = '#0A2D70';
const YELLOW = '#E3F33E';
const PAPER = '#F4F6EF';
const MUTED = '#A6B6D1';
const LINE = '#30405C';

async function logoAsPng(): Promise<string | undefined> {
  if (typeof document === 'undefined') return undefined;
  try {
    const response = await fetch(new URL('voxera-logo.svg', document.baseURI));
    if (!response.ok) return undefined;
    const svg = await response.text();
    const image = new Image();
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    try {
      await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error('Logo could not be loaded.')); image.src = url; });
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 144;
      const context = canvas.getContext('2d');
      if (!context) return undefined;
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/png');
    } finally { URL.revokeObjectURL(url); }
  } catch { return undefined; }
}

type PdfDoc = import('jspdf').jsPDF;
function pdfColor(doc: PdfDoc, color: string, target: 'text' | 'fill' | 'draw') {
  const rgb = color.slice(1).match(/.{2}/g)!.map((value) => parseInt(value, 16));
  if (target === 'text') doc.setTextColor(rgb[0], rgb[1], rgb[2]);
  if (target === 'fill') doc.setFillColor(rgb[0], rgb[1], rgb[2]);
  if (target === 'draw') doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
}
function pdfBox(doc: PdfDoc, x: number, y: number, w: number, h: number, fill: string, line = fill, radius = 0) {
  pdfColor(doc, fill, 'fill'); pdfColor(doc, line, 'draw');
  doc.setLineWidth(0.25);
  doc.roundedRect(x, y, w, h, radius, radius, 'FD');
}
function pdfText(doc: PdfDoc, text: string, x: number, y: number, width: number, size = 9, color = PAPER, options: { bold?: boolean; leading?: number; maxLines?: number } = {}) {
  pdfColor(doc, color, 'text');
  doc.setFont('helvetica', options.bold ? 'bold' : 'normal');
  doc.setFontSize(size);
  const lines = doc.splitTextToSize(text, width).slice(0, options.maxLines ?? 20);
  doc.text(lines, x, y, { lineHeightFactor: options.leading ?? 1.18 });
  return y + lines.length * size * 0.3528 * (options.leading ?? 1.18);
}
function pdfPageBase(doc: PdfDoc, kicker: string, number: string, title: string, subtitle?: string) {
  pdfColor(doc, NAVY, 'fill'); doc.rect(0, 0, 297, 210, 'F');
  pdfColor(doc, YELLOW, 'fill'); doc.rect(14, 13, 1.3, 8, 'F');
  pdfText(doc, `VOXERA / CRM SYSTEM & OPERATIONS   ${number} / 07`, 19, 18, 220, 7.2, MUTED, { bold: true });
  pdfText(doc, kicker.toUpperCase(), 15, 34, 260, 7, YELLOW, { bold: true });
  pdfText(doc, title, 15, 46, 267, 23, PAPER, { bold: true, leading: 1.05 });
  if (subtitle) pdfText(doc, subtitle, 15, 57, 267, 8.3, MUTED, { leading: 1.18, maxLines: 2 });
  pdfColor(doc, LINE, 'draw'); doc.setLineWidth(0.35); doc.line(15, 199, 282, 199);
  pdfText(doc, 'TRUSTED RECORDS  ·  TRANSPARENT RULES  ·  CLEAR OWNERSHIP', 15, 205, 220, 6.2, MUTED, { bold: true });
  pdfText(doc, 'VOXERA', 258, 205, 25, 6.2, YELLOW, { bold: true });
}

function drawFoundationPdf(doc: PdfDoc) {
  pdfPageBase(doc, '01 / Platform foundation', '02', 'One student. A complete learning profile.', 'Five connected dimensions share one student master record.');
  const x0 = 15; const cardY = 68; const gap = 3; const cardW = 50.4;
  domains.forEach((item, index) => {
    const x = x0 + index * (cardW + gap);
    pdfBox(doc, x, cardY, cardW, 47, '#0B1D3D', LINE, 1.2);
    pdfText(doc, `0${index + 1} / DOMAIN`, x + 3, cardY + 8, cardW - 6, 6.2, item.color, { bold: true });
    pdfText(doc, item.name, x + 3, cardY + 18, cardW - 6, 9.1, PAPER, { bold: true });
    pdfText(doc, item.fields.join(' · '), x + 3, cardY + 25, cardW - 6, 6.8, MUTED, { leading: 1.12, maxLines: 4 });
  });
  pdfText(doc, 'HOW THE DATA MODEL WORKS', 15, 127, 200, 7.2, YELLOW, { bold: true });
  const rows = relatedRecords;
  rows.forEach((row, index) => {
    const y = 132 + index * 12.5;
    if (index % 2 === 0) pdfBox(doc, 15, y - 4, 267, 11.4, '#0B1D3D', '#0B1D3D', 0.6);
    pdfText(doc, row.name, 18, y + 2, 43, 7.3, PAPER, { bold: true });
    pdfText(doc, row.fields, 64, y + 2, 114, 6.8, MUTED);
    pdfText(doc, row.purpose, 183, y + 2, 95, 6.4, PAPER);
  });
  pdfBox(doc, 15, 184, 267, 11, '#132950', '#132950', 1);
  pdfText(doc, 'CORE RULE', 19, 191, 24, 6.6, YELLOW, { bold: true });
  pdfText(doc, 'Keep the student as the master record. Sessions, skills and feedback are linked activity records, not duplicate student profiles.', 46, 191, 232, 6.6, PAPER, { bold: true });
}

function drawJourneyPdf(doc: PdfDoc) {
  pdfPageBase(doc, '02 / Participation journeys', '03', 'Two pipelines. One shared community.', 'Learners create demand; tutors make knowledge available. The CRM joins both paths at matching and session delivery.');
  const columns = [15, 151]; const w = 131;
  const journeyGroups = [{ label: 'LEARNER JOURNEY', data: learnerJourney }, { label: 'TUTOR JOURNEY', data: tutorJourney }];
  journeyGroups.forEach((group, col) => {
    const x = columns[col];
    pdfBox(doc, x, 70, w, 8, col === 0 ? '#2B3515' : '#142B50', col === 0 ? '#2B3515' : '#142B50', 1);
    pdfText(doc, group.label, x + 4, 75.5, w - 8, 7.1, col === 0 ? YELLOW : '#A9C5FF', { bold: true });
    group.data.forEach((step, index) => {
      const y = 83 + index * 20.8;
      pdfColor(doc, LINE, 'draw'); doc.setLineWidth(0.3); doc.line(x, y + 15, x + w, y + 15);
      pdfText(doc, `${String(index + 1).padStart(2, '0')}  ${step.label}`, x + 1, y + 5, 43, 7.2, YELLOW, { bold: true });
      pdfText(doc, step.title, x + 45, y + 5, 83, 7.3, PAPER, { bold: true });
      const detail = `${step.crm}${step.condition ? ` Condition: ${step.condition}.` : ''}`;
      pdfText(doc, detail, x + 45, y + 10, 83, 6.25, MUTED, { maxLines: 2, leading: 1.1 });
    });
  });
  pdfBox(doc, 15, 190, 267, 7, '#15284A', '#15284A', 1);
  pdfText(doc, `RETURN / CONTRIBUTION: after 3+ completed learner sessions, invite an application. Tutor recognition: 5+ completed sessions and ≥4.5/5. Re-engage after 30+ inactive days: ${tutorReengagement.action}`, 19, 195, 259, 6.4, PAPER, { maxLines: 2 });
}

function drawAutomationPdf(doc: PdfDoc) {
  pdfPageBase(doc, '03 / Workflow automation', '04', 'Small triggers. Useful actions.', 'Event-driven workflows reduce repetitive coordination while human review remains in place for decisions that need judgement.');
  const w = 130; const h = 56; const xs = [15, 152]; const ys = [70, 130];
  automations.forEach((item, index) => {
    const x = xs[index % 2]; const y = ys[Math.floor(index / 2)];
    pdfBox(doc, x, y, w, h, '#0B1D3D', LINE, 1.3);
    pdfText(doc, `0${index + 1} / ${item.title}`, x + 4, y + 8, w - 8, 7.2, YELLOW, { bold: true });
    pdfText(doc, `TRIGGER  ${item.trigger}`, x + 4, y + 16, w - 8, 6.3, PAPER, { leading: 1.1 });
    pdfText(doc, `CONDITION  ${item.condition}`, x + 4, y + 27, w - 8, 6.1, MUTED, { leading: 1.1 });
    pdfText(doc, `ACTION  ${item.action}`, x + 4, y + 38, w - 8, 6.1, PAPER, { leading: 1.1, maxLines: 3 });
  });
  pdfBox(doc, 15, 189, 267, 8, '#172E50', '#172E50', 1);
  pdfText(doc, 'HUMAN APPROVAL GATE', 19, 194.7, 51, 6.4, YELLOW, { bold: true });
  pdfText(doc, 'The club team verifies tutor capability before a profile is published. Automation routes applications; it never approves tutors.', 74, 194.7, 203, 6.25, PAPER, { bold: true });
  pdfText(doc, 'Reminders use confirmed booking records; messages include details and a next step. Coordinators can correct records, pause messages and resolve exceptions.', 15, 182, 267, 5.9, MUTED, { maxLines: 2 });
}

function drawAnalyticsPdf(doc: PdfDoc) {
  pdfPageBase(doc, '04 / Performance intelligence', '05', 'Turn platform activity into decisions.', 'Use the CRM to understand match speed, tutor coverage and session health without presenting example values as live results.');
  const signals = ['MATCH SPEED  /  Request → confirmed booking', 'TUTOR COVERAGE  /  Verified supply vs. demand', 'SESSION HEALTH  /  Completion, cancellations, no-shows'];
  signals.forEach((signal, index) => pdfText(doc, signal, 15 + index * 89, 69, 84, 6.8, index === 0 ? YELLOW : PAPER, { bold: true, maxLines: 2 }));
  pdfBox(doc, 15, 76, 112, 107, '#0B1D3D', LINE, 1.2);
  pdfText(doc, 'SKILL REQUEST VOLUME', 20, 85, 100, 7, PAPER, { bold: true });
  pdfText(doc, dashboardCaveat, 20, 91, 101, 5.9, YELLOW, { bold: true });
  skillDemand.forEach((item, index) => {
    const y = 107 + index * 17;
    pdfText(doc, item.name, 20, y, 27, 6.4, MUTED);
    pdfBox(doc, 49, y - 4, 58, 5, '#182C4C', '#182C4C', 0.7);
    pdfBox(doc, 49, y - 4, 58 * item.value / 100, 5, index === 0 ? YELLOW : '#5573A1', index === 0 ? YELLOW : '#5573A1', 0.7);
    pdfText(doc, String(item.value), 111, y, 12, 6.4, PAPER, { bold: true });
  });
  pdfText(doc, 'OVERVIEW · SKILL HEALTH · EXPERIENCE · CAMPUS REACH', 20, 174, 102, 5.8, MUTED, { bold: true });
  pdfText(doc, 'DASHBOARD VIEWS', 138, 82, 139, 7, YELLOW, { bold: true });
  dashboardViews.forEach((item, index) => pdfText(doc, `${item.label}: ${item.description}`, 138, 89 + index * 10, 142, 6.3, PAPER, { maxLines: 2 }));
  pdfText(doc, 'CORE KPI DEFINITIONS', 138, 133, 139, 7, YELLOW, { bold: true });
  kpis.forEach((item, index) => pdfText(doc, `${item.name}: ${item.definition} ${item.decision}`, 138, 140 + index * 9.3, 142, 5.7, MUTED, { maxLines: 2, leading: 1.06 }));
  pdfText(doc, 'Filters: semester · department · skill · role. No operational dataset was supplied; no KPI result is fabricated.', 15, 191, 267, 6.2, PAPER, { bold: true });
}

function drawImplementationPdf(doc: PdfDoc) {
  pdfPageBase(doc, '05 / Implementation plan', '06', 'Build in stages. Validate before launch.', platformCaveat);
  const x0 = 15; const stepW = 50.4; const gap = 3;
  implementationFlow.forEach((item, index) => {
    const x = x0 + index * (stepW + gap);
    pdfBox(doc, x, 70, stepW, 24, '#0B1D3D', LINE, 1);
    pdfText(doc, item.name, x + 3, 79, stepW - 6, 7.3, YELLOW, { bold: true });
    pdfText(doc, item.description, x + 3, 86, stepW - 6, 6.2, MUTED, { maxLines: 2 });
    if (index < implementationFlow.length - 1) pdfText(doc, '→', x + stepW + 0.5, 83, 4, 10, YELLOW, { bold: true });
  });
  pdfText(doc, 'DATA MOVES FORWARD  ·  EXCEPTIONS ARE REVIEWED BY THE TEAM', 15, 101, 265, 6.5, MUTED, { bold: true });
  rollout.forEach((item, index) => {
    const x = 15 + index * (stepW + gap);
    pdfBox(doc, x, 108, stepW, 34, index === 3 ? '#273219' : '#0B1D3D', index === 3 ? '#5E672A' : LINE, 1);
    pdfText(doc, `${item.number} / ${item.name}`, x + 3, 116, stepW - 6, 7, index === 3 ? YELLOW : PAPER, { bold: true });
    pdfText(doc, item.description, x + 3, 123, stepW - 6, 6.1, MUTED, { maxLines: 4, leading: 1.08 });
  });
  pdfText(doc, 'PILOT ACCEPTANCE / 15–20 STUDENTS', 15, 153, 260, 7, YELLOW, { bold: true });
  pilotCriteria.forEach((item, index) => {
    const x = 15 + (index % 2) * 137; const y = 163 + Math.floor(index / 2) * 13;
    pdfText(doc, `0${index + 1}`, x, y, 9, 6.4, YELLOW, { bold: true });
    pdfText(doc, item, x + 12, y, 123, 6.2, PAPER, { maxLines: 2 });
  });
  pdfBox(doc, 15, 190, 267, 7, '#172E50', '#172E50', 1);
  pdfText(doc, 'Airtable is an option to evaluate, not a confirmed platform. Confirm implementation and deployment details with the Voxera team.', 19, 195, 259, 6.3, PAPER, { bold: true });
}

function drawGovernancePdf(doc: PdfDoc) {
  pdfPageBase(doc, '06 / Governance & operations', '07', 'Clear ownership keeps the CRM trustworthy.', 'Assign an owner to each critical process and keep records current through a predictable operating rhythm.');
  pdfText(doc, 'WORK AREA', 16, 71, 46, 6.2, YELLOW, { bold: true });
  pdfText(doc, 'OWNER', 80, 71, 58, 6.2, YELLOW, { bold: true });
  pdfText(doc, 'RESPONSIBILITY', 149, 71, 120, 6.2, YELLOW, { bold: true });
  ownership.forEach((item, index) => {
    const y = 77 + index * 16;
    if (index % 2 === 0) pdfBox(doc, 15, y - 5, 267, 14, '#0B1D3D', '#0B1D3D', 0.7);
    pdfText(doc, item.area, 17, y + 3, 58, 6.8, PAPER, { bold: true });
    pdfText(doc, item.owner, 80, y + 3, 64, 6.4, MUTED);
    pdfText(doc, item.responsibility, 149, y + 3, 127, 6.4, PAPER, { maxLines: 2 });
  });
  pdfText(doc, 'REVIEW RHYTHM', 15, 165, 100, 7, YELLOW, { bold: true });
  cadence.forEach((item, index) => {
    const x = 15 + index * 89; pdfBox(doc, x, 171, 84, 22, '#0B1D3D', LINE, 1);
    pdfText(doc, item.period, x + 3, 178, 78, 6.5, PAPER, { bold: true });
    pdfText(doc, item.focus, x + 3, 184, 78, 5.8, MUTED, { maxLines: 2 });
  });
}

function drawCoverPdf(doc: PdfDoc, logo?: string) {
  pdfColor(doc, NAVY, 'fill'); doc.rect(0, 0, 297, 210, 'F');
  if (logo) doc.addImage(logo, 'PNG', 15, 12, 51, 12.24);
  else { pdfText(doc, 'VOXERA', 16, 22, 54, 12, PAPER, { bold: true }); }
  pdfColor(doc, LINE, 'draw'); doc.setLineWidth(0.3);
  for (let i = 0; i < 7; i++) doc.line(15, 38 + i * 23, 145, 38 + i * 23);
  pdfText(doc, 'CRM SYSTEM BLUEPRINT', 16, 52, 119, 7.4, YELLOW, { bold: true });
  pdfText(doc, 'A campus that\nteaches itself.', 15, 83, 135, 29, PAPER, { bold: true, leading: 1.06 });
  pdfText(doc, 'A peer-to-peer skill-sharing platform. Students can take part as learners, tutors or both through one connected campus community.', 16, 127, 117, 10, MUTED, { leading: 1.3 });
  pdfText(doc, 'PREPARED BY VIJAYARAGHAVAN', 16, 171, 130, 7.3, PAPER, { bold: true });
  pdfText(doc, 'MEMBER, ANALYTICS TEAM', 16, 179, 130, 6.8, MUTED, { bold: true });
  const centerX = 223; const centerY = 108;
  pdfColor(doc, YELLOW, 'draw'); doc.setLineWidth(0.35); doc.circle(centerX, centerY, 54, 'S'); doc.circle(centerX, centerY, 37, 'S');
  domains.forEach((domain, index) => {
    const angle = (-Math.PI / 2) + (Math.PI * 2 * index / domains.length);
    const x = centerX + Math.cos(angle) * 48; const y = centerY + Math.sin(angle) * 48;
    pdfColor(doc, YELLOW, 'draw'); doc.line(centerX, centerY, x, y);
    pdfColor(doc, YELLOW, 'fill'); doc.circle(x, y, 1.3, 'F');
    pdfBox(doc, x - 19, y - 5, 38, 9, BLUE, BLUE, 1);
    pdfText(doc, domain.name, x - 17, y + 0.5, 34, 5.8, PAPER, { bold: true });
  });
  pdfColor(doc, BLUE, 'fill'); pdfColor(doc, YELLOW, 'draw'); doc.circle(centerX, centerY, 16, 'FD');
  pdfText(doc, 'ONE\nSTUDENT', centerX - 11, centerY - 1, 22, 7.2, PAPER, { bold: true, leading: 1.1 });
  pdfText(doc, 'ONE STUDENT RECORD  ·  FIVE CONNECTED DATA DOMAINS', 169, 180, 111, 6.2, YELLOW, { bold: true });
  pdfText(doc, 'VISUAL OPERATING GUIDE / PEER LEARNING · VERIFIED TEACHING · COMMUNITY OUTCOMES', 16, 201, 261, 6.2, MUTED, { bold: true });
}

function pngAspectRatio(dataUrl: string) {
  const header = atob(dataUrl.slice(dataUrl.indexOf(',') + 1, dataUrl.indexOf(',') + 45));
  const bytes = Uint8Array.from(header, (char) => char.charCodeAt(0));
  const read = (offset: number) => bytes[offset] * 0x1000000 + bytes[offset + 1] * 0x10000 + bytes[offset + 2] * 0x100 + bytes[offset + 3];
  const width = read(16); const height = read(20);
  if (!width || !height) throw new Error('A captured 3D slide has invalid image dimensions.');
  return width / height;
}

export async function exportPdf(sceneImages?: string[]) {
  const { default: jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
  if (sceneImages?.length === 7) {
    doc.setProperties({ title: 'VOXERA CRM - 3D scene captures', subject: 'Seven static captures of interactive WebGL scenes', author: 'Voxera Analytics Team', creator: 'VOXERA CRM Presentation' });
    sceneImages.forEach((image, index) => {
      if (index > 0) doc.addPage();
      pdfColor(doc, NAVY, 'fill'); doc.rect(0, 0, 297, 210, 'F');
      const ratio = pngAspectRatio(image); let width = 297; let height = width / ratio;
      if (height > 210) { height = 210; width = height * ratio; }
      doc.addImage(image, 'PNG', (297 - width) / 2, (210 - height) / 2, width, height, undefined, 'FAST');
    });
    doc.save('voxera-crm-blueprint.pdf');
    return;
  }
  const logo = await logoAsPng();
  doc.setProperties({ title: 'VOXERA CRM System Blueprint', subject: 'Spatial CRM presentation', author: 'Voxera Analytics Team', creator: 'VOXERA CRM Presentation' });
  drawCoverPdf(doc, logo);
  doc.addPage(); drawFoundationPdf(doc);
  doc.addPage(); drawJourneyPdf(doc);
  doc.addPage(); drawAutomationPdf(doc);
  doc.addPage(); drawAnalyticsPdf(doc);
  doc.addPage(); drawImplementationPdf(doc);
  doc.addPage(); drawGovernancePdf(doc);
  doc.save('voxera-crm-blueprint.pdf');
}

type PptxSlide = PptxGenJS.Slide;
function pptText(slide: PptxSlide, text: string, x: number, y: number, w: number, h: number, size: number, color = PAPER, bold = false, fontFace = 'Aptos') {
  slide.addText(text, { x, y, w, h, fontFace, fontSize: size, color: color.replace('#', ''), bold, breakLine: false, margin: 0, valign: 'middle', paraSpaceAfter: 0, fit: 'shrink', charSpacing: 0.1 });
}
function pptBox(slide: PptxSlide, x: number, y: number, w: number, h: number, fill: string, line = fill, radius = false) {
  slide.addShape(radius ? 'roundRect' : 'rect', { x, y, w, h, rectRadius: 0.06, fill: { color: fill.replace('#', '') }, line: { color: line.replace('#', ''), width: 0.6 } });
}
function pptBase(slide: PptxSlide, kicker: string, number: string, title: string, subtitle?: string) {
  slide.background = { color: NAVY.slice(1) };
  pptBox(slide, 0.65, 0.56, 0.025, 0.2, YELLOW);
  pptText(slide, `VOXERA / CRM SYSTEM & OPERATIONS   ${number} / 07`, 0.75, 0.54, 5.5, 0.2, 8, MUTED, true);
  pptText(slide, kicker.toUpperCase(), 0.66, 0.97, 9, 0.2, 8, YELLOW, true);
  pptText(slide, title, 0.65, 1.2, 12, 0.52, 25, PAPER, true, 'Aptos Display');
  if (subtitle) pptText(slide, subtitle, 0.67, 1.77, 11.9, 0.4, 9, MUTED);
  slide.addShape('line', { x: 0.65, y: 7.08, w: 12.03, h: 0, line: { color: LINE.slice(1), width: 0.6 } });
  pptText(slide, 'TRUSTED RECORDS  ·  TRANSPARENT RULES  ·  CLEAR OWNERSHIP', 0.65, 7.15, 7, 0.15, 6.5, MUTED, true);
  pptText(slide, 'VOXERA', 11.95, 7.15, 0.75, 0.15, 7, YELLOW, true);
}

function pptJourneySlide(slide: PptxSlide, label: string, data: typeof learnerJourney, x: number, tone: string) {
  const w = 5.95;
  pptBox(slide, x, 2.38, w, 0.34, tone, tone, true);
  pptText(slide, label, x + 0.13, 2.44, w - 0.26, 0.18, 10, YELLOW, true);
  data.forEach((step, index) => {
    const y = 2.83 + index * 0.77;
    pptText(slide, `${String(index + 1).padStart(2, '0')}   ${step.label}`, x + 0.05, y, 1.35, 0.2, 9, YELLOW, true);
    pptText(slide, step.title, x + 1.46, y, 4.3, 0.2, 9, PAPER, true);
    pptText(slide, `${step.crm}${step.condition ? ` Condition: ${step.condition}.` : ''}`, x + 1.46, y + 0.24, 4.35, 0.45, 7.2, MUTED);
  });
}

function createPresentationPptx(PptxGenJS: typeof import('pptxgenjs').default, logo?: string) {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'Voxera Analytics Team';
  pptx.subject = 'VOXERA CRM System Blueprint';
  pptx.title = 'A campus that teaches itself';
  pptx.company = 'VOXERA';
  pptx.theme = { headFontFace: 'Aptos Display', bodyFontFace: 'Aptos' };

  // Cover
  {
    const slide = pptx.addSlide(); slide.background = { color: NAVY.slice(1) };
    if (logo) slide.addImage({ data: logo, x: 0.72, y: 0.48, w: 2.4, h: 0.58 });
    else pptText(slide, 'VOXERA', 0.7, 0.58, 2.4, 0.3, 20, PAPER, true);
    pptText(slide, 'CRM SYSTEM BLUEPRINT', 0.72, 1.55, 4.9, 0.25, 10, YELLOW, true);
    pptText(slide, 'A campus that\nteaches itself.', 0.7, 2.0, 5.5, 1.45, 32, PAPER, true, 'Aptos Display');
    pptText(slide, 'A peer-to-peer skill-sharing platform where students learn, teach or do both through one connected campus community.', 0.73, 3.85, 4.6, 0.82, 13, MUTED);
    pptText(slide, 'PREPARED BY VIJAYARAGHAVAN', 0.73, 5.45, 4.5, 0.25, 10, PAPER, true);
    pptText(slide, 'MEMBER, ANALYTICS TEAM', 0.73, 5.78, 4.5, 0.22, 9, MUTED, true);
    const cx = 9.55; const cy = 3.45; const radius = 1.73;
    slide.addShape('ellipse', { x: cx - 2.15, y: cy - 2.15, w: 4.3, h: 4.3, line: { color: LINE.slice(1), width: 0.8 }, fill: { color: NAVY.slice(1), transparency: 100 } });
    domains.forEach((item, index) => {
      const angle = -Math.PI / 2 + 2 * Math.PI * index / domains.length;
      const x = cx + Math.cos(angle) * radius; const y = cy + Math.sin(angle) * radius;
      slide.addShape('line', { x: cx, y: cy, w: x - cx, h: y - cy, line: { color: YELLOW.slice(1), transparency: 25, width: 1 } });
      pptBox(slide, x - 0.82, y - 0.19, 1.64, 0.38, BLUE, BLUE, true);
      pptText(slide, item.name, x - 0.76, y - 0.13, 1.52, 0.23, 7.4, PAPER, true);
    });
    slide.addShape('ellipse', { x: cx - 0.62, y: cy - 0.62, w: 1.24, h: 1.24, fill: { color: BLUE.slice(1) }, line: { color: YELLOW.slice(1), width: 1.2 } });
    pptText(slide, 'ONE\nSTUDENT', cx - 0.48, cy - 0.21, 0.96, 0.5, 12, PAPER, true);
    pptText(slide, 'ONE STUDENT RECORD  ·  FIVE CONNECTED DATA DOMAINS', 6.5, 6.25, 5.85, 0.25, 8, YELLOW, true);
  }
  // Foundation
  {
    const slide = pptx.addSlide(); pptBase(slide, '01 / Platform foundation', '02', 'One student. A complete learning profile.', 'Five connected dimensions share one student master record.');
    domains.forEach((item, index) => {
      const x = 0.66 + index * 2.48;
      pptBox(slide, x, 2.35, 2.3, 1.18, '#0B1D3D', LINE, true);
      pptText(slide, `0${index + 1} / DOMAIN`, x + 0.13, 2.53, 2.04, 0.16, 7, item.color, true);
      pptText(slide, item.name, x + 0.13, 2.77, 2.04, 0.23, 10, PAPER, true);
      pptText(slide, item.fields.join(' · '), x + 0.13, 3.08, 2.04, 0.34, 7.4, MUTED);
    });
    pptText(slide, 'HOW THE DATA MODEL WORKS', 0.68, 3.85, 4, 0.2, 8, YELLOW, true);
    relatedRecords.forEach((row, index) => {
      const y = 4.17 + index * 0.48;
      if (index % 2 === 0) pptBox(slide, 0.66, y - 0.05, 12.02, 0.43, '#0B1D3D', '#0B1D3D', true);
      pptText(slide, row.name, 0.83, y + 0.05, 1.55, 0.2, 8, PAPER, true);
      pptText(slide, row.fields, 2.47, y + 0.05, 4.55, 0.2, 7, MUTED);
      pptText(slide, row.purpose, 7.3, y + 0.05, 5.2, 0.2, 7, PAPER);
    });
    pptBox(slide, 0.66, 6.28, 12.02, 0.46, '#172E50', '#172E50', true);
    pptText(slide, 'CORE RULE', 0.83, 6.41, 1.1, 0.17, 7.3, YELLOW, true);
    pptText(slide, 'Keep the student as the master record. Sessions, skills and feedback are linked activity records, not duplicate student profiles.', 2, 6.37, 10.4, 0.22, 7.5, PAPER, true);
  }
  // Journeys
  {
    const slide = pptx.addSlide(); pptBase(slide, '02 / Participation journeys', '03', 'Two pipelines. One shared community.', 'Learners create demand; tutors make knowledge available. The CRM brings both paths together at matching and session delivery.');
    pptJourneySlide(slide, 'LEARNER JOURNEY', learnerJourney, 0.67, '#273219');
    pptJourneySlide(slide, 'TUTOR JOURNEY', tutorJourney, 6.78, '#142B50');
    pptBox(slide, 0.67, 6.78, 12, 0.22, '#172E50', '#172E50', true);
    pptText(slide, `RETURN / CONTRIBUTION: invite after 3+ completed sessions. Tutor recognition: 5+ sessions and ≥4.5/5. Re-engage after 30+ days without a hosted session to refresh availability or pause the listing.`, 0.82, 6.8, 11.72, 0.16, 6.8, PAPER, true);
  }
  // Automations
  {
    const slide = pptx.addSlide(); pptBase(slide, '03 / Workflow automation', '04', 'Small triggers. Useful actions.', 'Automate repeatable coordination and keep judgement human.');
    automations.forEach((item, index) => {
      const col = index % 2; const row = Math.floor(index / 2); const x = 0.67 + col * 6.15; const y = 2.35 + row * 2.05;
      pptBox(slide, x, y, 5.9, 1.86, '#0B1D3D', LINE, true);
      pptText(slide, `0${index + 1} / ${item.title}`, x + 0.18, y + 0.15, 5.5, 0.22, 9.2, YELLOW, true);
      pptText(slide, `TRIGGER  ${item.trigger}`, x + 0.18, y + 0.5, 5.5, 0.28, 7.6, PAPER, true);
      pptText(slide, `CONDITION  ${item.condition}`, x + 0.18, y + 0.83, 5.5, 0.31, 7.4, MUTED);
      pptText(slide, `ACTION  ${item.action}`, x + 0.18, y + 1.19, 5.5, 0.48, 7.4, PAPER);
    });
    pptBox(slide, 0.67, 6.57, 12, 0.43, '#172E50', '#172E50', true);
    pptText(slide, 'HUMAN APPROVAL GATE', 0.82, 6.7, 1.75, 0.17, 7.2, YELLOW, true);
    pptText(slide, 'The club team verifies tutor capability before publication. Reminders use confirmed bookings; coordinators can correct records, pause messages and resolve exceptions.', 2.72, 6.65, 9.75, 0.24, 7.2, PAPER);
  }
  // Analytics
  {
    const slide = pptx.addSlide(); pptBase(slide, '04 / Performance intelligence', '05', 'Turn platform activity into decisions.', 'Match speed · tutor coverage · session health. Metrics appear when trusted CRM records are connected.');
    pptBox(slide, 0.67, 2.35, 4.5, 3.98, '#0B1D3D', LINE, true);
    pptText(slide, 'ILLUSTRATIVE SKILL REQUEST VOLUME', 0.87, 2.58, 4.1, 0.2, 8, YELLOW, true);
    pptText(slide, 'NOT LIVE RESULTS', 0.87, 2.83, 4.1, 0.18, 7.2, MUTED, true);
    skillDemand.forEach((item, index) => {
      const y = 3.38 + index * 0.57;
      pptText(slide, item.name, 0.87, y, 1.35, 0.18, 8, PAPER);
      pptBox(slide, 2.22, y + 0.01, 2.1, 0.14, '#182C4C', '#182C4C', true);
      pptBox(slide, 2.22, y + 0.01, 2.1 * item.value / 100, 0.14, index === 0 ? YELLOW : '#5573A1', index === 0 ? YELLOW : '#5573A1', true);
      pptText(slide, String(item.value), 4.45, y - 0.01, 0.4, 0.19, 8, PAPER, true);
    });
    pptText(slide, 'FILTERS  ·  SEMESTER  ·  DEPARTMENT  ·  SKILL  ·  ROLE', 0.87, 5.87, 4.1, 0.22, 6.7, MUTED, true);
    pptText(slide, 'DASHBOARD VIEWS & KPI DEFINITIONS', 5.55, 2.46, 7.0, 0.24, 9, YELLOW, true);
    dashboardViews.forEach((item, index) => pptText(slide, `${item.label}: ${item.description}`, 5.55, 2.85 + index * 0.37, 6.95, 0.25, 7.5, PAPER));
    kpis.forEach((item, index) => pptText(slide, `${item.name}: ${item.definition} ${item.decision}`, 5.55, 4.53 + index * 0.42, 6.95, 0.35, 6.7, MUTED));
    pptText(slide, 'NO LIVE DATASET — definitions only. No completion rates, ratings, tutor counts, match times or conversion figures are fabricated.', 5.55, 6.63, 6.95, 0.31, 7.2, YELLOW, true);
  }
  // Implementation
  {
    const slide = pptx.addSlide(); pptBase(slide, '05 / Implementation plan', '06', 'Build in stages. Validate before launch.', 'Airtable is a practical starting option, not a confirmed platform decision. Confirm implementation details with the Voxera team before deployment.');
    implementationFlow.forEach((item, index) => {
      const x = 0.67 + index * 2.49;
      pptBox(slide, x, 2.38, 2.28, 0.8, '#0B1D3D', LINE, true);
      pptText(slide, item.name, x + 0.12, 2.54, 2.04, 0.19, 8.5, YELLOW, true);
      pptText(slide, item.description, x + 0.12, 2.8, 2.04, 0.23, 7.2, MUTED);
      if (index < implementationFlow.length - 1) pptText(slide, '→', x + 2.3, 2.64, 0.18, 0.2, 11, YELLOW, true);
    });
    pptText(slide, 'DATA MOVES FORWARD · EXCEPTIONS ARE REVIEWED BY THE TEAM', 0.68, 3.35, 12, 0.18, 7.5, MUTED, true);
    rollout.forEach((item, index) => {
      const x = 0.67 + index * 2.49;
      pptBox(slide, x, 3.75, 2.28, 1.28, index === 3 ? '#273219' : '#0B1D3D', index === 3 ? '#5E672A' : LINE, true);
      pptText(slide, `${item.number} / ${item.name}`, x + 0.12, 3.93, 2.04, 0.21, 8.5, index === 3 ? YELLOW : PAPER, true);
      pptText(slide, item.description, x + 0.12, 4.25, 2.04, 0.57, 7, MUTED);
    });
    pptText(slide, 'PILOT ACCEPTANCE / 15–20 STUDENTS', 0.67, 5.32, 6, 0.2, 8.5, YELLOW, true);
    pilotCriteria.forEach((item, index) => {
      const col = index % 2; const row = Math.floor(index / 2); const x = 0.67 + col * 6.12; const y = 5.68 + row * 0.46;
      pptText(slide, `0${index + 1}`, x, y, 0.25, 0.2, 7.8, YELLOW, true);
      pptText(slide, item, x + 0.36, y, 5.55, 0.31, 7.4, PAPER);
    });
  }
  // Governance
  {
    const slide = pptx.addSlide(); pptBase(slide, '06 / Governance & operations', '07', 'Clear ownership keeps the CRM trustworthy.', 'Assign process owners and review the system on a predictable cadence.');
    pptText(slide, 'WORK AREA', 0.74, 2.39, 1.6, 0.17, 7.2, YELLOW, true);
    pptText(slide, 'OWNER', 3.2, 2.39, 2.5, 0.17, 7.2, YELLOW, true);
    pptText(slide, 'RESPONSIBILITY', 6.3, 2.39, 6.0, 0.17, 7.2, YELLOW, true);
    ownership.forEach((item, index) => {
      const y = 2.7 + index * 0.52;
      if (index % 2 === 0) pptBox(slide, 0.67, y - 0.04, 12, 0.43, '#0B1D3D', '#0B1D3D', true);
      pptText(slide, item.area, 0.82, y + 0.05, 2.2, 0.19, 8, PAPER, true);
      pptText(slide, item.owner, 3.2, y + 0.05, 2.88, 0.19, 7.5, MUTED);
      pptText(slide, item.responsibility, 6.3, y + 0.05, 6.05, 0.25, 7.3, PAPER);
    });
    pptText(slide, 'REVIEW RHYTHM', 0.67, 5.48, 5, 0.2, 8.5, YELLOW, true);
    cadence.forEach((item, index) => {
      const x = 0.67 + index * 4.12;
      pptBox(slide, x, 5.83, 3.92, 0.92, '#0B1D3D', LINE, true);
      pptText(slide, item.period, x + 0.14, 5.99, 3.64, 0.2, 8, PAPER, true);
      pptText(slide, item.focus, x + 0.14, 6.28, 3.64, 0.35, 7, MUTED);
    });
    pptText(slide, 'SYSTEM PURPOSE  ·  Connect identity, learning demand, verified teaching capacity, session delivery and community outcomes.', 0.67, 6.82, 12, 0.18, 6.8, PAPER, true);
  }
  return pptx;
}

export async function exportPptx(sceneImages?: string[]) {
  const { default: PptxGenJS } = await import('pptxgenjs');
  if (sceneImages?.length === 7) {
    const pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE'; pptx.author = 'Voxera Analytics Team'; pptx.title = 'VOXERA CRM - 3D scene captures';
    sceneImages.forEach((image) => {
      const slide = pptx.addSlide(); slide.background = { color: NAVY.slice(1) };
      const ratio = pngAspectRatio(image); let width = 13.333; let height = width / ratio;
      if (height > 7.5) { height = 7.5; width = height * ratio; }
      slide.addImage({ data: image, x: (13.333 - width) / 2, y: (7.5 - height) / 2, w: width, h: height });
    });
    await pptx.writeFile({ fileName: 'voxera-crm-blueprint.pptx' });
    return;
  }
  const logo = await logoAsPng();
  const pptx = createPresentationPptx(PptxGenJS, logo);
  await pptx.writeFile({ fileName: 'voxera-crm-blueprint.pptx' });
}

export async function downloadOffline() {
  const response = await fetch(new URL('voxera-offline.zip', document.baseURI), { cache: 'no-store' });
  if (!response.ok) throw new Error('Build the production presentation first, then open its preview to download the offline ZIP.');
  const blob = await response.blob();
  if (!blob.size) throw new Error('The offline ZIP is empty. Rebuild the production presentation.');
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'voxera-offline-presentation.zip';
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
