import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "Debales AI Assistant",
  description: "Multi-tenant AI assistant",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body data-testid="app-root">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
