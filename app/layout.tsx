import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import AppShell from "../components/AppShell";

export const metadata: Metadata = {
  title: "NetCanvas | Interactive Networking Lab",
  description:
    "An interactive computer networking lab for students: packet simulation, subnetting, routing, topologies, the OSI model, and quizzes. Learn networking by building and breaking things.",
  icons: {
    icon: "/netcanvas-logo.png",
  },
};

const themeInitScript = `
(function () {
  try {
    var saved = localStorage.getItem('netcanvas-theme');
    var dark = saved
      ? saved === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}