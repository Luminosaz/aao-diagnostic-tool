import type { Metadata } from "next";

import { SiteHeader } from "@/components/site-header";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "AAO Diagnostic Tool",
  description:
    "Agent Acquisition Optimization — 让你的 MCP 工具被 Agent 发现、选中、成功调用。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="font-body antialiased">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
