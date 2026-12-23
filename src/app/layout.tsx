import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Guia Folia BA — Programação e Mapa do Carnaval de Salvador",
  description:
    "Guia interativo ultra leve da programação de blocos, pipocas, camarotes e serviços locais nos circuitos do Carnaval de Salvador (Barra-Ondina, Campo Grande e Pelourinho).",
  applicationName: "Guia Folia BA",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Guia Folia BA",
  },
  formatDetection: {
    telephone: true,
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#FF5A1F",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="bg-[#F8FAFC] text-slate-950 antialiased selection:bg-[#FF5A1F]/20">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
