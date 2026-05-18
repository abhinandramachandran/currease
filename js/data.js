/* ============================================================
   CURREASE BY CARIL CO. — Data Layer
   data.js — All products, recipes, bundles, config
   ============================================================ */

/* ── Products ─────────────────────────────────────────────── */
var PRODUCTS = [

  /* ─── CHICKEN ─────────────────────────────────────────── */
  {
    id: "chicken-roast",
    slug: "chicken-roast",
    name: "Chicken Roast",
    category: "chicken",
    price: 185,
    badge: "best-seller",
    inStock: true,
    shortDesc: "A bold, slow-roasted Kerala classic with whole spices and caramelised onions.",
    description: `Currease Chicken Roast is a retorted, shelf-stable curry base that captures every note of a slow-cooked Kerala-style roast. Whole spices — cinnamon, cloves, star anise — bloom in hot coconut oil alongside pearl onions and fresh curry leaves before being slow-simmered with ripe tomatoes and house-ground masala. The result is a thick, intensely flavoured base that coats every piece of chicken with deep, smoky warmth. Ready in under 15 minutes. No preservatives. No artificial colours. Made in Kochi.`,
    ingredients: [
      "Water", "Onion (25%)", "Tomato (18%)", "Coconut Oil (8%)",
      "Ginger", "Garlic", "Coriander Powder", "Red Chilli Powder",
      "Black Pepper", "Garam Masala (Cinnamon, Cloves, Star Anise, Cardamom)",
      "Curry Leaves", "Salt", "Turmeric", "Vinegar (acidulant)"
    ],
    howToCook: [
      "Heat 1 tablespoon coconut oil in a heavy-bottomed pan on medium-high flame.",
      "Add 500 g of bone-in chicken pieces and sear until golden on all sides (about 5 minutes).",
      "Open the Currease Chicken Roast pouch and pour the entire contents over the chicken.",
      "Stir well to coat. Add ¼ cup water if you prefer a slightly saucier consistency.",
      "Cover and cook on medium flame for 8–10 minutes, stirring once midway.",
      "Garnish with fresh curry leaves and sliced green chilli. Serve hot with Kerala porotta or matta rice."
    ],
    servingSuggestion: "Best served with Kerala parotta, ghee rice, or crusty bread. A squeeze of lime brightens the roast beautifully.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/chicken-roast.jpg",
    gallery: [
      "assets/images/products/chicken-roast.jpg",
      "assets/images/products/chicken-roast-2.jpg"
    ],
    related: ["pepper-chicken", "chicken-curry", "chicken-stew"]
  },

  {
    id: "pepper-chicken",
    slug: "pepper-chicken",
    name: "Pepper Chicken",
    category: "chicken",
    price: 185,
    badge: null,
    inStock: true,
    shortDesc: "Fiery black pepper and crushed spices in a rich Kerala-style gravy.",
    description: `The Currease Pepper Chicken base is built for those who like their heat bold and unapologetic. Coarsely crushed Wayanad black pepper is tempered in coconut oil with curry leaves and shallots, then slow-cooked into a dark, aromatic base. The heat builds gradually — first on the tongue, then in a warm spreading glow across the palate. Zero added colours. Retorted for pure flavour locked in every pouch.`,
    ingredients: [
      "Water", "Shallot (22%)", "Coconut Oil (7%)", "Black Pepper (6%)",
      "Ginger", "Garlic", "Curry Leaves", "Fennel", "Coriander",
      "Turmeric", "Tomato", "Salt", "Vinegar (acidulant)"
    ],
    howToCook: [
      "Heat 1 tablespoon coconut oil in a pan over high heat.",
      "Add 500 g chicken (boneless cubes work best) and sear for 4 minutes.",
      "Pour the entire Currease Pepper Chicken pouch over the chicken.",
      "Toss to coat, then cook uncovered on medium-high for 8 minutes, stirring occasionally.",
      "Finish with a generous pinch of freshly cracked black pepper and torn curry leaves.",
      "Serve with appam, ghee rice, or Kerala parotta."
    ],
    servingSuggestion: "Pairs perfectly with soft appam or ghee rice. A side of sliced raw onion and lemon wedge is traditional.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/pepper-chicken.jpg",
    gallery: ["assets/images/products/pepper-chicken.jpg"],
    related: ["chicken-roast", "beef-roast", "chicken-curry"]
  },

  {
    id: "chicken-curry",
    slug: "chicken-curry",
    name: "Chicken Curry",
    category: "chicken",
    price: 175,
    badge: null,
    inStock: true,
    shortDesc: "Classic Kerala chicken curry — coconut milk, roasted spices, whole peppercorns.",
    description: `Kerala's most beloved comfort food — now in a retorted pouch with zero compromise on tradition. The Currease Chicken Curry base layers house-roasted coriander, fennel, and star anise with fresh coconut milk, ripe tomatoes, and a slow-tempered onion-ginger-garlic base. The result is a golden, aromatic curry with a silky finish. Every batch is pressure-processed for safety and sealed fresh.`,
    ingredients: [
      "Water", "Coconut Milk (20%)", "Onion (18%)", "Tomato (12%)",
      "Coconut Oil (6%)", "Ginger", "Garlic", "Roasted Coriander",
      "Fennel", "Star Anise", "Turmeric", "Red Chilli", "Salt",
      "Curry Leaves", "Vinegar (acidulant)"
    ],
    howToCook: [
      "Add 500 g of chicken (curry cut, bone-in recommended) to a hot pan.",
      "Lightly sear on medium-high for 3 minutes.",
      "Pour the Currease Chicken Curry pouch over the chicken.",
      "Add ½ cup water, stir, and cover. Cook on medium for 12 minutes.",
      "Open and simmer for 2 more minutes to thicken.",
      "Serve with matta rice or soft pathiri."
    ],
    servingSuggestion: "The classic pairing: matta rice with pappadam and a raw mango pickle.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/chicken-curry.jpg",
    gallery: ["assets/images/products/chicken-curry.jpg"],
    related: ["chicken-roast", "chicken-stew", "egg-masala"]
  },

  {
    id: "chicken-stew",
    slug: "chicken-stew",
    name: "Chicken Stew",
    category: "chicken",
    price: 180,
    badge: "premium",
    inStock: true,
    shortDesc: "Delicate white stew with fresh coconut milk, green peppercorns and whole spices.",
    description: `The Currease Chicken Stew base is an exercise in restraint. Whole green peppercorns, cardamom, and cinnamon bloom gently in coconut oil before being simmered in thick, first-press coconut milk. The base is deliberately mild and fragrant — designed to let the quality of the chicken shine. Ideal for appam nights, Sunday brunches, or whenever you crave something soul-warming but not heavy.`,
    ingredients: [
      "Coconut Milk (40%)", "Water", "Onion (15%)", "Green Peppercorn (3%)",
      "Coconut Oil (5%)", "Cardamom", "Cinnamon", "Cloves", "Ginger",
      "Garlic", "Potato (8%)", "Carrot (6%)", "Salt", "Vinegar (acidulant)"
    ],
    howToCook: [
      "Lightly sauté 500 g of chicken in 1 tsp coconut oil for 2 minutes.",
      "Pour the entire Currease Chicken Stew pouch over the chicken.",
      "Add ½ cup water and mix gently.",
      "Cover and simmer on low flame for 12–15 minutes.",
      "Do not over-cook — the stew is best served pale and fragrant.",
      "Serve immediately with soft appam or idiyappam."
    ],
    servingSuggestion: "The definitive appam-stew combo. Add a few extra green peppercorns if you like a gentle warmth.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/chicken-stew.jpg",
    gallery: ["assets/images/products/chicken-stew.jpg"],
    related: ["chicken-curry", "pepper-chicken", "beef-stew"]
  },

  /* ─── BEEF ─────────────────────────────────────────────── */
  {
    id: "beef-roast",
    slug: "beef-roast",
    name: "Beef Roast",
    category: "beef",
    price: 210,
    badge: "best-seller",
    inStock: true,
    shortDesc: "The iconic Kerala beef roast — dark, slow-cooked masala with coconut slivers.",
    description: `No dish is more synonymous with Kerala's food culture than beef roast. The Currease Beef Roast base captures that deep, almost black masala crust — built on slow-caramelised shallots, freshly cracked black pepper, roasted coriander, and coconut oil — with wisps of dry coconut slivers woven throughout. The base is assertive, complex, and unmistakably Malabar. Ready in 15 minutes. No preservatives.`,
    ingredients: [
      "Water", "Shallot (28%)", "Coconut Oil (9%)", "Coconut Slices (5%)",
      "Black Pepper (5%)", "Ginger", "Garlic", "Roasted Coriander",
      "Red Chilli", "Curry Leaves", "Fennel", "Garam Masala", "Salt",
      "Turmeric", "Vinegar (acidulant)"
    ],
    howToCook: [
      "Cook 500 g of beef (small cubes, with fat) in a pressure cooker with salt and turmeric until tender (4–5 whistles).",
      "In a pan, heat 1 tbsp coconut oil. Add the cooked beef and sear until lightly browned.",
      "Pour the entire Currease Beef Roast pouch and stir to coat.",
      "Cook uncovered on medium-high, stirring every minute, for 8–10 minutes.",
      "The masala should dry out and cling to the beef — that's the signature roast finish.",
      "Garnish with fried coconut slivers and curry leaves. Serve with Kerala porotta."
    ],
    servingSuggestion: "The undisputed king with Kerala parotta. Also excellent as a filling for beef sandwiches or wraps.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/beef-roast.jpg",
    gallery: ["assets/images/products/beef-roast.jpg"],
    related: ["beef-curry", "beef-stew", "pepper-chicken"]
  },

  {
    id: "beef-curry",
    slug: "beef-curry",
    name: "Beef Curry",
    category: "beef",
    price: 200,
    badge: null,
    inStock: true,
    shortDesc: "Rich, red beef curry with Malabar spices and a coconut-tomato base.",
    description: `Currease Beef Curry brings the richness of a Malabar-style beef gravy to your table in minutes. The base starts with slow-cooked onions, ripe tomatoes, and a generous dose of Kashmiri chilli for colour and warmth — then deepens with coriander, black pepper, and a touch of coconut milk for a rounded, velvety finish. It's the curry you want pooling under matta rice on a rainy Kerala evening.`,
    ingredients: [
      "Water", "Onion (22%)", "Tomato (14%)", "Kashmiri Chilli (4%)",
      "Coconut Milk (10%)", "Coconut Oil (7%)", "Ginger", "Garlic",
      "Coriander", "Black Pepper", "Fennel", "Turmeric", "Salt",
      "Curry Leaves", "Vinegar (acidulant)"
    ],
    howToCook: [
      "Pressure cook 500 g beef cubes with a pinch of salt until tender.",
      "In a pot, heat 1 tbsp coconut oil and lightly fry the cooked beef for 2 minutes.",
      "Add the entire Currease Beef Curry pouch and ½ cup water.",
      "Stir and bring to a simmer. Cook covered for 10 minutes on medium.",
      "Uncover and simmer 3 more minutes until gravy thickens to your liking.",
      "Serve with matta rice, pathiri, or puttu."
    ],
    servingSuggestion: "Matta rice, pappadam, and a drizzle of coconut oil on top — a Malabar feast.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/beef-curry.jpg",
    gallery: ["assets/images/products/beef-curry.jpg"],
    related: ["beef-roast", "beef-stew", "chicken-curry"]
  },

  {
    id: "beef-stew",
    slug: "beef-stew",
    name: "Beef Stew",
    category: "beef",
    price: 205,
    badge: null,
    inStock: false,
    shortDesc: "Mild, warming beef stew with coconut milk, potatoes and whole spices.",
    description: `The Currease Beef Stew base is a gentler, more European-influenced preparation — perfect for when you want comfort without fire. Slow-simmered with first-press coconut milk, baby potatoes, carrots, and whole spices, this stew base delivers a pale, aromatic broth that's as nourishing as it is delicious. Particularly beloved for weekend breakfasts alongside appam.`,
    ingredients: [
      "Coconut Milk (35%)", "Water", "Potato (12%)", "Carrot (8%)",
      "Onion (12%)", "Coconut Oil (5%)", "Ginger", "Garlic",
      "Green Chilli", "Cardamom", "Cloves", "Cinnamon", "Salt",
      "Vinegar (acidulant)"
    ],
    howToCook: [
      "Partially cook 500 g of beef chunks in a pressure cooker (2–3 whistles).",
      "Transfer beef to a pan and pour the Currease Beef Stew pouch over it.",
      "Add ¼ cup water. Stir gently.",
      "Cover and simmer on low for 10–12 minutes.",
      "Taste and adjust salt. Serve gently — this stew should be pale and fragrant.",
      "Serve with appam, idiyappam, or plain white rice."
    ],
    servingSuggestion: "Appam and beef stew is a classic Kerala Sunday breakfast combination. Don't skip the appam.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/beef-stew.jpg",
    gallery: ["assets/images/products/beef-stew.jpg"],
    related: ["beef-roast", "chicken-stew", "beef-curry"]
  },

  /* ─── SEAFOOD ───────────────────────────────────────────── */
  {
    id: "fish-curry",
    slug: "fish-curry",
    name: "Fish Curry",
    category: "seafood",
    price: 195,
    badge: "best-seller",
    inStock: true,
    shortDesc: "Tangy, fiery Kerala fish curry with kudampuli (Gambooge) and ground coconut.",
    description: `The Currease Fish Curry base is anchored in kudampuli — the dried Gambooge that gives Kerala's fish curries their signature sharp, fruity tartness. Ground coconut, red chilli, and roasted coriander form the backbone; the result is a brick-red, intensely flavoured base that's tangy, spicy, and deeply satisfying. Cooked in a clay pot traditionally — but a kadai works beautifully too.`,
    ingredients: [
      "Water", "Ground Coconut (20%)", "Kudampuli/Gambooge (4%)",
      "Tomato (10%)", "Red Chilli (5%)", "Coriander", "Turmeric",
      "Coconut Oil (6%)", "Ginger", "Garlic", "Shallot (10%)",
      "Curry Leaves", "Salt", "Vinegar (acidulant)"
    ],
    howToCook: [
      "Pour the Currease Fish Curry pouch into a clay pot or kadai.",
      "Add ½ cup water and bring to a gentle simmer over medium heat.",
      "Slide in 400–500 g of cleaned fish pieces (king fish, seer fish, or sardines work best).",
      "Do not stir — gently swirl the pot to coat the fish.",
      "Cover and simmer for 8–10 minutes on low.",
      "Rest for 5 minutes before serving. Fish curry always tastes better after resting.",
      "Serve with matta rice."
    ],
    servingSuggestion: "Best in a traditional clay pot — the earthen vessel adds another layer of flavour. Serve with matta rice and papad.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/fish-curry.jpg",
    gallery: ["assets/images/products/fish-curry.jpg"],
    related: ["prawn-masala", "fish-molee", "chicken-curry"]
  },

  {
    id: "prawn-masala",
    slug: "prawn-masala",
    name: "Prawn Masala",
    category: "seafood",
    price: 220,
    badge: "premium",
    inStock: true,
    shortDesc: "Succulent prawn masala with roasted coconut, whole spices and fresh curry leaves.",
    description: `The Currease Prawn Masala base is built around roasted grated coconut and freshly ground spices — lending the dish a deep, nuttiness that balances the natural sweetness of prawns. Kokum lends a gentle sourness, shallots caramelise into sweetness, and freshly cracked pepper adds heat. The final dish is semi-dry, intensely flavoured, and absolutely addictive.`,
    ingredients: [
      "Water", "Roasted Coconut (18%)", "Shallot (20%)", "Coconut Oil (7%)",
      "Tomato (10%)", "Red Chilli", "Black Pepper", "Coriander",
      "Turmeric", "Kokum (2%)", "Ginger", "Garlic", "Curry Leaves",
      "Salt", "Vinegar (acidulant)"
    ],
    howToCook: [
      "Clean and devein 400 g of prawns. Pat dry.",
      "In a pan, heat 1 tbsp coconut oil and add the prawns. Sauté for 2 minutes — do not overcook.",
      "Pour the Currease Prawn Masala pouch over the prawns.",
      "Stir and cook on medium for 5–6 minutes. The masala should cling to the prawns.",
      "Garnish with fresh curry leaves and a drizzle of coconut oil.",
      "Serve with red rice or Kerala parotta."
    ],
    servingSuggestion: "A semi-dry masala — serve alongside ghee rice or fold into Kerala parotta for a legendary prawn roll.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/prawn-masala.jpg",
    gallery: ["assets/images/products/prawn-masala.jpg"],
    related: ["fish-curry", "fish-molee", "chicken-roast"]
  },

  {
    id: "fish-molee",
    slug: "fish-molee",
    name: "Fish Molee",
    category: "seafood",
    price: 195,
    badge: null,
    inStock: true,
    shortDesc: "Delicate coconut milk fish stew — a Syrian Christian heirloom recipe.",
    description: `Fish Molee (or Meen Moilee) is a Syrian Christian classic — a pale, golden coconut milk stew fragrant with turmeric and green chilli. The Currease Fish Molee base preserves every note of this heirloom recipe: thin coconut milk with whole peppercorns, green chilli, and a whisper of turmeric creating a broth so delicate it barely clings to the fish. One of Kerala's most elegant preparations.`,
    ingredients: [
      "Coconut Milk (45%)", "Water", "Onion (14%)", "Green Chilli (3%)",
      "Turmeric", "Coconut Oil (5%)", "Ginger", "Cardamom", "Cloves",
      "Salt", "Lemon Juice (1%)", "Vinegar (acidulant)"
    ],
    howToCook: [
      "Pour the Currease Fish Molee pouch into a wide, shallow pan.",
      "Warm on medium-low heat — do not boil.",
      "Gently lower 400 g of firm white fish (pearl spot, seer fish, or pomfret) into the stew.",
      "Cover and poach on low flame for 8–10 minutes.",
      "Squeeze a wedge of lime over the top just before serving.",
      "Serve with idiyappam, appam, or plain white rice."
    ],
    servingSuggestion: "Idiyappam and fish molee — a combination of heartbreaking delicacy. Add a squeeze of lime and fresh coriander.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/fish-molee.jpg",
    gallery: ["assets/images/products/fish-molee.jpg"],
    related: ["fish-curry", "prawn-masala", "chicken-stew"]
  },

  /* ─── PORK ──────────────────────────────────────────────── */
  {
    id: "pork-roast",
    slug: "pork-roast",
    name: "Pork Roast",
    category: "pork",
    price: 200,
    badge: null,
    inStock: true,
    shortDesc: "Smoky, spice-crusted Kerala pork roast with vinegar-braised shallots.",
    description: `Pork roast occupies a hallowed place in Kerala's festive food landscape — especially in the Syrian Christian communities of Kottayam and Thrissur. The Currease Pork Roast base captures the deep, sweet-sour complexity of pork vinegar-braised with caramelised shallots, crushed black pepper, cinnamon, and dark-roasted spices. Rich, indulgent, and completely unlike anything you've ever had from a pouch.`,
    ingredients: [
      "Water", "Shallot (25%)", "Coconut Oil (8%)", "Vinegar (5%)",
      "Black Pepper (5%)", "Ginger", "Garlic", "Cinnamon", "Cloves",
      "Red Chilli", "Coriander", "Curry Leaves", "Salt", "Turmeric"
    ],
    howToCook: [
      "Pressure cook 500 g pork (with fat) with a pinch of salt and turmeric for 3–4 whistles.",
      "In a heavy pan, heat 1 tbsp coconut oil on medium-high.",
      "Add the cooked pork and sear until the edges brown.",
      "Pour the entire Currease Pork Roast pouch over the pork.",
      "Cook uncovered, stirring frequently, for 10–12 minutes until the masala is dry and clings.",
      "Finish with a splash of apple cider vinegar for extra tang. Serve with appam or ghee rice."
    ],
    servingSuggestion: "Christmas special: serve with appam and a small bowl of fresh coconut chutney. A celebration in every bite.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/pork-roast.jpg",
    gallery: ["assets/images/products/pork-roast.jpg"],
    related: ["beef-roast", "pork-vindaloo", "chicken-roast"]
  },

  {
    id: "pork-vindaloo",
    slug: "pork-vindaloo",
    name: "Pork Vindaloo",
    category: "pork",
    price: 200,
    badge: null,
    inStock: true,
    shortDesc: "Goan-influenced fiery pork vindaloo with dark vinegar and roasted chillies.",
    description: `A Kerala interpretation of the Goan classic — the Currease Pork Vindaloo base leads with deep-red Kashmiri chilli, roasted garlic, and a bold slash of dark vinegar. It's fiery but not mindless — a complex heat that builds with each bite. The vinegar tenderises and brightens simultaneously. Pairs brilliantly with the richness of fatty pork belly.`,
    ingredients: [
      "Water", "Kashmiri Chilli (6%)", "Vinegar (8%)", "Garlic (6%)",
      "Onion (18%)", "Coconut Oil (7%)", "Black Pepper", "Cumin",
      "Mustard Seed", "Cinnamon", "Cloves", "Turmeric", "Salt",
      "Sugar (1%)", "Ginger"
    ],
    howToCook: [
      "Marinate 500 g pork cubes in the Currease Pork Vindaloo pouch for 30 minutes (optional but recommended).",
      "Transfer to a heavy pot and cook uncovered on medium for 5 minutes.",
      "Add ¼ cup water, cover, and simmer on low for 20–25 minutes until pork is tender.",
      "Uncover and cook on high for 5 minutes to concentrate the sauce.",
      "Rest for 10 minutes before serving. Vindaloo tastes best the next day.",
      "Serve with steamed white rice or crusty bread."
    ],
    servingSuggestion: "Rest overnight in the fridge — vindaloo deepens considerably. Serve with plain white rice and a cold beer.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/pork-vindaloo.jpg",
    gallery: ["assets/images/products/pork-vindaloo.jpg"],
    related: ["pork-roast", "beef-roast", "beef-curry"]
  },

  /* ─── MUTTON ────────────────────────────────────────────── */
  {
    id: "mutton-curry",
    slug: "mutton-curry",
    name: "Mutton Curry",
    category: "mutton",
    price: 230,
    badge: "premium",
    inStock: true,
    shortDesc: "Slow-cooked Kerala mutton curry with roasted coconut and whole Malabar spices.",
    description: `Mutton demands patience — and the Currease Mutton Curry base has been built with exactly that. Slow-roasted whole spices, freshly ground coconut, and a deeply caramelised onion-tomato base come together into a curry that's rich, fragrant, and luxuriously deep. This is the curry that fills the whole house with aroma from three rooms away.`,
    ingredients: [
      "Water", "Roasted Coconut (18%)", "Onion (20%)", "Tomato (12%)",
      "Coconut Oil (7%)", "Whole Spices (Cinnamon, Cloves, Cardamom, Star Anise)",
      "Coriander", "Red Chilli", "Black Pepper", "Ginger", "Garlic",
      "Fennel", "Turmeric", "Salt", "Curry Leaves", "Vinegar (acidulant)"
    ],
    howToCook: [
      "Pressure cook 500 g mutton with bone until tender (5–6 whistles with salt and turmeric).",
      "In a deep pot, heat 1 tbsp coconut oil. Add the mutton and brown lightly.",
      "Pour the entire Currease Mutton Curry pouch. Add ½ cup water.",
      "Stir, cover, and simmer on medium for 15 minutes.",
      "Uncover and cook for 5 more minutes to thicken gravy.",
      "Garnish with fried shallots and curry leaves. Serve with matta rice or ghee rice."
    ],
    servingSuggestion: "Mutton curry, matta rice, pappadam, and pickle — the complete Kerala lunch. A Sunday tradition.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/mutton-curry.jpg",
    gallery: ["assets/images/products/mutton-curry.jpg"],
    related: ["mutton-pepper-fry", "beef-curry", "chicken-curry"]
  },

  {
    id: "mutton-pepper-fry",
    slug: "mutton-pepper-fry",
    name: "Mutton Pepper Fry",
    category: "mutton",
    price: 235,
    badge: null,
    inStock: true,
    shortDesc: "Dry-fried mutton with cracked Wayanad pepper, fennel and coconut oil.",
    description: `The Currease Mutton Pepper Fry base is for the days when only a bold, dry, intensely spiced dish will do. Coarsely cracked Wayanad black pepper — arguably the world's finest — anchors the base alongside toasted fennel, caramelised shallots, and a finish of fresh curry leaves. The masala is applied to pre-cooked mutton and cooked until almost dry. Gloriously unapologetic.`,
    ingredients: [
      "Water", "Shallot (24%)", "Coconut Oil (9%)", "Black Pepper (7%)",
      "Fennel (3%)", "Ginger", "Garlic", "Red Chilli", "Coriander",
      "Curry Leaves", "Coconut Slices (4%)", "Salt", "Turmeric",
      "Vinegar (acidulant)"
    ],
    howToCook: [
      "Pressure cook 500 g mutton pieces until tender.",
      "Drain and pat dry. In a heavy pan, heat 2 tbsp coconut oil on high.",
      "Fry the mutton until edges are crisp — about 4–5 minutes.",
      "Pour the Currease Mutton Pepper Fry pouch and stir vigorously.",
      "Cook uncovered on high, tossing every minute, for 8–10 minutes.",
      "The masala should be almost dry with a dark crust on the mutton.",
      "Finish with extra cracked pepper and torn curry leaves."
    ],
    servingSuggestion: "Serve as a side with biryani or as a starter. Squeeze lime and add raw sliced shallots on the side.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/mutton-pepper-fry.jpg",
    gallery: ["assets/images/products/mutton-pepper-fry.jpg"],
    related: ["mutton-curry", "pepper-chicken", "beef-roast"]
  },

  /* ─── DUCK ──────────────────────────────────────────────── */
  {
    id: "duck-roast",
    slug: "duck-roast",
    name: "Duck Roast",
    category: "duck",
    price: 240,
    badge: "premium",
    inStock: true,
    shortDesc: "Rich, dark Kerala duck roast with coconut oil, vinegar and whole spices.",
    description: `Duck roast is the crown jewel of Kuttanad's food culture — a slow, patient dish where the duck's natural richness is deepened by caramelised shallots, vinegar, and a whole-spice masala that roasts almost to black. The Currease Duck Roast base captures every layer of this complexity. Particularly spectacular with the fat from a well-marbled duck sizzling into the masala.`,
    ingredients: [
      "Water", "Shallot (26%)", "Coconut Oil (9%)", "Vinegar (4%)",
      "Black Pepper (6%)", "Ginger", "Garlic", "Red Chilli",
      "Whole Spices (Cinnamon, Cloves, Star Anise, Cardamom)",
      "Coriander", "Curry Leaves", "Salt", "Turmeric", "Coconut Slices (5%)"
    ],
    howToCook: [
      "Pressure cook duck pieces (500 g) with salt and turmeric for 4–5 whistles.",
      "In a heavy, wide pan, heat 2 tbsp coconut oil on medium-high.",
      "Fry the duck pieces until skin is golden — 4–5 minutes.",
      "Pour the Currease Duck Roast pouch and stir to coat.",
      "Cook uncovered on medium-high for 12–15 minutes, stirring regularly.",
      "The masala should be very dry and coat each piece. Garnish and serve."
    ],
    servingSuggestion: "The Kuttanad classic — duck roast with kappa (tapioca) or matta rice. Unforgettable.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/duck-roast.jpg",
    gallery: ["assets/images/products/duck-roast.jpg"],
    related: ["beef-roast", "pork-roast", "mutton-pepper-fry"]
  },

  /* ─── EGG ───────────────────────────────────────────────── */
  {
    id: "egg-masala",
    slug: "egg-masala",
    name: "Egg Masala",
    category: "egg",
    price: 165,
    badge: null,
    inStock: true,
    shortDesc: "Vibrant, tangy egg masala with a South Indian tomato-onion base.",
    description: `The Currease Egg Masala base is a weeknight staple — a vivid, tangy, South Indian-style tomato-onion masala that transforms humble boiled eggs into something genuinely special. The base is bright with Kashmiri chilli, earthy with roasted cumin, and given backbone by caramelised onions and ripe tomatoes. Ready in 8 minutes. Consistently the favourite for college students and busy professionals.`,
    ingredients: [
      "Water", "Onion (25%)", "Tomato (20%)", "Coconut Oil (6%)",
      "Kashmiri Chilli (3%)", "Cumin", "Coriander", "Turmeric",
      "Ginger", "Garlic", "Curry Leaves", "Salt", "Vinegar (acidulant)"
    ],
    howToCook: [
      "Hard-boil 4 eggs, peel, and score with shallow cuts or halve them.",
      "In a pan, heat 1 tsp coconut oil. Lightly fry the eggs until golden — 2 minutes.",
      "Pour the Currease Egg Masala pouch into the same pan.",
      "Add the eggs and gently coat. Add 2 tbsp water if needed.",
      "Simmer for 5–6 minutes on medium, spooning sauce over eggs.",
      "Serve with chapati, parotta, or plain rice."
    ],
    servingSuggestion: "The great equaliser — equally at home with chapati for breakfast or rice for lunch. Garnish with fresh coriander.",
    netWeight: "200 g",
    shelfLife: "18 months (retorted, sealed)",
    servings: "2–3 persons",
    image: "assets/images/products/egg-masala.jpg",
    gallery: ["assets/images/products/egg-masala.jpg"],
    related: ["chicken-curry", "fish-curry", "chicken-roast"]
  }
];

