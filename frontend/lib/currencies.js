/**
 * Complete Worldwide ISO 4217 Active Currency Dataset + Intl.NumberFormat utilities.
 * - Includes all active ISO 4217 currencies with ISO code, name, symbol, country flag,
 *   and exact decimal precision (0-decimal like JPY/KRW, 3-decimal like KWD/OMR/BHD).
 * - Dynamically augments with Intl.supportedValuesOf("currency") if the runtime adds new codes.
 * - Formatting only (no fake exchange-rate conversion).
 */

export const ZERO_DECIMAL_CURRENCIES = new Set([
  "BIF", "CLP", "DJF", "GNF", "ISK", "JPY", "KMF", "KRW",
  "PYG", "RWF", "UGX", "UYI", "VND", "VUV", "XAF", "XOF", "XPF",
]);

export const THREE_DECIMAL_CURRENCIES = new Set([
  "BHD", "IQD", "JOD", "KWD", "LYD", "OMR", "TND",
]);

export const POPULAR_CURRENCY_CODES = [
  "USD", "EUR", "GBP", "PKR", "INR", "AED", "SAR", "CAD", "AUD", "JPY", "CNY", "CHF",
];

// Comprehensive ISO 4217 active currencies: [code, name, symbol, flag]
const RAW_ISO_CURRENCIES = [
  ["AED", "UAE Dirham", "د.إ", "🇦🇪"],
  ["AFN", "Afghan Afghani", "؋", "🇦🇫"],
  ["ALL", "Albanian Lek", "L", "🇦🇱"],
  ["AMD", "Armenian Dram", "֏", "🇦🇲"],
  ["ANG", "Netherlands Antillean Guilder", "ƒ", "🇨🇼"],
  ["AOA", "Angolan Kwanza", "Kz", "🇦🇴"],
  ["ARS", "Argentine Peso", "$", "🇦🇷"],
  ["AUD", "Australian Dollar", "A$", "🇦🇺"],
  ["AWG", "Aruban Florin", "ƒ", "🇦🇼"],
  ["AZN", "Azerbaijani Manat", "₼", "🇦🇿"],
  ["BAM", "Bosnia-Herzegovina Convertible Mark", "KM", "🇧🇦"],
  ["BBD", "Barbadian Dollar", "$", "🇧🇧"],
  ["BDT", "Bangladeshi Taka", "৳", "🇧🇩"],
  ["BGN", "Bulgarian Lev", "лв", "🇧🇬"],
  ["BHD", "Bahraini Dinar", ".د.ب", "🇧🇭"],
  ["BIF", "Burundian Franc", "FBu", "🇧🇮"],
  ["BMD", "Bermudan Dollar", "$", "🇧🇲"],
  ["BND", "Brunei Dollar", "B$", "🇧🇳"],
  ["BOB", "Bolivian Boliviano", "Bs.", "🇧🇴"],
  ["BRL", "Brazilian Real", "R$", "🇧🇷"],
  ["BSD", "Bahamian Dollar", "$", "🇧🇸"],
  ["BTN", "Bhutanese Ngultrum", "Nu.", "🇧🇹"],
  ["BWP", "Botswanan Pula", "P", "🇧🇼"],
  ["BYN", "Belarusian Ruble", "Br", "🇧🇾"],
  ["BZD", "Belize Dollar", "BZ$", "🇧🇿"],
  ["CAD", "Canadian Dollar", "CA$", "🇨🇦"],
  ["CDF", "Congolese Franc", "FC", "🇨🇩"],
  ["CHF", "Swiss Franc", "CHF", "🇨🇭"],
  ["CLP", "Chilean Peso", "$", "🇨🇱"],
  ["CNY", "Chinese Yuan", "¥", "🇨🇳"],
  ["COP", "Colombian Peso", "$", "🇨🇴"],
  ["CRC", "Costa Rican Colón", "₡", "🇨🇷"],
  ["CUP", "Cuban Peso", "$", "🇨🇺"],
  ["CVE", "Cape Verdean Escudo", "$", "🇨🇻"],
  ["CZK", "Czech Koruna", "Kč", "🇨🇿"],
  ["DJF", "Djiboutian Franc", "Fdj", "🇩🇯"],
  ["DKK", "Danish Krone", "kr", "🇩🇰"],
  ["DOP", "Dominican Peso", "RD$", "🇩🇴"],
  ["DZD", "Algerian Dinar", "د.ج", "🇩🇿"],
  ["EGP", "Egyptian Pound", "E£", "🇪🇬"],
  ["ERN", "Eritrean Nakfa", "Nfk", "🇪🇷"],
  ["ETB", "Ethiopian Birr", "Br", "🇪🇹"],
  ["EUR", "Euro", "€", "🇪🇺"],
  ["FJD", "Fijian Dollar", "FJ$", "🇫🇯"],
  ["FKP", "Falkland Islands Pound", "£", "🇫🇰"],
  ["GBP", "British Pound Sterling", "£", "🇬🇧"],
  ["GEL", "Georgian Lari", "₾", "🇬🇪"],
  ["GHS", "Ghanaian Cedi", "₵", "🇬🇭"],
  ["GIP", "Gibraltar Pound", "£", "🇬🇮"],
  ["GMD", "Gambian Dalasi", "D", "🇬🇲"],
  ["GNF", "Guinean Franc", "FG", "🇬🇳"],
  ["GTQ", "Guatemalan Quetzal", "Q", "🇬🇹"],
  ["GYD", "Guyanaese Dollar", "$", "🇬🇾"],
  ["HKD", "Hong Kong Dollar", "HK$", "🇭🇰"],
  ["HNL", "Honduran Lempira", "L", "🇭🇳"],
  ["HTG", "Haitian Gourde", "G", "🇭🇹"],
  ["HUF", "Hungarian Forint", "Ft", "🇭🇺"],
  ["IDR", "Indonesian Rupiah", "Rp", "🇮🇩"],
  ["ILS", "Israeli New Shekel", "₪", "🇮🇱"],
  ["INR", "Indian Rupee", "₹", "🇮🇳"],
  ["IQD", "Iraqi Dinar", "ع.د", "🇮🇶"],
  ["IRR", "Iranian Rial", "﷼", "🇮🇷"],
  ["ISK", "Icelandic Króna", "kr", "🇮🇸"],
  ["JMD", "Jamaican Dollar", "J$", "🇯🇲"],
  ["JOD", "Jordanian Dinar", "JD", "🇯🇴"],
  ["JPY", "Japanese Yen", "¥", "🇯🇵"],
  ["KES", "Kenyan Shilling", "KSh", "🇰🇪"],
  ["KGS", "Kyrgystani Som", "с", "🇰🇬"],
  ["KHR", "Cambodian Riel", "៛", "🇰🇭"],
  ["KMF", "Comorian Franc", "CF", "🇰🇲"],
  ["KPW", "North Korean Won", "₩", "🇰🇵"],
  ["KRW", "South Korean Won", "₩", "🇰🇷"],
  ["KWD", "Kuwaiti Dinar", "د.ك", "🇰🇼"],
  ["KYD", "Cayman Islands Dollar", "$", "🇰🇾"],
  ["KZT", "Kazakhstani Tenge", "₸", "🇰🇿"],
  ["LAK", "Laotian Kip", "₭", "🇱🇦"],
  ["LBP", "Lebanese Pound", "ل.ل", "🇱🇧"],
  ["LKR", "Sri Lankan Rupee", "Rs", "🇱🇰"],
  ["LRD", "Liberian Dollar", "$", "🇱🇷"],
  ["LSL", "Lesotho Loti", "L", "🇱🇸"],
  ["LYD", "Libyan Dinar", "ل.د", "🇱🇾"],
  ["MAD", "Moroccan Dirham", "د.م.", "🇲🇦"],
  ["MDL", "Moldovan Leu", "L", "🇲🇩"],
  ["MGA", "Malagasy Ariary", "Ar", "🇲🇬"],
  ["MKD", "Macedonian Denar", "ден", "🇲🇰"],
  ["MMK", "Myanmar Kyat", "K", "🇲🇲"],
  ["MNT", "Mongolian Tugrik", "₮", "🇲🇳"],
  ["MOP", "Macanese Pataca", "MOP$", "🇲🇴"],
  ["MRU", "Mauritanian Ouguiya", "UM", "🇲🇷"],
  ["MUR", "Mauritian Rupee", "₨", "🇲🇺"],
  ["MVR", "Maldivian Rufiyaa", "Rf", "🇲🇻"],
  ["MWK", "Malawian Kwacha", "MK", "🇲🇼"],
  ["MXN", "Mexican Peso", "MX$", "🇲🇽"],
  ["MYR", "Malaysian Ringgit", "RM", "🇲🇾"],
  ["MZN", "Mozambican Metical", "MT", "🇲🇿"],
  ["NAD", "Namibian Dollar", "$", "🇳🇦"],
  ["NGN", "Nigerian Naira", "₦", "🇳🇬"],
  ["NIO", "Nicaraguan Córdoba", "C$", "🇳🇮"],
  ["NOK", "Norwegian Krone", "kr", "🇳🇴"],
  ["NPR", "Nepalese Rupee", "₨", "🇳🇵"],
  ["NZD", "New Zealand Dollar", "NZ$", "🇳🇿"],
  ["OMR", "Omani Rial", "ر.ع.", "🇴🇲"],
  ["PAB", "Panamanian Balboa", "B/.", "🇵🇦"],
  ["PEN", "Peruvian Sol", "S/", "🇵🇪"],
  ["PGK", "Papua New Guinean Kina", "K", "🇵🇬"],
  ["PHP", "Philippine Peso", "₱", "🇵🇭"],
  ["PKR", "Pakistani Rupee", "₨", "🇵🇰"],
  ["PLN", "Polish Zloty", "zł", "🇵🇱"],
  ["PYG", "Paraguayan Guarani", "₲", "🇵🇾"],
  ["QAR", "Qatari Rial", "ر.ق", "🇶🇦"],
  ["RON", "Romanian Leu", "lei", "🇷🇴"],
  ["RSD", "Serbian Dinar", "дин.", "🇷🇸"],
  ["RUB", "Russian Ruble", "₽", "🇷🇺"],
  ["RWF", "Rwandan Franc", "RF", "🇷🇼"],
  ["SAR", "Saudi Riyal", "﷼", "🇸🇦"],
  ["SBD", "Solomon Islands Dollar", "$", "🇸🇧"],
  ["SCR", "Seychellois Rupee", "₨", "🇸🇨"],
  ["SDG", "Sudanese Pound", "ج.س.", "🇸🇩"],
  ["SEK", "Swedish Krona", "kr", "🇸🇪"],
  ["SGD", "Singapore Dollar", "S$", "🇸🇬"],
  ["SHP", "Saint Helena Pound", "£", "🇸🇭"],
  ["SLE", "Sierra Leonean Leone", "Le", "🇸🇱"],
  ["SOS", "Somali Shilling", "S", "🇸🇴"],
  ["SRD", "Surinamese Dollar", "$", "🇸🇷"],
  ["SSP", "South Sudanese Pound", "£", "🇸🇸"],
  ["STN", "São Tomé & Príncipe Dobra", "Db", "🇸🇹"],
  ["SYP", "Syrian Pound", "£", "🇸🇾"],
  ["SZL", "Swazi Lilangeni", "E", "🇸🇿"],
  ["THB", "Thai Baht", "฿", "🇹🇭"],
  ["TJS", "Tajikistani Somoni", "SM", "🇹🇯"],
  ["TMT", "Turkmenistani Manat", "T", "🇹🇲"],
  ["TND", "Tunisian Dinar", "د.ت", "🇹🇳"],
  ["TOP", "Tongan Paʻanga", "T$", "🇹🇴"],
  ["TRY", "Turkish Lira", "₺", "🇹🇷"],
  ["TTD", "Trinidad & Tobago Dollar", "TT$", "🇹🇹"],
  ["TWD", "New Taiwan Dollar", "NT$", "🇹🇼"],
  ["TZS", "Tanzanian Shilling", "TSh", "🇹🇿"],
  ["UAH", "Ukrainian Hryvnia", "₴", "🇺🇦"],
  ["UGX", "Ugandan Shilling", "USh", "🇺🇬"],
  ["USD", "US Dollar", "$", "🇺🇸"],
  ["UYU", "Uruguayan Peso", "$U", "🇺🇾"],
  ["UZS", "Uzbekistani Som", "soʻm", "🇺🇿"],
  ["VES", "Venezuelan Bolívar", "Bs.", "🇻🇪"],
  ["VND", "Vietnamese Dong", "₫", "🇻🇳"],
  ["VUV", "Vanuatu Vatu", "VT", "🇻🇺"],
  ["WST", "Samoan Tala", "WS$", "🇼🇸"],
  ["XAF", "Central African CFA Franc", "FCFA", "🇨🇲"],
  ["XCD", "East Caribbean Dollar", "EC$", "🇦🇬"],
  ["XOF", "West African CFA Franc", "CFA", "🇸🇳"],
  ["XPF", "CFP Franc", "₣", "🇵🇫"],
  ["YER", "Yemeni Rial", "﷼", "🇾🇪"],
  ["ZAR", "South African Rand", "R", "🇿🇦"],
  ["ZMW", "Zambian Kwacha", "ZK", "🇿🇲"],
  ["ZWL", "Zimbabwean Dollar", "Z$", "🇿🇼"],
];

