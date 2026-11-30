"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, isPasswordValid, sessionToken } from "./auth";

export async function loginAction(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const token = sessionToken();

  if (!token || !isPasswordValid(password)) {
    redirect("/admin/jokers?error=1");
  }

  const jar = await cookies();
  jar.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: 60 * 60 * 8, // 8 h
  });

  redirect("/admin/jokers");
}

export async function logoutAction() {
  const jar = await cookies();
  jar.delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin/jokers");
}
