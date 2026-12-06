export type ShopifyVariant = {
  id: string;
  option: string;
  unitPrice: number;
};

export const products = [
  {
    slug: "spinach-artichoke",
    name: "Spinach Artichoke Dip",
    variants: [
      { id: "46784906887365", option: "8 oz", unitPrice: 1199 },
      { id: "46784906920133", option: "2 pack", unitPrice: 2299 },
    ] as const satisfies readonly [ShopifyVariant, ...ShopifyVariant[]],
    image: "/images/closeup-spinach-artichoke.png",
    gallery: [
      "/images/closeup-spinach-artichoke-open.png",
      "/images/side-spinach-artichoke.png",
    ],
    /* Panel colour behind the product photo, matches the dip's carousel slide */
    imageBackground: "#80b51b",
    description: "Blurb about product",
    protein: "7G of protein per serving.",
    reviewCount: 60,
    nutritionFacts:
      "SERVINGS: 3 per container, Size: 76g, Amount Per Serving: Calories 90, Total Fat 5g (6% DV), Sat. Fat 3.5g (18% DV), Trans Fat 0g, Cholest. 20mg (7% DV), Sodium 220mg (10% DV), Total Carb. 4g (1% DV), Fiber <1g (3% DV), Total Sugars 2g (Incl. 0g Added Sugars, 0% DV), Protein 7g, Vit. D 0mcg (0% DV), Calcium 10mg (0% DV), Iron 0.2mg (2% DV), Potas. 40mg (0% DV).",
    ingredients:
      "Cottage Cheese, Greek Yogurt, Cream Cheese, Spinach, Artichoke, Parmesan Cheese, Roasted Garlic, Contains 2% or Less of: Salt, Extra Virgin Olive Oil",
    allergens: "Dairy",
    mayContain: "May contain traces of sesame",
  },
  {
    slug: "hummus",
    name: "Garlic-Roasted Hummus",
    variants: [
      { id: "46784906068165", option: "8 oz", unitPrice: 1199 },
      { id: "46784906100933", option: "2 pack", unitPrice: 2199 },
    ] as const satisfies readonly [ShopifyVariant, ...ShopifyVariant[]],
    image: "/images/closeup-hummus.png",
    gallery: [
      "/images/closeup-hummus-open.png",
      "/images/side-hummus.png",
    ],
    /* Same pink as the "Good times are better with MoreDip" heading */
    imageBackground: "#d62050",
    description: "Blurb about product",
    protein: "7G of protein per serving.",
    reviewCount: 72,
    nutritionFacts:
      "SERVINGS: 3 per container, Size: 76g, Amount Per Serving: Calories 120, Total Fat 6g (8% DV), Sat. Fat 1.5g (8% DV), Trans Fat 0g, Cholest. <5mg (1% DV), Sodium 150mg (7% DV), Total Carb. 11g (4% DV), Fiber 2g (7% DV), Total Sugars 1g (Incl. 0g Added Sugars, 0% DV), Protein 7g, Vit. D 0mcg (0% DV), Calcium 20mg (2% DV), Iron 0.2mg (2% DV), Potas. 50mg (2% DV).",
    ingredients:
      "Cottage Cheese, Chickpeas, Tahini, Roasted Garlic, Contains 2% or Less of: Salt, Extra Virgin Olive Oil",
    allergens: "Dairy, Sesame",
  },
  {
    slug: "mexican-street-corn",
    name: "Mexican Street Style Corn Dip",
    variants: [
      { id: "46784910852293", option: "8 oz", unitPrice: 1199 },
      { id: "46784910885061", option: "2 pack", unitPrice: 2299 },
    ] as const satisfies readonly [ShopifyVariant, ...ShopifyVariant[]],
    image: "/images/closeup-mexican-corn.png",
    gallery: [
      "/images/closeup-mexican-corn-open.png",
      "/images/side-mexican-corn.png",
    ],
    imageBackground: "#f04423",
    description: "Blurb about product",
    protein: "7G of protein per serving.",
    reviewCount: 45,
    nutritionFacts:
      "SERVINGS: 3 per container, Size: 76g, Amount Per Serving: Calories 90, Total Fat 4.5g (6% DV), Sat. Fat 2.5g (13% DV), Trans Fat 0g, Cholest. 15mg (5% DV), Sodium 230mg (10% DV), Total Carb. 5g (2% DV), Fiber 0g (0% DV), Total Sugars 3g (Incl. 0g Added Sugars, 0% DV), Protein 7g, Vit. D 0mcg (0% DV), Calcium 0mg (0% DV), Iron 0mg (0% DV), Potas. 0mg (0% DV).",
    ingredients:
      "Corn, Greek Yogurt, Onion, Parmesan Cheese, Hot Sauce, Contains 2% or Less of: Paprika and Chili Powder",
    allergens: "Dairy",
    mayContain: "May contain traces of sesame",
  },
];