import type { Metadata } from "next";
import { OrderSuccessView } from "@/components/v2/order/OrderSuccessView";

export const metadata: Metadata = {
  title: "Order Confirmed | VELVRA",
  description: "Your bespoke VELVRA order has been successfully placed.",
};

interface OrderSuccessPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function V2OrderSuccessPage({
  searchParams,
}: OrderSuccessPageProps) {
  const resolvedParams = await searchParams;
  const orderNumber = typeof resolvedParams.order === "string" ? resolvedParams.order : "";

  return (
    <div className="flex-1 v2-container v2-page-top">
      <OrderSuccessView orderNumber={orderNumber} />
    </div>
  );
}
