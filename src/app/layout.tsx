import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import { LANG_COOKIE_KEY } from "../shared/constants/storage";
import { parseLanguage } from "./i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: "Splitz - Split Bill & Expense Splitter",
  description: "Fast, frictionless split bill and group expense splitter.",
  applicationName: "Splitz",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Splitz",
  },
  icons: {
    icon: "/icon.svg",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#EA580C",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const initialLang = parseLanguage(cookieStore.get(LANG_COOKIE_KEY)?.value);

  return (
    <html lang={initialLang}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__splitzDeferredInstallPrompt=e;window.dispatchEvent(new Event('splitz:beforeinstallprompt-ready'));});",
          }}
        />
      </head>
      <body className="bg-[#EFECE9] text-zinc-900 antialiased">
        <AppRouterCacheProvider options={{ enableCssLayer: true }}>
          {children}
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
