import { SiteClient } from "@/components/SiteClient";
import { isAdmin } from "@/lib/auth";
import { getSiteData } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [data, admin] = await Promise.all([getSiteData(), isAdmin()]);
  const s = data.settings;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: `${s.brand} — ${s.tagline}`,
    description: s.heroSubtitle,
    telephone: s.phoneDisplay,
    image: s.heroImage,
    sameAs: [s.vk, s.max].filter(Boolean),
    openingHours: s.workHours,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteClient data={data} isAdmin={admin} />
    </>
  );
}
