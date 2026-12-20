import type { Product } from "../types";

import angelHoodieFront from "../assets/images/angel-hoodie-black.png";
import angelVestFront from "../assets/images/angel-vest-black.png";
import angelScriptTeeBlackFront from "../assets/images/angel-script-tee-black.png";
import angelScriptTeeGreyFront from "../assets/images/angel-script-tee-grey.png";
import alienTeeBlackFront from "../assets/images/alien-tee-black.png";
import alienTeeBrownFront from "../assets/images/alien-tee-brown.png";
import alienTeeGreyFront from "../assets/images/alien-tee-grey.png";
import bandagedTeeFront from "../assets/images/bandaged-tee-black.png";
import butterflyTeeFront from "../assets/images/butterfly-tee-black.png";
import butterflyHoodieFront from "../assets/images/butterfly-hoodie-black.png";
import crewHoodieFront from "../assets/images/crew-hoodie-black.png";
import angelHoodieBlack from "../assets/backs/FEAR Black v4 Back.png";
import angelVestBlack from "../assets/backs/FEAR Black Vest -Back.png";
import angelScriptTeeBlack from "../assets/backs/FEAR Black v2 Back.png";
import angelScriptTeeGrey from "../assets/backs/FEAR Grey v6 Back.png";
import alienTeeBlack from "../assets/backs/FEAR Black v6 Back.png";
import alienTeeBrown from "../assets/backs/FEAR White v1 Back.png";
import alienTeeGrey from "../assets/backs/FEAR Grey v1 Back.png";
import bandagedTeeBlack from "../assets/backs/FEAR Black v7 Back.png";
import butterflyTeeBlack from "../assets/backs/FEAR_Black_v5 Back.png";
import butterflyHoodieBlack from "../assets/backs/FEAR Black v4 Hoodie-Back.png";
import crewTeeBlack from "../assets/images/crew-tee-black.png";
import benchTeeBack from "../assets/backs/FEAR Black v3.png";
import benchHoodieBack from "../assets/backs/FEAR_Black_v3_Hoodie-Back.png";
import mazeHeadTeeBlack from "../assets/images/maze-head-tee-black.png";
import mazeHeadTeeGrey from "../assets/images/maze-head-tee-grey.png";
import ghostPrintTeeBlack from "../assets/images/ghost-print-tee-black.png";
import ghostPrintTeeWhite from "../assets/images/ghost-print-tee-white.png";

// Prices are set per garment type — change the three constants below to
// reprice the whole catalog at once.
export const PRICES = {
  Tee: 450,
  Vest: 420,
  Hoodie: 850,
} as const;

export const CURRENCY = "R";

const ALL_SIZES = ["S", "M", "L", "XL"] as const;