/* ── Recipes ──────────────────────────────────────────────── */
var RECIPES = [
  {
    id: "chicken-roast-recipe",
    slug: "chicken-roast-recipe",
    name: "Kerala Chicken Roast",
    category: "chicken",
    description: "Watch us make the perfect Kerala chicken roast using Currease base — from sear to plate in 15 minutes.",
    duration: "15 min",
    difficulty: "Easy",
    youtubeUrl: "https://www.youtube.com/channel/UCNbyHC6G2-GItY_Mg3Xf27Q",
    thumbnail: "assets/images/recipes/chicken-roast-recipe.jpg",
    productId: "chicken-roast"
  },
  {
    id: "beef-roast-recipe",
    slug: "beef-roast-recipe",
    name: "Kerala Beef Roast",
    category: "beef",
    description: "The iconic Malabar-style beef roast — done properly, done quickly, with Currease.",
    duration: "20 min",
    difficulty: "Easy",
    youtubeUrl: "https://www.youtube.com/channel/UCNbyHC6G2-GItY_Mg3Xf27Q",
    thumbnail: "assets/images/recipes/beef-roast-recipe.jpg",
    productId: "beef-roast"
  },
  {
    id: "fish-curry-recipe",
    slug: "fish-curry-recipe",
    name: "Kerala Fish Curry in Clay Pot",
    category: "seafood",
    description: "Traditional kudampuli fish curry cooked in an earthen pot — the right way.",
    duration: "18 min",
    difficulty: "Easy",
    youtubeUrl: "https://www.youtube.com/channel/UCNbyHC6G2-GItY_Mg3Xf27Q",
    thumbnail: "assets/images/recipes/fish-curry-recipe.jpg",
    productId: "fish-curry"
  },
  {
    id: "prawn-masala-recipe",
    slug: "prawn-masala-recipe",
    name: "Kerala Prawn Masala",
    category: "seafood",
    description: "Succulent roasted coconut prawn masala — festival-worthy in 12 minutes.",
    duration: "12 min",
    difficulty: "Easy",
    youtubeUrl: "https://www.youtube.com/channel/UCNbyHC6G2-GItY_Mg3Xf27Q",
    thumbnail: "assets/images/recipes/prawn-masala-recipe.jpg",
    productId: "prawn-masala"
  },
  {
    id: "chicken-stew-recipe",
    slug: "chicken-stew-recipe",
    name: "Appam & Chicken Stew",
    category: "chicken",
    description: "The definitive Sunday breakfast — soft appam with fragrant white chicken stew.",
    duration: "20 min",
    difficulty: "Easy",
    youtubeUrl: "https://www.youtube.com/channel/UCNbyHC6G2-GItY_Mg3Xf27Q",
    thumbnail: "assets/images/recipes/chicken-stew-recipe.jpg",
    productId: "chicken-stew"
  },
  {
    id: "duck-roast-recipe",
    slug: "duck-roast-recipe",
    name: "Kuttanad Duck Roast",
    category: "duck",
    description: "The crown jewel of Kerala cuisine — rich duck roast the Kuttanad way.",
    duration: "25 min",
    difficulty: "Medium",
    youtubeUrl: "https://www.youtube.com/channel/UCNbyHC6G2-GItY_Mg3Xf27Q",
    thumbnail: "assets/images/recipes/duck-roast-recipe.jpg",
    productId: "duck-roast"
  },
  {
    id: "pork-vindaloo-recipe",
    slug: "pork-vindaloo-recipe",
    name: "Fiery Pork Vindaloo",
    category: "pork",
    description: "Bold, tangy vindaloo that only gets better overnight. A true one-pot wonder.",
    duration: "30 min",
    difficulty: "Easy",
    youtubeUrl: "https://www.youtube.com/channel/UCNbyHC6G2-GItY_Mg3Xf27Q",
    thumbnail: "assets/images/recipes/pork-vindaloo-recipe.jpg",
    productId: "pork-vindaloo"
  },
  {
    id: "egg-masala-recipe",
    slug: "egg-masala-recipe",
    name: "Quick Egg Masala",
    category: "egg",
    description: "Under 10 minutes, zero compromise — the weeknight egg masala every household needs.",
    duration: "8 min",
    difficulty: "Easy",
    youtubeUrl: "https://www.youtube.com/channel/UCNbyHC6G2-GItY_Mg3Xf27Q",
    thumbnail: "assets/images/recipes/egg-masala-recipe.jpg",
    productId: "egg-masala"
  }
];