function getDecimalsForCode(code) {
  if (ZERO_DECIMAL_CURRENCIES.has(code)) return 0;
  if (THREE_DECIMAL_CURRENCIES.has(code)) return 3;
  return 2;
}

function buildCurrencyList() {
  const map = new Map();

  for (const [code, name, symbol, flag] of RAW_ISO_CURRENCIES) {
    map.set(code, {
      code,
      name,
      symbol,
      flag,
      decimals: getDecimalsForCode(code),
    });
  }

  // Augment with any additional runtime-supported ISO 4217 currency codes
  try {
    if (typeof Intl !== "undefined" && typeof Intl.supportedValuesOf === "function") {
      const displayNames =
        typeof Intl.DisplayNames === "function"
          ? new Intl.DisplayNames(["en"], { type: "currency" })
          : null;
      for (const code of Intl.supportedValuesOf("currency")) {
        if (!map.has(code)) {
          const name = displayNames?.of(code) || code;
          map.set(code, {
            code,
            name,
            symbol: code,
            flag: "🌐",
            decimals: getDecimalsForCode(code),
          });
        }
      }
    }
  } catch {
    /* ignore older runtimes */
  }

  return Array.from(map.values()).sort((a, b) => a.code.localeCompare(b.code));
}

export const ALL_CURRENCIES = buildCurrencyList();
const CURRENCY_MAP = new Map(ALL_CURRENCIES.map((c) => [c.code, c]));

export function getCurrencyInfo(code = "USD") {
  const upper = String(code || "USD").toUpperCase();
  return (
    CURRENCY_MAP.get(upper) || {
      code: upper,
      name: upper,
      symbol: upper,
      flag: "🌐",
      decimals: getDecimalsForCode(upper),
    }
  );
}

export function formatCurrencyAmount(amount = 0, currencyCode = "USD", locale) {
  const safe = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const info = getCurrencyInfo(currencyCode);
  const resolvedLocale =
    locale || (typeof navigator !== "undefined" && navigator.language) || "en-US";

  try {
    return new Intl.NumberFormat(resolvedLocale, {
      style: "currency",
      currency: info.code,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: info.decimals,
      maximumFractionDigits: info.decimals,
    }).format(safe);
  } catch {
    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: info.code,
        minimumFractionDigits: info.decimals,
        maximumFractionDigits: info.decimals,
      }).format(safe);
    } catch {
      return `${info.symbol} ${safe.toFixed(info.decimals)}`;
    }
  }
}
