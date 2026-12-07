# DEGO Platform — Full Implementation TODO
> Scrapped every file. Every item below is either broken, stubbed, or hardcoded. Nothing here actually works end-to-end.

---

## 🔴 CRITICAL — App breaks or lies to the user

### Landing Page (`app/page.tsx`)
- [ ] "I'm a Creator" and "I'm a Brand" hero buttons both link to the same `/auth/register` — no role pre-selection passed through
- [ ] Footer links: **Terms**, **Privacy**, **Support**, **API Docs** all point to `#` (dead links)
- [ ] "Trusted by the Boldest" logos (NIKE, SONY, etc.) are plain text — **hardcoded fake brand list**
- [ ] Landing page has no mobile hamburger nav menu — nav collapses but there's no dropdown

### Auth (`app/auth/register/page.tsx`)
- [ ] `fullName` is collected in the form but **never passed to the `register()` call** — name is lost on signup
- [ ] No email verification step after registration
- [ ] No password strength validation / confirmation field
- [ ] No "Forgot Password" flow anywhere (login page likely has no reset link)
- [ ] After register, user lands on dashboard but **profile is empty** — no onboarding wizard to fill in bio/niche/category

---

## 🟠 HIGH — Core features are UI shells with no real logic

### Creator Dashboard (`app/creator/page.tsx`)
- [ ] **"Complete Profile"** button at top — has no `href` or `onClick`, goes nowhere
- [ ] **"View All"** (Featured Opportunities) — ghost button, no link or action
- [ ] **"Apply Now"** button on each deal card — no `onClick`, does nothing
- [ ] Stats (Active Deals, Pending Offers, etc.) rely on `creatorService.getStats()` — **verify this backend endpoint returns real calculated data, not mock**

### Creator Deals Page (`app/creator/deals/page.tsx`)
- [ ] **Search input** — has no `value`/`onChange` wired up, purely decorative
- [ ] **"Filters" button** — no filter panel or action
- [ ] **"Apply" button** on each deal card — no `onClick` handler, completely dead

### Creator Ongoing / Active Campaigns (`app/creator/ongoing/page.tsx`)
- [ ] **Entire page is hardcoded mock data** — Nike and Sony deals are fake, not fetched from backend
- [ ] **"Submit"** milestone button — no `onClick`, does nothing
- [ ] **Message button** (MessageSquare icon) — no `onClick`, does nothing
- [ ] **"View Detailed Stats"** button — no action, links nowhere

### Creator Social Connectors (`app/creator/social/page.tsx`)
- [ ] **"Connect" / "Reconnect"** buttons — `handleConnect()` is a `setTimeout` fake — no real OAuth redirect
- [ ] **"Sync" (refresh icon)** button — `handleSync()` is a `setTimeout` fake, no real API call
- [ ] Platform data (followers, reach, engagement) — **all hardcoded static mock values** in `INITIAL_PLATFORMS`
- [ ] "DEGO AI Insight" card — **hardcoded text**, not generated from real data

### Creator Settings (`app/creator/settings/page.tsx`)
- [ ] **"Save Profile Changes"** button — no `onClick`, no API call, saves nothing
- [ ] **"Update" / "Remove" avatar** buttons — no file upload handler connected
- [ ] Category selection (Fitness, Tech, etc.) — **selection state is hardcoded**, not saved or sent to backend
- [ ] **"Connect" social account** buttons — dead, no OAuth flow
- [ ] **"Disconnect" (trash icon)** next to connected accounts — no `onClick`
- [ ] Security tab — **completely empty** (comment says "would follow similar patterns")
- [ ] Notifications tab — **completely empty**

### Creator Wallet (`app/creator/wallet/page.tsx`)
- [ ] **"Withdraw" button** — `handleWithdraw()` is just `showToast()`, no real API call or bank integration
- [ ] **"Generate Proof of Income"** — `generateStatement()` is just `showToast()`, no PDF generated
- [ ] **"Manage Payout Method"** — `handleManagePayout()` is just `showToast("Opening payout settings...")`
- [ ] **"Details" button** on each transaction row — no action, opens nothing
- [ ] Tax rate slider adjusts a display number — **not connected to any real tax calculation or saved preference**

---

## 🟠 HIGH — Business side stubs

### Business Dashboard (`app/business/page.tsx`)
- [ ] **"Create Campaign"** button is a link to `/business/create` — **verify that page exists and works**
- [ ] Stats (Active Campaigns, Budget Spent, etc.) rely on `businessService.getStats()` — **verify real data returned**
- [ ] **"Manage Campaign"** on each card correctly links to `/business/campaigns/[id]` ✅ — but that page has issues (see below)

