/* The twelve jars: names, questions, recipes and facts.

   The order page, the emails and the page that comes with each jar all read this file,
   so a change here changes all of them.

   This file is public once the page is online. First names only, nothing private.

   An order looks like this:
     { month:"2027-01", jar:"carrot", first:"Sweet", second:"Slices",
       extras:["More onions"], share:false, note:"" }

   PICKLES.recipe(order) gives back the shopping list, the steps, and the words for her page. */

var PICKLES = (function () {

  /* ---------- amounts: "1½ cups", "6 Tbsp", "a quarter of an onion" ---------- */

  var PARTS = [[0, ""], [1 / 8, "⅛"], [1 / 4, "¼"], [1 / 3, "⅓"], [1 / 2, "½"], [2 / 3, "⅔"], [3 / 4, "¾"]];

  function part(x) {                       // the fraction's symbol, or null if it isn't a clean one
    var f = x - Math.floor(x + 0.001);
    for (var i = 0; i < PARTS.length; i++) if (Math.abs(f - PARTS[i][0]) < 0.004) return PARTS[i][1];
    return null;
  }
  function num(x) {
    var whole = Math.floor(x + 0.001), p = part(x);
    if (p === null) throw new Error("No clean way to write " + x);
    return (whole ? whole : "") + p || "0";
  }
  function spoon(tsp, long) {              // teaspoons in, the friendliest measure out
    var cups = tsp / 48, tbsp = tsp / 3, p = part(cups);
    if (cups >= 0.25 && p !== null && p !== "⅛") return num(cups) + (cups > 1.001 ? " cups" : " cup");
    if (tbsp >= 0.999 && (part(tbsp) === "" || part(tbsp) === "½"))
      return num(tbsp) + (long ? (tbsp > 1.001 ? " tablespoons" : " tablespoon") : " Tbsp");
    return num(tsp) + (long ? (tsp > 1.001 ? " teaspoons" : " teaspoon") : " tsp");
  }

  // Ingredients. `kind` is "acid" or "water" for the liquids, so a check can add them up.
  function cup(x, name, kind) { return { tsp: x * 48, name: name, kind: kind }; }
  function Tbsp(x, name) { return { tsp: x * 3, name: name }; }
  function tsp(x, name) { return { tsp: x, name: name }; }
  function lb(x, name) { return { lb: x, name: name, fresh: true }; }
  function each(x, one, many, shop) { return { count: x, name: one, many: many, fresh: !!shop, shop: shop }; }
  function fresh(item, shop) { item.fresh = true; item.shop = shop; return item; }

  function an(word) { return (/^[aeiou]/i.test(word) ? "an " : "a ") + word; }

  // Fernando's version: "¾ lb carrots", "¼ onion", "6 Tbsp sugar"
  function amount(item, n) {
    n = n || 1;
    if (item.tsp) return spoon(item.tsp * n);
    if (item.lb) return num(item.lb * n) + " lb";
    return num(item.count * n);
  }
  function short(item, n) {
    n = n || 1;
    return amount(item, n) + " " + (item.count && item.count * n > 1.001 ? item.many : item.name);
  }
  // Renee's version, for one jar: "¾ pound carrots", "a quarter of an onion", "6 tablespoons sugar"
  function long(item) {
    if (item.tsp) return spoon(item.tsp, true) + " " + item.name;
    if (item.lb) return num(item.lb) + (item.lb > 1.001 ? " pounds " : " pound ") + item.name;
    if (item.count === 0.25) return "a quarter of " + an(item.name);
    if (item.count === 0.5) return "half " + an(item.name);
    if (item.count === 1) return an(item.name);
    return num(item.count) + " " + item.many;
  }

  /* ---------- pieces the recipes share ---------- */

  function brine(sweet, vinegar) {         // UC Master Food Preservers, one quarter of the batch
    return {
      vinegar: cup(0.75, vinegar || "white vinegar", "acid"),
      water: cup(0.75, "water", "water"),
      sugar: sweet ? Tbsp(6, "sugar") : tsp(1.5, "sugar"),
      salt: sweet ? tsp(1.5, "pickling salt") : tsp(2.25, "pickling salt")
    };
  }
  function aJar(n) { return n > 1 ? n + " clean pint jars" : "a clean pint jar"; }
  function bag(items, n) {                 // "Tie 1 tsp mustard seed and ¾ tsp celery seed in cheesecloth"
    return "Tie " + list(items.map(function (i) { return short(i, n); })) + " in cheesecloth, or use a tea ball.";
  }
  function loose(spice) { return spice.length === 1 && /cinnamon/.test(spice[0].name); }   // a cinnamon stick needs no bag
  function list(a) {
    if (a.length < 2) return a.join("");
    if (a.length === 2) return a[0] + " and " + a[1];
    return a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  }
  function keep(j) {
    return (j.cold ? "Lid on, and straight back in the fridge. It's ready now, and better tomorrow."
                   : "Lid on. Cool it on the counter, two hours at most, then the fridge. It's ready in a day or two.") +
      " Write the best-by date on the lid: " + (j.keep === 7 ? "one week" : "two weeks") + " from today.";
  }
  var BAG = "a tea ball, or a square of cheesecloth and string";
  var BEFORE = "Wash the jar, and rinse it with hot water right before you fill it, so the hot liquid doesn't crack it. Check that the vinegar says 5% or more.";

  /* ---------- the eleven recipes ----------
     Each gets the order and n, the number of jars (2 when she wants one to share).
     `goes` is what's in it, `steps` is for Fernando, `made` is for Renee's page. */

  var JARS = [

    { id: "carrot", name: "24 Carrot", month: 1, from: 1, to: 12,
      line: "Carrots and onions with a little dill, cooked nice and soft.",
      first: { ask: "Sweet or tangy?", options: ["Sweet", "Tangy"] },
      second: { ask: "How should I cut them?", options: ["Slices", "Little bites", { is: "Chopped fine", hint: "to spoon on things" }] },
      extras: ["More onions", "No garlic", "Extra soft"],
      good: "mashed potatoes, pot roast or a grilled cheese",
      keep: 14,
      recipe: function (o, n) {
        var b = brine(o.first === "Sweet"), soft = o.has("Extra soft"), fine = o.second === "Chopped fine";
        var carrots = lb(0.75, "carrots"), onion = each(o.has("More onions") ? 0.5 : 0.25, "onion", "onions", "1 onion");
        var dill = each(1, "sprig of fresh dill", "sprigs of fresh dill", "fresh dill");
        var garlic = each(1, "garlic clove", "garlic cloves", "garlic");
        var cut = { "Slices": "slice them ¼ inch thick", "Little bites": "cut them into ½-inch bites", "Chopped fine": "chop them fine" }[o.second];
        return {
          goes: [carrots, onion, dill].concat(o.has("No garlic") ? [] : [garlic], [b.vinegar, b.water, b.sugar, b.salt]),
          steps: [
            "Peel " + amount(carrots, n) + " of carrots and " + cut + ".",
            "Boil them in plain water until " + (soft ? "they mash easily with a fork, about " + (fine ? 10 : 15) : "a fork slides right in, about " + (fine ? 6 : 10)) + " minutes. Drain.",
            "In the same pot, boil " + list([b.vinegar, b.water, b.sugar, b.salt].map(function (i) { return short(i, n); })) + " for 2 minutes.",
            "Add " + short(onion, n) + ", " + (fine ? "chopped fine" : "sliced thin") + ", and simmer " + (soft ? 6 : 3) + " minutes. Add the carrots and simmer 2 minutes more.",
            "Put a sprig of dill" + (o.has("No garlic") ? "" : " and a garlic clove, lightly crushed,") + " in " + (n > 1 ? "each of " : "") + aJar(n) + ". Fill with the carrots and onion, and pour the brine over until everything's covered."
          ],
          made: [
            "Boiled the carrots until " + (soft ? "they mashed easily with a fork." : "a fork slid right in."),
            "Boiled the vinegar, water, sugar and salt.",
            "Cooked the onion in that until it was soft, then added the carrots.",
            "Into the jar with the dill" + (o.has("No garlic") ? "" : " and garlic") + ". Cooled it, then the fridge."
          ]
        };
      } },

    { id: "beet", name: "Heart of Gold", month: 2, from: 1, to: 12,
      line: "Golden beets with a little cinnamon.",
      first: { ask: "Cinnamon or plain?", options: ["Cinnamon", "Plain"] },
      second: { ask: "How should I cut them?", options: ["Slices", "Little bites", { is: "Chopped fine", hint: "to spoon on things" }] },
      extras: ["Less sweet", { is: "No cloves", when: "Cinnamon" }, { is: "Add some onion", when: "Plain" }, "Extra soft"],
      good: "soft cheese, roast chicken or a salad",
      keep: 14,
      recipe: function (o, n) {
        var spiced = o.first === "Cinnamon", soft = o.has("Extra soft"), onion = o.has("Add some onion");
        var beets = lb(1, "golden beets"), slice = each(0.5, "small onion", "small onions", "1 small onion");
        var v = cup(0.75, "white vinegar", "acid"), w = cup(0.375, "water", "water");
        var sugar = Tbsp(o.has("Less sweet") ? 3 : 6, "sugar"), salt = tsp(0.25, "pickling salt");
        var spice = !spiced ? [] : [each(0.5, "cinnamon stick", "cinnamon sticks")].concat(o.has("No cloves") ? [] : [each(2, "whole clove", "whole cloves")]);
        var cut = { "Slices": "slice them ¼ inch thick", "Little bites": "cut them into ½-inch bites", "Chopped fine": "chop them fine" }[o.second];
        var bagged = spiced && !loose(spice), out = bagged ? "spices" : "cinnamon";
        return {
          goes: [beets].concat(onion ? [slice] : [], [v, w, sugar, salt], spice), bag: bagged,
          steps: [
            "Scrub " + amount(beets, n) + " of golden beets, about " + (n > 1 ? "7" : "3 or 4") + " small ones. Leave the roots and an inch of stem on.",
            "Cover with boiling water and cook until " + (soft ? "they're soft all the way through, 45 to 60 minutes." : "a fork slides right in, 30 to 40 minutes.") + " Drain, and cool until you can hold them.",
            "Trim the ends, slip the skins off, and " + cut + "."
          ].concat(bagged ? [bag(spice, n)] : [], [
            "Boil " + list([v, w, sugar, salt].map(function (i) { return short(i, n); })) + (spiced ? " with " + (bagged ? "the spices" : short(spice[0], n)) + " in it." : ".") +
              " Add the beets" + (onion ? " and " + short(slice, n) + ", sliced thin," : "") + " and simmer 5 minutes." + (spiced ? " Take the " + out + " out." : ""),
            "Fill " + aJar(n) + " and pour the liquid over until everything's covered."
          ]),
          made: [
            "Boiled the beets until " + (soft ? "they were soft all the way through." : "a fork slid right in."),
            "Slipped the skins off and cut them up.",
            "Simmered them" + (onion ? " with the onion" : "") + " in the vinegar, water, sugar and salt" + (!spiced ? "." : bagged ? ", with the spices in a little bag." : ", with the cinnamon."),
            (spiced ? "Took the " + out + " out. " : "") + "Into the jar. Cooled it, then the fridge."
          ]
        };
      } },

    { id: "potato", name: "Small Potatoes", month: 3, from: 1, to: 12,
      line: "Baby potatoes with garlic and onion.",
      first: { ask: "Garlicky or mild?", options: ["Garlicky", "Mild"] },
      second: { ask: "How should I cut them?", options: ["Halves", "Little bites", "Thin slices"] },
      extras: ["More onions", "No oregano", "Extra soft"],
      good: "scrambled eggs or baked fish, or cold from the jar",
      keep: 7,
      recipe: function (o, n) {
        var garlicky = o.first === "Garlicky", soft = o.has("Extra soft");
        var potatoes = lb(0.5, "baby gold potatoes"), onion = each(o.has("More onions") ? 0.5 : 0.25, "small onion", "small onions", "1 small onion");
        var garlic = each(garlicky ? 2 : 1, "garlic clove", "garlic cloves", "garlic"), oil = tsp(1, "olive oil");
        var v = cup(0.75, "white vinegar", "acid"), w = cup(0.5, "water", "water"), salt = tsp(1.5, "pickling salt");
        var oregano = tsp(0.25, "dried oregano"), spice = [each(4, "peppercorn", "peppercorns"), tsp(0.125, "cumin seed")];
        var cut = { "Halves": "cut them in half", "Little bites": "cut them into ½-inch bites", "Thin slices": "slice them thin" }[o.second];
        var herbs = o.has("No oregano") ? [] : [oregano];
        return {
          goes: [potatoes, onion, garlic, v, w, salt, oil].concat(herbs, spice), bag: true,
          steps: [
            "Boil " + amount(potatoes, n) + " of baby gold potatoes in salted water until " + (soft ? "they're just about to fall apart, 18 to 20 minutes." : "a knife slides in easily, 12 to 15 minutes.") + " Drain.",
            "While they're still warm, slip the skins off and " + cut + ". Warm potatoes soak up more flavor.",
            bag(spice, n),
            "Warm " + short(oil, n) + " in a small pot. Cook " + short(onion, n) + ", sliced thin, and " + short(garlic, n) + ", " + (garlicky ? "sliced thin," : "left whole,") + " until the onion is soft, about 5 minutes.",
            "Add " + list([v, w, salt].concat(herbs).map(function (i) { return short(i, n); })) + ", and drop in the bag of spices. Simmer 5 minutes, covered. Take the bag" + (garlicky ? "" : " and the garlic") + " out.",
            "Put the warm potatoes in " + aJar(n) + " and pour the hot liquid over until everything's covered."
          ],
          made: [
            "Boiled the potatoes until " + (soft ? "they were just about to fall apart." : "a knife slid in easily."),
            "Slipped the skins off and cut them up warm.",
            "Cooked the onion and garlic soft, then simmered them with the vinegar, water, salt and spices.",
            "Poured that over the potatoes, hot. Cooled it, then the fridge."
          ]
        };
      } },

    { id: "onion", name: "In the Pink", month: 4, from: 1, to: 12,
      line: "Pink onions, for eggs and mashed potatoes.",
      first: { ask: "Sweet or tangy?", options: ["Sweet", "Tangy"] },
      second: { ask: "How should I cut them?", options: ["Long strips", "Little bites", { is: "Chopped fine", hint: "to spoon on things" }] },
      extras: ["As pink as you can", "A little garlic", "Extra soft"],
      good: "eggs, mashed potatoes or a soft taco",
      keep: 14,
      recipe: function (o, n) {
        var sweet = o.first === "Sweet", soft = o.has("Extra soft"), pink = o.has("As pink as you can");
        var b = brine(sweet, "red wine vinegar");
        if (sweet) b.sugar = cup(0.75, "sugar");            // Cook's Illustrated, three quarters of the batch
        var onions = each(2, "red onion", "red onions", "2 medium red onions"); onions.shop2 = "4 medium red onions";
        var garlic = each(1, "garlic clove", "garlic cloves", "garlic"), beet = each(1, "thin slice of red beet", "thin slices of red beet", "1 small red beet, for color");
        var cut = { "Long strips": "slice them thin, from end to end", "Little bites": "cut them into ½-inch pieces", "Chopped fine": "chop them fine" }[o.second];
        return {
          goes: [onions].concat(o.has("A little garlic") ? [garlic] : [], pink ? [beet] : [], [b.vinegar, b.water, b.sugar, b.salt]),
          steps: [
            "Peel " + (n > 1 ? "4" : "2") + " medium red onions" + (pink ? ", the darkest you can find," : "") + " and " + cut + ".",
            "Boil " + list([b.vinegar, b.water, b.sugar, b.salt].map(function (i) { return short(i, n); })) + " for 2 minutes.",
            "Add the onions and simmer " + (soft ? "8 minutes, until they're very soft." : "3 minutes, until they bend easily."),
            "Fill " + aJar(n) + " and pour the liquid over until everything's covered."
          ].concat(o.has("A little garlic") || pink ? ["Tuck " + list([].concat(o.has("A little garlic") ? ["a lightly crushed garlic clove"] : [], pink ? ["a thin slice of red beet"] : [])) + " into " + (n > 1 ? "each" : "the") + " jar." + (pink ? " Take the beet out before you bring it." : "")] : []),
          made: [
            { "Long strips": "Sliced the onions thin.", "Little bites": "Cut the onions into little pieces.", "Chopped fine": "Chopped the onions fine." }[o.second],
            "Boiled the vinegar, water, sugar and salt.",
            "Simmered the onions in that until they were " + (soft ? "very soft." : "soft."),
            "Into the jar. They turned pink as they cooled."
          ]
        };
      } },

    { id: "gherkin", name: "Bread and Butter", month: 5, from: 1, to: 12,
      line: "Sweet cucumbers, peeled the way Taylor likes them.",
      first: { ask: "How sweet?", options: ["Very sweet", { is: "A little less", say: "a little less sweet" }] },
      second: { ask: "How should I cut them?", options: ["Thin rounds", "Little bites", { is: "Chopped fine", hint: "like relish" }] },
      extras: ["More onions", "A little dill", "Extra soft"],
      good: "egg salad, tuna salad or a grilled cheese",
      keep: 14,
      ahead: "Start about four hours ahead, because the cucumbers sit on ice first.",
      recipe: function (o, n) {
        var soft = o.has("Extra soft"), dill = o.has("A little dill");
        var cukes = lb(1, "pickling cucumbers"), onion = fresh(cup(o.has("More onions") ? 2 : 4 / 3, o.second === "Chopped fine" ? "chopped onion" : "thinly sliced onion"), o.has("More onions") ? "2 medium onions" : "1 medium onion");
        onion.shop2 = o.has("More onions") ? "3 medium onions" : "2 medium onions";
        var salt = tsp(4, "pickling salt"), v = cup(2 / 3, "cider vinegar", "acid"), sugar = cup(o.first === "Very sweet" ? 0.75 : 0.5, "sugar");
        var spice = [tsp(1, "mustard seed"), tsp(0.75, "celery seed")], sprig = each(1, "sprig of fresh dill", "sprigs of fresh dill", "fresh dill");
        var cut = { "Thin rounds": "slice them ⅛ inch thick", "Little bites": "cut them into ½-inch bites", "Chopped fine": "chop them fine, like relish" }[o.second];
        return {
          goes: [cukes, onion].concat(dill ? [sprig] : [], [v, sugar, salt], spice), bag: true,
          steps: [
            "Peel " + amount(cukes, n) + " of pickling cucumbers, trim both ends, and " + cut + ".",
            "Toss them with " + short(onion, n) + " and " + short(salt, n) + ". Cover with ice and refrigerate 3 to 4 hours. Drain well.",
            bag(spice, n),
            "Simmer the spices in " + short(v, n) + " and " + short(sugar, n) + " for 10 minutes, covered.",
            "Add the cucumbers and onion and simmer " + (soft ? "10 minutes, until they're very soft." : "5 minutes, until they're soft and you can almost see through them.") + " Take the spices out.",
            (dill ? "Put a sprig of dill in " + (n > 1 ? "each of " : "") + aJar(n) + ". Fill " + (n > 1 ? "them" : "it") : "Fill " + aJar(n)) + " and pour the liquid over until everything's covered. There may be a little extra. That's yours."
          ],
          made: [
            "Peeled the cucumbers and left them on ice with the onion and salt.",
            "Simmered the vinegar and sugar with the spices in a little bag.",
            "Cooked the cucumbers and onion in that until they were " + (soft ? "very soft." : "soft."),
            "Into the jar" + (dill ? " with a sprig of dill" : "") + ". Cooled it, then the fridge."
          ]
        };
      } },

    { id: "cucumber", name: "Cool as a Cucumber", month: 6, from: 6, to: 12,
      line: "Dill cucumbers, peeled, with a little more bite.",
      first: { ask: "Sweet or tangy?", options: ["Sweet", "Tangy"] },
      second: { ask: "How should I cut them?", options: ["Rounds", "Spears", "Little bites"] },
      extras: ["More dill", "No garlic", "Extra soft"],
      good: "sandwiches, potato salad or a plate of cheese",
      keep: 14,
      recipe: function (o, n) {
        var b = brine(o.first === "Sweet"), soft = o.has("Extra soft"), garlicky = !o.has("No garlic");
        var cukes = lb(0.75, "pickling cucumbers"), dill = each(o.has("More dill") ? 3 : 1, "sprig of fresh dill", "sprigs of fresh dill", "fresh dill");
        var garlic = each(1, "garlic clove", "garlic cloves", "garlic"), spice = [tsp(0.5, "mustard seed"), tsp(0.5, "peppercorns")];
        var cut = { "Rounds": "slice them into ¼-inch rounds", "Spears": "cut them into spears that fit the jar", "Little bites": "cut them into ½-inch bites" }[o.second];
        return {
          goes: [cukes, dill].concat(garlicky ? [garlic] : [], [b.vinegar, b.water, b.sugar, b.salt], spice), bag: true,
          steps: [
            "Peel " + amount(cukes, n) + " of pickling cucumbers, trim both ends, and " + cut + ".",
            "Put " + (o.has("More dill") ? "3 sprigs" : "a sprig") + " of dill" + (garlicky ? " and a garlic clove, lightly crushed," : "") + " in " + (n > 1 ? "each of " : "") + aJar(n) + ".",
            bag(spice, n),
            "Simmer the spices in " + list([b.vinegar, b.water, b.sugar, b.salt].map(function (i) { return short(i, n); })) + " for 5 minutes, covered. Take the spices out.",
            soft ? "Add the cucumbers and simmer 4 minutes. Fill the jar" + (n > 1 ? "s" : "") + " and pour the liquid over until everything's covered."
                 : "Pack the cucumbers into the jar" + (n > 1 ? "s" : "") + ". Let the liquid cool 10 minutes, then pour it over until everything's covered."
          ],
          made: [
            "Peeled the cucumbers and cut them up.",
            "Simmered the vinegar, water, sugar and salt with the spices in a little bag.",
            soft ? "Cooked the cucumbers in that for a few minutes, so they'd be soft." : "Poured that over the cucumbers while it was still warm.",
            "Into the jar with the dill" + (garlicky ? " and garlic" : "") + ". Cooled it, then the fridge."
          ]
        };
      } },

    { id: "peach", name: "Just Peachy", month: 7, from: 6, to: 9,
      line: "Peaches in spiced syrup. Try them on ice cream.",
      first: { ask: "Cinnamon or ginger?", options: ["Cinnamon", "Ginger"] },
      second: { ask: "How should I cut them?", options: ["Halves", "Slices", { is: "Little bites", hint: "to spoon on ice cream" }] },
      extras: ["Less sweet", "No cloves", "Extra soft"],
      good: "ice cream, yogurt or cottage cheese",
      keep: 14, cold: true,
      ahead: "This one takes two days, because the peaches sit overnight in the syrup.",
      recipe: function (o, n) {
        var cinnamon = o.first === "Cinnamon", soft = o.has("Extra soft"), canned = o.month < 6 || o.month > 9;   // only when December's favorite is peaches
        var peaches = each(6, "peach", "peaches", "6 medium peaches, just ripe"); peaches.shop2 = "12 medium peaches, just ripe";
        if (canned) { peaches = each(2, "can of peach halves (15 oz, in juice)", "cans of peach halves (15 oz, in juice)"); peaches.fresh = true; }
        var v = cup(1, "white vinegar", "acid"), sugar = cup(o.has("Less sweet") ? 1 : 1.5, "sugar");
        var spice = [cinnamon ? each(1, "cinnamon stick", "cinnamon sticks") : fresh(Tbsp(1, "grated fresh ginger"), "fresh ginger")].concat(o.has("No cloves") ? [] : [tsp(1.5, "whole cloves")]);
        var cut = { "Halves": "", "Slices": " Cut the peaches into slices.", "Little bites": " Cut the peaches into little bites." }[o.second];
        var bagged = !loose(spice), what = spice.length > 1 ? "spices" : cinnamon ? "cinnamon" : "ginger";
        return {
          goes: [peaches, v, sugar].concat(spice), bag: bagged,
          steps: [
            canned ? "Drain " + short(peaches, n) + ". They're already peeled and soft."
                   : "Dip " + (6 * n) + " medium peaches in boiling water for 30 to 60 seconds, then in ice water. Slip the skins off, halve them, and take out the pits.",
            bagged ? bag(spice, n) : "",
            "Boil " + short(v, n) + " and " + short(sugar, n) + " gently for 5 minutes, with " + (bagged ? "the " + what : short(spice[0], n)) + " in it.",
            canned ? "Add the peaches and simmer " + (soft ? "8 minutes, until they're very soft." : "3 minutes.")
                   : "Add the peaches and boil gently until " + (soft ? "they're very soft, about 15 minutes." : "a fork slides right in, about 10 minutes."),
            "Cover the pot and refrigerate it overnight, " + what + " and all.",
            "The next day, take the " + what + " out." + cut + " Fill " + aJar(n) + " and pour the syrup over until everything's covered. There may be a little extra. That's yours."
          ].filter(Boolean),
          made: [
            canned ? "Started with canned peaches, because it's December." : "Peeled the peaches and took out the pits.",
            "Cooked them in vinegar, sugar and " + what + " until they were " + (soft ? "very soft." : "soft."),
            "Let them sit overnight in the syrup.",
            "Took the " + what + " out. Into the jar, then the fridge."
          ]
        };
      } },

    { id: "tomato", name: "You Say Tomato", month: 8, from: 6, to: 12,
      line: "Little tomatoes with fresh herbs, peeled one at a time.",
      first: { ask: "Dill or basil?", options: ["Dill", "Basil"] },
      second: { ask: "How should I cut them?", options: [{ is: "Whole", hint: "they're little" }, "Halves", { is: "Chopped", hint: "to spoon on toast" }] },
      extras: ["A little sweeter", "No garlic", "Add some onion"],
      good: "toast with soft cheese, pasta or scrambled eggs",
      keep: 14,
      recipe: function (o, n) {
        var garlicky = !o.has("No garlic"), onion = o.has("Add some onion"), dill = o.first === "Dill";
        var toms = fresh(cup(2, "cherry tomatoes"), "1 pint basket of cherry tomatoes"); toms.shop2 = "2 pint baskets of cherry tomatoes";
        var herb = dill ? each(1, "sprig of fresh dill", "sprigs of fresh dill", "fresh dill") : each(5, "basil leaf", "basil leaves", "fresh basil");
        var garlic = each(1, "garlic clove", "garlic cloves", "garlic"), slice = each(0.25, "small onion", "small onions", "1 small onion");
        var v = cup(0.5, "white vinegar", "acid"), w = cup(0.5, "water", "water"), sugar = Tbsp(o.has("A little sweeter") ? 2 : 1, "sugar"), salt = tsp(1.5, "pickling salt");
        var cut = { "Whole": "", "Halves": " Cut them in half.", "Chopped": " Chop them." }[o.second];
        return {
          goes: [toms, herb].concat(garlicky ? [garlic] : [], onion ? [slice] : [], [v, w, sugar, salt]),
          steps: [
            "Cut a small X in the bottom of " + amount(toms, n) + " of cherry tomatoes. Dip them in boiling water for 15 to 30 seconds, then in ice water, and slip the skins off. This takes a while." + cut,
            "Put " + (dill ? "a sprig of dill" : "5 basil leaves") + (garlicky ? " and a garlic clove, lightly crushed," : "") + " in " + (n > 1 ? "each of " : "") + aJar(n) + ". Add the tomatoes.",
            "Heat " + list([v, w, sugar, salt].map(function (i) { return short(i, n); })) + (onion ? ", with " + short(slice, n) + ", sliced thin," : "") + " until it simmers." + (onion ? " Simmer 5 minutes, until the onion is soft." : ""),
            "Let it cool 10 minutes, then pour it over until everything's covered."
          ],
          made: [
            "Peeled the tomatoes, one at a time.",
            "Heated the vinegar, water, sugar and salt" + (onion ? " with the onion" : "") + ".",
            "Into the jar with the " + (dill ? "dill" : "basil") + (garlicky ? " and garlic" : "") + ", and poured that over.",
            "Cooled it, then the fridge."
          ]
        };
      } },

    { id: "pepper", name: "Peter Piper's Peck", month: 9, from: 6, to: 12,
      line: "Sweet peppers, roasted and peeled.",
      first: { ask: "Mild or a little heat?", options: ["Mild", "A little heat"] },
      second: { ask: "How should I cut them?", options: ["Strips", "Little bites", { is: "Chopped fine", hint: "to spoon on eggs" }] },
      extras: ["A little sweeter", "No garlic", "Extra soft"],
      good: "eggs, grits or cream cheese on a cracker",
      keep: 14,
      recipe: function (o, n) {
        var hot = o.first === "A little heat", garlicky = !o.has("No garlic"), sweet = o.has("A little sweeter"), soft = o.has("Extra soft");
        var peppers = lb(1, "sweet or banana peppers"), jal = each(1, "jalapeño", "jalapeños", "1 jalapeño"); jal.shop2 = "2 jalapeños";
        var garlic = each(1, "garlic clove", "garlic cloves", "garlic"), onion = fresh(Tbsp(2, "chopped onion"), "1 small onion");
        var v = cup(0.5, "white vinegar", "acid"), lemon = cup(0.25, "bottled lemon juice", "acid"), oil = cup(0.25, "olive oil");
        var oregano = tsp(0.75, "dried oregano"), salt = tsp(0.5, "pickling salt"), sugar = Tbsp(1, "sugar");
        var cut = { "Strips": "Cut the peppers into strips.", "Little bites": "Cut the peppers into little bites.", "Chopped fine": "Chop the peppers fine." }[o.second];
        return {
          goes: [peppers].concat(hot ? [jal] : [], garlicky ? [garlic] : [], [onion, v, lemon, oil], sweet ? [sugar] : [], [oregano, salt]),
          steps: [
            "Roast " + amount(peppers, n) + " of sweet or banana peppers" + (hot ? " and " + short(jal, n) : "") + " at 400°F until the skins blister and the peppers slump, 20 to 25 minutes. Turn them once.",
            "Cover them with a damp cloth for 10 minutes, then peel. Pull out the stems, seeds and white ribs" + (hot ? " (wear gloves for the jalapeño)" : "") + ". " + cut,
            "Boil " + list([v, lemon, oil, onion, oregano].concat(sweet ? [sugar] : [], [salt]).map(function (i) { return short(i, n); })) + ". Simmer 5 minutes, until the onion is soft.",
            soft ? "Add the peppers and simmer 5 minutes more." : "",
            (n > 1 ? "Divide the peppers between " + aJar(n) + (garlicky ? ", with a lightly crushed garlic clove in each" : "")
                   : "Put the peppers" + (garlicky ? " and a lightly crushed garlic clove" : "") + " in " + aJar(n)) + ". Stir the liquid well and pour it over until everything's covered."
          ].filter(Boolean),
          made: [
            "Roasted the peppers until they slumped, then peeled them.",
            "Boiled the vinegar, lemon juice, oil, onion, oregano" + (sweet ? ", sugar" : "") + " and salt.",
            "Poured that over the peppers" + (garlicky ? " and garlic" : "") + ".",
            "Cooled it, then the fridge. If the oil looks cloudy, that's only the cold."
          ]
        };
      } },

    { id: "pear", name: "A Perfect Pear", month: 10, from: 8, to: 12,
      line: "Pears in a warm, spiced syrup.",
      first: { ask: "Lots of spice, or a little?", options: ["Lots of spice", { is: "A little", say: "just a little spice" }] },
      second: { ask: "How should I cut them?", options: ["Halves", "Slices", { is: "Little bites", hint: "to spoon on oatmeal" }] },
      extras: ["Less sweet", "A little ginger", "Extra soft"],
      good: "oatmeal, ice cream or roast pork",
      keep: 14,
      recipe: function (o, n) {
        var lots = o.first === "Lots of spice", soft = o.has("Extra soft"), ginger = o.has("A little ginger");
        var pears = lb(1, "small, firm pears"), v = cup(0.5, "white vinegar", "acid"), w = cup(0.25, "water", "water"), sugar = cup(o.has("Less sweet") ? 0.75 : 1, "sugar");
        var spice = [each(1, "cinnamon stick", "cinnamon sticks")].concat(
          lots ? [tsp(0.75, "whole cloves"), tsp(0.75, "whole allspice")] : [each(3, "whole clove", "whole cloves")],
          ginger ? [each(2, "thin slice of fresh ginger", "thin slices of fresh ginger", "fresh ginger")] : []);
        var cut = { "Halves": "", "Slices": " Cut the pears into slices.", "Little bites": " Cut the pears into little bites." }[o.second];
        return {
          goes: [pears, sugar, v, w].concat(spice), bag: true,
          steps: [
            bag(spice, n),
            "Simmer the spices, covered and on low, in " + list([sugar, v, w].map(function (i) { return short(i, n); })) + " for 30 minutes.",
            "Peel " + amount(pears, n) + " of small, firm pears, halve them, and take out the cores.",
            "Add the pears and bring it back to a boil. Simmer until " + (soft ? "they're very soft, about 35 minutes." : "a fork slides right in, 20 to 25 minutes.") + " Take the spices out." + cut,
            "Fill " + aJar(n) + " and pour the syrup over until everything's covered."
          ],
          made: [
            "Simmered the spices in vinegar, water and sugar for half an hour.",
            "Peeled the pears and took out the cores.",
            "Cooked them in the syrup until they were " + (soft ? "very soft." : "soft."),
            "Took the spices out. Into the jar. Cooled it, then the fridge."
          ]
        };
      } },

    { id: "cranberry", name: "All the Trimmings", month: 11, from: 10, to: 12,
      line: "Cranberries and orange, for the turkey.",
      first: { ask: "Smooth or chunky?", options: ["Smooth", "Chunky"] },
      second: { ask: "What should it taste like most?", options: [{ is: "Orange", say: "extra orange" }, { is: "Ginger", say: "extra ginger" }, { is: "Cinnamon", say: "extra cinnamon" }] },
      extras: ["Less sweet", "No raisins", "No onion"],
      good: "turkey, stuffing, or toast with cream cheese",
      keep: 14,
      recipe: function (o, n) {
        var smooth = o.first === "Smooth", raisins = !o.has("No raisins"), onions = !o.has("No onion");
        var berries = fresh(cup(1.5, "fresh cranberries"), "a 12-oz bag of cranberries (you'll use half)"); berries.shop2 = "a 12-oz bag of cranberries";
        var onion = fresh(cup(0.5, "chopped white onion"), "1 white onion"), golden = fresh(cup(0.5, "golden raisins"), "golden raisins");
        var white = Tbsp(o.has("Less sweet") ? 4 : 6, "white sugar"), brown = Tbsp(o.has("Less sweet") ? 4 : 6, "packed brown sugar");
        var v = cup(0.5, "white vinegar", "acid"), oj = fresh(cup(0.25, "orange juice", "water"), o.second === "Orange" ? "1 orange" : "orange juice");
        oj.shop2 = o.second === "Orange" ? "2 oranges" : "orange juice";
        var ginger = fresh(o.second === "Ginger" ? Tbsp(1, "grated fresh ginger") : tsp(1, "grated fresh ginger"), "fresh ginger"), stick = each(1, "cinnamon stick", "cinnamon sticks");
        var more = { "Orange": [fresh(tsp(1, "grated orange peel"), "-")], "Ginger": [], "Cinnamon": [tsp(0.25, "ground cinnamon")] }[o.second];
        var all = [berries].concat(onions ? [onion] : [], raisins ? [golden] : [], [white, brown, v, oj, ginger, stick], more);
        return {
          goes: all,
          steps: [
            "Rinse " + short(berries, n) + ". Put them in a pot with " + list(all.slice(1).map(function (i) { return short(i, n); })) + ".",
            "Bring it to a boil, then simmer gently until the berries are soft, about 15 minutes. Stir often, so it doesn't scorch.",
            "Take out the cinnamon stick" + (n > 1 ? "s" : "") + ". " + (smooth ? "Blend it until it's smooth. Let it cool a little first." : "Leave it chunky."),
            "Fill " + aJar(n) + ". It thickens as it cools."
          ],
          made: [
            "Put everything in one pot.",
            "Simmered it until the berries were soft.",
            smooth ? "Took out the cinnamon stick and blended it smooth." : "Took out the cinnamon stick and left it chunky.",
            "Into the jar. Cooled it, then the fridge."
          ]
        };
      } }
  ];

  /* ---------- the year ----------
     `day` is the date worth knowing that month. `due` is set only when the jar has to
     arrive before the month ends. */

  var MONTHS = [
    { n: 1, name: "January", jar: "carrot",
      fact: "Mason jars are named after John Landis Mason, a tinsmith who patented one with a screw-on lid in 1858." },
    { n: 2, name: "February", jar: "beet", day: ["Valentine's Day", 14],
      fact: "In 1893, Heinz gave away a million pickle charms at the Chicago World's Fair. They had to call the police to handle the crowds." },
    { n: 3, name: "March", jar: "potato", day: ["St. Patrick's Day", 17],
      fact: "Captain Cook's sailors didn't want the sauerkraut. So he had it served at the officers' table, and within a week he had to ration it." },
    { n: 4, name: "April", jar: "onion",
      fact: "It's the vinegar that turns red onions pink. Their purple changes color when it meets something sour." },
    { n: 5, name: "May", jar: "gherkin", day: ["Mother's Day", 9],
      fact: "In Korea, families make kimchi together every fall. The recipe usually passes from a mother-in-law to her new daughter-in-law." },
    { n: 6, name: "June", jar: "cucumber",
      fact: "People have been saying they're “in a pickle” since the 1560s." },
    { n: 7, name: "July", jar: "peach",
      fact: "In 2008, Korea's first astronaut took kimchi to space." },
    { n: 8, name: "August", jar: "tomato",
      fact: "“Salad” comes from the Latin for “salted.” The Romans liked their vegetables seasoned with brine." },
    { n: 9, name: "September", jar: "pepper",
      fact: "Tabasco starts out as mashed peppers and salt, aged in barrels for up to three years." },
    { n: 10, name: "October", jar: "pear",
      fact: "The pickle slice on your burger owes a lot to a government lab in North Carolina, which spent years working out how to keep pickles from spoiling." },
    { n: 11, name: "November", jar: "cranberry", day: ["Thanksgiving", 25], due: 25,
      fact: "In 1918, sauerkraut got a new name: “liberty cabbage.” The Washington Post promised it would taste just as good." },
    { n: 12, name: "December", jar: null, title: "Full Circle", line: "Your favorite jar of the year, one more time.", ask: "Which was your favorite?", day: ["Christmas", 25],
      fact: "There's a pickling bed in Japan that's been going for more than 100 years. You feed it a little fresh rice bran about once a month." }
  ];

  var SHARE = "A second jar to share";

  /* ---------- small helpers everything uses ---------- */

  function jar(id) { for (var i = 0; i < JARS.length; i++) if (JARS[i].id === id) return JARS[i]; return null; }
  function month(n) { return MONTHS[n - 1]; }
  function title(m) { return m.title || jar(m.jar).name; }          // "24 Carrot", or "Full Circle" in December
  function is(option) { return option.is || option; }                // an option is a word, or { is, hint, say, when }
  function canPick(n) {                                              // December is her favorite, so anything goes
    return JARS.filter(function (j) { return n === 12 || (n >= j.from && n <= j.to); });
  }
  function extrasFor(j, first) {                                      // only the extras that make sense with her first answer
    return j.extras.filter(function (x) { return !x.when || x.when === first; }).map(is).concat(SHARE);
  }
  function usual(id) {                                                // the jar the usual way, if she doesn't say
    var j = jar(id);
    return { jar: id, first: is(j.first.options[0]), second: is(j.second.options[0]), extras: [], share: false, note: "" };
  }
  function picked(o) {                                                // "Sweet, slices, more onions, a second jar to share"
    var j = jar(o.jar);
    function said(q, answer) { var w = answer; q.options.forEach(function (x) { if (is(x) === answer && x.say) w = x.say; }); return w; }
    var t = [said(j.first, o.first), said(j.second, o.second)].concat(o.extras, o.share ? [SHARE] : []).join(", ").toLowerCase();
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  function recipe(order) {
    var j = jar(order.jar), n = order.share ? 2 : 1, m = order.month ? +order.month.slice(5) : j.month;
    function build(times) {
      return j.recipe({ month: m, first: order.first, second: order.second, has: function (x) { return order.extras.indexOf(x) >= 0; } }, times);
    }
    var mine = build(n), hers = build(1);
    return {
      jars: n,
      buy: mine.goes.filter(function (i) { return i.fresh; }).map(function (i) { return (n > 1 && i.shop2) || i.shop || short(i, n); }).filter(function (t) { return t !== "-"; }),
      have: mine.goes.filter(function (i) { return !i.fresh && i.name !== "water"; }).map(function (i) { return short(i, n); }).concat(mine.bag ? [BAG] : []),
      steps: mine.steps.concat(keep(j)),
      goesIn: hers.goes.map(long).join(", "),
      made: hers.made,
      keep: j.keep,
      ahead: j.ahead || "",
      items: mine.goes
    };
  }

  return { JARS: JARS, MONTHS: MONTHS, SHARE: SHARE, jar: jar, month: month, title: title, is: is,
           BEFORE: BEFORE, canPick: canPick, extrasFor: extrasFor, usual: usual, picked: picked, recipe: recipe, short: short };
})();

if (typeof module !== "undefined") module.exports = PICKLES;
