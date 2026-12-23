import type { Metadata, Viewport } from "next";

import { Footer, Navbar } from "@/components/Navbar";
import { AuthProvider } from "@/lib/auth";

import "@fontsource/mukta/400.css";
import "@fontsource/mukta/500.css";
import "@fontsource/mukta/600.css";
import "@fontsource/mukta/700.css";
import "@fontsource/tiro-devanagari-hindi/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Sahara — online counselling & mental health support for Nepal",
    template: "%s · Sahara",
  },
  description:
    "Affordable, confidential online counselling with verified professionals. Talk to someone, book a session, journal your moods — in English and Nepali.",
  applicationName: "Sahara",
};

export const viewport: Viewport = {
  themeColor: "#14605a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <AuthProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
