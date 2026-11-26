import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Runsan — A place for good questions",
  description: "Ask questions, share what you know, and learn with your community.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      data-coolstyles-extension="installed"
      data-coolstyles-extension-version="1.9.2"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
