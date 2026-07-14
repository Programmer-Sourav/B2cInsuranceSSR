"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import FormField from "../molecules/FormField";
import Button from "../atoms/Button";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";

export default function LoginForm() {
  const { login, status } = useAuth();
  const theme = useTheme();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState({ email: "", password: "" });
  const [formError, setFormError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError(null);
    const ok = await login(form.email, form.password, theme.themeKey);
    if (ok) {
      router.push(searchParams.get("next") || "/");
    } else {
      setFormError("Invalid email or password.");
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-describedby={formError ? "login-error" : undefined}>
      <FormField
        label="Email"
        id="email"
        type="email"
        required
        value={form.email}
        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
      />
      <FormField
        label="Password"
        id="password"
        type="password"
        required
        value={form.password}
        onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
      />
      {formError && (
        <p id="login-error" role="alert" className="brisk-field-error">
          {formError}
        </p>
      )}
      <Button type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Signing in\u2026" : "Log in"}
      </Button>
    </form>
  );
}
