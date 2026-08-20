import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Customer Application & Workflow Management System",
  description: "Enterprise workflow and customer application processing portal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full bg-slate-50">
      <body className="h-full font-sans antialiased text-slate-900 selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
