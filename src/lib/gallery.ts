import type { PhotoId } from "./photos";

/** Какие фотографии показывать у направлений и туров. Первая — обложка. */
export const DESTINATION_PHOTOS: Record<string, PhotoId[]> = {
  istanbul: ["istanbul", "hagia", "bazaar", "istanbul-sunset", "galata"],
  dubai: ["dubai", "dubai-desert", "dubai-skyline", "dubai-beach", "dubai-night"],
  tbilisi: ["tbilisi", "kazbegi", "kakheti", "tbilisi-street", "kazbegi-2"],
  almaty: ["almaty", "kolsai", "charyn", "kaindy", "almaty-peaks"],
  baku: ["baku", "baku-bay", "baku-night", "baku-wall", "gabala"],
  antalya: ["antalya", "antalya-cliffs", "antalya-falls", "hotel-pool-2", "hotel-terrace"],
  samarkand: ["samarkand", "shahizinda", "bukhara", "samarkand-night"],
  "issyk-kul": ["issyk-kul", "issyk-beach", "skazka", "issyk-ship"],
};

export const TOUR_PHOTOS: Record<string, PhotoId[]> = {
  "istanbul-weekend": ["galata", "hagia", "bazaar", "istanbul", "istanbul-sunset"],
  "dubai-sea-week": ["dubai-beach", "dubai", "dubai-desert", "dubai-skyline", "dubai-night"],
  "tbilisi-kakheti": ["kakheti", "tbilisi", "tbilisi-street", "kazbegi", "kazbegi-2"],
  "almaty-mountains-lakes": ["almaty-lake", "almaty", "kolsai-2", "charyn", "almaty-peaks"],
  "baku-city-coast": ["baku-bay", "baku", "baku-wall", "baku-night"],
  "istanbul-cappadocia": ["cappadocia", "cappadocia-2", "istanbul", "hagia", "istanbul-sunset"],
  "antalya-all-inclusive": ["antalya-cliffs", "antalya", "antalya-falls", "hotel-pool-2", "hotel-terrace"],
  "dubai-city-break": ["dubai-night", "dubai", "dubai-skyline", "dubai-desert", "dubai-beach"],
  "samarkand-bukhara": ["samarkand", "bukhara", "shahizinda", "samarkand-night"],
  "issyk-kul-summer": ["issyk-beach", "issyk-kul", "skazka", "issyk-ship"],
  "kolsai-charyn": ["kaindy", "kolsai", "charyn", "kolsai-2"],
  "kazbegi-mountains": ["kazbegi", "kazbegi-2", "tbilisi", "tbilisi-street"],
  "baku-gabala": ["gabala", "baku", "baku-wall", "baku-bay"],
  "antalya-family": ["antalya", "hotel-pool-2", "antalya-falls", "antalya-cliffs", "hotel-terrace"],
};

export const destinationPhotos = (slug: string): PhotoId[] => DESTINATION_PHOTOS[slug] ?? ["kolsai"];
export const tourPhotos = (slug: string, destination: string): PhotoId[] => TOUR_PHOTOS[slug] ?? destinationPhotos(destination);
