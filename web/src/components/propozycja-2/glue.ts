/** Jednoliterowe słowa (i, w, z, o, a, u) i myślnik nie zostają na końcu wiersza – trzymają się sąsiada. */
export const glue = (text: string) => text.replace(/(^|\s)([iwzoauIWZOAU]) /g, "$1$2\u00a0").replace(/ –/g, "\u00a0–");