export const products: Product[] = [
  {
    id: "requiem-hoodie-black",
    name: "Requiem Hoodie",
    category: "Hoodie",
    colorway: "Black",
    price: PRICES.Hoodie,
    description:
      "Heavyweight zip hoodie. Fallen-angel print across the back, framed by a short verse on fear and inheritance.",
    frontImage: angelHoodieFront,
    backImage: angelHoodieBlack,
    sizes: [...ALL_SIZES],
  },
  {
    id: "requiem-vest-black",
    name: "Requiem Vest",
    category: "Vest",
    colorway: "Black",
    price: PRICES.Vest,
    description:
      "Sleeveless cut of the Requiem print. Same fallen-angel back graphic, boxed FEAR wordmark on the chest.",
    frontImage: angelVestFront,
    backImage: angelVestBlack,
    sizes: [...ALL_SIZES],
  },
  {
    id: "requiem-tee-black",
    name: "Requiem Tee",
    category: "Tee",
    colorway: "Black",
    price: PRICES.Tee,
    description:
      "Script FEAR wordmark over a falling angel. Heavyweight cotton, boxy fit.",
    frontImage: angelScriptTeeBlackFront,
    backImage: angelScriptTeeBlack,
    sizes: [...ALL_SIZES],
  },
  {
    id: "requiem-tee-grey",
    name: "Requiem Tee",
    category: "Tee",
    colorway: "Grey",
    price: PRICES.Tee,
    description:
      "Script FEAR wordmark over a falling angel, in washed grey. Heavyweight cotton, boxy fit.",
    frontImage: angelScriptTeeGreyFront,
    backImage: angelScriptTeeGrey,
    sizes: [...ALL_SIZES],
  },
  {
    id: "vessel-tee-black",
    name: "Vessel Tee",
    category: "Tee",
    colorway: "Black",
    price: PRICES.Tee,
    description:
      "Rendered figure on the back, boxed FEAR wordmark on the chest. Reflective trim, woven neck tag.",
    frontImage: alienTeeBlackFront,
    backImage: alienTeeBlack,
    sizes: [...ALL_SIZES],
  },
  {
    id: "vessel-tee-brown",
    name: "Vessel Tee",
    category: "Tee",
    colorway: "Brown",
    price: PRICES.Tee,
    description:
      "Rendered figure on the back, FEAR wordmark on the chest. Earth-brown colorway.",
    frontImage: alienTeeBrownFront,
    backImage: alienTeeBrown,
    sizes: [...ALL_SIZES],
  },
  {
    id: "vessel-tee-grey",
    name: "Vessel Tee",
    category: "Tee",
    colorway: "Grey",
    price: PRICES.Tee,
    description:
      "Rendered figure on the back, boxed FEAR wordmark on the chest. Washed grey colorway.",
    frontImage: alienTeeGreyFront,
    backImage: alienTeeGrey,
    sizes: [...ALL_SIZES],
  },
  {
    id: "bound-tee-black",
    name: "Bound Tee",
    category: "Tee",
    colorway: "Black",
    price: PRICES.Tee,
    description:
      "Bandage-wrapped portrait on the back, set under a four-line verse on fear and loyalty.",
    frontImage: bandagedTeeFront,
    backImage: bandagedTeeBlack,
    sizes: [...ALL_SIZES],
  },
  {
    id: "monarch-tee-black",
    name: "Monarch Tee",
    category: "Tee",
    colorway: "Black",
    price: PRICES.Tee,
    description:
      "Bandaged head with butterflies in flight across the back. Boxed FEAR wordmark on the chest.",
    frontImage: butterflyTeeFront,
    backImage: butterflyTeeBlack,
    sizes: [...ALL_SIZES],
  },
  {
    id: "monarch-hoodie-black",
    name: "Monarch Hoodie",
    category: "Hoodie",
    colorway: "Black",
    price: PRICES.Hoodie,
    description:
      "Heavyweight zip hoodie carrying the Monarch print — bandaged head, butterflies in flight.",
    frontImage: butterflyHoodieFront,
    backImage: butterflyHoodieBlack,
    sizes: [...ALL_SIZES],
  },
  {
    id: "bench-tee-black",
    name: "Bench Tee",
    category: "Tee",
    colorway: "Black",
    price: PRICES.Tee,
    description:
      "A group, waiting, printed across the back. Blank boxed logo on the chest.",
    frontImage: crewTeeBlack,
    backImage: benchTeeBack,
    sizes: [...ALL_SIZES],
  },
  {
    id: "bench-hoodie-black",
    name: "Bench Hoodie",
    category: "Hoodie",
    colorway: "Black",
    price: PRICES.Hoodie,
    description:
      "Heavyweight zip hoodie carrying the Bench print on the back. FEAR wordmark on the chest.",
    frontImage: crewHoodieFront,
    backImage: benchHoodieBack,
    sizes: [...ALL_SIZES],
  },
  {
    id: "labyrinth-tee-black",
    name: "Labyrinth Tee",
    category: "Tee",
    colorway: "Black",
    price: PRICES.Tee,
    description:
      "A maze rendered as a head, filling the back. FEAR wordmark and feather at the chest.",
    frontImage: mazeHeadTeeBlack,
    backImage: mazeHeadTeeBlack,
    sizes: [...ALL_SIZES],
  },
  {
    id: "labyrinth-tee-grey",
    name: "Labyrinth Tee",
    category: "Tee",
    colorway: "Grey",
    price: PRICES.Tee,
    description:
      "A maze rendered as a head, filling the back, in washed grey. FEAR wordmark and feather at the chest.",
    frontImage: mazeHeadTeeGrey,
    backImage: mazeHeadTeeGrey,
    sizes: [...ALL_SIZES],
  },
  {
    id: "static-tee-black",
    name: "Static Tee",
    category: "Tee",
    colorway: "Black",
    price: PRICES.Tee,
    description:
      "A handprint and a passing shape, printed across the back. FEAR wordmark on the chest.",
    frontImage: ghostPrintTeeBlack,
    backImage: ghostPrintTeeBlack,
    sizes: [...ALL_SIZES],
  },
  {
    id: "static-tee-white",
    name: "Static Tee",
    category: "Tee",
    colorway: "White",
    price: PRICES.Tee,
    description:
      "A handprint and a passing shape, printed across the back, in white. FEAR wordmark on the chest.",
    frontImage: ghostPrintTeeWhite,
    backImage: ghostPrintTeeWhite,
    sizes: [...ALL_SIZES],
  },
];

let catalogProducts = products;

export function setCatalogProducts(nextProducts: Product[]) {
  catalogProducts = nextProducts;
}

export function getCatalogProducts(): Product[] {
  return catalogProducts;
}

export function getProduct(id: string): Product | undefined {
  return catalogProducts.find((p) => p.id === id);
}