### Campaign Detail Page (`app/business/campaigns/[id]/page.tsx`)
- [ ] **"Edit Campaign"** button — no `onClick`, no navigation, does nothing
- [ ] **"Add Deliverable"** button — no `onClick`, opens nothing
- [ ] **"•••" (MoreVertical)** button — no dropdown menu, does nothing
- [ ] **Campaign Analytics chart** — uses **hardcoded static data** (`data` array at top of file), not real campaign metrics
- [ ] **Campaign Deliverables list** — **100% hardcoded mock data** (3x Instagram Reels, 1x YouTube etc.)
- [ ] **"Accept" button** on applicant cards — no `onClick` handler
- [ ] **"Reject" button** on applicant cards — no `onClick` handler
- [ ] **"Analytics" button** on active collaborator cards — no action
- [ ] **"Authorize Fund Release"** button — no `onClick`, no API call, does nothing (critical payment flow)
- [ ] **"Global Milestone / Campaign Completion"** card — text is fully hardcoded ("80%... April 30th")

### Business Creators / Browse (`app/business/creators/page.tsx`)
- [ ] **Mail/message icon button** on creator cards — fires `showToast("Opening chat...")` — not actually navigating to messages with that creator pre-selected
- [ ] **"Filters" button** — fires `showToast("Advanced filters coming soon!")` — not implemented
- [ ] Search + category filter **does hit the backend** ✅ — but category filter value "All Industries" is not handled on backend (needs to map to real query)

### Business Creator CRM (`app/business/creators/crm/page.tsx`)
- [ ] **"Save Notes" button** in the NoteModal — modal closes but **note is only in local state**, not saved to backend
- [ ] Creator status ("Active", "In Talks", "Past", "Prospect") — **all default to "Prospect"**, no way to change it
- [ ] Total Spend and Rating columns all show `—` — **no real deal/spend data linked to CRM**
- [ ] "Last Contact" column shows `"Never"` for all — not tracked anywhere

### Business Profile (`app/business/profile/page.tsx`)
- [x] **"Save Changes" button** — Wired to `businessService.updateProfile` and PATCH API. ✅
- [ ] **"Change Banner" overlay** (when editing) — no file input or upload handler
- [ ] **"Change Banner" overlay** (when editing) — no file input or upload handler
- [ ] **Logo upload** (when editing) — no file input or upload handler
- [ ] **"Asset Vault"** (Brand Book, Logo Pack, etc.) — **hardcoded fake files**, no real asset storage
- [ ] **"Manage Assets"** button — no action
- [ ] **Download icon** on assets — no download action
- [ ] **"Connect Accounts"** (Social Pulse section) — no `onClick`, does nothing
- [ ] Social handles in "Social Pulse" — **hardcoded fake data** (not from actual profile)
- [ ] Campaign count and Rating in "Trust Verified" card — **hardcoded as 0 and 5.0/5**

### Business Settings (`app/business/settings/page.tsx`)
- [ ] **"Update Company Info"** button — no `onClick`, no API call, saves nothing in Company Profile tab
- [ ] Logo **"Upload"** button — no file input handler
- [ ] Billing tab — **"Edit" card button** does nothing
- [ ] Billing tab — **"+ Add New Payment Method"** does nothing
- [ ] Billing tab — **"Pay Now"** (on unpaid invoice card) does nothing
- [ ] Billing tab — **"Upgrade Plan"** button does nothing
- [ ] **Team Members tab** — empty (not built at all)
- [ ] **Notifications tab** — empty (not built at all)

### Business Messages / Creator Messages
- [x] **Frontend Wiring**: `ChatWindow.tsx` now calls `messageService.sendMessage` and uses real-time sockets. ✅
- [x] **Service Methods**: `messageService.ts` now implements real `sendMessage()` and `startConversation()`. ✅
- [x] **Real-time Client**: `socket.io-client` installed and initialized in `lib/socket.ts`. ✅

---

## 🟡 MEDIUM — Wrong data / routing issues

### Search Page (`app/search/page.tsx`)
- [ ] **AI Matchmaker toggle** — switching to "AI" mode only changes the search bar placeholder, no different query logic; `match` percentage is `Math.random()` — **fake AI score**
- [ ] **"Traditional" mode** — behaves identically to AI mode, just different UI toggle state
- [ ] **"View Profile" button** on results — links to `/business/discover/creator/[id]` — **that route does not exist** (should be `/creators/[id]`)
- [ ] Results don't include "campaign" type results even though there's a "campaigns" filter tab

