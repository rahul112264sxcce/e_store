import { Skeleton } from "@/components/ui/skeleton";
import Section from "@/components/storefront/layout/section";

export default function OurTeaSkeleton() {
  return (
    <Section className="mx-auto max-w-6xl py-8 max-xl:px-5">
      <div className="group flex h-[400px] w-full gap-2 overflow-hidden">
        {[0, 1, 2, 3].map((index) => (
          <Skeleton
            key={index}
            className={`h-full rounded-4xl transition-all duration-500 ease-in-out ${
              index === 0 ? "flex-1 lg:flex-[0_0_50%]" : "flex-1"
            }`}
          />
        ))}
      </div>
    </Section>
  );
}
