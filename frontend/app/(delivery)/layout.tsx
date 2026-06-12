import DeliveryShell from "@/app/(delivery)/delivery-shell";

export default function DeliveryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DeliveryShell>{children}</DeliveryShell>;
}
