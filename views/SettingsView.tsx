"use client";

import Link from "next/link";
import { changePassword } from "@/controllers/useAccount";
import { Field, FormCard, NewPasswordField } from "./ui/controls";
import { Icon } from "./ui/Icon";

export function SettingsView() {
  return (
    <>
      <h1 className="sr-only">Settings</h1>
      <FormCard title="My account" subtitle="Change your password" submit="Change password" action={changePassword} className="w-full max-w-[564px]">
        <Field label="Current password" name="current" type="password" autoComplete="current-password" placeholder="Enter current password" />
        <NewPasswordField label="New password" name="password" placeholder="Enter new password" />
        <NewPasswordField label="Repeat new password" name="repeat" placeholder="Enter new password again" />
      </FormCard>
    </>
  );
}

export function AdminLink() {
  return (
    <Link href="/settings/admin" className="mt-3 flex h-14 w-[280px] items-center gap-3 rounded-lg border border-edge bg-panel px-[15px] font-semibold">
      <Icon name="shield" className="text-accent" />
      Admin panel
    </Link>
  );
}
