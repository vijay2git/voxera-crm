# Project outcomes

## 1. Six-scene presentation and navigation
- Create exactly six full-screen narrative scenes: VOXERA vision; one student/five domains; learner and tutor journeys; automation engine; performance intelligence; implementation and governance.
- Implement scroll-based navigation, keyboard arrow navigation, a compact progress indicator, previous/next controls, and a scene navigation menu.
- Support desktop, tablet and mobile layouts; prevent horizontal overflow and overlapping text; keep presentation-scale readable type.
- Respect reduced-motion preferences and ensure motion supports the story without running everything simultaneously.

## 2. VOXERA brand and opening scene
- Use midnight navy #06122E, deep blue #0A2D70, electric yellow #E3F33E, white #F4F6EF and muted blue-grey #A6B6D1. Use yellow strategically for key information, active states, highlights and motion accents; do not substitute unrelated gradient palettes.
- The opening headline is “A campus that teaches itself.”, with “CRM SYSTEM BLUEPRINT”, the peer-to-peer skill-sharing concept, a central student identity connected to IDENTITY / ROLE / LEARNING / TEACHING / ENGAGEMENT, and the VOXERA brand signature.
- Credit “Prepared by Vijayaraghavan.” and “Member, Analytics Team.”

## 3. Unified student record and linked data
- Explain the unified student master record: Identity (name, student ID, institutional email, department, year); Role (learner, tutor or hybrid; changes update the same profile); Learning (requested skills, active learning tracks, sessions attended); Teaching (offered skills, verification status, weekly availability); Engagement (sessions completed, cancellations, no-shows, ratings).
- Show related records Student, Skill activity, Session and Feedback. State the rule: keep the student as master record; store sessions, skills and feedback as connected activity records, not duplicate student profiles.
- Visualize one central student node with five domains and connected data paths.

## 4. Learner and tutor participation journeys
- Show two distinct pathways that converge at matching/session: LEARNER: JOIN → REQUEST → MATCH → LEARN → RETURN; TUTOR: APPLY → VERIFY → PUBLISH → TEACH → GROW.
- Learner: register and create/update the unified profile; select a skill and check verified tutor availability; save the booking and send calendar details plus 24-hour and 2-hour reminders; confirm attendance, collect feedback and suggest the next learning step; after 3+ completed sessions invite the learner to consider applying as a beginner tutor.
- Tutor: submit a teaching application; club team checks the skill; publish profile after approval; track teaching hours, completion and ratings; recognition eligibility requires 5+ completed sessions and rating ≥4.5/5.
- If no session is hosted for 30+ days, send a check-in to refresh availability or pause the listing.

## 5. Event-driven automations and human approval
- Show all four systems: (01) ZERO-SUPPLY ALERT — trigger: 5+ learner requests for a skill with zero verified tutors; action: notify outreach with skill and department. (02) SESSION REMINDERS — trigger: confirmed booking approaching; action: email/WhatsApp reminders 24 and 2 hours before booking, with a reschedule route. (03) LEARNER → TUTOR — trigger: engaged learners with positive feedback; action: invite them to apply as beginner-level tutors, especially in high-demand skills. (04) SEMESTER CERTIFICATION — trigger: reporting period begins; action: compile verified sessions taught and skills completed for certificates and badges.
- Show an explicit HUMAN APPROVAL GATE. Club team verifies tutor capability; reminders are generated from confirmed booking records; messages contain relevant details and a clear next step; coordinators can correct records, pause messages and resolve exceptions.

## 6. Performance intelligence
- Show match speed, tutor coverage and session health, plus dashboard views OVERVIEW / SKILL HEALTH / EXPERIENCE / CAMPUS REACH and filters for semester, department, skill and role.
- Display illustrative skill request volumes only: Python 88, Design 66, Video editing 53, Data analytics 39. Label clearly “ILLUSTRATIVE SKILL REQUEST VOLUME — NOT LIVE RESULTS”; never present these values as live analytics.
- Explain KPIs: time to first match = average time from skill request to confirmed booking; supply-to-demand ratio = verified tutors compared with active requests, by skill; session completion rate = completed bookings compared with cancelled/no-show sessions; learner-to-tutor conversion = share of learners who later register as tutors; departmental penetration = active users grouped by department and year.

## 7. Implementation, governance and caveat
- Show the five rollout stages: CLEAN—deduplicate student records and standardise skill names; CONFIGURE—create linked tables for students, skills, tutor applications, requests, sessions and feedback; CONNECT—connect registration, skill-request and booking forms to the CRM; PILOT—test with 15–20 students and validate matching, reminders, role changes and reporting; LAUNCH—enable agreed automations, publish KPI dashboard and train coordinators.
- Show operating flow WEBSITE → API / WEBHOOK → CRM DATA → RULES → ANALYTICS.
- Show ownership: Operations coordinator—student records; Quality / club team—tutor approvals; Participants + coordinator—session records; CRM administrator—automation rules and exceptions; Product & analytics team—KPI definitions.
- Show pilot acceptance: one student remains one profile across learner and tutor roles; only verified tutors with current availability can be selected; both participants receive correct booking details and reminders; dashboard totals reconcile with profile and session records.
- Show cadence: weekly—unfilled requests, tutor availability, upcoming sessions; monthly—no-shows, inactive tutors, feedback, department participation; semester-end—activity totals, recognition, skill priorities.
- Explicitly state Airtable is a practical starting option, not a confirmed platform decision; confirm implementation details with the Voxera team before deployment.
