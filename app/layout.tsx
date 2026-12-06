import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "CodeEval",
  description: "Submit Python solutions and inspect judged test results.",
  applicationName: "CodeEval",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
