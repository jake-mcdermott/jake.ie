export type SparklingWater = {
  name: string;
  taste: number;
  power: number;
  price: number;
  blurb: string;
  image?: string;
};

// Placeholder data. Replace with the real rankings, blurbs and photos.
// taste/power/price are each scored out of 10; higher is always better, including price.
// Set "image" to a path under /public (e.g. "/sparkling-water/perrier.jpg") once photos exist.
export const sparklingWaters: SparklingWater[] = [
  {
    name: "San Pellegrino",
    taste: 8,
    power: 9,
    price: 5,
    blurb: "Strong, consistent carbonation. Slight mineral taste.",
  },
  {
    name: "Perrier",
    taste: 7,
    power: 10,
    price: 4,
    blurb: "Highest carbonation of the group. Sharp on the way down.",
  },
  {
    name: "Topo Chico",
    taste: 9,
    power: 8,
    price: 6,
    blurb: "Fine bubbles, clean finish. Best balance of taste and price.",
  },
  {
    name: "Ballygowan",
    taste: 6,
    power: 6,
    price: 8,
    blurb: "Mild carbonation. Widely available, no complaints.",
  },
  {
    name: "Tesco Sparkling Water",
    taste: 5,
    power: 5,
    price: 10,
    blurb: "Basic, but cheap and does the job.",
  },
];
