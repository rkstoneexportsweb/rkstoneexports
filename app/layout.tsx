import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./mobile.css";
import "./stone.css";
import "./interactions.css";
import "./wide.css";
import "./home.css";
import "./glass.css";
import "./projects.css";
import "./sections.css";
import "./lion-preloader.css";
import "./loading.css";
import "lenis/dist/lenis.css";

const display = localFont({
  src: [
    { path: "./fonts/bodoni-moda-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/bodoni-moda-500-italic.woff2", weight: "500", style: "italic" },
  ],
  variable: "--font-display",
  adjustFontFallback: "Times New Roman",
});
const sans = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  weight: "200 800",
  variable: "--font-sans",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
export const metadata: Metadata = {
  description:
    "Explore Tandur limestone in five colours, compare surface finishes, estimate pieces and request a quote for Indian or international delivery.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(()=>{if(navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4||navigator.connection?.saveData)document.documentElement.dataset.lite=1;let theme;try{theme=localStorage.getItem('rk-theme')}catch{}document.documentElement.classList.toggle('dark',theme?theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches)})()",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