/* ── Bundles ──────────────────────────────────────────────── */
var BUNDLES = [
  {
    id: "starter-pack",
    slug: "starter-pack",
    name: "The Starter Pack",
    subtitle: "Your first taste of Currease — 3 essentials",
    productIds: ["chicken-roast", "fish-curry", "egg-masala"],
    originalPrice: 545,
    salePrice: 490,
    savings: 55,
    badge: "Best for Beginners",
    description: "New to Currease? This trio gives you the full range — a bold roast, a tangy curry, and an everyday masala. Perfect to discover which flavour becomes your family's staple.",
    image: "assets/images/products/bundle-starter.jpg"
  },
  {
    id: "combo-5",
    slug: "combo-5",
    name: "Special Combo — Pack of 5",
    subtitle: "The most popular Currease bundle",
    productIds: ["chicken-roast", "beef-roast", "fish-curry", "pepper-chicken", "egg-masala"],
    originalPrice: 960,
    salePrice: 860,
    savings: 100,
    badge: "Most Popular",
    description: "Five of Currease's best-loved bases — hand-picked to cover every craving. From Sunday lunch to Tuesday dinner, this combo has it covered. Stock your pantry and forget meal planning stress.",
    image: "assets/images/products/bundle-combo5.jpg"
  },
  {
    id: "nri-pantry",
    slug: "nri-pantry",
    name: "The NRI Pantry Box",
    subtitle: "8 pouches. All of Kerala, in a box.",
    productIds: [
      "chicken-roast", "beef-roast", "fish-curry", "prawn-masala",
      "pork-roast", "mutton-curry", "duck-roast", "egg-masala"
    ],
    originalPrice: 1650,
    salePrice: 1449,
    savings: 201,
    badge: "Best Value",
    description: "For those far from home, for those who miss the flavours of Kerala — this box is your piece of home. Eight retorted pouches covering every major protein, shelf-stable for 18 months, and shipped anywhere in India.",
    image: "assets/images/products/bundle-nri.jpg"
  }
];

