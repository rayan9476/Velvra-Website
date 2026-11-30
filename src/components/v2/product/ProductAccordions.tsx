"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/v2/utils";
import { Collapsible } from "@/components/v2/ui/collapsible";

interface ProductAccordionsProps {
  description?: string;
}

interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
}

export function ProductAccordions({ description }: ProductAccordionsProps) {
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({
    details: true,
  });

  const toggle = (id: string) => {
    setOpenItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const items: AccordionItem[] = [
    {
      id: "details",
      title: "Details & Craftsmanship",
      content: (
        <div className="space-y-3 text-[0.875rem] text-[#55504A] leading-relaxed">
          {description ? (
            <p>{description}</p>
          ) : (
            <p>
              Crafted from the finest hand-selected materials with bespoke architectural tailoring.
              Every seam is reinforced for timeless longevity and flawless drape.
            </p>
          )}
          <ul className="list-disc pl-4 space-y-1 text-[0.8125rem]">
            <li>Premium construction with heritage artisan detailing</li>
            <li>Precision fit tailored for elevated comfort</li>
            <li>Dry clean recommended for garment preservation</li>
          </ul>
        </div>
      ),
    },
    {
      id: "delivery",
      title: "Delivery & Returns",
      content: (
        <div className="space-y-2 text-[0.875rem] text-[#55504A] leading-relaxed">
          <p>
            <strong className="text-[#141414] font-medium">Complimentary Delivery:</strong> Free standard shipping across Pakistan on all orders over Rs. 10,000.
          </p>
          <p>
            <strong className="text-[#141414] font-medium">Cash on Delivery:</strong> Available nationwide with order verification via SMS/Phone.
          </p>
          <p>
            <strong className="text-[#141414] font-medium">7-Day Returns:</strong> If you are not completely satisfied, return items within 7 days in their original packaging and unworn condition.
          </p>
        </div>
      ),
    },
    {
      id: "payment",
      title: "Payment Methods",
      content: (
        <div className="space-y-2 text-[0.875rem] text-[#55504A] leading-relaxed">
          <p>
            We accept all major debit & credit cards (Visa, MasterCard), JazzCash mobile wallet, and Cash on Delivery (COD).
          </p>
          <p className="text-[0.8125rem] text-[#8A6D1F]">
            All transactions are 256-bit SSL encrypted for optimal confidentiality and security.
          </p>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full border-t border-[#E2DBD0] mt-8 divide-y divide-[#E2DBD0]">
      {items.map((item) => {
        const isOpen = Boolean(openItems[item.id]);
        return (
          <div key={item.id} className="py-1">
            <button
              type="button"
              onClick={() => toggle(item.id)}
              aria-expanded={isOpen}
              aria-controls={`accordion-content-${item.id}`}
              className="w-full flex items-center justify-between py-3.5 text-left text-[0.8125rem] uppercase tracking-[0.09375rem] font-semibold text-[#141414] hover:text-[#8A6D1F] transition-colors cursor-pointer select-none"
            >
              <span>{item.title}</span>
              <ChevronDown
                className={cn(
                  "w-4 h-4 text-[#55504A] transition-transform duration-200",
                  isOpen && "rotate-180 text-[#141414]"
                )}
              />
            </button>
            <Collapsible open={isOpen} id={`accordion-content-${item.id}`}>
              <div className="pb-4 pt-1">
                {item.content}
              </div>
            </Collapsible>
          </div>
        );
      })}
    </div>
  );
}
