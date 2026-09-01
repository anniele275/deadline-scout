import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  CircleAlert,
  CircleCheck,
  GraduationCap,
  Briefcase,
  Users,
  Pencil,
  Trash2,
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { OpportunityForm } from "@/components/OpportunityForm";
import {
  CATEGORIES,
  type Category,
  type Opportunity,
  daysUntil,
  filterOpportunities,
  flagOf,
  loadItems,
  newId,
  relativeLabel,
  saveItems,
  seedItems,
  todayISO,
} from "@/lib/opportunities";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Deadline Tracker — Clubs, Scholarships & Internships" },
      {
        name: "description",
        content:
          "Track club, scholarship, and internship deadlines in one place. Filter by category and see what's due soon or overdue at a glance.",
      },
      { property: "og:title", content: "Deadline Tracker — Clubs, Scholarships & Internships" },
      {
        property: "og:description",
        content:
          "Track club, scholarship, and internship deadlines in one place, filter by category, and flag upcoming due dates.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const categoryMeta: Record<Category, { icon: typeof Users; text: string; dot: string }> = {
  club: { icon: Users, text: "text-club", dot: "bg-club" },
  scholarship: { icon: GraduationCap, text: "text-scholarship", dot: "bg-scholarship" },
  internship: { icon: Briefcase, text: "text-internship", dot: "bg-internship" },
};

function FlagBadge({ item, within }: { item: Opportunity; within: number }) {
  const flag = flagOf(item, within);
  if (flag === "OVERDUE")
    return (
      <Badge className="gap-1 border-transparent bg-destructive/15 text-destructive">
        <CircleAlert className="size-3.5" /> Overdue
      </Badge>
    );
  if (flag === "DUE SOON")
    return (
      <Badge className="gap-1 border-transparent bg-warning/20 text-warning">
        <CalendarClock className="size-3.5" /> Due soon
      </Badge>
    );
  return (
    <Badge className="gap-1 border-transparent bg-success/15 text-success">
      <CircleCheck className="size-3.5" /> On track
    </Badge>
  );
}

function Index() {
  const [items, setItems] = useState<Opportunity[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [category, setCategory] = useState<Category | "all">("all");
  const [within, setWithin] = useState(7);
  const [onlyUpcoming, setOnlyUpcoming] = useState(false);
  const [hideOverdue, setHideOverdue] = useState(false);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Opportunity | null>(null);

  useEffect(() => {
    const stored = loadItems();
    setItems(stored.length ? stored : seedItems());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveItems(items);
  }, [items, hydrated]);

  const visible = useMemo(
    () =>
      filterOpportunities(items, {
        category,
        withinDays: onlyUpcoming ? within : null,
        includeOverdue: !hideOverdue,
        search,
      }),
    [items, category, within, onlyUpcoming, hideOverdue, search],
  );

  const stats = useMemo(() => {
    const today = todayISO();
    return {
      total: items.length,
      overdue: items.filter((i) => daysUntil(i.deadline, today) < 0).length,
      soon: items.filter((i) => flagOf(i, within, today) === "DUE SOON").length,
      next: filterOpportunities(items, { includeOverdue: false })[0] ?? null,
    };
  }, [items, within]);

  function upsert(item: Opportunity) {
    if (item.id) {
      setItems((prev) => prev.map((i) => (i.id === item.id ? item : i)));
      setEditing(null);
    } else {
      setItems((prev) => [...prev, { ...item, id: newId() }]);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Opportunity tracker
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Never miss a deadline again
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Keep club applications, scholarships, and internships in one list — filtered by
              category and flagged the moment they're due.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <StatCard label="Tracked" value={String(stats.total)} />
            <StatCard label={`Due in ${within}d`} value={String(stats.soon)} tone="warning" />
            <StatCard label="Overdue" value={String(stats.overdue)} tone="destructive" />
            <StatCard
              label="Next up"
              value={stats.next ? relativeLabel(stats.next.deadline) : "—"}
              caption={stats.next?.name}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:px-8 lg:grid-cols-[1fr_22rem]">
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Tabs value={category} onValueChange={(v) => setCategory(v as Category | "all")}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                {CATEGORIES.map((c) => (
                  <TabsTrigger key={c} value={c} className="capitalize">
                    {c}s
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <div className="relative min-w-[12rem] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search names and notes"
                className="pl-9"
                aria-label="Search opportunities"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg border bg-card px-4 py-3">
            <div className="flex items-center gap-2">
              <Switch id="upcoming" checked={onlyUpcoming} onCheckedChange={setOnlyUpcoming} />
              <Label htmlFor="upcoming" className="text-sm">
                Only due within
              </Label>
              <Input
                type="number"
                min={0}
                max={365}
                value={within}
                onChange={(e) => setWithin(Math.max(0, Number(e.target.value) || 0))}
                className="h-8 w-16"
                aria-label="Days window"
              />
              <span className="text-sm text-muted-foreground">days</span>
            </div>
            <div className="flex items-center gap-2">
              <Switch id="overdue" checked={hideOverdue} onCheckedChange={setHideOverdue} />
              <Label htmlFor="overdue" className="text-sm">
                Hide overdue
              </Label>
            </div>
          </div>

          <ul className="space-y-3">
            {visible.map((item) => {
              const meta = categoryMeta[item.category];
              const Icon = meta.icon;
              return (
                <li
                  key={item.id}
                  className="group relative overflow-hidden rounded-xl border bg-card p-4 transition-shadow hover:shadow-md"
                >
                  <span className={`absolute inset-y-0 left-0 w-1 ${meta.dot}`} aria-hidden />
                  <div className="flex flex-wrap items-start justify-between gap-3 pl-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Icon className={`size-4 shrink-0 ${meta.text}`} aria-hidden />
                        <h3 className="truncate text-base font-semibold">{item.name}</h3>
                        <span className="text-xs capitalize text-muted-foreground">
                          {item.category}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {new Date(`${item.deadline}T00:00:00`).toLocaleDateString(undefined, {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}{" "}
                        · {relativeLabel(item.deadline)}
                      </p>
                      {item.notes ? (
                        <p className="mt-2 max-w-prose text-sm text-foreground/80">{item.notes}</p>
                      ) : null}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <FlagBadge item={item} within={within} />
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Edit ${item.name}`}
                          onClick={() => {
                            setEditing(item);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => {
                            setItems((prev) => prev.filter((i) => i.id !== item.id));
                            if (editing?.id === item.id) setEditing(null);
                          }}
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {hydrated && visible.length === 0 ? (
            <div className="rounded-xl border border-dashed px-6 py-14 text-center">
              <CalendarClock className="mx-auto size-8 text-muted-foreground" aria-hidden />
              <p className="mt-3 font-medium">No matching opportunities</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Adjust your filters, or add a deadline to get started.
              </p>
            </div>
          ) : null}
        </section>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                {editing ? "Edit opportunity" : "Add an opportunity"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <OpportunityForm
                items={items}
                editing={editing}
                onSubmit={upsert}
                onCancelEdit={() => setEditing(null)}
              />
            </CardContent>
          </Card>
        </aside>
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  caption,
  tone,
}: {
  label: string;
  value: string;
  caption?: string | undefined;
  tone?: "warning" | "destructive" | undefined;
}) {
  const toneClass =
    tone === "warning" ? "text-warning" : tone === "destructive" ? "text-destructive" : "";
  return (
    <div className="rounded-xl border bg-card px-4 py-3">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={`mt-1 truncate text-xl font-semibold ${toneClass}`}>{value}</p>
      {caption ? <p className="truncate text-xs text-muted-foreground">{caption}</p> : null}
    </div>
  );
}
