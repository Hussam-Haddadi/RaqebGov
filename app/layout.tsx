import type { Metadata } from "next";
import "./globals.css";
import { MonitoringProvider } from "@/context/MonitoringContext";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "RaqebGov | National Occupational Safety & Health Council",
  description: "National oversight portal for occupational safety and health monitoring",
};

export const viewport = { width: "device-width", initialScale: 1, maximumScale: 5 };

const criticalCss = `
  :root{--navy:#0f172a}
  html{height:100%;-webkit-text-size-adjust:100%}
  body{height:100%;margin:0;font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;-webkit-font-smoothing:antialiased;padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}
  .layout-wrap{display:flex;min-height:100vh;min-height:100dvh}
  .layout-main{flex:1;overflow:auto;overflow-x:hidden;padding:1rem;background:#f8fafc}
  .layout-main.pt-14{padding-top:3.5rem}
  @media (min-width:768px){.layout-main{padding:1.5rem}.layout-main.pt-14{padding-top:1.5rem}}
  .app-sidebar{width:16rem;min-height:100vh;background:#0f172a;color:#e2e8f0;display:flex;flex-direction:column;flex-shrink:0;list-style:none}
  .app-sidebar nav ul{list-style:none;margin:0;padding:.75rem}
  .app-sidebar nav a{display:block;padding:.625rem .75rem;min-height:2.75rem;box-sizing:border-box;border-radius:.375rem;font-size:.875rem;font-weight:500;color:#cbd5e1;text-decoration:none}
  .app-sidebar nav a:hover,.app-sidebar nav a:active{background:#1e293b;color:#fff}
  @media (max-width:767px){
    .app-sidebar{position:fixed;left:0;top:0;bottom:0;z-index:50;transform:translateX(-100%);transition:transform .2s ease-out;padding-top:3.5rem;width:min(16rem,85vw)}
    .app-sidebar.open-drawer{transform:translateX(0)}
    .layout-main .grid-mobile-stack{display:flex;flex-direction:column;gap:1rem}
    .layout-main .grid-mobile-stack > *{min-width:0}
  }
  @media (min-width:768px){.app-sidebar{transform:none}.mobile-only{display:none !important}}
  @media (max-width:767px){.desktop-only{display:none !important}}
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <head>
        <style dangerouslySetInnerHTML={{ __html: criticalCss }} />
      </head>
      <body className="h-full bg-slate-50 text-slate-900 antialiased">
        <MonitoringProvider>
          <div className="layout-wrap flex min-h-screen">
            <Sidebar />
            <main className="layout-main flex-1 overflow-auto pt-14 md:pt-0 print:pt-0 print:w-full print:flex-none">{children}</main>
          </div>
        </MonitoringProvider>
      </body>
    </html>
  );
}
