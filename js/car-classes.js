/*
 * CarBase — car class content.
 * This is the single source of truth for the story sections and the side rail.
 * To add a class, copy one object below and edit it; cards.js, the rail and the
 * motion in stories.js pick it up automatically.
 *
 *   titleLines  big title, one string per line
 *   label       short name used by the rail and for accessibility
 *   bg/accent   section background and its highlight colour (hex)
 */
window.CAR_CLASSES = [
  {
    slug: "sports-cars",
    label: "Sports cars",
    titleLines: ["SPORTS", "CARS"],
    eyebrow: "BUILT AROUND THE DRIVER",
    description: "Responsive handling, balanced power and a direct connection to the road. Sports cars put the driver at the centre of every journey.",
    tagline: "THE ART OF THE DRIVE",
    bg: "#355082",
    accent: "#95ff00",
    image: "https://images.unsplash.com/photo-1791847859006-ca40e5ffcb1e?auto=format&fit=crop&fm=jpg&w=1800&q=85",
    imageAlt: "A sports car driving along a winding mountain road in warm evening light.",
    photoCredit: "Chris Saran / Unsplash",
    photoSource: "https://unsplash.com/photos/sports-car-on-winding-mountain-road-t3pfTW7kONU"
  },
  {
    slug: "supercars",
    label: "Supercars",
    titleLines: ["SUPER", "CARS"],
    eyebrow: "ENGINEERED TO EXCESS",
    description: "Extreme power, sculpted aerodynamics and uncompromising engineering. Supercars turn every drive into an event.",
    tagline: "BEYOND THE ORDINARY",
    bg: "#4a2417",
    accent: "#ff8a3d",
    image: "https://images.unsplash.com/photo-1678026510620-a5036c80fcaf?auto=format&fit=crop&fm=jpg&w=1800&q=85",
    imageAlt: "An orange Bugatti Chiron Pur Sport parked outside a modern building.",
    photoCredit: "Unsplash photographer",
    photoSource: "https://unsplash.com/es/fotos/un-coche-bugatti-estacionado-en-un-camino-de-ladrillo-WFp3PHoizDw"
  },
  {
    slug: "suvs",
    label: "SUVs",
    titleLines: ["SPORT", "UTILITY"],
    eyebrow: "ROOM FOR EVERY ROAD",
    description: "Space, capability and confidence, with comfort built into every journey. SUVs bring versatility without losing their presence.",
    tagline: "FREEDOM TO EXPLORE",
    bg: "#17413f",
    accent: "#5cf2c4",
    image: "https://images.unsplash.com/photo-1759177628407-ce741877ef10?auto=format&fit=crop&fm=jpg&w=1800&q=85",
    imageAlt: "A white luxury SUV on a city street with modern buildings in the background.",
    photoCredit: "Nejc Soklič / Unsplash",
    photoSource: "https://unsplash.com/photos/silver-luxury-suv-driving-on-a-city-street-96bO0WoW7Gs"
  },
  {
    slug: "luxury-sedans",
    label: "Luxury sedans",
    titleLines: ["LUXURY", "SEDANS"],
    eyebrow: "COMFORT, REFINED",
    description: "Quiet power, considered details and effortless comfort. Luxury sedans make every arrival feel as good as the journey.",
    tagline: "ARRIVE DIFFERENTLY",
    bg: "#2a2a3a",
    accent: "#e7c46f",
    image: "https://images.unsplash.com/photo-1763789381416-7b94c5f97560?auto=format&fit=crop&fm=jpg&w=1800&q=85",
    imageAlt: "A black luxury sedan parked on a tree-lined road.",
    photoCredit: "Rana Singh / Unsplash",
    photoSource: "https://unsplash.com/photos/a-black-luxury-sedan-parked-on-a-leaf-covered-road-A3Len363GGQ"
  },
  {
    slug: "electric-cars",
    label: "Electric cars",
    titleLines: ["ELECTRIC", "CARS"],
    eyebrow: "A NEW KIND OF MOMENTUM",
    description: "Instant response, forward-thinking design and a quieter kind of performance. Discover a different way to move.",
    tagline: "THE QUIET REVOLUTION",
    bg: "#0c2340",
    accent: "#4dd0ff",
    image: "https://images.unsplash.com/photo-1777329385816-4220415c266d?auto=format&fit=crop&fm=jpg&w=1800&q=85",
    imageAlt: "A white electric sports car driving through a city at night.",
    photoCredit: "Jack White / Unsplash",
    photoSource: "https://unsplash.com/photos/white-electric-car-driving-on-a-dark-city-street-15VnE6i7XNY"
  }
];
