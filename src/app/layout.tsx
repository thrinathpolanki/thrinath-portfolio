import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { site } from "@/content/site";

const poppins = Poppins({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-poppins", display: "swap" });
const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://thrinath-portfolio.vercel.app";
const title = `${site.name} | ${site.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(base),
  title,
  description: `${site.name} is an AI & ML student and Founder of Trimitha, building intelligent products in machine learning, generative AI and full-stack development.`,
  alternates: { canonical: "/" },
  openGraph: { title, description: site.tagline, url: "/", type: "website", siteName: site.name },
  twitter: { card: "summary", title, description: site.tagline },
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "Person", name: site.name, jobTitle: site.role, url: base, email: `mailto:${site.email}`,
      alumniOf: { "@type": "CollegeOrUniversity", name: "Vasireddy Venkatadri Institute of Technology" },
      worksFor: { "@type": "Organization", name: "Trimitha", url: site.trimitha.site }, sameAs: Object.values(site.links) },
    { "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: base },
  ];
  return (
    <html lang="en" className={poppins.variable}>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
