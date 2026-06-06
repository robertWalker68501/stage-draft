# StageDraft Technical Specification Document (TSD)

## Version
1.0

## Product
StageDraft

## Purpose
This Technical Specification Document defines the architecture, database design, route structure, feature implementation details, component strategy, and development phases for building StageDraft.

StageDraft is a SaaS application for creating stage plots, technical riders, input lists, monitor mixes, and live production documents.

---

# 1. Technical Overview

## 1.1 Core Stack

- Framework: Next.js 16
- Language: TypeScript
- Styling: Tailwind CSS v4
- UI Library: Shadcn UI
- Authentication: Clerk
- Database: Neon Postgres
- ORM: Prisma 7
- Canvas Editor: React Konva
- Forms: React Hook Form
- Validation: Zod
- Uploads: UploadThing
- Icons: Lucide React
- PDF Export: Playwright-based HTML-to-PDF or React PDF
- Payments: Stripe
- Deployment: Vercel

---

# 2. Application Architecture

## 2.1 High-Level Architecture

StageDraft should use the Next.js App Router architecture.

Primary application areas:

- Marketing site
- Authentication pages
- Dashboard
- Stage plot editor
- Technical rider editor
- Input list editor
- Team workspace management
- Account and billing settings
- Public share pages
- Admin tools

## 2.2 Recommended Route Groups

```txt
app/
  (marketing)/
    page.tsx
    pricing/
      page.tsx
    features/
      page.tsx
    about/
      page.tsx

  (auth)/
    sign-in/
      [[...sign-in]]/
        page.tsx
    sign-up/
      [[...sign-up]]/
        page.tsx

  (dashboard)/
    dashboard/
      page.tsx
    projects/
      page.tsx
      new/
        page.tsx
      [projectId]/
        page.tsx
    stage-plots/
      page.tsx
      [stagePlotId]/
        page.tsx
        editor/
          page.tsx
    riders/
      page.tsx
      [riderId]/
        page.tsx
    input-lists/
      page.tsx
      [inputListId]/
        page.tsx
    settings/
      page.tsx
    billing/
      page.tsx

  share/
    [shareToken]/
      page.tsx

  admin/
    page.tsx
```

---

# 3. Folder Structure

```txt
src/
  app/
  components/
    marketing/
    dashboard/
    stage-editor/
    rider/
    input-list/
    shared/
    ui/
  config/
  constants/
  lib/
    auth/
    db/
    validations/
    utils/
    pdf/
    uploadthing/
  prisma/
  server/
    actions/
    queries/
  types/
```

---

# 4. Authentication Architecture

## 4.1 Clerk Responsibilities

Clerk handles:

- Sign up
- Sign in
- Session management
- Password reset
- Social login
- User identity
- Protected route middleware
- Optional future organization management

## 4.2 Application Database User

Even though Clerk handles authentication, StageDraft should store an application-specific user record in Postgres.

This user record stores:

- Clerk user ID
- Email
- Name
- Avatar URL
- Role
- Subscription status
- Created date
- Updated date

## 4.3 Clerk Webhook Sync

Use Clerk webhooks to sync users into the database.

Required webhook events:

- `user.created`
- `user.updated`
- `user.deleted`

## 4.4 Middleware / Proxy

Use Clerk route protection for dashboard, editor, settings, billing, and admin pages.

Protected route examples:

```txt
/dashboard
/projects
/stage-plots
/riders
/input-lists
/settings
/billing
/admin
```

Public routes:

```txt
/
/pricing
/features
/about
/sign-in
/sign-up
/share/[shareToken]
```

---

# 5. Authorization Model

## 5.1 Roles

```ts
enum UserRole {
  USER
  ADMIN
}
```

## 5.2 Workspace Roles

```ts
enum WorkspaceRole {
  OWNER
  ADMIN
  EDITOR
  VIEWER
}
```

## 5.3 Permissions Matrix

| Action | Owner | Admin | Editor | Viewer |
|---|---:|---:|---:|---:|
| View workspace | Yes | Yes | Yes | Yes |
| Edit workspace | Yes | Yes | No | No |
| Create project | Yes | Yes | Yes | No |
| Edit project | Yes | Yes | Yes | No |
| Delete project | Yes | Yes | No | No |
| Invite members | Yes | Yes | No | No |
| Export PDF | Yes | Yes | Yes | Yes |
| Manage billing | Yes | No | No | No |

---

# 6. Database Schema

## 6.1 Prisma Schema Draft

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

enum UserRole {
  USER
  ADMIN
}

enum WorkspaceRole {
  OWNER
  ADMIN
  EDITOR
  VIEWER
}

