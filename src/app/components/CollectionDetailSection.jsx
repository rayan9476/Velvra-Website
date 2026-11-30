import AccordionItem from "./AccordionItem";
import {
  ArrowUpBoxIcon,
  FreeShippingIcon,
  CODPolicyIcon,
  ReturnPolicyIcon,
  careIcons,
} from "./icons/ProductsIcons";

function CollectionDetailSection({ collection }) {
  return (
    <div className="w-full lg:w-[45%] xl:w-[50%] px-4 md:px-0 pt-5 md:pt-6 lg:pt-0">
      <div className="flex items-center justify-between mb-1">
        <span className="font-[Tenor_Sans] font-normal text-[#C9A84C] text-[13px] md:text-[14px] lg:text-[15px] xl:text-[16px] 2xl:text-[17px] 3xl:text-[18px] tracking-[3px] uppercase">
          VELVRA
        </span>

        <button>
          <ArrowUpBoxIcon />
        </button>
      </div>
      <h1 className="font-[Tenor_Sans] font-normal text-[#111111] text-[18px] md:text-[20px] lg:text-[22px] xl:text-[26px] 2xl:text-[28px] 3xl:text-[30px] leading-snug mb-2">
        {collection.title}
      </h1>

      <p className="font-[Tenor_Sans] font-normal text-[#777777] text-[14px] md:text-[15px] lg:text-[16px] xl:text-[18px] 2xl:text-[20px] 3xl:text-[22px] mb-5 md:mb-6">
        {collection.subtitle}
      </p>

      <div className="h-[1px] bg-[#E0E0E0] mb-5 md:mb-6" />

      {/* Description */}
      <div className="mb-5 md:mb-6">
        <p className="font-[Tenor_Sans] font-normal text-[#111111] text-[14px] md:text-[16px] lg:text-[18px] xl:text-[22px] 2xl:text-[24px] 3xl:text-[26px] tracking-[2px] uppercase mb-3">
          Description
        </p>

        <p className="font-[Tenor_Sans] font-normal text-[#777777] text-[13px] md:text-[14px] lg:text-[15px] xl:text-[16px] 2xl:text-[17px] 3xl:text-[18px] leading-relaxed">
          {collection.description}
        </p>
      </div>

      {/* Inspiration */}
      <div className="mb-5 md:mb-6">
        <p className="font-[Tenor_Sans] font-normal text-[#111111] text-[14px] md:text-[16px] lg:text-[18px] xl:text-[22px] 2xl:text-[24px] 3xl:text-[26px] tracking-[2px] uppercase mb-3">
          Inspiration
        </p>

        <p className="font-[Tenor_Sans] font-normal text-[#777777] text-[13px] md:text-[14px] lg:text-[15px] xl:text-[16px] 2xl:text-[17px] 3xl:text-[18px] leading-relaxed">
          {collection.inspiration}
        </p>
      </div>

      {/* Designer Note */}
      <div className="mb-5 md:mb-6">
        <p className="font-[Tenor_Sans] font-normal text-[#111111] text-[14px] md:text-[16px] lg:text-[18px] xl:text-[22px] 2xl:text-[24px] 3xl:text-[26px] tracking-[2px] uppercase mb-3">
          Designer Note
        </p>

        <p className="font-[Tenor_Sans] font-normal text-[#777777] text-[13px] md:text-[14px] lg:text-[15px] xl:text-[16px] 2xl:text-[17px] 3xl:text-[18px] leading-relaxed">
          {collection.designer_note}
        </p>
      </div>

      {/* Season */}
      <div className="mb-5 md:mb-6">
        <p className="font-[Tenor_Sans] font-normal text-[#111111] text-[14px] md:text-[16px] lg:text-[18px] xl:text-[22px] 2xl:text-[24px] 3xl:text-[26px] tracking-[2px] uppercase mb-3">
          Season
        </p>

        <p className="font-[Tenor_Sans] font-normal text-[#777777] text-[13px] md:text-[14px] lg:text-[15px] xl:text-[16px] 2xl:text-[17px] 3xl:text-[18px] leading-relaxed">
          {collection.season} {collection.year}
        </p>
      </div>

      {/* Materials */}
      <div className="mb-5 md:mb-6">
        <p className="font-[Tenor_Sans] font-normal text-[#111111] text-[14px] md:text-[16px] lg:text-[18px] xl:text-[22px] 2xl:text-[24px] 3xl:text-[26px] tracking-[2px] uppercase mb-3">
          Materials
        </p>

        <p className="font-[Tenor_Sans] font-normal text-[#777777] text-[13px] md:text-[14px] lg:text-[15px] xl:text-[16px] 2xl:text-[17px] 3xl:text-[18px] leading-relaxed">
          {collection.materials}
        </p>
      </div>

      {/* Care */}
      <div className="mb-5 md:mb-6">
        <p className="font-[Tenor_Sans] font-normal text-[#111111] text-[14px] md:text-[16px] lg:text-[18px] xl:text-[22px] 2xl:text-[24px] 3xl:text-[26px] tracking-[2px] uppercase mb-3">
          Care
        </p>

        <p className="font-[Tenor_Sans] font-normal text-[#777777] text-[13px] md:text-[14px] lg:text-[15px] xl:text-[16px] 2xl:text-[17px] 3xl:text-[18px] leading-relaxed mb-4">
          {collection.care}
        </p>

        <div className="flex flex-col gap-2">
          {careIcons.map((c, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="text-[#777777] text-[14px] w-5 text-center">
                {c.icon}
              </span>

              <span className="font-[Tenor_Sans] font-normal text-[#777777] text-[13px] md:text-[14px] lg:text-[15px] xl:text-[16px] 2xl:text-[17px] 3xl:text-[18px]">
                {c.text}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="h-[1px] bg-[#E0E0E0]" />

      <AccordionItem
        svg={<FreeShippingIcon />}
        title="Free Flat Rate Shipping"
        defaultOpen
      >
        Estimated to be delivered on 09/11/2025 - 12/11/2025.
      </AccordionItem>

      <AccordionItem svg={<CODPolicyIcon />} title="COD Policy">
        Cash on delivery is available for all orders. Payment is collected upon
        delivery by our courier partner.
      </AccordionItem>

      <AccordionItem svg={<ReturnPolicyIcon />} title="Return Policy">
        We accept returns within 14 days of delivery. Items must be unworn and
        in original condition with tags attached.
      </AccordionItem>
    </div>
  );
}

export default CollectionDetailSection;
