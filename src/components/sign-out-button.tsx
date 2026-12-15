"use client";

import { signOut } from "@/app/actions/portal";

export function SignOutButton() {
  return (
    <form action={signOut}>
      <button className="btn btn-secondary btn-sm" type="submit">Sign out</button>
    </form>
  );
}
