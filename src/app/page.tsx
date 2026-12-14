import { cookies } from "next/headers";
import { MobileShell } from "@/shared/components/MobileShell";
import { LANG_COOKIE_KEY } from "../shared/constants/storage";
import { App } from "./App";
import { parseLanguage } from "./i18n";

/**
 * Server Component root page rendering the Server MobileShell template
 * and initial locale resolved via HTTP cookies before hydrating interactive workflow.
 */
export default async function HomePage() {
  const cookieStore = await cookies();
  const initialLanguage = parseLanguage(
    cookieStore.get(LANG_COOKIE_KEY)?.value,
  );

  return (
    <MobileShell>
      <App initialLanguage={initialLanguage} withShell={false} />
    </MobileShell>
  );
}
