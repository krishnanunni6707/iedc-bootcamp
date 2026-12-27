import type { Metadata, Viewport } from "next";
import { Cinzel, Lilita_One, Poppins, Rozha_One } from "next/font/google";
import { INTRO_SESSION_KEY } from "@/lib/constants";
import "./globals.css";

const lilita = Lilita_One({ weight: "400", subsets: ["latin"], variable: "--font-lilita", display: "swap" });
const rozha = Rozha_One({ weight: "400", subsets: ["latin"], variable: "--font-rozha", display: "swap" });
const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel", display: "swap" });
const poppins = Poppins({ weight: ["400", "500", "600", "700"], subsets: ["latin"], variable: "--font-poppins", display: "swap" });

export const metadata: Metadata = {
  title: "IEDC Bootcamp ASIET",
  description:
    "IEDC Bootcamp ASIET",
  openGraph: {
    title: "IEDC Bootcamp · ASIET",
    description: "Learn • Build • Innovate",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#800D12",
  width: "device-width",
  initialScale: 1,
};

/**
 * Runs before first paint: decides whether the intro plays (once per session)
 * so returning visitors never see the intro overlay flash.
 */
const introBootScript = `(function(){try{if('scrollRestoration'in history)history.scrollRestoration='manual';window.scrollTo(0,0);var d=document.documentElement;d.classList.add('js');if(sessionStorage.getItem('${INTRO_SESSION_KEY}')){d.dataset.intro='skip';d.classList.add('revisit')}else{d.dataset.intro='playing';sessionStorage.setItem('${INTRO_SESSION_KEY}','1')}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${lilita.variable} ${rozha.variable} ${cinzel.variable} ${poppins.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introBootScript }} />
      </head>
      <body className="bg-parchment min-h-dvh text-ink">{children}</body>
    </html>
  );
}
