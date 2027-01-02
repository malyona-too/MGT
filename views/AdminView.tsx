"use client";

import { submitExercise, useChangeUserPassword, useCreateUser } from "@/controllers/useAccount";
import type { UserOption } from "@/models/user";
import { MUSCLE_GROUPS, NAME_PATTERN } from "@/models/workout";
import { Field, FormCard, NewPasswordField, SelectField } from "./ui/controls";

export function AdminView({ users }: { users: UserOption[] }) {
  return (
    <>
      <h1 className="sr-only">Admin panel</h1>
      <div className="grid gap-5 lg:min-h-[338px] lg:grid-cols-3">
        <FormCard title="Create user" submit="Create user" action={useCreateUser()}>
          <Field label="Email" name="email" type="email" autoComplete="off" placeholder="name@email.com" />
          <NewPasswordField label="Password" name="password" placeholder="Enter password" />
        </FormCard>
        <FormCard title="Change user password" submit="Change password" action={useChangeUserPassword(users)}>
          <SelectField label="User" name="user" placeholder="Choose user" options={users.map((u) => u.email)} />
          <NewPasswordField label="New password" name="password" placeholder="Enter new password" />
          <NewPasswordField label="Repeat new password" name="repeat" placeholder="Enter new password again" />
        </FormCard>
        <FormCard title="Add workout" submit="Add workout" action={submitExercise}>
          <Field label="Workout name" name="name" maxLength={50} pattern={NAME_PATTERN} title="English letters, numbers, spaces and - ' ( ) / . & + only" placeholder="Enter workout name" />
          <SelectField label="Muscle group" name="group" placeholder="Choose muscle group" options={MUSCLE_GROUPS} />
        </FormCard>
      </div>
    </>
  );
}
