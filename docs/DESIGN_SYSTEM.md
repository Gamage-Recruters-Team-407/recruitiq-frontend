# RecruitIQ design system

Start with a named import from `@/components/ui`. Global styles already load in the root layout. Use `className` to adjust layout. The `cn` helper merges conflicting Tailwind utilities with the last one taking precedence. Keep complete class names in source so Tailwind can find them.

Pages and layouts remain Server Components by default. Put hooks, browser events and interactive state in a small file starting with `"use client"`. Pass serializable props across that boundary. A server page can render an Input with a plain label. Event callbacks belong inside client code.

## Tokens

Edit `src/styles/tokens.css` for shared values. Tailwind exposes `bg-primary` and `text-primary` from `--color-primary`. For charts, use `var(--color-primary)` instead of copying a hex value. The app starts in light mode.

| Purpose | HEX | Example |
|---|---|---|
| Primary blue | #2563EB | bg-primary text-inverse |
| Midnight navy / secondary | #0F172A | bg-secondary text-inverse |
| Intelligent teal | #14B8A6 | bg-accent text-foreground |
| AI purple | #8B5CF6 | bg-ai for decoration |
| Page | #F8FAFC | bg-background |
| Surface | #FFFFFF | bg-surface |
| Secondary surface | #F1F5F9 | bg-surface-secondary |
| Divider | #E2E8F0 | border-border |
| Primary text | #0F172A | text-foreground |
| Secondary text | #475569 | text-secondary-foreground |
| Muted text | #64748B | text-muted on white |
| Inverse text | #FFFFFF | text-inverse |
| Success | #16A34A | bg-success |
| Warning | #F59E0B | bg-warning text-foreground |
| Error | #DC2626 | bg-error text-inverse |
| Information | #2563EB | bg-info text-inverse |
| Hover | #1D4ED8 | hover:bg-primary-hover |
| Active | #1E40AF | active:bg-primary-active |
| Teal hover | #0F766E | hover:bg-teal-hover text-inverse |
| Focus | #2563EB | rq-focus or outline-focus-ring |
| Dark success | #166534 | text-success-text |
| Dark warning | #92400E | text-warning-text |
| Dark error | #991B1B | text-error-text |
| Dark information | #1E40AF | text-info-text |
| Dark AI | #5B21B6 | text-ai-text |

Use dark status text on light surfaces. Use `bg-success-text text-inverse` for a solid success button. Avoid small white text on teal, warning, success or AI fills. Use `text-secondary-foreground` on tinted surfaces and `border-muted` for essential field boundaries. Pair every status colour with words.

## Type and layout

Geist Sans is inherited. Apply `type-*` utilities from `src/styles/typography.css` to the correct HTML heading or paragraph. Sizes below assume a 16px root.

| Class | Size | Weight / line height |
|---|---|---|
| type-display | 36–48px | 700 / 1.12 |
| type-h1, type-page-title | 30–36px | 700 / 1.2 |
| type-h2 | 24–30px | 600 / 1.25 |
| type-h3, type-section-title | 24px | 600 / 1.3 |
| type-h4 | 20px | 600 / 1.4 |
| type-body-lg, type-body, type-body-sm | 18, 16, 14px | 400 / 1.5 |
| type-label, type-error | 14px | 500 / 1.5 |
| type-helper, type-caption | 14, 12px | 400 / 1.5 |

- Start mobile-first with `grid gap-4 p-4 md:grid-cols-2 md:p-6 xl:grid-cols-3`. Use `type-body-sm md:type-body` for responsive text. The three largest headings scale automatically.
- Use spacing steps `1 2 3 4 5 6 8 10 12 16` for 4, 8, 12, 16, 20, 24, 32, 40, 48, 64px. Apply to padding, margins or gaps.
- Use `rounded-sm` (6px), `rounded-md` (8px controls), `rounded-lg` (12px), `rounded-xl` or `rounded-card` (16px), `rounded-full` (9999px pills).
- Use `shadow-sm`, `shadow-md`, `shadow-lg` for increasing elevation. Prefer `shadow-card`, `shadow-dropdown`, `shadow-modal` where applicable.
- Use `motion-safe:transition-colors` with `duration-fast`, `duration-normal`, `duration-slow` (150, 200, 300ms).
- `h-control-sm/md/lg` gives 36/44/48px. Lucide React icons take `size-icon-sm`, `size-icon-md`, `size-icon-lg` (16/20/24px). Hide decorative icons from assistive technology and give icon-only buttons an aria-label.
- Use sm, md, lg, xl and 2xl at 40, 48, 64, 80 and 96rem. Check narrow screens, zoom, long labels and overflowing tables.

