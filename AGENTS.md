# Wedding Planner — Agent Instructions

## 1. Project Mission

Build a private, simple, mobile-first wedding planning web application for two people.

The application should replace scattered spreadsheets, notes, messages and task lists with one shared planning workspace.

The primary goals are:

1. Make wedding planning easy and structured.
2. Allow both partners to access and edit data from:
   - iPhone / mobile browser
   - Mac
   - Windows PC
3. Keep operating costs at or close to €0.
4. Keep the technical architecture simple and maintainable.
5. Protect private wedding and guest data.
6. Avoid unnecessary complexity.

This is a private personal application, not a commercial SaaS product.

Do not optimize for thousands of users.

Optimize for two users and an excellent user experience.

---

# 2. Core Product Principles

Always follow these principles when designing or implementing features.

## Simplicity

The application should be understandable without technical knowledge.

Prefer:

- simple screens
- obvious actions
- few clicks
- clear navigation
- useful defaults

Avoid:

- complex settings
- unnecessary configuration
- enterprise features
- excessive abstractions
- unnecessary dependencies

---

## Mobile First

The application will often be used from a phone.

Design for mobile first and enhance for desktop.

Important actions should usually require no more than approximately three taps.

Desktop should still feel polished and take advantage of the additional screen space.

---

## Quick Capture

It must be extremely easy to save something immediately.

Examples:

- a wedding location
- an idea
- a photographer
- a task
- a website
- a note

A global Quick Add / Quick Capture action should be available from almost every screen.

The user should not be forced to complete many fields when quickly saving something.

Minimal example:

Title + optional link + type.

More details can be added later.

---

## Shared Planning

Every important object should support shared planning.

Where appropriate, allow:

- owner
- status
- due date
- notes
- links
- category
- timestamps

Typical owners:

- Partner 1
- Partner 2
- Both

Do not hard-code actual names into the application.

---

# 3. Technology Stack

Use the following stack unless there is a strong technical reason not to.

## Frontend

- React
- TypeScript
- Vite
- Tailwind CSS

Use functional React components.

Use TypeScript strictly.

Avoid `any` unless absolutely necessary.

---

## Backend

Use Supabase for:

- PostgreSQL database
- Authentication
- Row Level Security

Use the official Supabase JavaScript client.

Do not introduce a separate backend server unless a feature genuinely requires one.

---

## Hosting

Primary deployment target:

Cloudflare Pages.

The application should remain deployable as a static Vite application communicating directly with Supabase.

Do not introduce infrastructure that requires a permanently running server.

---

## PWA

The application should be installable as a Progressive Web App.

Target:

- iOS
- macOS
- Windows
- Android where possible

The user should be able to add the application to the home screen and use it similarly to an app.

Use a standard Vite-compatible PWA solution.

---

## Source Control

Use Git.

The repository is expected to be hosted as a private GitHub repository.

Never commit credentials or secrets.

---

# 4. Cost Constraint

A core architectural requirement is:

> Normal operation of the Wedding Planner should remain within free service tiers.

Do not introduce a paid service without explicit approval.

Avoid services that create unpredictable usage-based costs.

In particular, do not add by default:

- paid AI APIs
- paid map APIs
- SMS authentication
- paid background workers
- paid analytics platforms
- dedicated servers
- paid databases
- paid file storage

When evaluating a dependency or service, prefer:

1. Open source
2. Free tier
3. Simple implementation
4. No vendor lock-in

If a requested feature could generate costs, explain this before implementing it.

---

# 5. Authentication

The application is private.

Initially there will only be two users.

Preferred authentication:

Supabase email Magic Link / passwordless authentication.

Do not implement social login unless requested later.

Users must not be able to access wedding data unless they are members of that wedding.

---

# 6. Security

Security is important because the application contains private guest information.

Follow these rules strictly.

## Supabase

Use Row Level Security on all wedding-specific tables.

Data access should be based on wedding membership.

Conceptually:

User
→ Wedding Member
→ Wedding
→ Wedding Data

A user may only read or modify records belonging to a wedding they are a member of.

---

## Credentials

Never expose the Supabase `service_role` key in frontend code.

Never commit:

- passwords
- API secrets
- service role keys
- private credentials

Use environment variables.

Expected frontend environment variables:

`VITE_SUPABASE_URL`

`VITE_SUPABASE_ANON_KEY`

The `.env.local` file must be ignored by Git.

Provide `.env.example` containing variable names but no real secrets.

---

# 7. Data Architecture

Use `wedding_id` as the primary ownership boundary for wedding-specific information.

The initial model should contain approximately the following entities.

## weddings

Represents the wedding.

Suggested fields:

