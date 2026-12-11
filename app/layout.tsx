import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "CodeEval",
  description: "Submit Python solutions and inspect judged test results.",
  applicationName: "CodeEval",
};

const themeScript = `(function(){try{var theme=localStorage.getItem("codeeval.theme");if(theme==="light"||theme==="dark"){document.documentElement.dataset.theme=theme}}catch(error){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
