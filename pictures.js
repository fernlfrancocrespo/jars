/* Where each drawing lives: one line per jar, plus the garlic for page 6 of the book.

   These are small, cleaned copies. The full-size originals are in "The book/art/".
   All twelve are in the public domain. art/credits.txt says where each one came from. */

var PICTURES = {
  carrot:    "art/carrot.png",
  beet:      "art/beet.png",
  potato:    "art/potato.png",
  onion:     "art/onion.png",
  gherkin:   "art/gherkin.png",
  cucumber:  "art/cucumber.png",
  peach:     "art/peach.png",
  tomato:    "art/tomato.png",
  pepper:    "art/pepper.png",
  pear:      "art/pear.png",
  cranberry: "art/cranberry.png",
  garlic:    "art/garlic.png"
};

if (typeof module !== "undefined") module.exports = PICTURES;
