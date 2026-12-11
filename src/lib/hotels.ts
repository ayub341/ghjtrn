import type { PhotoId } from "./photos";

/**
 * Проживание в турах. Названий у отелей намеренно нет: это учебные данные,
 * а фотографии — примеры, а не снимки конкретных гостиниц.
 */
export type Hotel = {
  slug: string;
  destination: string;
  title: string;
  kind: string;
  stars: number | null;
  area: string;
  text: string;
  amenities: string[];
  rooms: { name: string; text: string; photo: PhotoId }[];
  photos: PhotoId[];
  tours: string[];
};

const room = (name: string, text: string, photo: PhotoId) => ({ name, text, photo });

export const HOTELS: Hotel[] = [
  { slug: "jumeirah-beach", destination: "dubai", title: "Пляжный отель на Джумейре", kind: "Отель", stars: 5, area: "Джумейра, первая линия",
    text: "Собственный пляж, питание «всё включено» и бассейны. До Бурдж-Халифы можно доехать на такси, экскурсия в город уже входит в тур.",
    amenities: ["Свой пляж", "Бассейн", "Всё включено", "Трансфер"],
    rooms: [room("Двухместный", "Одна большая или две отдельные кровати", "hotel-room-2"), room("Семейный", "Спальня и гостиная зона, до двух детей", "hotel-living")],
    photos: ["hotel-pool-2", "hotel-room-2", "hotel-lobby", "hotel-rest", "dubai-beach"], tours: ["dubai-sea-week"] },
  { slug: "belek-resort", destination: "antalya", title: "Курортный отель в Белеке", kind: "Отель", stars: 5, area: "Белек, первая линия",
    text: "Отель у моря для длинного отпуска: десять ночей с питанием «всё включено», большая территория и бассейн.",
    amenities: ["Первая линия", "Бассейн", "Всё включено", "Территория"],
    rooms: [room("Двухместный", "Большая кровать, балкон по наличию", "hotel-room"), room("Полулюкс", "Отдельная гостиная зона", "hotel-living")],
    photos: ["hotel-pool", "hotel-room", "hotel-rest", "hotel-hall", "antalya-cliffs"], tours: ["antalya-all-inclusive"] },
  { slug: "kemer-family", destination: "antalya", title: "Семейный отель в Кемере", kind: "Отель", stars: 5, area: "Кемер",
    text: "Отель для поездки с детьми: семейные номера, бассейн и прогулки в старый город Антальи.",
    amenities: ["Семейные номера", "Бассейн", "Для детей"],
    rooms: [room("Семейный", "До двух взрослых и двух детей", "hotel-living"), room("Двухместный", "Большая кровать", "hotel-room-3")],
    photos: ["hotel-pool-3", "hotel-living", "hotel-terrace", "hotel-room-3", "antalya"], tours: ["antalya-family"] },
  { slug: "sultanahmet", destination: "istanbul", title: "Отель в Султанахмете", kind: "Отель", stars: 4, area: "Исторический центр",
    text: "Пешком до Айя-Софии, Голубой мечети и Гранд-базара. Завтрак включён, обзорная экскурсия начинается рядом.",
    amenities: ["Центр города", "Завтраки", "Экскурсия рядом"],
    rooms: [room("Двухместный", "Одна большая или две отдельные кровати", "hotel-room-3")],
    photos: ["hotel-room-3", "hotel-hall", "hotel-terrace", "hagia", "galata"], tours: ["istanbul-weekend"] },
  { slug: "dubai-downtown", destination: "dubai", title: "Городской отель в Даунтауне", kind: "Отель", stars: 4, area: "Даунтаун",
    text: "Для короткой поездки: Бурдж-Халифа, Дубай Молл и фонтаны в одном районе.",
    amenities: ["Центр города", "Рядом с Бурдж-Халифой"],
    rooms: [room("Двухместный", "Большая кровать, рабочий стол", "hotel-room-2")],
    photos: ["hotel-lobby", "hotel-room-2", "dubai-skyline", "dubai-night"], tours: ["dubai-city-break"] },
  { slug: "baku-boulevard", destination: "baku", title: "Отель у Приморского бульвара", kind: "Отель", stars: 4, area: "Приморский бульвар",
    text: "Рядом набережная и крепостные стены Ичеришехера — основные прогулки начинаются от двери.",
    amenities: ["У набережной", "Центр города"],
    rooms: [room("Двухместный", "Одна большая или две отдельные кровати", "hotel-room-3")],
    photos: ["hotel-hall", "hotel-room-3", "baku-bay", "baku-wall"], tours: ["baku-city-coast", "baku-gabala"] },
  { slug: "old-tbilisi", destination: "tbilisi", title: "Бутик-отель в Старом Тбилиси", kind: "Бутик-отель", stars: null, area: "Старый город",
    text: "Небольшой отель среди резных балконов. До канатной дороги, крепости Нарикала и серных бань — пешком.",
    amenities: ["Завтраки", "Центр города", "Небольшой отель"],
    rooms: [room("Двухместный", "Высокие потолки, большая кровать", "hotel-room")],
    photos: ["hotel-terrace", "hotel-room", "tbilisi-street", "tbilisi"], tours: ["tbilisi-kakheti"] },
  { slug: "stepantsminda", destination: "tbilisi", title: "Горный отель в Степанцминде", kind: "Отель", stars: null, area: "Степанцминда, Казбеги",
    text: "База для прогулок к Гергетской церкви и в ущелья. Вечером здесь тихо, утром — вид на горы.",
    amenities: ["Вид на горы", "Пешие маршруты"],
    rooms: [room("Двухместный", "Две отдельные кровати или одна большая", "hotel-room-3")],
    photos: ["kazbegi", "hotel-living", "hotel-room-3", "kazbegi-2"], tours: ["kazbegi-mountains"] },
  { slug: "issyk-kul-north", destination: "issyk-kul", title: "Пансионат на северном берегу", kind: "Пансионат", stars: null, area: "Северный берег Иссык-Куля",
    text: "Летний отдых у озера: песчаный пляж, прогулки по берегу и поездки в ущелья.",
    amenities: ["Пляж у озера", "Для детей"],
    rooms: [room("Двухместный", "Две отдельные кровати", "hotel-room-3")],
    photos: ["issyk-kul", "hotel-room-3", "issyk-beach", "issyk-ship"], tours: ["issyk-kul-summer"] },
  { slug: "saty-guesthouse", destination: "almaty", title: "Гостевой дом в Саты", kind: "Гостевой дом", stars: null, area: "Село Саты",
    text: "Простое проживание рядом с Кольсайскими озёрами и Каинды: ранний выезд на маршрут и домашняя еда.",
    amenities: ["Рядом озёра", "Пешие маршруты"],
    rooms: [room("Двухместный", "Две отдельные кровати", "hotel-room-3")],
    photos: ["kolsai-2", "kaindy", "hotel-room-3", "charyn"], tours: ["kolsai-charyn", "almaty-mountains-lakes"] },
];

export const getHotel = (slug: string) => HOTELS.find((h) => h.slug === slug) ?? null;
export const hotelOfTour = (tourSlug: string) => HOTELS.find((h) => h.tours.includes(tourSlug)) ?? null;
