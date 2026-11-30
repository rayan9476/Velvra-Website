import { z } from "zod";

/**
 * 80+ Major cities of Pakistan in alphabetical order
 */
export const PAKISTAN_CITIES = [
  "Abbottabad",
  "Ahmedpur East",
  "Arifwala",
  "Attock",
  "Badin",
  "Bahawalnagar",
  "Bahawalpur",
  "Burewala",
  "Chakwal",
  "Chaman",
  "Charsadda",
  "Chichawatni",
  "Chiniot",
  "Chishtian",
  "Dadu",
  "Daska",
  "Dera Ghazi Khan",
  "Dera Ismail Khan",
  "Faisalabad",
  "Fateh Jang",
  "Ghotki",
  "Gojra",
  "Gujranwala",
  "Gujrat",
  "Hafizabad",
  "Haripur",
  "Hasilpur",
  "Hasan Abdal",
  "Hub",
  "Hyderabad",
  "Islamabad",
  "Jacobabad",
  "Jaranwala",
  "Jhang",
  "Jhelum",
  "Kamalia",
  "Kamoke",
  "Kandhkot",
  "Karachi",
  "Karak",
  "Kasur",
  "Khairpur",
  "Khanewal",
  "Khanpur",
  "Khushab",
  "Kohat",
  "Kot Addu",
  "Kotri",
  "Lahore",
  "Larkana",
  "Layyah",
  "Lodhran",
  "Mandi Bahauddin",
  "Mansehra",
  "Mardan",
  "Mian Channu",
  "Mianwali",
  "Mingora",
  "Mirpur Khas",
  "Multan",
  "Muridke",
  "Murree",
  "Muzaffargarh",
  "Nawabshah",
  "Nowshera",
  "Okara",
  "Pakpattan",
  "Peshawar",
  "Quetta",
  "Rahim Yar Khan",
  "Rawalpindi",
  "Sadiqabad",
  "Sahiwal",
  "Sambrial",
  "Samundri",
  "Sargodha",
  "Shahdadkot",
  "Sheikhupura",
  "Shikarpur",
  "Sialkot",
  "Sukkur",
  "Swabi",
  "Tando Adam",
  "Tando Allahyar",
  "Taxila",
  "Toba Tek Singh",
  "Vehari",
  "Wah Cantt",
  "Wazirabad",
] as const;

export const OTHER_CITY_OPTION = "Other city";

// Helper to remove control characters and trim
export function sanitizeString(val: unknown): string {
  if (typeof val !== "string") return "";
  return val.replace(/[\x00-\x1F\x7F]/g, "").trim();
}

/**
 * Full name rule:
 * - 2 to 60 characters
 * - Letters, spaces and . ' - only
 * - At least 2 letters
 * - No character repeated more than 3 times in a row
 */
export const fullNameSchema = z
  .string()
  .refine((val) => sanitizeString(val).length >= 2 && sanitizeString(val).length <= 60, {
    message: "Full name must be between 2 and 60 characters",
  })
  .refine((val) => /^[a-zA-Z\s.'-]+$/.test(sanitizeString(val)), {
    message: "Full name can only contain letters, spaces, dots, apostrophes, and hyphens",
  })
  .refine((val) => (sanitizeString(val).match(/[a-zA-Z]/g) || []).length >= 2, {
    message: "Full name must contain at least 2 letters",
  })
  .refine((val) => !/(.)\1{3,}/i.test(sanitizeString(val)), {
    message: "Full name cannot contain any character repeated more than 3 times in a row",
  });

/**
 * Phone rule:
 * - Format: /^03\d{9}$/
 */
export const phoneSchema = (fieldName = "Phone number") =>
  z
    .string()
    .refine((val) => /^03\d{9}$/.test(sanitizeString(val)), {
      message: `${fieldName} must be an 11-digit Pakistani number in 03XXXXXXXXX format`,
    });

/**
 * Address rule:
 * - 10 to 200 characters
 * - At least 2 words
 * - At least 3 letters
 * - No character repeated more than 3 times in a row (regex /(.)\1{3,}/)
 * - Not only digits or symbols
 * Error text: "Please enter a complete address, for example House 12, Street 5, Gulshan-e-Iqbal"
 */
export const ADDRESS_ERROR_MESSAGE =
  "Please enter a complete address, for example House 12, Street 5, Gulshan-e-Iqbal";

export const addressSchema = z
  .string()
  .refine(
    (val) => {
      const clean = sanitizeString(val);
      if (clean.length < 10 || clean.length > 200) return false;
      const words = clean.split(/\s+/).filter(Boolean);
      if (words.length < 2) return false;
      const letters = (clean.match(/[a-zA-Z]/g) || []).length;
      if (letters < 3) return false;
      if (/(.)\1{3,}/i.test(clean)) return false;
      return true;
    },
    {
      message: ADDRESS_ERROR_MESSAGE,
    }
  );

/**
 * City rule:
 * - Required
 * - Must be between 2 and 60 characters
 * - Letters, spaces and hyphens only
 * - At least 2 letters
 * - No character repeated more than 3 times in a row
 */
export const citySchema = z
  .string()
  .refine((val) => sanitizeString(val).length >= 2 && sanitizeString(val).length <= 60, {
    message: "City must be between 2 and 60 characters",
  })
  .refine((val) => /^[a-zA-Z\s-]+$/.test(sanitizeString(val)), {
    message: "City can only contain letters, spaces, and hyphens",
  })
  .refine((val) => (sanitizeString(val).match(/[a-zA-Z]/g) || []).length >= 2, {
    message: "City must contain at least 2 letters",
  })
  .refine((val) => !/(.)\1{3,}/i.test(sanitizeString(val)), {
    message: "City cannot contain any character repeated more than 3 times in a row",
  });

/**
 * Postal code rule:
 * - Optional
 * - Exactly 5 digits when provided
 */
export const postalCodeSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .refine(
    (val) => {
      if (!val) return true;
      const clean = sanitizeString(val);
      return clean === "" || /^\d{5}$/.test(clean);
    },
    {
      message: "Postal code must be exactly 5 digits (e.g. 54000)",
    }
  );

/**
 * Shared shipping schema for /api/orders and v2 checkout
 */
export const sharedShippingSchema = z.object({
  contactPhone: phoneSchema("Contact phone"),
  name: fullNameSchema,
  phone: phoneSchema("Shipping phone"),
  address: addressSchema,
  city: citySchema,
  postalCode: postalCodeSchema,
});

export type SharedShippingInput = z.infer<typeof sharedShippingSchema>;