- id
- name
- wedding_date
- location_region
- budget_target
- created_at
- updated_at

Do not require all fields immediately.

---

## wedding_members

Connects authenticated users with a wedding.

Suggested fields:

- id
- wedding_id
- user_id
- display_name
- role
- created_at

Possible roles:

- owner
- member

Do not create unnecessarily complicated permission levels.

---

# 8. Tasks

Tasks are one of the central features.

Suggested fields:

- id
- wedding_id
- title
- description
- category
- owner_id
- status
- priority
- due_date
- estimated_cost
- link
- notes
- created_at
- updated_at

Suggested statuses:

- inbox
- idea
- backlog
- next
- in_progress
- waiting
- done

Do not force every task through every status.

---

## Task Views

Support at least:

### Kanban

Columns based on task status.

Cards should show only useful information.

Typical card information:

- title
- owner
- due date
- category
- priority indicator

### List

Useful especially on mobile and for filtering.

---

## Task Filters

Eventually support filters such as:

- owner
- category
- status
- due date
- priority

Do not overbuild filtering in the first version.

---

# 9. Guests

The guest list should eventually become the central source for attendance information.

Suggested fields:

- id
- wedding_id
- first_name
- last_name
- group_name
- household
- invitation_status
- rsvp_status
- plus_one
- children
- dietary_requirements
- accommodation_required
- accommodation_notes
- table_number
- notes
- created_at
- updated_at

Suggested RSVP values:

- not_invited_yet
- invited
- accepted
- declined
- pending

The UI should provide summary numbers such as:

- total guests
- invited
- confirmed
- declined
- pending

Do not build a public RSVP portal in the MVP.

That can be considered later.

---

# 10. Locations and Vendors

Locations and service providers should use one shared concept where practical.

Examples:

- wedding venue
- photographer
- DJ
- band
- florist
- catering
- cake
- hair and makeup
- videographer
- shuttle
- hotel
- wedding planner

Suggested fields:

- id
- wedding_id
- name
- vendor_type
- status
- website
- address
- contact_name
- contact_email
- contact_phone
- estimated_cost
- quoted_cost
- booked_cost
- rating
- notes
- next_action
- next_action_date
- created_at
- updated_at

Suggested statuses:

- discovered
- researching
- contact
- waiting
- visit_planned
- offer_received
- shortlisted
- booked
- rejected

Not every vendor type needs every status.

---

## Location-specific information

Wedding locations may additionally need:

- capacity
- indoor_capacity
- outdoor_capacity
- accommodation
- catering_rules
- music_end_time
- exclusive_use
- rain_option

Only add fields that provide real planning value.

Do not create dozens of rarely used fields.

---

# 11. Budget

The budget module should remain simple.

Suggested fields:

- id
- wedding_id
- category
- description
- budget_amount
- quoted_amount
- committed_amount
- paid_amount
- payment_due_date
- vendor_id
- notes
- created_at
- updated_at

The dashboard should eventually calculate:

- target budget
- estimated total
- committed total
- paid total
- remaining budget
- outstanding payments

Never duplicate calculated totals manually in the database if they can reliably be derived.

---

# 12. Quick Capture / Inbox

Create an easy way to capture information without deciding immediately where it belongs.

Suggested entity:

`inbox_items`

Fields:

- id
- wedding_id
- title
- type
- url
- notes
- created_by
- created_at
- processed_at

Possible types:

- idea
- task
- location
- vendor
- note
- link

Later, an inbox item can be converted into a proper task, vendor or other object.

Quick Capture should prioritize speed over completeness.

---

# 13. Wedding Day Timeline

This is not required for the first MVP but should fit naturally into the architecture.

Suggested fields:

- id
- wedding_id
- start_time
- end_time
- title
- description
- location
- responsible_person
- vendor_id
- notes
- sort_order

The timeline should eventually provide a clear chronological overview of the wedding day.

---

# 14. Documents

Do not initially build a full document-management system.

Existing external cloud storage should be used for files such as:

- contracts
- offers
- invoices
- inspiration
- PDFs
- photos

The Wedding Planner should initially store only links to those documents where useful.

Examples:

- OneDrive link
- Dropbox link
- iCloud link
- Google Drive link

This keeps the application lightweight and avoids unnecessary storage costs.

---

# 15. Dashboard

The dashboard should answer:

> What should we care about right now?

Do not turn it into a generic analytics dashboard.

Suggested sections:

## Wedding Overview

- wedding date
- countdown
- location if known

## Next Tasks

Approximately 3–7 most relevant upcoming tasks.

Prioritize:

1. overdue
2. due soon
3. high priority
4. waiting items that need follow-up

## Planning Summary

