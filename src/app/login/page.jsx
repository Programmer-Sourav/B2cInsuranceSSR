import { headers } from "next/headers";
import { loadTheme } from "@/lib/theme/loadTheme";
import { buildMetadata } from "@/lib/seo/metadata";
import PageTemplate from "@/components/templates/PageTemplate";
import LoginForm from "@/components/organisms/LoginForm";

export async function generateMetadata() {
  const theme = loadTheme(headers().get("x-tenant-theme") || "default");
  return buildMetadata({ theme, title: "Log in", path: "/login" });
}

export default function LoginPage() {
  return (
    <PageTemplate>
      <section aria-labelledby="login-heading" style={{ maxWidth: 400 }}>
        <h1 id="login-heading">Log in</h1>
        <LoginForm />
      </section>
    </PageTemplate>
  );
}
