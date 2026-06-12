import Image from "next/image";
import Section from "@/components/storefront/layout/section";

const values = [
  {
    id: 1,
    url: "/images/brand_value/v2/brand_value_1.png",
    alt: "Natural ingredients icon",
  },
  {
    id: 2,
    url: "/images/brand_value/v2/brand_value_2.png",
    alt: "Worldwide shipping icon",
  },
  {
    id: 3,
    url: "/images/brand_value/v2/brand_value_3.png",
    alt: "Tea icon",
  },
  {
    id: 4,
    url: "/images/brand_value/v2/brand_value_4.png",
    alt: "Eco-friendly icon",
  },
  {
    id: 5,
    url: "/images/brand_value/v2/brand_value_5.png",
    alt: "Small batch icon",
  },
  {
    id: 6,
    url: "/images/brand_value/v2/brand_value_6.png",
    alt: "Premium quality icon",
  },
];

export default function BrandValues() {
  return (
    <Section className="brand_bg bg-cover bg-center py-8">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center gap-6 sm:gap-8 lg:gap-20">
                {values.map((value) => (
                <div
                    key={value.id}
                    className="flex flex-col items-center justify-center text-center"
                >
                    <Image
                    src={value.url}
                    alt={value.alt}
                    width={100}
                    height={100}
                    className="w-20 h-auto sm:w-24 object-contain"
                    />
                </div>
                ))}
        </div>
    </Section>
  );
}