/* ── Promo Codes ──────────────────────────────────────────── */
var PROMO_CODES = {
  "CURREASE10": 0.10,   // 10% off
  "WELCOME15":  0.15,   // 15% off — new customers
  "KERALA20":   0.20,   // 20% off — special campaign
  "NRI10":      0.10    // 10% off — NRI promo
};

/* ── Config ───────────────────────────────────────────────── */
var CONFIG = {
  GST:                  0.18,
  FREE_DELIVERY_ABOVE:  999,
  DELIVERY_FEE:         60,
  CURRENCY:             "₹",
  CURRENCY_CODE:        "INR",
  BRAND_NAME:           "Currease",
  BRAND_FULL:           "Currease by Caril Co.",
  TAGLINE:              "It's Easy, It's Retorted, It's Currease.",
  CONTACT_EMAIL:        "currease@carilco.com",
  INSTAGRAM:            "https://instagram.com/carilcocurrease",
  FACEBOOK:             "https://www.facebook.com/CarilcoCurrease",
  YOUTUBE:              "https://www.youtube.com/channel/UCNbyHC6G2-GItY_Mg3Xf27Q",
  ADDRESS:              "Plot 4, GS Business Park, HMT Road, North Kalamassery, Kochi, Kerala 683563",
  MAPS_EMBED:           "https://maps.google.com/maps?q=North+Kalamassery,+Kochi,+Kerala&output=embed"
};

