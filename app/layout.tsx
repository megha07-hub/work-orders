import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Technician Work Orders",
  description: "Manage technician work orders",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen flex flex-col">
          <header className="border-b border-slate-200 bg-white">
            <div className="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between">
              <a
                href="/work-orders"
                className="text-lg font-semibold text-slate-900 focus-ring rounded"
              >
                Technician Work Orders
              </a>
            </div>
          </header>
          <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8">
            {children}
          </main>
          <footer className="border-t border-slate-200 py-4 text-center text-sm text-slate-400">
            Work Orders — internal tool
          </footer>
        </div>
      </body>
    </html>
  );
}
