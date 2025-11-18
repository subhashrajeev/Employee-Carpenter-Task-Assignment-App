import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Employee Task Assignment App",
  description: "Task management system for carpenters and helpers",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
