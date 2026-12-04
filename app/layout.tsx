import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://traceback-pied.vercel.app"),
  title: "TRACEBACK — Algorithm Debugging Lab",
  description: "Find, reproduce and shrink the input that breaks your C++ solution.",
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    url: "/",
    siteName: "traceback",
    title: "traceback: find the input that breaks your code",
    description: "Find, reproduce and shrink the input that breaks your C++ solution.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "traceback: Don't just get Wrong Answer. Get the input that breaks it.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#09090B",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}