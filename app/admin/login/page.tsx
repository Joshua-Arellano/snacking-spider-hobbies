import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/login-form";
import { Alert } from "@/components/ui/alert";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/site/logo";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main id="main">
      <Container className="flex min-h-screen max-w-md flex-col justify-center py-16">
        <Logo />
        <h1 className="mt-8 text-3xl">Sign in</h1>
        <p className="mt-2 text-warmgray">
          Enter your email and I&apos;ll send you a magic sign-in link.
        </p>
        {error ? (
          <Alert tone="error" className="mt-4">
            That sign-in link is invalid or has expired. Request a new one.
          </Alert>
        ) : null}
        <div className="mt-8">
          <LoginForm configured={isSupabaseConfigured} />
        </div>
      </Container>
    </main>
  );
}
