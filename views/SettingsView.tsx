"use client";

import Link from "next/link";
import { changePassword } from "@/controllers/useAccount";
import { Field, FormCard } from "./ui/controls";
import { Icon } from "./ui/Icon";

export function SettingsView() {
  return (
    <>
      <h1 className="sr-only">Settings</h1>
      <FormCard title="My account" subtitle="Change your password" submit="Change password" action={changePassword} className="w-full max-w-[564px]">
        <Field label="Current password" name="current" type="password" autoComplete="current-password" placeholder="Enter current password" />
        <Field label="New password" name="password" type="password" autoComplete="new-password" placeholder="Enter new password" />
        <Field label="Repeat new password" name="repeat" type="password" autoComplete="new-password" placeholder="Enter new password again" />
      </FormCard>
      <Link href="/settings/admin" className="mt-3 flex h-14 w-[280px] items-center gap-3 rounded-lg border border-edge bg-panel px-[15px] font-semibold">
        <Icon name="shield" className="text-accent" />
        Admin panel
      </Link>
    </>
  );
}
