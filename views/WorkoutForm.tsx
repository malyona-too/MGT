"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { Entry, Exercise } from "@/models/workout";
import { buttonStyles, NumberField, SelectField } from "./ui/controls";
import { Icon } from "./ui/Icon";

type Props = {
  entry: Entry | null;
  exercises: Exercise[];
  lastEntry: (exercise: string) => Entry | undefined;
  pending: boolean;
  save: (data: FormData) => void;
  remove: () => void;
  close: () => void;
};

export function WorkoutForm({ entry, exercises, lastEntry, pending, save, remove, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [last, setLast] = useState<Entry>();
  const [typed, setTyped] = useState(false);
  const numbers = entry ?? last;
  const title = entry ? "Edit workout" : "Add workout";

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      // The close event is async: ignore it if the effect has already reopened the dialog (Strict Mode).
      onClose={(e) => !e.currentTarget.open && close()}
      className="m-auto w-[440px] max-w-[calc(100vw-2rem)] rounded-[10px] border border-edge bg-panel p-[23px] text-ink backdrop:bg-deep/70"
    >
      {/* Not a form action: React would clear the fields when saving fails. */}
      <form onSubmit={(e) => { e.preventDefault(); save(new FormData(e.currentTarget)); }}>
        <h2 className="mb-5 text-xl leading-6 font-semibold">{title}</h2>
        <SelectField label="Workout" name="exercise" placeholder={exercises.length ? "Choose workout" : "None yet: add one in the admin panel"} defaultValue={entry?.exercise} options={exercises.map((x) => x.name)} onChange={(e) => !typed && setLast(lastEntry(e.target.value))} />
        {/* The key resets the fields, so they pick up the new default values. */}
        <div key={numbers?.id} onInput={() => setTyped(true)} className="mt-3 grid grid-cols-3 gap-4">
          <NumberField label="Weight (kg)" name="weight" digits={3} inputMode="decimal" pattern="\d+(\.(00?|25|50?|75))?" title="0 to 999.75, in steps of 0.25" defaultValue={numbers?.weight} />
          <NumberField label="Reps" name="reps" digits={2} pattern="0?[1-9]|[1-9]\d" title="1 to 99" defaultValue={numbers?.reps} />
          <NumberField label="Sets" name="sets" digits={2} pattern="0?[1-9]|[1-9]\d" title="1 to 99" defaultValue={numbers?.sets} />
        </div>
        <div className="mt-[18px] flex justify-end gap-3">
          {entry && (
            <button type="button" disabled={pending} aria-label="Delete workout" className="mr-auto text-accent" onClick={remove}>
              <Icon name="trash" />
            </button>
          )}
          <button type="button" className="h-9 w-[120px] rounded-[7px] border border-edge text-sm font-semibold" onClick={close}>Cancel</button>
          <button disabled={pending} className={`${buttonStyles.primary} w-[120px]`}>{entry ? "Save" : "Add workout"}</button>
        </div>
      </form>
    </dialog>
  );
}
