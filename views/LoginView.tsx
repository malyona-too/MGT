"use client";

import Image from "next/image";
import { useState } from "react";
import { useSignIn } from "@/controllers/useAccount";
import { Icon } from "./ui/Icon";

const input = "h-11 w-full rounded-lg border border-edge bg-canvas pl-[47px] text-sm placeholder:text-muted";
const inputIcon = "pointer-events-none absolute top-2.5 left-3.5 text-muted";

export function LoginView() {
  const { signIn, error, pending } = useSignIn();
  const [visible, setVisible] = useState(false);
  const [forgot, setForgot] = useState(false);

  return (
    <main className="relative isolate grid bg-canvas min-h-screen place-items-center p-4">
      <Image src="/login-bg.jpg" alt="" fill preload sizes="100vw" className="-z-10 object-cover mix-blend-soft-light" />
      <form onSubmit={(e) => { e.preventDefault(); setForgot(false); signIn(new FormData(e.currentTarget)); }} className="w-full max-w-[440px] rounded-[14px] border border-line bg-panel px-[39px] pt-[35px] pb-[62px] text-sm">
        <div className="border-b border-accent pb-1 text-center">
          <span className="inline-grid size-11 place-items-center rounded-[11px] bg-accent text-canvas"><Icon name="brand" /></span>
          <p className="mt-1.5 text-lg leading-[22px] font-bold">MALYONA GYM TRACKER</p>
        </div>
        <h1 className="mt-[22px] text-2xl leading-[29px] font-bold">Sign in</h1>

        <label htmlFor="email" className="mt-4 mb-2 block font-semibold">Email</label>
        <div className="relative">
          <Icon name="email" className={inputIcon} />
          <input id="email" name="email" type="email" required autoComplete="username" placeholder="name@email.com" className={`${input} pr-3.5`} />
        </div>

        <div className="mt-[18px] mb-2 flex justify-between font-semibold">
          <label htmlFor="password">Password</label>
          <button type="button" className="text-accent" onClick={() => setForgot(true)}>Forgot password?</button>
        </div>
        <div className="relative">
          <Icon name="password" className={inputIcon} />
          <input id="password" name="password" type={visible ? "text" : "password"} required autoComplete="current-password" placeholder="Enter your password" className={`${input} pr-12`} />
          <button type="button" aria-label="Show password" aria-pressed={visible} className="absolute top-2.5 right-3.5 text-soft" onClick={() => setVisible(!visible)}>
            <Icon name="eye" />
          </button>
        </div>
        <p role="status" className="mt-2 text-soft empty:hidden">{forgot ? "Ask your administrator to set a new password." : error}</p>

        <label className="mt-[22px] flex items-center gap-2.5">
          <input name="remember" type="checkbox" className="size-4 accent-accent" />
          Keep me signed in
        </label>
        <button disabled={pending} className="mt-6 h-[46px] w-full rounded-lg bg-accent text-base font-semibold text-canvas">Sign in</button>
        <p className="mt-10 text-center text-soft">No account or locked out? Contact your administrator.</p>
      </form>
    </main>
  );
}
