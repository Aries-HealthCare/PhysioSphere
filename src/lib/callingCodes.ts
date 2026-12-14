export interface CallingCodeOption {
  code: string;
  country: string;
  iso: string;
  placeholder: string;
  minDigits: number;
  maxDigits: number;
}

export const CALLING_CODES: readonly CallingCodeOption[] = [
  { code: "+91", country: "India", iso: "IN", placeholder: "98XXXXXXXX", minDigits: 10, maxDigits: 10 },
  { code: "+971", country: "United Arab Emirates", iso: "AE", placeholder: "50XXXXXXX", minDigits: 9, maxDigits: 9 },
  { code: "+44", country: "United Kingdom", iso: "GB", placeholder: "7911123456", minDigits: 10, maxDigits: 10 },
  { code: "+1", country: "United States / Canada", iso: "US/CA", placeholder: "4155552671", minDigits: 10, maxDigits: 10 },
  { code: "+61", country: "Australia", iso: "AU", placeholder: "412345678", minDigits: 9, maxDigits: 9 },
  { code: "+353", country: "Ireland", iso: "IE", placeholder: "851234567", minDigits: 9, maxDigits: 9 },
  { code: "+64", country: "New Zealand", iso: "NZ", placeholder: "211234567", minDigits: 8, maxDigits: 10 },
  { code: "+49", country: "Germany", iso: "DE", placeholder: "15112345678", minDigits: 10, maxDigits: 11 },
  { code: "+65", country: "Singapore", iso: "SG", placeholder: "81234567", minDigits: 8, maxDigits: 8 },
  { code: "+974", country: "Qatar", iso: "QA", placeholder: "55123456", minDigits: 8, maxDigits: 8 },
  { code: "+966", country: "Saudi Arabia", iso: "SA", placeholder: "501234567", minDigits: 9, maxDigits: 9 },
  { code: "+965", country: "Kuwait", iso: "KW", placeholder: "51234567", minDigits: 8, maxDigits: 8 },
  { code: "+968", country: "Oman", iso: "OM", placeholder: "91234567", minDigits: 8, maxDigits: 8 },
  { code: "+973", country: "Bahrain", iso: "BH", placeholder: "36123456", minDigits: 8, maxDigits: 8 },
  { code: "+60", country: "Malaysia", iso: "MY", placeholder: "123456789", minDigits: 9, maxDigits: 10 },
  { code: "+977", country: "Nepal", iso: "NP", placeholder: "9841234567", minDigits: 10, maxDigits: 10 },
  { code: "+94", country: "Sri Lanka", iso: "LK", placeholder: "712345678", minDigits: 9, maxDigits: 9 },
  { code: "+880", country: "Bangladesh", iso: "BD", placeholder: "1712345678", minDigits: 10, maxDigits: 10 },
  { code: "+92", country: "Pakistan", iso: "PK", placeholder: "3001234567", minDigits: 10, maxDigits: 10 },
  { code: "+234", country: "Nigeria", iso: "NG", placeholder: "8012345678", minDigits: 10, maxDigits: 10 },
  { code: "+254", country: "Kenya", iso: "KE", placeholder: "712345678", minDigits: 9, maxDigits: 9 },
  { code: "+27", country: "South Africa", iso: "ZA", placeholder: "821234567", minDigits: 9, maxDigits: 9 },
  { code: "+20", country: "Egypt", iso: "EG", placeholder: "1001234567", minDigits: 10, maxDigits: 10 },
  { code: "+63", country: "Philippines", iso: "PH", placeholder: "9171234567", minDigits: 10, maxDigits: 10 },
  { code: "+33", country: "France", iso: "FR", placeholder: "612345678", minDigits: 9, maxDigits: 9 },
  { code: "+31", country: "Netherlands", iso: "NL", placeholder: "612345678", minDigits: 9, maxDigits: 9 },
  { code: "+41", country: "Switzerland", iso: "CH", placeholder: "791234567", minDigits: 9, maxDigits: 9 },
  { code: "+46", country: "Sweden", iso: "SE", placeholder: "701234567", minDigits: 9, maxDigits: 9 },
  { code: "+47", country: "Norway", iso: "NO", placeholder: "41234567", minDigits: 8, maxDigits: 8 },
  { code: "+81", country: "Japan", iso: "JP", placeholder: "9012345678", minDigits: 10, maxDigits: 10 },
  { code: "+82", country: "South Korea", iso: "KR", placeholder: "1012345678", minDigits: 9, maxDigits: 11 },
] as const;

