// Delivery destinations we cannot fulfil profitably or reliably. Shared by the
// cart page (message before payment), the checkout API (server-side block)
// and the Stripe webhook (last line of defence if an address slips through
// Stripe's own form).
//
// Why: Printify charges far more to ship to US territories (e.g. $10-21 vs
// $5-7) while checkout charges the mainland rate, and military addresses
// have separate carrier rules.

export const UNSUPPORTED_DESTINATION_MESSAGE =
  "Sorry, we can't ship to Puerto Rico, Guam, the U.S. Virgin Islands, American Samoa, the Northern Mariana Islands or military (APO/FPO/DPO) addresses yet. We currently ship to the 50 U.S. states, Washington D.C. and Canada.";

const BLOCKED_STATES = new Set(["PR", "GU", "VI", "AS", "MP", "UM", "AA", "AE", "AP"]);
const BLOCKED_STATE_NAMES =
  /puerto rico|guam|virgin islands|american samoa|northern mariana|armed forces|minor outlying/i;

// First three ZIP digits: 006-009 PR/VI, 090-099 military (AE), 340 military
// (AA), 962-966 military (AP), 969 Guam/Marianas/American Samoa (967-968 are
// Hawaii and ARE supported).
function blockedZipPrefix(prefix: number): boolean {
  return (
    (prefix >= 6 && prefix <= 9) ||
    (prefix >= 90 && prefix <= 99) ||
    prefix === 340 ||
    (prefix >= 962 && prefix <= 966) ||
    prefix === 969
  );
}

export interface Destination {
  country?: string | null;
  state?: string | null;
  zip?: string | null;
}

export type DestinationCheck = { ok: true } | { ok: false; reason: string };

export function checkDestination(d: Destination): DestinationCheck {
  const country = (d.country || "").trim().toUpperCase();
  if (country !== "US" && country !== "CA") {
    return { ok: false, reason: `Unsupported country: ${country || "none"}` };
  }
  if (country === "CA") return { ok: true };

  const state = (d.state || "").trim();
  if (BLOCKED_STATES.has(state.toUpperCase()) || BLOCKED_STATE_NAMES.test(state)) {
    return { ok: false, reason: `Unsupported US state/territory: ${state}` };
  }
  const digits = (d.zip || "").replace(/\D/g, "");
  // 96799 is American Samoa, inside Hawaii's 967 range, so it needs its own rule.
  if (digits.length >= 5 && digits.slice(0, 5) === "96799") {
    return { ok: false, reason: "Unsupported ZIP code area: 96799" };
  }
  if (digits.length >= 3 && blockedZipPrefix(Number(digits.slice(0, 3)))) {
    return { ok: false, reason: `Unsupported ZIP code area: ${digits.slice(0, 5)}` };
  }
  return { ok: true };
}

// Alaska (995-999) and Hawaii (967-968, except 96799 = American Samoa).
// Printify may price these separately, so the shipping quote uses the
// customer's real ZIP for them. Every other US ZIP keeps the fixed quote
// address, so those charges are unchanged.
export function remoteStateForZip(zip: string | null | undefined): "AK" | "HI" | null {
  const digits = (zip || "").replace(/\D/g, "");
  if (digits.length < 5 || digits.slice(0, 5) === "96799") return null;
  const prefix = Number(digits.slice(0, 3));
  if (prefix === 967 || prefix === 968) return "HI";
  if (prefix >= 995 && prefix <= 999) return "AK";
  return null;
}

export function isValidUsZip(zip: string): boolean {
  return /^\d{5}(-\d{4})?$/.test(zip.trim());
}
