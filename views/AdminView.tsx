"use client";

import { changePassword, createUser, useAddExercise } from "@/controllers/useAccount";
import { MUSCLE_GROUPS } from "@/models/workout";
import { Field, FormCard, SelectField } from "./ui/controls";

export function AdminView() {
  return (
    <>
      <h1 className="sr-only">Admin panel</h1>
      <div className="grid gap-5 lg:min-h-[338px] lg:grid-cols-3">
        <FormCard title="Create user" submit="Create user" action={createUser}>
          <Field label="Email" name="email" type="email" autoComplete="off" placeholder="name@email.com" />
          <Field label="Password" name="password" type="password" autoComplete="new-password" placeholder="Enter password" />
        </FormCard>
        <FormCard title="Change user password" submit="Change password" action={changePassword}>
          <SelectField label="User" name="user" placeholder="No users yet" options={[]} />
          <Field label="New password" name="password" type="password" autoComplete="new-password" placeholder="Enter new password" />
          <Field label="Repeat new password" name="repeat" type="password" autoComplete="new-password" placeholder="Enter new password again" />
        </FormCard>
        <FormCard title="Add workout" submit="Add workout" action={useAddExercise()}>
          <Field label="Workout name" name="name" maxLength={50} placeholder="Enter workout name" />
          <SelectField label="Muscle group" name="group" placeholder="Choose muscle group" options={MUSCLE_GROUPS} />
        </FormCard>
      </div>
    </>
  );
}