### InviteModal (`components/modals/InviteModal.tsx`)
- [x] **"Send Invite" button** — Wired to `businessService.inviteCreator` and real backend API. ✅
- [ ] **"Create New Campaign"** button in empty state — no `href`, does nothing

### Creator Dashboard "View All" Opportunities
- [ ] Ghost button with no `href` — needs to link to `/creator/deals`

---

## 🟡 MEDIUM — Missing pages / routes

- [ ] `/business/create` (Create Campaign page) — **does not appear in directory scan**, may not exist
- [ ] `/business/campaigns` (Campaign list page) — **no `page.tsx` at campaigns root**, only `[id]` exists — no list view
- [ ] `/business/analytics` — in nav but not scanned
- [ ] `/business/deals` — in nav sidebar (if any) but unknown status
- [ ] `/business/deliverables` — directory exists but unknown status
- [ ] `/business/workflows` — directory exists but unknown status
- [ ] `/business/trends` — directory exists but unknown status
- [ ] `/creator/deals/[id]` — directory exists, needs detail page
- [ ] `/creator/deals/contracts` — directory exists, unknown status
- [ ] `/creator/media` — directory exists, unknown status
- [ ] `/creator/settings/security` — tab shown in UI but content is **blank / not built**
- [ ] `/creator/settings/verification` — directory exists, unknown status
- [ ] `/notifications` — page listed in app router but not audited
- [ ] `/pricing` — page listed in app router, likely placeholder
- [ ] `/help` — page listed in app router, likely placeholder
- [ ] `/legal` — 4 sub-routes exist, likely empty stubs
- [ ] `/admin` — route exists, unknown status

---

## 🟡 MEDIUM — Backend not wired / partial

- [ ] **Campaign applicant Accept/Reject** — no corresponding backend route called from frontend
- [ ] **Campaign analytics** — chart uses hardcoded data, backend endpoint for real metrics not connected
- [ ] **Deliverables CRUD** — no create/update/delete deliverable calls from frontend
- [ ] **Wallet withdraw** — no backend payment withdrawal endpoint called
- [ ] **Social OAuth** — no real Instagram/TikTok/YouTube/Twitter OAuth callback routes integrated from frontend
- [ ] **Creator CRM notes** — no backend endpoint to save/load notes per creator relationship
- [ ] **Business profile update** — save button exists, no `PATCH /business/profile` call made
- [ ] **Creator settings save** — save button exists, no `PATCH /creator/profile` call made
- [ ] **File uploads** — logo, avatar, banner all need presigned URL / upload endpoint connected
- [ ] **InviteModal "Send Invite"** — needs a real `POST /campaigns/:id/invite/:creatorId` endpoint

---

## 🟢 WORKING / CONNECTED (don't break these)

- [x] Auth login & registration flow (API connected, role-based redirect works)
- [x] Business dashboard fetches real campaigns + stats from backend
- [x] Creator dashboard fetches real deals + stats from backend
- [x] Campaign detail page fetches real campaign by ID
- [x] Business "Browse Creators" page — search + debounce + category filter hits real API
- [x] Creator Deals page fetches real available deals
- [x] Wallet page fetches real transaction history from `/payments/history`
- [x] InviteModal loads real active campaigns
- [x] Creator CRM loads saved creators from `businessService.getSavedCreators()`
- [x] Business Profile fetches real profile data on load
- [x] Messaging System (Real-time Sockets + API Persistence)
- [x] Creator Invitation System (Business -> Creator)
- [x] Business Profile Update Persistence
- [x] Creator Campaign Visibility (RLS fix)

---

## Priority Order to Fix (recommended)

1. **Register page** — pass `fullName` to register, add onboarding flow
2. **"Apply Now" buttons** on deals — wire to `creatorService.applyToDeal(id)`
3. **Campaign Accept/Reject applicants** — wire to backend
4. **Business Profile + Creator Settings save** — wire to PATCH endpoints
5. **Ongoing campaigns** — replace hardcoded mock with real API call
6. **Creator Social Connectors** — wire to real OAuth routes
7. **Campaign deliverables** — remove hardcoded list, fetch/create real deliverables
8. **Wallet Withdraw + Payout** — wire to real payment endpoint
9. **InviteModal "Send Invite"** — wire to real API
10. **CRM notes save** — wire to backend
11. **Build missing pages** — `/business/create`, campaign list, analytics, deliverables
12. **Fix Footer + Landing links** — Terms, Privacy, Support pages
13. **AI Search** — replace random match score with real similarity logic
14. **ChatWindow** — verify real-time messaging works end to end