const FAKE_DIGIT_SEQUENCES = new Set([
  "0000000000",
  "1111111111",
  "2222222222",
  "3333333333",
  "4444444444",
  "5555555555",
  "6666666666",
  "7777777777",
  "8888888888",
  "9999999999",
  "1234567890",
  "0123456789",
]);

export function normalizePhoneWithCallingCode(
  callingCodeRaw: string,
  localInputRaw: string
): {
  valid: boolean;
  callingCode: string;
  localDigits: string;
  normalizedE164: string;
  error?: string;
} {
  let callingCode = (callingCodeRaw || "+91").trim();
  if (!callingCode.startsWith("+")) {
    callingCode = `+${callingCode.replace(/[^\d]/g, "") || "91"}`;
  }

  let input = (localInputRaw || "").trim();
  if (!input) {
    return {
      valid: false,
      callingCode,
      localDigits: "",
      normalizedE164: "",
      error: "Please enter your Mobile / WhatsApp number.",
    };
  }

  // Handle pasted full E.164 like +91 9820012345 or +447911123456
  if (input.startsWith("+")) {
    const allDigits = input.replace(/[^\d]/g, "");
    const matched = [...CALLING_CODES]
      .sort((a, b) => b.code.length - a.code.length)
      .find((c) => allDigits.startsWith(c.code.slice(1)));
    if (matched) {
      callingCode = matched.code;
      input = allDigits.slice(matched.code.length - 1);
    } else if (allDigits.startsWith(callingCode.slice(1))) {
      input = allDigits.slice(callingCode.length - 1);
    } else {
      input = allDigits;
    }
  }

  let digits = input.replace(/[^\d]/g, "");
  const codeDigits = callingCode.slice(1);
  if (callingCode === "+91" && digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  if (callingCode === "+91" && digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (callingCode !== "+91" && digits.length > 10 && digits.startsWith(codeDigits)) {
    digits = digits.slice(codeDigits.length);
  } else if (digits.startsWith("0") && digits.length >= 10 && callingCode !== "+1") {
    digits = digits.slice(1);
  }

  if (FAKE_DIGIT_SEQUENCES.has(digits) || /^(\d)\1{6,}$/.test(digits)) {
    return {
      valid: false,
      callingCode,
      localDigits: digits,
      normalizedE164: "",
      error: "Please enter a genuine Mobile / WhatsApp number.",
    };
  }

  if (callingCode === "+91") {
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return {
        valid: false,
        callingCode,
        localDigits: digits,
        normalizedE164: "",
        error: "Indian mobile numbers must be 10 digits starting with 6, 7, 8, or 9.",
      };
    }
  } else if (callingCode === "+1") {
    if (!/^[2-9]\d{9}$/.test(digits)) {
      return {
        valid: false,
        callingCode,
        localDigits: digits,
        normalizedE164: "",
        error: "US / Canada numbers must be 10 valid digits.",
      };
    }
  } else if (callingCode === "+44") {
    if (!/^\d{10}$/.test(digits)) {
      return {
        valid: false,
        callingCode,
        localDigits: digits,
        normalizedE164: "",
        error: "UK mobile numbers must be 10 digits (without leading 0).",
      };
    }
  } else if (callingCode === "+971") {
    if (!/^5\d{8}$/.test(digits)) {
      return {
        valid: false,
        callingCode,
        localDigits: digits,
        normalizedE164: "",
        error: "UAE mobile numbers must be 9 digits starting with 5.",
      };
    }
  } else {
    const spec = CALLING_CODES.find((c) => c.code === callingCode);
    const min = spec?.minDigits ?? 7;
    const max = spec?.maxDigits ?? 13;
    const totalLen = codeDigits.length + digits.length;
    if (digits.length < min || digits.length > max || totalLen < 8 || totalLen > 15) {
      return {
        valid: false,
        callingCode,
        localDigits: digits,
        normalizedE164: "",
        error: `Please enter a valid ${min}–${max} digit mobile number for ${callingCode}.`,
      };
    }
  }

  return {
    valid: true,
    callingCode,
    localDigits: digits,
    normalizedE164: `${callingCode}${digits}`,
  };
}