## Component reference

All visual components accept `className`. Native controls pass through standard attributes, events and React 19 refs. Field classes target the control. Use a wrapper for layout.

| Component | Props and choices |
|---|---|
| Button | variant primary (default), secondary, outline, ghost, danger, success, link. size sm, md (default), lg. loading disables clicks. disabled, leftIcon, rightIcon, fullWidth. Defaults to type button. |
| Input | label, required, helperText, error, leadingIcon, trailingIcon, readOnly, disabled, placeholder. type password adds a visibility toggle. |
| Textarea | Same field messages, rows (4 by default). |
| Select | options with value, label and optional disabled, optional placeholder. Use defaultValue="" for the placeholder. |
| Checkbox | label, helperText, error, checked or defaultChecked. |
| RadioGroup | Required name, label and options. Use value with onChange or defaultValue. Native values are submitted as strings. |
| DatePicker, SearchInput | Input props with fixed date or search type. Dates use YYYY-MM-DD for min, max and value. |
| Card | Compose CardHeader, CardTitle (h3), CardDescription, CardContent and CardFooter. All accept native element props. |
| Badge | variant primary, secondary, success, warning, error, information, neutral (default). |
| Alert | variant success, warning, error or information (default). Put the message in children. |
| Modal | open, onClose, title, description, children, footer, size sm/md/lg/xl. Native dialog handles keyboard containment. |
| ConfirmDialog | Modal props except footer. Add onConfirm, danger, loading, confirmLabel, cancelLabel. Parent controls closure. |
| Spinner, Skeleton | Spinner label defaults to Loading. Skeleton is decorative. Set dimensions using className. |
| Table | aria-label, loading, empty, columns, emptyMessage. Loading and empty replace children. Compose TableHeader, TableBody, TableRow, TableHead and TableCell. |
| Pagination | page (starts at 1), totalPages and onPageChange. Parent supplies the corresponding rows. |
| Toast | message, variant as for Alert, duration in ms and onDismiss. Prefer useToast() with the installed ToastProvider. Errors stay until dismissed. Others last 6000ms. Use 0 for persistent feedback. Hover or focus suspends dismissal. |
| EmptyState, ErrorState | title, description and optional action element. |

## Dashboard card

```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Badge, Button } from "@/components/ui";
import { Download } from "lucide-react";

export function Summary() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Applications</CardTitle>
        <CardDescription>Last seven days</CardDescription>
      </CardHeader>
      <CardContent><Badge variant="success">12 reviewed</Badge></CardContent>
      <CardFooter>
        <Button variant="outline" disabled leftIcon={<Download />}>Export unavailable</Button>
      </CardFooter>
    </Card>
  );
}
```

## Validated form

Register each input once. Pass its validation message to `error`. Use native required indicators with `noValidate` when Zod supplies the messages. This example validates locally.

```tsx
"use client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input, Textarea, Select, Checkbox, RadioGroup, DatePicker, Button, useToast } from "@/components/ui";

const schema = z.object({
  email: z.email("Enter a valid email"),
  team: z.string().min(1, "Choose a team"),
  notes: z.string(), date: z.string(), updates: z.boolean(),
  mode: z.string().min(1, "Choose a location")
});

export function Preferences() {
  const notify = useToast();
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  return (
    <form noValidate className="grid gap-4" onSubmit={handleSubmit(() => {
      notify({ variant: "success", message: "Form is valid" });
    })}>
      <Input label="Email" type="email" required helperText="Use your work email"
        {...register("email")} error={errors.email?.message} />
      <Select label="Team" required defaultValue="" placeholder="Choose a team"
        options={[{ label: "Design", value: "design" }]}
        {...register("team")} error={errors.team?.message} />
      <RadioGroup label="Location" required {...register("mode")} error={errors.mode?.message}
        options={[{label:"Remote",value:"remote"},{label:"Office",value:"office"}]} />
      <DatePicker label="Available from" {...register("date")} />
      <Textarea rows={3} label="Notes" {...register("notes")} />
      <Checkbox label="Receive updates" {...register("updates")} />
      <Button type="submit" loading={isSubmitting}>Validate</Button>
    </form>
  );
}
```

