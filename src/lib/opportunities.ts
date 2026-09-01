export const CATEGORIES = ["club", "scholarship", "internship"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Opportunity = {
  id: string;
  name: string;
  category: Category;
  deadline: string; // YYYY-MM-DD
  notes: string;
};

export const MAX_NAME_LEN = 120;
export const MAX_NOTES_LEN = 500;

const STORAGE_KEY = "deadlines.v1";

export function todayISO(): string {
  const d = new Date();
  const tz = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return tz.toISOString().slice(0, 10);
}

export function daysUntil(deadline: string, today = todayISO()): number {
  const a = Date.parse(`${deadline}T00:00:00`);
  const b = Date.parse(`${today}T00:00:00`);
  return Math.round((a - b) / 86400000);
}

export type Flag = "OVERDUE" | "DUE SOON" | "OK";

export function flagOf(item: Opportunity, withinDays = 7, today = todayISO()): Flag {
  const days = daysUntil(item.deadline, today);
  if (days < 0) return "OVERDUE";
  if (days <= withinDays) return "DUE SOON";
  return "OK";
}

export function relativeLabel(deadline: string, today = todayISO()): string {
  const days = daysUntil(deadline, today);
  if (days === 0) return "due today";
  if (days === 1) return "due tomorrow";
  if (days > 0) return `in ${days} days`;
  return `${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} ago`;
}

/** Mirrors the Python validation rules. Returns an error message or null. */
export function validate(
  draft: { name: string; category: string; deadline: string; notes: string },
  existing: Opportunity[],
  ignoreId?: string,
): string | null {
  const name = draft.name.trim();
  if (!name) return "Name cannot be empty.";
  if (name.length > MAX_NAME_LEN) return `Name must be at most ${MAX_NAME_LEN} characters.`;
  if (!CATEGORIES.includes(draft.category as Category))
    return `Category must be one of: ${CATEGORIES.join(", ")}.`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.deadline)) return "Deadline must be a valid date.";
  const parsed = new Date(`${draft.deadline}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "Deadline must be a valid date.";
  if (draft.notes.trim().length > MAX_NOTES_LEN)
    return `Notes must be at most ${MAX_NOTES_LEN} characters.`;
  const clash = existing.some(
    (i) =>
      i.id !== ignoreId &&
      i.name.trim().toLowerCase() === name.toLowerCase() &&
      i.category === draft.category,
  );
  if (clash) return `"${name}" already exists in ${draft.category}.`;
  return null;
}

export function filterOpportunities(
  items: Opportunity[],
  opts: {
    category?: Category | "all";
    withinDays?: number | null;
    includeOverdue?: boolean;
    search?: string;
    today?: string;
  } = {},
): Opportunity[] {
  const today = opts.today ?? todayISO();
  let result = [...items];
  if (opts.category && opts.category !== "all") {
    result = result.filter((i) => i.category === opts.category);
  }
  if (opts.includeOverdue === false) {
    result = result.filter((i) => daysUntil(i.deadline, today) >= 0);
  }
  if (opts.withinDays != null) {
    result = result.filter((i) => {
      const d = daysUntil(i.deadline, today);
      return d >= 0 && d <= opts.withinDays!;
    });
  }
  const q = opts.search?.trim().toLowerCase();
  if (q) {
    result = result.filter(
      (i) => i.name.toLowerCase().includes(q) || i.notes.toLowerCase().includes(q),
    );
  }
  return result.sort((a, b) =>
    a.deadline === b.deadline
      ? a.name.toLowerCase().localeCompare(b.name.toLowerCase())
      : a.deadline < b.deadline
        ? -1
        : 1,
  );
}

export function loadItems(): Opportunity[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i) => i && typeof i.name === "string" && CATEGORIES.includes(i.category),
    ) as Opportunity[];
  } catch {
    return [];
  }
}

export function saveItems(items: Opportunity[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function seedItems(): Opportunity[] {
  const base = new Date();
  const iso = (offset: number) => {
    const d = new Date(base.getTime() + offset * 86400000);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };
  return [
    {
      id: newId(),
      name: "Robotics Club officer application",
      category: "club",
      deadline: iso(3),
      notes: "Needs a short statement of interest.",
    },
    {
      id: newId(),
      name: "Horizon STEM Scholarship",
      category: "scholarship",
      deadline: iso(12),
      notes: "Two recommendation letters + 500-word essay.",
    },
    {
      id: newId(),
      name: "Northwind Summer Internship",
      category: "internship",
      deadline: iso(-2),
      notes: "Rolling review, late applications discouraged.",
    },
    {
      id: newId(),
      name: "Debate Society tryouts",
      category: "club",
      deadline: iso(30),
      notes: "",
    },
  ];
}
