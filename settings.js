/* The few things that change when we connect everything.
   This file is public once the page is online: nothing private goes in it. */

var SETTINGS = {
  name: "Renee",        // what the page, the emails and the book call her
  from: "Fernando",
  how: "bring",         // "bring" or "mail"
  address: "https://fernlfrancocrespo.github.io/jars/",          // the page's own web address, once GitHub gives us one. The code in the book points here.
  orderUrl: "https://script.google.com/macros/s/AKfycbzT-bRR8EaMwPYU8liMEioN5bZNYLxLjgp9JrZ40DYdpec68u9ing8apHRYHCv_rHh-5g/exec"          // where orders go: the Google script. Blank means practice, and nothing is sent.
};

if (typeof module !== "undefined") module.exports = SETTINGS;
