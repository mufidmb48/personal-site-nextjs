"use client";

import { AlertCircle, Lock, LogIn, Mail } from "lucide-react";
import { useActionState } from "react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from "@/components/ui";
import {
  loginAdminAction,
  type LoginActionState,
} from "@/lib/admin/auth-actions";

const initialState: LoginActionState = { error: null };

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAdminAction,
    initialState,
  );

  return (
    <Card variant="elevated" shape="xl" padding="lg" className="w-full max-w-md">
      <CardHeader className="pb-4">
        <CardTitle className="type-headline-small">Administrator Sign In</CardTitle>
        <CardDescription>
          Sign in with your Supabase administrator account to manage posts,
          projects, media, and taxonomy.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form action={formAction} className="flex flex-col gap-4" noValidate>
          {state.error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-md border border-error/40 bg-error-container px-3.5 py-3 text-on-error-container"
            >
              <AlertCircle
                size={18}
                strokeWidth={2}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-error"
              />
              <p className="type-body-small">{state.error}</p>
            </div>
          )}

          <Input
            name="email"
            type="email"
            label="Email address"
            placeholder="admin@example.com"
            autoComplete="email"
            required
            disabled={isPending}
            leadingIcon={<Mail size={18} strokeWidth={1.8} />}
          />

          <Input
            name="password"
            type="password"
            label="Password"
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            disabled={isPending}
            leadingIcon={<Lock size={18} strokeWidth={1.8} />}
          />

          <Button
            type="submit"
            variant="filled"
            size="lg"
            fullWidth
            loading={isPending}
            leadingIcon={<LogIn size={18} strokeWidth={1.9} />}
            className="mt-2"
          >
            {isPending ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
