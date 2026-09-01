import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CATEGORIES,
  MAX_NOTES_LEN,
  type Category,
  type Opportunity,
  todayISO,
  validate,
} from "@/lib/opportunities";

type Props = {
  items: Opportunity[];
  editing: Opportunity | null;
  onSubmit: (item: Opportunity) => void;
  onCancelEdit: () => void;
};

const empty = { name: "", category: "club" as Category, deadline: "", notes: "" };

export function OpportunityForm({ items, editing, onSubmit, onCancelEdit }: Props) {
  const [draft, setDraft] = useState(empty);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editing) {
      setDraft({
        name: editing.name,
        category: editing.category,
        deadline: editing.deadline,
        notes: editing.notes,
      });
      setError(null);
    }
  }, [editing]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const message = validate(draft, items, editing?.id);
    if (message) {
      setError(message);
      return;
    }
    setError(null);
    onSubmit({
      id: editing?.id ?? "",
      name: draft.name.trim(),
      category: draft.category,
      deadline: draft.deadline,
      notes: draft.notes.trim(),
    });
    setDraft(empty);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Opportunity name</Label>
        <Input
          id="name"
          value={draft.name}
          placeholder="e.g. Horizon STEM Scholarship"
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select
            value={draft.category}
            onValueChange={(v) => setDraft({ ...draft, category: v as Category })}
          >
            <SelectTrigger id="category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c} className="capitalize">
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="deadline">Deadline</Label>
          <Input
            id="deadline"
            type="date"
            min="1900-01-01"
            value={draft.deadline}
            onChange={(e) => setDraft({ ...draft, deadline: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <Label htmlFor="notes">Notes</Label>
          <span className="text-xs text-muted-foreground">
            {draft.notes.length}/{MAX_NOTES_LEN}
          </span>
        </div>
        <Textarea
          id="notes"
          rows={3}
          value={draft.notes}
          placeholder="Requirements, contacts, links…"
          onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
        />
      </div>

      {error ? (
        <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="flex gap-2">
        <Button type="submit" className="flex-1">
          {editing ? "Save changes" : "Add deadline"}
        </Button>
        {editing ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setDraft(empty);
              setError(null);
              onCancelEdit();
            }}
          >
            Cancel
          </Button>
        ) : (
          <Button
            type="button"
            variant="ghost"
            onClick={() => setDraft({ ...draft, deadline: todayISO() })}
          >
            Today
          </Button>
        )}
      </div>
    </form>
  );
}