## Table, search and pagination

```tsx
"use client";
import { useState } from "react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, SearchInput, Pagination } from "@/components/ui";

export function People({ loading = false }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const rows = ["Ada", "Ravi", "Maya"].filter(name =>
    name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="grid gap-4">
      <SearchInput label="Find people" value={query}
        onChange={event => { setQuery(event.target.value); setPage(1); }} />
      <Table aria-label="People" loading={loading} empty={!rows.length} columns={1}>
        <TableHeader><TableRow><TableHead scope="col">Name</TableHead></TableRow></TableHeader>
        <TableBody>
          {rows.slice((page - 1) * 2, page * 2).map(name =>
            <TableRow key={name}><TableCell>{name}</TableCell></TableRow>)}
        </TableBody>
      </Table>
      {!loading && <Pagination page={page} totalPages={Math.ceil(rows.length / 2)} onPageChange={setPage} />}
    </div>
  );
}
```

## Modal, confirmation and direct toast

Keep the trigger mounted for focus restoration. For asynchronous actions, set loading during submission and close only after success. Show errors inside an open dialog so they stay accessible.

```tsx
"use client";
import { useState } from "react";
import { Button, Modal, ConfirmDialog, Toast } from "@/components/ui";

export function Dialogs() {
  const [panel, setPanel] = useState<"help" | "confirm" | "done" | null>(null);
  const close = () => setPanel(null);
  return (
    <>
      <Button variant="ghost" onClick={() => setPanel("help")}>Help</Button>
      <Modal title="About drafts" open={panel === "help"} onClose={close}
        footer={<Button onClick={close}>Done</Button>}>
        Drafts are private.
      </Modal>
      <Button variant="danger" onClick={() => setPanel("confirm")}>Discard draft</Button>
      <ConfirmDialog open={panel === "confirm"} title="Discard draft?"
        danger confirmLabel="Discard" description="This cannot be undone."
        onClose={close} onConfirm={() => setPanel("done")} />
      {panel === "done" && <Toast message="Action confirmed" onDismiss={close} />}
    </>
  );
}
```

## Loading, errors and empty results

Show one state at a time. Keep actionable failures visible until resolved. Give retry buttons a real callback.

```tsx
"use client";
import { Alert, Spinner, Skeleton, ErrorState, EmptyState, Button } from "@/components/ui";

export function Feedback({ state, retry }: {
  state: "loading" | "failed" | "empty" | "ready";
  retry: () => void;
}) {
  if (state === "loading") return <div><Spinner label="Loading people" /><Skeleton className="h-24" /></div>;
  if (state === "failed") return <ErrorState title="Could not load people"
    action={<Button onClick={retry}>Try again</Button>} />;
  if (state === "empty") return <EmptyState title="No matches" description="Try another search." />;
  return <Alert variant="success">People loaded.</Alert>;
}
```

## Accessibility checklist

- [ ] Supply a label or accessible name for every control. Check heading order and table column headers.
- [ ] Tab forward and backward, activate controls by keyboard and check visible focus. Escape should restore focus to the modal trigger.
- [ ] Verify errors and status updates with a screen reader. Keep essential information available outside timed notifications.
- [ ] Check normal text at 4.5:1 contrast and large text and essential control edges at 3:1. Check hover and focus too.
- [ ] Test reduced motion, 200% zoom, narrow layouts and touch targets of at least 24 by 24 CSS pixels or sufficient spacing.

## Pull request checklist

- [ ] Use central tokens. Avoid hardcoded colours in features.
- [ ] Reuse shared components. Check the barrel before proposing another shared component.
- [ ] Scope feature styles to their module. Coordinate global changes with team leaders.
- [ ] Use Lucide React icons and keep decorative icons hidden from screen readers.
- [ ] Preserve approved pages. Keep the homepage CSS Module, video and interactions isolated. Compare desktop and mobile when changing global styles.
- [ ] Check loading, disabled, error, empty and success states. Run `npm run lint`, `npx tsc --noEmit` and `npm run build`.
