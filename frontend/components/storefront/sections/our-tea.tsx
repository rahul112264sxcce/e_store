import Link from "next/link";

import { getFeaturedBannersServer } from "@/api-server/services/featured-services";

import Section from "@/components/storefront/layout/section";

function BannerImage({
  banner,
  index,
}: {
  banner: FeaturedBanner;
  index: number;
}) {
  const image = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={banner.image_url}
      alt={`Gallery ${index + 1}`}
      className="h-full w-full rounded-4xl object-cover"
    />
  );

  if (!banner.redirect_url) {
    return image;
  }

  const redirectUrl = banner.redirect_url.trim();
  const isExternal =
    redirectUrl.startsWith("http://") || redirectUrl.startsWith("https://");

  if (isExternal) {
    return (
      <a
        href={redirectUrl}
        className="block h-full w-full"
        target="_blank"
        rel="noopener noreferrer"
      >
        {image}
      </a>
    );
  }

  return (
    <Link href={redirectUrl} className="block h-full w-full">
      {image}
    </Link>
  );
}

export default async function OurTea() {
  try {
    const response = await getFeaturedBannersServer({
      page: 1,
      limit: 4,
      is_active: true,
    });

    const banners = response.data?.data ?? [];

    if (banners.length === 0) {
      return null;
    }

    return (
      <Section className="mx-auto max-w-6xl py-8 max-xl:px-5">
        <div className="group flex h-[400px] w-full gap-2 overflow-hidden">
          {banners.map((banner, index) => (
            <div
              key={banner.id}
              className={`
                h-full overflow-hidden transition-all duration-500 ease-in-out
                ${index === 0 ? "lg:flex-[0_0_50%] flex-1" : "flex-1"}
                group-hover:flex-1 hover:flex-[0_0_50%_!important]
              `}
            >
              <BannerImage banner={banner} index={index} />
            </div>
          ))}
        </div>
      </Section>
    );
  } catch (error) {
    console.error("GET FEATURED BANNERS ERROR =>", error);
    return null;
  }
}
