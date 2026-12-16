// Printify descriptions are HTML and often encode ordinary punctuation and
// accents as character codes (&period; &rsquo; &Eacute;). Shoppers, the
// product feed and search engines all need the plain characters.

// HTML's names for code points 160-255, in order.
const LATIN1 = (
  "nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr " +
  "deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest " +
  "Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml " +
  "ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig " +
  "agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml " +
  "eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml"
).split(" ");

const NAMED: Record<string, string> = {
  ...Object.fromEntries(LATIN1.map((name, i) => [name, String.fromCharCode(160 + i)])),
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'",
  period: ".", comma: ",", colon: ":", semi: ";", excl: "!", quest: "?",
  lpar: "(", rpar: ")", lsqb: "[", rsqb: "]", sol: "/", percnt: "%",
  num: "#", plus: "+", equals: "=", ast: "*", dollar: "$", commat: "@",
  lowbar: "_", verbar: "|", hyphen: "-", dash: "‐",
  ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", sbquo: "‚",
  ldquo: "“", rdquo: "”", bdquo: "„", bull: "•", hellip: "…",
  prime: "′", Prime: "″", trade: "™", euro: "€",
};

function decodeEntities(text: string) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (match, code: string) => {
    if (code[0] !== "#") return Object.hasOwn(NAMED, code) ? NAMED[code] : match;
    const hex = code[1].toLowerCase() === "x";
    const point = parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10);
    return point <= 0x10ffff ? String.fromCodePoint(point) : match;
  });
}

// Tags are removed before decoding, so an encoded "<" stays visible text.
export function htmlToText(html: string) {
  return decodeEntities(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}