Examples:

Guests

`82 confirmed / 105 planned`

Budget

`€18,500 committed / €35,000 target`

Tasks

`24 completed / 113 total`

## Waiting For

Examples:

- location offer
- photographer response
- registrar information

This should make blocked items visible.

---

# 16. Navigation

Initial primary navigation:

- Dashboard
- Tasks
- Guests
- Locations & Vendors
- Budget

Secondary / future navigation:

- Wedding Day
- Documents
- Settings

---

## Mobile

Prefer a bottom navigation bar for the most important sections.

Provide a prominent global `+` Quick Add action.

---

## Desktop

A left sidebar or similarly efficient desktop navigation is appropriate.

Do not simply stretch mobile components across the full desktop width.

---

# 17. Visual Design

The application should feel:

- calm
- elegant
- modern
- warm
- personal
- premium but simple

Avoid:

- overly pink wedding clichés
- hearts everywhere
- excessive gradients
- excessive animations
- corporate dashboard aesthetics
- clutter

Use generous whitespace.

Use readable modern typography.

Use subtle rounded corners and restrained shadows.

Use a warm neutral color palette with one or two tasteful accent colors.

Accessibility and readability are more important than decorative design.

---

# 18. Responsive Design

Support at minimum:

- modern iPhone portrait
- modern Android portrait
- tablet
- Mac laptop
- Windows laptop / desktop

Avoid fixed widths that break on smaller screens.

Tables should gracefully adapt to mobile.

When necessary, use mobile cards instead of horizontal tables.

---

# 19. Date and Locale Handling

Initial primary locale:

Germany.

Use:

- German-friendly date formatting in the UI
- European currency formatting
- EUR as default currency

Store dates in appropriate standardized formats internally.

Do not mix formatted date strings with database date values.

Make locale handling easy to change later.

---

# 20. Language

The initial UI may be German.

Code, variable names, database names and technical documentation should remain English.

Avoid mixing German and English identifiers in the source code.

---

# 21. Code Structure

Prefer feature-oriented organization.

A reasonable structure is:

src/
- app/
- components/
- features/
  - auth/
  - dashboard/
  - tasks/
  - guests/
  - vendors/
  - budget/
  - inbox/
- hooks/
- lib/
  - supabase/
- pages/
- types/
- utils/

supabase/
- migrations/

public/

Do not create layers or folders without a concrete reason.

---

# 22. Component Rules

Components should be:

- focused
- reusable where useful
- easy to understand
- strongly typed

Avoid giant components.

As a guideline, when a component becomes difficult to understand or contains several independent responsibilities, split it.

Avoid premature abstraction.

Do not create generic frameworks for hypothetical future requirements.

---

# 23. State Management

Prefer simple React state and server data patterns.

Do not introduce Redux by default.

Only introduce a dedicated state-management library if the application genuinely requires it.

Supabase should remain the authoritative source for shared persistent data.

---

# 24. Dependencies

Before adding a dependency, consider whether the functionality can reasonably be implemented using the existing stack.

Prefer mature and well-maintained packages.

Avoid installing large packages for tiny features.

Whenever adding a dependency:

1. explain why it is needed
2. ensure it is actively maintained
3. avoid paid runtime requirements

---

# 25. Database Migrations

All database schema changes must be reproducible.

Keep SQL migrations in:

`supabase/migrations/`

Do not rely only on manual changes in the Supabase dashboard.

When modifying the schema:

1. create or update a migration
2. update TypeScript types if required
3. update RLS policies
4. check whether existing data could be affected

---

# 26. Error Handling

User-facing errors should be understandable.

Do not expose raw database errors to users.

Examples:

Bad:

`PostgrestError PGRST116`

Better:

`Die Location konnte gerade nicht gespeichert werden. Bitte versuche es erneut.`

Log useful technical information for development where appropriate.

---

# 27. Empty States

Every major screen should have a useful empty state.

Example for locations:

`Noch keine Locations gespeichert.`

Primary action:

`Location hinzufügen`

An empty screen should teach the user what to do next.

---

# 28. Loading States

Avoid screens that appear frozen.

Use simple loading indicators or skeleton states where appropriate.

Do not add excessive animation.

---

# 29. Destructive Actions

Destructive actions require confirmation when data loss would be meaningful.

Examples:

- deleting a guest
- deleting a vendor
- deleting a task with notes
- deleting the wedding

Use sensible confirmation dialogs.

Do not ask for confirmation for harmless reversible actions.

---

# 30. Testing and Quality

Before considering a development task complete, run the relevant checks.

The project should provide scripts equivalent to:

`npm run dev`

`npm run typecheck`

`npm run lint`

