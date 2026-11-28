// Content for the car class section. Edit text here, no component changes needed.
// TODO: replace taglines/colors with the real copy from the old site (index.html).
export type CarClass = { id: string; name: string; tagline: string; from: string; to: string };

export const carClasses: CarClass[] = [
  { id: "sports", name: "Sports", tagline: "Light, sharp, built for corners.", from: "#ff5a36", to: "#7a1d0c" },
  { id: "supercars", name: "Supercars", tagline: "Where numbers stop making sense.", from: "#7c5cff", to: "#241757" },
  { id: "suvs", name: "SUVs", tagline: "Room for everyone, power for anything.", from: "#22b8a0", to: "#0b4036" },
  { id: "sedans", name: "Luxury Sedans", tagline: "Quiet, composed, effortless.", from: "#d9a441", to: "#4a3510" },
];
