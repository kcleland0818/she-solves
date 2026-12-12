import { useId, useState } from "react";
import { UserRound, Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { addStudent, getStudents, MAX_NAME, renameStudent, type Student } from "@/lib/students";

interface Props {
  active: Student;
  onChange: (id: string) => void;
}

const StudentSwitcher = ({ active, onChange }: Props) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [renaming, setRenaming] = useState(false);
  const inputId = useId();
  const errorId = useId();
  const students = open ? getStudents() : [];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (renaming) {
      if (!renameStudent(active.id, name)) return setError("Please type a name that no other student on this device uses.");
      onChange(active.id);
    } else {
      const s = addStudent(name);
      if (!s) return setError("Please type a name that no other student on this device uses.");
      onChange(s.id);
    }
    setName(""); setError(""); setRenaming(false); setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); setError(""); setName(""); setRenaming(false); }}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="h-11 rounded-full px-3 text-xs md:text-sm font-bold" aria-label={`Student: ${active.name}. Change student`}>
          <UserRound aria-hidden="true" />
          <span className="max-w-[7rem] truncate">{active.name}</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Who's learning?</DialogTitle>
          <DialogDescription>Each student's lessons and practice are saved on this device.</DialogDescription>
        </DialogHeader>
        <ul className="grid gap-2" aria-label="Students on this device">
          {students.map((s) => {
            const current = s.id === active.id;
            return (
              <li key={s.id}>
                <Button
                  type="button"
                  variant={current ? "default" : "outline"}
                  className="w-full min-h-11 justify-between"
                  aria-current={current ? "true" : undefined}
                  onClick={() => { onChange(s.id); setOpen(false); }}
                >
                  <span className="truncate">{s.name}</span>
                  {current && <><Check aria-hidden="true" /><span className="sr-only">(current student)</span></>}
                </Button>
              </li>
            );
          })}
        </ul>
        <form onSubmit={submit} className="grid gap-2 border-t border-border pt-3">
          <Label htmlFor={inputId}>{renaming ? `New name for ${active.name}` : "Add a student"}</Label>
          <div className="flex gap-2">
            <Input
              id={inputId}
              value={name}
              maxLength={MAX_NAME}
              autoComplete="off"
              className="min-h-11"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={(e) => setName(e.target.value)}
            />
            <Button type="submit" className="min-h-11">{renaming ? "Save" : <><Plus aria-hidden="true" />Add</>}</Button>
          </div>
          {error && <p id={errorId} role="alert" className="text-sm text-destructive">{error}</p>}
          {!renaming && (
            <Button type="button" variant="ghost" className="min-h-11 justify-self-start" onClick={() => { setRenaming(true); setName(active.name); setError(""); }}>
              Rename {active.name}
            </Button>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default StudentSwitcher;