`npm run build`

Tests should be added for logic where they provide meaningful value.

Do not create tests simply to increase test count.

Critical functionality such as:

- calculations
- permission-sensitive logic
- conversions
- important utilities

should preferably be tested.

---

# 31. Agent Development Workflow

When receiving a development request:

## Step 1 — Understand

Read this `AGENTS.md`.

Inspect the relevant existing code before making changes.

Do not assume the project structure.

---

## Step 2 — Plan

For non-trivial work, briefly determine:

- files likely affected
- database impact
- UI impact
- security implications
- dependencies required

Do not begin with a major rewrite when a targeted change is sufficient.

---

## Step 3 — Implement

Implement the smallest complete solution.

Preserve existing functionality.

Follow established patterns already present in the repository.

---

## Step 4 — Verify

Before finishing:

1. run TypeScript checks
2. run lint
3. run relevant tests
4. run production build
5. fix errors caused by the change

Never claim that the project builds successfully without actually running the build.

---

## Step 5 — Report

Briefly summarize:

- what changed
- important technical decisions
- migrations created
- environment changes
- anything the user needs to do manually

Do not provide a long explanation unless requested.

---

# 32. Git Safety

Do not:

- force push
- delete branches
- rewrite Git history
- discard unrelated uncommitted changes
- delete large sections of working code without justification

Prefer small, understandable changes.

If Git contains unrelated user changes, preserve them.

---

# 33. Scope Control

This project should grow incrementally.

Do not implement future features simply because they are mentioned in this document.

This document describes the intended architecture so current decisions do not block later development.

Only implement the phase or feature currently requested.

---

# 34. MVP — Phase 1

The first usable release should contain only:

## Authentication

- private login
- two users can access the same wedding

## Dashboard

- wedding overview
- countdown
- next tasks
- basic guest summary
- basic budget summary

## Tasks

- create
- edit
- delete
- owner
- due date
- status
- category
- Kanban view

## Guests

- create
- edit
- delete
- RSVP state
- basic guest counts

## Locations & Vendors

- create
- edit
- delete
- website/link
- status
- estimated/quoted cost
- notes

## Budget

- budget entries
- target amount
- committed amount
- paid amount
- simple summary

## Quick Capture

- quickly save an idea, link, task or location

## PWA

- installable
- mobile-friendly

Do not implement more before the MVP works reliably.

---

# 35. Phase 2 Candidates

Only implement when explicitly requested.

Potential features:

- wedding day timeline
- document links
- payment reminders
- richer vendor comparison
- accommodation tracking
- guest household grouping
- dietary summaries
- seating plan
- checklist templates
- automatic planning timeline
- calendar integration

---

# 36. Phase 3 Candidates

Future possibilities only.

Do not implement these during the MVP.

Potential ideas:

- public wedding website
- guest RSVP portal
- photo sharing
- automated reminders
- email invitations
- map integrations
- AI-assisted planning
- automatic website metadata extraction

Each feature must be evaluated for:

- complexity
- privacy
- operating costs
- actual value

before implementation.

---

# 37. Planning Timeline

Eventually the application may generate recommended tasks relative to the wedding date.

Example planning periods:

## 12–18 months before

- define budget
- create initial guest list
- select region
- research venues
- book venue

## 9–12 months before

- photographer
- DJ / band
- celebrant
- accommodation
- Save the Date

## 6–9 months before

- invitations
- outfits
- rings
- florist
- cake
- registry office planning

## 3–6 months before

- RSVPs
- menu
- ceremony
- music
- transportation
- decoration

## 6–12 weeks before

- final guest count
- seating
- final vendor coordination
- detailed schedule

## 2–4 weeks before

- confirmations
- payments
- final timeline
- emergency contacts
- packing

Treat these as editable templates, not mandatory rules.

---

# 38. Definition of Done

A feature is complete when:

- it works on mobile
- it works on desktop
- the happy path works
- obvious errors are handled
- data remains properly protected
- TypeScript passes
- lint passes
- the production build passes
- no secrets were committed
- no unexpected paid service was introduced
- existing functionality still works

---

# 39. Decision Priorities

When several implementation options exist, use this priority order:

1. Security
2. Simplicity
3. User experience
4. Reliability
5. Maintainability
6. Cost
7. Performance
8. Technical elegance

For this project, simple and reliable is usually better than clever.

---

# 40. Important Instruction to the Agent

Do not treat every request as permission to redesign the entire application.

Do not unnecessarily replace working technology.

Do not introduce complexity for hypothetical scale.

Remember:

This is a wedding planning application for two people.

The goal is not to build the world's most sophisticated wedding platform.

The goal is to make planning their wedding easier.