/* ── Category Labels ──────────────────────────────────────── */
var CATEGORIES = [
  { id: "all",     label: "All",    icon: "🍽️" },
  { id: "chicken", label: "Chicken", icon: "🍗" },
  { id: "beef",    label: "Beef",   icon: "🥩" },
  { id: "seafood", label: "Seafood", icon: "🦐" },
  { id: "pork",    label: "Pork",   icon: "🥓" },
  { id: "mutton",  label: "Mutton", icon: "🐑" },
  { id: "duck",    label: "Duck",   icon: "🦆" },
  { id: "egg",     label: "Egg",    icon: "🥚" }
];

/* ── Sort Options ─────────────────────────────────────────── */
var SORT_OPTIONS = [
  { value: "default",    label: "Default" },
  { value: "price-asc",  label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc",   label: "Name A–Z" }
];

/* ── Helpers ──────────────────────────────────────────────── */

/**
 * Get a product by slug
 * @param {string} slug
 * @returns {Object|undefined}
 */
function getProductBySlug(slug) {
  return PRODUCTS.find(p => p.slug === slug);
}

/**
 * Get a product by ID
 * @param {string} id
 * @returns {Object|undefined}
 */
function getProductById(id) {
  return PRODUCTS.find(p => p.id === id);
}

/**
 * Filter products by category
 * @param {string} category - "all" or a category id
 * @returns {Object[]}
 */
function filterProducts(category) {
  category = category || 'all';
  if (category === 'all') return PRODUCTS.slice();
  return PRODUCTS.filter(p => p.category === category);
}

/**
 * Sort a product array
 * @param {Object[]} products
 * @param {string} sort - one of SORT_OPTIONS values
 * @returns {Object[]}
 */
function sortProducts(products, sort) {
  sort = sort || 'default';
  var arr = products.slice();
  switch (sort) {
    case "price-asc":  return arr.sort((a, b) => a.price - b.price);
    case "price-desc": return arr.sort((a, b) => b.price - a.price);
    case "name-asc":   return arr.sort((a, b) => a.name.localeCompare(b.name));
    default:           return arr;
  }
}

/**
 * Get related products for a given product
 * @param {Object} product
 * @param {number} limit
 * @returns {Object[]}
 */
function getRelatedProducts(product, limit) {
  limit = limit || 3;
  if (!product || !product.related || !product.related.length) {
    return PRODUCTS
      .filter(p => p.id !== product.id && p.inStock)
      .slice(0, limit);
  }
  return product.related
    .map(id => getProductById(id))
    .filter(Boolean)
    .slice(0, limit);
}

/**
 * Format a number as Indian currency string
 * @param {number} amount
 * @returns {string}
 */
function formatPrice(amount) {
  return `${CONFIG.CURRENCY}${Math.round(amount).toLocaleString("en-IN")}`;
}
