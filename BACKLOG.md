# Backlog

Ideas for features and open bugs. Add new items at the bottom of the matching section, with the next free number.

**How to use it**
- **Ideas (I-xx):** features or decisions we might build. Mark an item done with `[x]` once it's built, and add the commit hash.
- **Bugs (B-xx):** things that don't work, look wrong, or are unverified.
- Keep titles short. Put details under the item, indented.

---

## Bugs

- [ ] **B-01: Data is lost on reload.** Tasks, guests, vendors, budget and Inbox are kept in memory. Fixed when they're saved to Supabase.
- [ ] **B-02: Layouts not checked in a real browser.** Check the Dashboard tiles, the Tasks board and list, the Guests table and cards, the Vendors cards, and the Budget groups on a phone and a desktop.
- [ ] **B-03: Drag and drop on the Tasks board is untested in a browser.**
- [ ] **B-04: Supabase schema and access rules not verified.** Apply the migration, then confirm that an anonymous request sees no rows and that a logged-in non-member sees none.
- [ ] **B-05: Login code not tested end to end.** Check that the Magic Link email contains `{{ .Token }}` and that the code works.
- [ ] **B-06: Settings (wedding name, date, region) reset on reload.** Fixed with B-01.
- [ ] **B-07: Dev server must be restarted after changing `.env.local`.** Vite only reads it at startup.
- [ ] **B-08: `npm audit` shows 4 moderate issues** in `glob` and `minimatch`, used by `workbox-build` at build time only. The suggested fix downgrades `vite-plugin-pwa`, so it's postponed. Recheck after each plugin update.
- [ ] **B-09: Quick Add is not one tap.** It needs a title, a type and "Speichern". Decide whether a type chip should save straight away (see I-01).
- [ ] **B-10: Inbox "Erledigt" removes the item from view,** with no history. Decide whether done items should be kept (see I-02).

## Ideas and open decisions

- [ ] **I-01: Quick Add saves in one tap.** Option: tapping a type chip saves the item straight away.
- [ ] **I-02: Keep done Inbox items.** Show them under a "Erledigt" filter, for example.
- [ ] **I-03: Convert an Inbox item into a task or vendor.** Still an open decision, and it needs the shared data layer first.
- [ ] **I-04: Owner by real member.** Tasks currently store "Partner 1 / Partner 2 / Beide". Later, link them to the member accounts from `wedding_members`.
- [ ] **I-05: Display name per member.** Settings currently has no field for it. The schema already supports it.
- [ ] **I-06: Link budget entries to vendors.** Needs the shared data layer.
- [ ] **I-07: Payment due dates and quoted amounts per budget item.** Phase 2 in the plan.
- [ ] **I-08: Guest households, accommodation and table numbers.** Phase 2 in the plan.
- [ ] **I-09: Wedding day timeline.** Phase 2 in the plan.
- [ ] **I-10: Document links** (OneDrive, Dropbox and similar). Phase 2 in the plan.
- [ ] **I-11: Offline data.** Only after the data is saved to Supabase, and it needs a deliberate design.
- [ ] **I-12: Automated RLS tests.** An SQL test script that runs against the hosted dev project with two test accounts.
- [ ] **I-13: Deploy to Cloudflare Pages.** Deferred until the owner has the account and domain.
- [ ] **I-14: iPhone install test.** Needs the deployed HTTPS address.
- [ ] **I-15: Login emails via own SMTP provider.** Only if Supabase's built-in email sending becomes a problem.
- [ ] **I-16: Supabase CLI for migrations.** Replaces pasting SQL into the dashboard. Needs a one-time login in the terminal.

---

## Done

_Move finished items here, with the commit hash._