enum ProjectStatus {
  DRAFT
  ACTIVE
  ARCHIVED
}

enum StageItemType {
  VOCAL_MIC
  GUITAR
  BASS
  ACOUSTIC_GUITAR
  KEYBOARD
  PIANO
  DRUM_KIT
  PERCUSSION
  DJ_BOOTH
  AMP
  MONITOR_WEDGE
  IN_EAR_MONITOR
  RISER
  POWER_DROP
  DI_BOX
  CUSTOM
}

enum ShareVisibility {
  PRIVATE
  PUBLIC
  PASSWORD_PROTECTED
}

model User {
  id          String   @id @default(cuid())
  clerkId    String   @unique
  email      String   @unique
  name       String?
  imageUrl   String?
  role       UserRole @default(USER)

  memberships WorkspaceMember[]
  createdProjects Project[] @relation("ProjectCreator")

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model Workspace {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  description String?

  members     WorkspaceMember[]
  projects    Project[]

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model WorkspaceMember {
  id          String        @id @default(cuid())
  role        WorkspaceRole @default(VIEWER)

  userId      String
  user        User          @relation(fields: [userId], references: [id], onDelete: Cascade)

  workspaceId String
  workspace   Workspace    @relation(fields: [workspaceId], references: [id], onDelete: Cascade)

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([userId, workspaceId])
}

model Project {
  id          String        @id @default(cuid())
  name        String
  description String?
  status      ProjectStatus @default(DRAFT)

  workspaceId String
  workspace   Workspace    @relation(fields: [workspaceId], references: [id], onDelete: Cascade)

  creatorId   String
  creator     User          @relation("ProjectCreator", fields: [creatorId], references: [id])

  stagePlots  StagePlot[]
  riders      TechnicalRider[]
  inputLists  InputList[]
  shareLinks  ShareLink[]

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model StagePlot {
  id          String   @id @default(cuid())
  name        String
  stageWidth  Float    @default(40)
  stageDepth  Float    @default(24)
  gridSize    Int      @default(20)
  notes       String?

  projectId   String
  project     Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)

  items       StageItem[]

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model StageItem {
  id          String        @id @default(cuid())
  type        StageItemType
  label       String?
  x           Float
  y           Float
  width       Float         @default(80)
  height      Float         @default(80)
  rotation    Float         @default(0)
  zIndex      Int           @default(0)
  locked      Boolean       @default(false)
  hidden      Boolean       @default(false)
  metadata    Json?

  stagePlotId String
  stagePlot   StagePlot     @relation(fields: [stagePlotId], references: [id], onDelete: Cascade)

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model InputList {
  id          String   @id @default(cuid())
  name        String

  projectId   String
  project     Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)

  channels    InputChannel[]

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model InputChannel {
  id          String   @id @default(cuid())
  channelNo   Int
  source      String
  mic         String?
  stand       String?
  phantom     Boolean  @default(false)
  notes       String?

  inputListId String
  inputList   InputList @relation(fields: [inputListId], references: [id], onDelete: Cascade)

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([inputListId, channelNo])
}

model MonitorMix {
  id          String   @id @default(cuid())
  name        String
  performer   String
  mixNumber   Int?
  notes       String?

  projectId   String
  project     Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model TechnicalRider {
  id          String   @id @default(cuid())
  title       String
  artistName  String?
  contactName String?
  contactEmail String?
  contactPhone String?

  productionRequirements String?
  monitorRequirements    String?
  powerRequirements      String?
  backlineProvided       String?
  backlineRequested      String?
  hospitalityRequirements String?
  notes                  String?

  projectId   String
  project     Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model ShareLink {
  id          String          @id @default(cuid())
  token       String          @unique
  visibility  ShareVisibility @default(PRIVATE)
  passwordHash String?
  expiresAt   DateTime?

  projectId   String
  project     Project         @relation(fields: [projectId], references: [id], onDelete: Cascade)

  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model ExportHistory {
  id          String   @id @default(cuid())
  type        String
  fileUrl     String?
  status      String   @default("completed")

  projectId   String
  createdAt   DateTime @default(now())
}
```

---

# 7. Server Actions

## 7.1 Project Actions

```ts
createProject(input)
updateProject(projectId, input)
deleteProject(projectId)
archiveProject(projectId)
duplicateProject(projectId)
```

## 7.2 Stage Plot Actions

```ts
createStagePlot(projectId, input)
updateStagePlot(stagePlotId, input)
deleteStagePlot(stagePlotId)
saveStageItems(stagePlotId, items)
duplicateStagePlot(stagePlotId)
```

## 7.3 Input List Actions

```ts
createInputList(projectId, input)
updateInputList(inputListId, input)
addInputChannel(inputListId, input)
updateInputChannel(channelId, input)
deleteInputChannel(channelId)
reorderInputChannels(inputListId, orderedIds)
```

## 7.4 Technical Rider Actions

```ts
createTechnicalRider(projectId, input)
updateTechnicalRider(riderId, input)
deleteTechnicalRider(riderId)
```

## 7.5 Sharing Actions

```ts
createShareLink(projectId, input)
updateShareLink(shareLinkId, input)
deleteShareLink(shareLinkId)
```

---

# 8. Validation Schemas

## 8.1 Project Schema

```ts
import { z } from "zod";

export const projectSchema = z.object({
  name: z.string().min(1, "Project name is required").max(120),
  description: z.string().max(500).optional(),
});
```

## 8.2 Stage Plot Schema

```ts
export const stagePlotSchema = z.object({
  name: z.string().min(1),
  stageWidth: z.number().positive(),
  stageDepth: z.number().positive(),
  gridSize: z.number().int().positive(),
  notes: z.string().optional(),
});
```

## 8.3 Stage Item Schema

```ts
export const stageItemSchema = z.object({
  id: z.string().optional(),
  type: z.string(),
  label: z.string().optional(),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  rotation: z.number(),
  zIndex: z.number().int(),
  locked: z.boolean(),
  hidden: z.boolean(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});
```

## 8.4 Input Channel Schema

```ts
export const inputChannelSchema = z.object({
  channelNo: z.number().int().positive(),
  source: z.string().min(1),
  mic: z.string().optional(),
  stand: z.string().optional(),
  phantom: z.boolean().default(false),
  notes: z.string().optional(),
});
```

---

# 9. React Konva Canvas Architecture

## 9.1 Main Components

```txt
components/stage-editor/
  stage-editor.tsx
  stage-canvas.tsx
  stage-toolbar.tsx
  stage-sidebar.tsx
  stage-object-library.tsx
  stage-properties-panel.tsx
  stage-item-renderer.tsx
  grid-layer.tsx
  selection-box.tsx
```

## 9.2 State Management

Recommended state management:

- React state for local editor interactions
- Zustand for complex canvas state
- Server Actions for persistence

Suggested Zustand store:

```ts
type StageEditorState = {
  items: StageItem[];
  selectedItemIds: string[];
  zoom: number;
  pan: { x: number; y: number };
  history: StageItem[][];
  future: StageItem[][];

  addItem: (item: StageItem) => void;
  updateItem: (id: string, updates: Partial<StageItem>) => void;
  deleteSelected: () => void;
  selectItem: (id: string) => void;
  clearSelection: () => void;
  undo: () => void;
  redo: () => void;
};
```

## 9.3 Canvas Behaviors

Required behaviors:

- Drag item from object library onto canvas
- Select item
- Multi-select items
- Move selected items
- Resize selected item
- Rotate selected item
- Edit label
- Snap to grid
- Delete item
- Duplicate item
- Lock item
- Hide item

## 9.4 Coordinate System

Use a virtual canvas coordinate system independent of screen pixels.

Recommended:

- Stage unit: feet
- Visual scale: configurable pixels per foot
- Default stage: 40ft x 24ft
- Default grid: 1ft increments or 20px increments

---

# 10. Stage Object Library

## 10.1 Object Definition Type

```ts
export type StageObjectDefinition = {
  type: StageItemType;
  label: string;
  icon: string;
  defaultWidth: number;
  defaultHeight: number;
  category: "instrument" | "audio" | "stage" | "custom";
  defaultMetadata?: Record<string, unknown>;
};
```

## 10.2 Initial Objects

- Vocal Mic
- Guitar
- Bass
- Acoustic Guitar
- Keyboard
- Piano
- Drum Kit
- Percussion
- DJ Booth
- Guitar Amp
- Bass Amp
- Monitor Wedge
- In-Ear Monitor Position
- Riser
- Power Drop
- DI Box
- Custom Label

---

# 11. Auto-Generation Logic

## 11.1 Stage Items to Input Channels

The app should eventually generate input channels from stage items.

Example:

Drum Kit generates:

- Kick
- Snare
- Hi-Hat
- Rack Tom
- Floor Tom
- Overhead Left
- Overhead Right

Vocal Mic generates:

- Vocal Mic

Guitar generates:

- Guitar Amp Mic or Guitar DI

Keyboard generates:

- Keyboard Left
- Keyboard Right

## 11.2 Auto-Numbering

Input channels should be generated in common live-sound order:

1. Drums
2. Bass
3. Guitars
4. Keys
5. Tracks
6. Vocals
7. Talkback

---

# 12. PDF Export Architecture

## 12.1 Recommended Approach

Use Playwright to render a print-optimized route and export it as PDF.

Example routes:

```txt
/export/project/[projectId]/stage-plot
/export/project/[projectId]/rider
/export/project/[projectId]/packet
```

## 12.2 Export Types

- Stage Plot PDF
- Input List PDF
- Technical Rider PDF
- Full Production Packet PDF

## 12.3 Export Requirements

- Clean black-and-white print-friendly layout
- Optional branding
- Project title
- Artist name
- Date generated
- Page numbers
- Stage plot image
- Input list table
- Monitor mix notes
- Technical rider sections

---

# 13. Upload Architecture

## 13.1 UploadThing Usage

Use UploadThing for:

- Artist logos
- Band images
- Custom icons
- Optional PDF attachments

## 13.2 Upload Restrictions

Recommended limits:

- Images: 4MB
- PDFs: 8MB
- Allowed image types: PNG, JPG, WEBP, SVG
- Allowed documents: PDF

---

# 14. Billing Architecture

## 14.1 Stripe Plans

Recommended plans:

### Free
- 3 projects
- Stage plot export with StageDraft branding
- Basic templates

### Pro
- Unlimited projects
- Remove branding
- Unlimited PDF exports
- Custom logo
- Advanced templates

### Team
- Team workspace
- Member invitations
- Collaboration
- Shared project library

## 14.2 Billing Tables

Potential future models:

```prisma
model Subscription {
  id                  String   @id @default(cuid())
  userId              String
  stripeCustomerId    String?
  stripeSubscriptionId String?
  status              String
  plan                String
  currentPeriodEnd    DateTime?
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt
}
```

---

# 15. UI Component Inventory

## 15.1 Shadcn Components

Recommended components:

- Button
- Card
- Dialog
- Sheet
- Dropdown Menu
- Tabs
- Table
- Input
- Textarea
- Select
- Checkbox
- Switch
- Badge
- Separator
- Tooltip
- Sidebar
- Command
- Scroll Area
- Alert
- Form

## 15.2 Custom Components

```txt
DashboardShell
DashboardHeader
ProjectCard
EmptyState
StageEditor
StageCanvas
StageToolbar
StageObjectLibrary
StagePropertiesPanel
InputListTable
RiderSectionForm
PdfPreview
ShareLinkDialog
BillingPlanCard
```

---

# 16. Page Specifications

## 16.1 Marketing Home Page

Sections:

- Hero
- Feature overview
- Stage plot builder preview
- Technical rider section
- PDF export section
- Pricing CTA
- Footer

## 16.2 Dashboard Page

Displays:

- Recent projects
- Quick create button
- Project stats
- Export history
- Getting started checklist

## 16.3 Projects Page

Features:

- Project list
- Search
- Filter by status
- Create project
- Duplicate project
- Archive project

## 16.4 Stage Plot Editor Page

Layout:

- Left object library
- Center canvas
- Top toolbar
- Right properties panel

## 16.5 Rider Editor Page

Sections:

- Artist information
- Production requirements
- Backline
- Hospitality
- Notes

## 16.6 Input List Page

Features:

- Editable table
- Add channel
- Delete channel
- Reorder rows
- Export CSV

---

# 17. Error Handling

## 17.1 User-Facing Errors

Use friendly messages:

- "Project could not be saved."
- "You do not have permission to edit this project."
- "Export failed. Please try again."

## 17.2 Developer Errors

Log server errors with:

- Error message
- User ID
- Project ID
- Timestamp
- Stack trace in development

---

# 18. Security Requirements

## 18.1 Data Access

Every database query must check:

- Authenticated user
- Workspace membership
- Permission level

## 18.2 Public Share Pages

Public share pages must only expose:

- Approved project information
- View-only documents
- No private account information

## 18.3 Sensitive Data

Do not expose:

- Clerk IDs
- Stripe IDs
- Internal database IDs where avoidable
- Private emails unless intentionally included in rider contact info

---

# 19. Performance Requirements

## 19.1 Canvas Performance

Target:

- Smooth dragging with 100+ objects
- Debounced persistence
- No full-page reloads during editing

## 19.2 Save Strategy

Use:

- Local optimistic updates
- Debounced autosave
- Manual save button as fallback

Recommended autosave delay:

- 1000ms to 2000ms after last edit

---

# 20. Accessibility Requirements

- Keyboard navigation for dashboard/forms
- Proper labels for inputs
- High contrast UI
- Focus states
- Screen-reader friendly forms
- Canvas alternative summaries for exported documents

---

# 21. Testing Strategy

## 21.1 Unit Tests

Test:

- Validation schemas
- Permission helpers
- Auto input generation
- Utility functions

## 21.2 Integration Tests

Test:

- Project creation
- Stage plot save
- Rider update
- PDF export
- Share link access

## 21.3 Manual Tests

Test:

- Drag/drop
- Resize
- Rotate
- PDF generation
- Mobile viewing
- Tablet interaction

---

# 22. Development Phases

## Phase 1: Foundation

Deliverables:

- Next.js app setup
- Tailwind CSS v4
- Shadcn UI
- Clerk setup
- Prisma setup
- Neon connection
- Dashboard layout
- User sync webhook

## Phase 2: Project Management

Deliverables:

- Project model
- Workspace model
- Create project flow
- Project dashboard
- Project detail page

## Phase 3: Stage Plot Editor MVP

Deliverables:

- React Konva canvas
- Object library
- Drag/drop objects
- Move objects
- Edit object labels
- Save stage items
- Load existing stage plot

## Phase 4: Input List Builder

Deliverables:

- Input list model
- Channel table
- Add/edit/delete channels
- Auto-numbering
- CSV export

## Phase 5: Technical Rider Builder

Deliverables:

- Rider model
- Rider form
- Production requirements
- Backline requirements
- Hospitality requirements

## Phase 6: PDF Export

Deliverables:

- Print routes
- Stage plot export
- Rider export
- Production packet export

## Phase 7: Sharing

Deliverables:

- Share links
- Public view page
- Private share mode
- Link management

## Phase 8: Billing

Deliverables:

- Stripe setup
- Subscription plans
- Billing page
- Feature limits

## Phase 9: Collaboration

Deliverables:

- Team workspaces
- Member roles
- Invitations
- Comments

---

# 23. Initial Implementation Prompt for Codex / AI Agent

Use this prompt when starting implementation:

```txt
Build a Next.js 16 TypeScript SaaS application named StageDraft.

Use:
- Tailwind CSS v4
- Shadcn UI
- Clerk authentication
- Neon Postgres
- Prisma 7
- React Konva
- React Hook Form
- Zod
- UploadThing
- Lucide React

Create the initial application foundation:
1. App Router structure
2. Marketing layout
3. Dashboard layout
4. Clerk authentication pages
5. Prisma schema
6. User sync webhook
7. Protected dashboard routes
8. Project CRUD
9. Basic dashboard project list

Follow the StageDraft Technical Specification Document.
Use clean, reusable components.
Do not add unnecessary features beyond the requested phase.
```

---

# 24. Recommended Environment Variables

```env
DATABASE_URL=

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=

UPLOADTHING_SECRET=
UPLOADTHING_APP_ID=

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

NEXT_PUBLIC_APP_URL=
```

---

# 25. Suggested Package Dependencies

```bash
npm install @clerk/nextjs
npm install @prisma/client prisma
npm install @prisma/adapter-pg pg
npm install react-hook-form zod @hookform/resolvers
npm install react-konva konva
npm install lucide-react
npm install uploadthing @uploadthing/react
npm install zustand
npm install playwright
npm install stripe
```

---

# 26. Open Technical Questions

- Should teams use custom workspace logic or Clerk Organizations?
- Should PDF export use Playwright or React PDF?
- Should stage items be stored individually or as a JSON document?
- Should autosave happen per object or per full canvas state?
- Should input lists be tightly linked to stage items or manually editable independently?
- Should public share pages require optional passwords?
- Should billing be per user or per workspace?

---

# 27. Recommended Technical Decisions

## Use Custom Workspace Tables First

Reason:
- More control
- Easier to connect to billing
- Avoid premature Clerk Organizations complexity

## Store Stage Items Individually

Reason:
- Easier version history later
- Easier collaboration later
- Easier querying

## Use Playwright for PDF Export

Reason:
- Better visual fidelity
- Easier to create production packet layouts
- Matches browser rendering

## Use Zustand for Canvas State

Reason:
- Easier undo/redo
- Cleaner editor architecture
- Better than prop drilling

---

# 28. Conclusion

This TSD provides the implementation blueprint for StageDraft. It defines the architecture, schema, feature modules, route structure, permission model, editor behavior, export strategy, and development phases required to build a production-ready SaaS application.

The recommended development path is to build the core project/dashboard foundation first, then implement the React Konva stage editor, followed by input lists, technical riders, PDF export, sharing, billing, and collaboration.
