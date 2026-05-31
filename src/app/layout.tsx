import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Serverless Form Builder",
  description: "Next.js serverless form builder with hosted endpoints and CSV export"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
