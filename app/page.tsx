import Catalogue from "./catalogue";
import LionPreloader from "./lion-preloader";
import { company, stones } from "@/lib/catalogue";

export default function Home() {
  const entities = [
    {
      "@type": "Organization",
      name: company.name,
      email: company.email,
      address: company.location,
      taxID: company.gst,
      telephone: "+" + company.phone,
    },
    ...stones.map((s) => ({
      "@type": "Product",
      name: s.colour + " Limestone",
      description: s.description,
      material: "Limestone",
      color: s.colour,
    })),
  ];
  return (
    <>
      {/* Cover the first paint. Leave the page available if hydration never runs. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `(() => {
            const root = document.documentElement;
            root.dataset.intro = 'pending';
            setTimeout(() => {
              if (root.dataset.intro === 'pending') delete root.dataset.intro;
            }, 6000);
          })()`,
        }}
      />
      <LionPreloader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": entities,
          }),
        }}
      />
      <div id="site">
        <Catalogue />
      </div>
    </>
  );
}
