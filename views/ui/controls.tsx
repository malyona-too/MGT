"use client";

import { useActionState, type ComponentProps, type ReactNode } from "react";
import { makeDate, MONTHS, daysInMonth, parts } from "@/lib/date";
import { cleanNumber } from "@/lib/number";
import { Icon } from "./Icon";

const square = "grid size-11 place-items-center rounded-lg border border-edge bg-panel text-accent";
const input = "h-10 w-full rounded-lg border border-edge bg-canvas px-3.5 text-sm placeholder:text-muted";
const primary = "h-9 rounded-[7px] bg-accent text-sm font-semibold text-canvas";

export const buttonStyles = { square, primary };

/** Large select used in the toolbars. */
export function Select({ className = "", children, ...props }: ComponentProps<"select">) {
  return (
    <span className={`relative inline-block ${className}`}>
      <select
        className="h-11 w-full appearance-none rounded-lg border border-edge bg-panel pr-10 pl-[15px] text-xl font-semibold"
        {...props}
      >
        {children}
      </select>
      <Icon name="open" className="pointer-events-none absolute top-2.5 right-[11px] text-accent" />
    </span>
  );
}

type DateProps = { date: string; today: string; setDate: (date: string) => void };

/** Day, month and year selects. Pass `show` to leave some out. */
export function DateSelects({ date, today, setDate, show = "dmy" }: DateProps & { show?: string }) {
  const { year, month, day } = parts(date);
  const thisYear = parts(today).year;
  const firstYear = Math.min(year, thisYear - 5);
  const lastYear = Math.max(year, thisYear + 1);
  return (
    <>
      {show.includes("d") && (
        <Select aria-label="Day" className="w-[92px]" value={day} onChange={(e) => setDate(makeDate(year, month, +e.target.value))}>
          {Array.from({ length: daysInMonth(year, month) }, (_, i) => <option key={i}>{i + 1}</option>)}
        </Select>
      )}
      {show.includes("m") && (
        <Select aria-label="Month" className="w-[168px]" value={month} onChange={(e) => setDate(makeDate(year, +e.target.value, day))}>
          {MONTHS.map((name, i) => <option key={name} value={i}>{name}</option>)}
        </Select>
      )}
      <Select aria-label="Year" className="w-[116px]" value={year} onChange={(e) => setDate(makeDate(+e.target.value, month, day))}>
        {Array.from({ length: lastYear - firstYear + 1 }, (_, i) => <option key={i}>{firstYear + i}</option>)}
      </Select>
    </>
  );
}

export function TodayButton({ today, setDate }: Omit<DateProps, "date">) {
  return (
    <button type="button" className="h-11 rounded-lg border border-edge bg-panel px-[15px] text-xl font-semibold" onClick={() => setDate(today)}>
      Today
    </button>
  );
}

/** Previous and next buttons at the bottom right. */
export function Pager({ unit, step }: { unit: string; step: (count: number) => void }) {
  return (
    <div className="mt-4 flex justify-end gap-3">
      <button type="button" className={square} aria-label={`Previous ${unit}`} onClick={() => step(-1)}>
        <Icon name="previous" />
      </button>
      <button type="button" className={square} aria-label={`Next ${unit}`} onClick={() => step(1)}>
        <Icon name="next" />
      </button>
    </div>
  );
}

function Label({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-[13px] leading-4 text-soft">
      <span className="mb-1 block">{label}</span>
      {children}
    </label>
  );
}

export function Field({ label, ...props }: { label: string } & ComponentProps<"input">) {
  return (
    <Label label={label}>
      <input required className={`${input} text-ink`} {...props} />
    </Label>
  );
}

export function NewPasswordField(props: ComponentProps<typeof Field>) {
  return (
    <Field type="password" minLength={8} pattern="[ -~]+" title="English letters, numbers and symbols only" autoComplete="new-password" {...props} />
  );
}

/** Text field that drops anything but a number while typing. */
export function NumberField({ digits, ...props }: { digits: number } & ComponentProps<typeof Field>) {
  return (
    <Field
      inputMode="numeric"
      autoComplete="off"
      placeholder="0"
      onInput={(e) => {
        const field = e.currentTarget;
        const clean = cleanNumber(field.value, digits);
        if (clean !== field.value) field.value = clean;
      }}
      {...props}
    />
  );
}

export function SelectField({
  label, placeholder, options, defaultValue = "", ...props
}: { label: string; placeholder: string; options: readonly string[] } & ComponentProps<"select">) {
  return (
    <Label label={label}>
      <span className="relative block">
        <select
          required
          defaultValue={defaultValue}
          className={`${input} appearance-none pr-10 text-ink has-[option[value='']:checked]:text-muted`}
          {...props}
        >
          <option value="" disabled>{placeholder}</option>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
        <Icon name="open" className="pointer-events-none absolute top-2 right-[11px] text-accent" />
      </span>
    </Label>
  );
}

/** Card with a form. The action returns the message shown under the fields. */
export function FormCard({
  title, subtitle, submit, action, className = "", children,
}: {
  title: string;
  subtitle?: string;
  submit: string;
  action: (message: string, data: FormData) => Promise<string>;
  className?: string;
  children: ReactNode;
}) {
  const [message, formAction, pending] = useActionState(action, "");
  return (
    <form action={formAction} className={`flex flex-col gap-3 rounded-[10px] border border-line bg-panel px-[23px] py-[21px] ${className}`}>
      <div className="mb-2">
        <h2 className="text-xl leading-6 font-semibold">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-soft">{subtitle}</p>}
      </div>
      {children}
      <p role="status" className="text-sm text-soft empty:hidden">{message}</p>
      <button disabled={pending} className={`${primary} mt-auto w-[164px] self-end`}>{submit}</button>
    </form>
  );
}
