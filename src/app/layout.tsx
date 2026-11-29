import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Urban Air Quality Assistant | Winter Smog & Inversion Guide",
  description:
    "GenAI-powered guidance with deterministic impact calculation to help families navigate severe winter smog, temperature inversions, and high PM2.5 pollution.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#0F1A16] text-[#DCE7DF]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#2F4A3F] focus:text-[#DCE7DF] focus:border focus:border-[#94AE9F] focus:outline-none focus:ring-2 focus:ring-[#94AE9F] text-xs font-semibold shadow-xl"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
