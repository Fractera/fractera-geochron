// THE WORDS OF A CARD, TYPESET (node step 971; the architect, on the card of a link: 60 % text, 40 % picture). A card is read at a glance, so its lines must not break where a reader stumbles: a number never parts from
// the word after it («4 м²», «8 шагов»), and a one- or two-letter word — a preposition, a conjunction — never hangs at the end of a line
// («что проверить в / договоре»). Each is bound to the next word by a no-break space; the words themselves never change.

/** @param {unknown} text @returns {string} */
export const keepTogether = (text) => String(text ?? '').replace(/(?<=^|[\s(«„"'–—-])(\p{L}{1,2}|\d+(?:[.,]\d+)?)[ \t]+(?=\S)/gu, '$1 ')
