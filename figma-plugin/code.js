/**
 * Плагин «Тропа — экраны из кода».
 *
 * Достраивает Figma-файл проекта: составные компоненты (карточки, шапка, подвал)
 * и экраны, которых не было в исходном макете (мобильные версии, страница тура,
 * кабинет, направления). Использует уже созданные в файле переменные «Тропа»,
 * текстовые стили и компоненты Button / Chip / Checkbox / Input / StepNumber /
 * Illustration/* со страницы «Дизайн-система».
 *
 * Исходная страница с макетами (Page 1) НЕ изменяется.
 * Повторный запуск безопасен: уже созданные элементы пропускаются.
 */

// @ts-check — типы проверяются по официальному пакету @figma/plugin-typings
const DS_PAGE = "Дизайн-система";
const SCREENS_PAGE = "Новые экраны";
const FONTS = [
  ["Manrope", "ExtraBold"], ["Manrope", "Bold"],
  ["Inter", "Regular"], ["Inter", "Medium"], ["Inter", "Semi Bold"], ["Inter", "Bold"],
];

// ---------- Данные (те же, что в src/server/seed-data.ts) ----------
const DESTINATIONS = [
  { name: "Стамбул", country: "Турция", price: "от 289 000 ₸" },
  { name: "Дубай", country: "ОАЭ", price: "от 365 000 ₸" },
  { name: "Тбилиси", country: "Грузия", price: "от 219 000 ₸" },
  { name: "Алматы", country: "Казахстан", price: "от 99 000 ₸" },
  { name: "Баку", country: "Азербайджан", price: "от 259 000 ₸" },
  { name: "Анталья", country: "Турция", price: "от 359 000 ₸" },
  { name: "Самарканд", country: "Узбекистан", price: "от 279 000 ₸" },
  { name: "Иссык-Куль", country: "Кыргызстан", price: "от 159 000 ₸" },
];
const TOURS = [
  { art: "Стамбул", type: "Городской тур", title: "Стамбул: выходные на двоих", summary: "4 ночи · перелёт · завтраки", price: "от 289 000 ₸" },
  { art: "Дубай", type: "Пляжный отдых", title: "Дубай: неделя у моря", summary: "7 ночей · перелёт · всё включено", price: "от 549 000 ₸" },
  { art: "Тбилиси", type: "Экскурсионный", title: "Тбилиси и Кахетия", summary: "5 ночей · трансфер · экскурсии", price: "от 239 000 ₸" },
  { art: "Алматы", type: "Горы и природа", title: "Алматы: горы и озёра", summary: "6 ночей · проживание · гид", price: "от 189 000 ₸" },
];

// ---------- Справочники файла ----------
/** @type {Record<string, Variable>} */
const VAR = {};
/** @type {Record<string, TextStyle>} */
const STYLE = {};
/** @type {Record<string, EffectStyle>} */
const EFFECT = {};
/** @type {PageNode} */
let DS = null;

async function init() {
  await Promise.all(FONTS.map(([family, style]) => figma.loadFontAsync({ family, style })));
  for (const v of await figma.variables.getLocalVariablesAsync()) VAR[v.name] = v;
  for (const s of await figma.getLocalTextStylesAsync()) STYLE[s.name] = s;
  for (const s of await figma.getLocalEffectStylesAsync()) EFFECT[s.name] = s;
  if (!VAR["color/brand-900"]) throw new Error("Нет переменных «Тропа». Откройте файл проекта «Тропа».");
  DS = figma.root.children.find((p) => p.name === DS_PAGE);
  if (!DS) throw new Error(`Нет страницы «${DS_PAGE}».`);
  await DS.loadAsync();
}

/**
 * Компонент или набор вариантов со страницы «Дизайн-система».
 * @returns {Omit<ComponentNode, "type" | "parent"> & Omit<ComponentSetNode, "type" | "parent">}
 */
function ds(name) {
  const n = DS.findOne((x) => (x.type === "COMPONENT_SET" || x.type === "COMPONENT") && x.name === name);
  if (!n) throw new Error(`Не найден компонент «${name}» на странице «${DS_PAGE}».`);
  return /** @type {any} */ (n);
}

// ---------- Помощники ----------
function paint(name) {
  const v = VAR[name];
  if (!v) throw new Error(`Нет переменной ${name}`);
  return figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", v);
}
function fill(node, name) { node.fills = [paint(name)]; return node; }
function stroke(node, name, weight) { node.strokes = [paint(name)]; node.strokeWeight = weight || 1; node.strokeAlign = "INSIDE"; return node; }
function radius(node, name) {
  const v = VAR[name];
  for (const c of ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]) node.setBoundVariable(c, v);
  return node;
}
function gradient(node, angleStops) {
  node.fills = [{
    type: "GRADIENT_LINEAR",
    gradientTransform: [[0.45, 0.9, -0.1], [-0.9, 0.45, 0.75]],
    gradientStops: angleStops.map(([pos, hex]) => ({ position: pos, color: rgba(hex) })),
  }];
  return node;
}
function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255, a: a === undefined ? 1 : a };
}

/** Фрейм с авто-раскладкой. */
function stack(dir, o) {
  o = o || {};
  const f = figma.createFrame();
  f.name = o.name || "Stack";
  // resize() переводит размеры в FIXED, поэтому вызываем его ДО настройки авто-раскладки
  if (o.width) f.resize(o.width, 100);
  f.layoutMode = dir;
  f.primaryAxisSizingMode = o.width && dir === "HORIZONTAL" ? "FIXED" : "AUTO";
  f.counterAxisSizingMode = o.width && dir === "VERTICAL" ? "FIXED" : "AUTO";
  f.itemSpacing = o.gap || 0;
  f.paddingTop = o.pt !== undefined ? o.pt : (o.py !== undefined ? o.py : (o.p || 0));
  f.paddingBottom = o.pb !== undefined ? o.pb : (o.py !== undefined ? o.py : (o.p || 0));
  f.paddingLeft = o.px !== undefined ? o.px : (o.p || 0);
  f.paddingRight = o.px !== undefined ? o.px : (o.p || 0);
  f.fills = [];
  if (o.align) f.counterAxisAlignItems = o.align;
  if (o.justify) f.primaryAxisAlignItems = o.justify;
  if (o.bg) fill(f, o.bg);
  if (o.radius) radius(f, o.radius);
  if (o.clip) f.clipsContent = true;
  return f;
}

/** Добавить ребёнка в авто-раскладку и задать растяжение. */
function add(parent, child, o) {
  parent.appendChild(child);
  o = o || {};
  if (o.fillH) child.layoutSizingHorizontal = "FILL";
  if (o.fillV) child.layoutSizingVertical = "FILL";
  if (o.grow) child.layoutGrow = 1;
  return child;
}

async function text(str, style, color, width) {
  const t = figma.createText();
  await t.setTextStyleIdAsync(STYLE[style].id);
  t.characters = str;
  fill(t, color);
  if (width) { t.resize(width, t.height); t.textAutoResize = "HEIGHT"; }
  return t;
}

/** Текст, который растягивается на ширину родителя и переносится. */
async function para(parent, str, style, color) {
  const t = await text(str, style, color);
  parent.appendChild(t);
  t.layoutSizingHorizontal = "FILL";
  t.textAutoResize = "HEIGHT";
  return t;
}

function propKey(set, prefix) {
  const key = Object.keys(set.componentPropertyDefinitions).find((k) => k.split("#")[0] === prefix);
  if (!key) throw new Error(`У «${set.name}» нет свойства ${prefix}`);
  return key;
}

function variant(setName, variantName) {
  const set = ds(setName);
  const c = /** @type {ComponentNode} */ (set.children.find((x) => x.name === variantName));
  if (!c) throw new Error(`Нет варианта «${variantName}» у «${setName}»`);
  return { set, comp: c };
}

function button(label, v, size) {
  const { set, comp } = variant("Button", `Variant=${v}, Size=${size || "M"}`);
  const i = comp.createInstance();
  i.setProperties({ [propKey(set, "Label")]: label });
  return i;
}
function chip(label, active) {
  const { set, comp } = variant("Chip", `Active=${active ? "true" : "false"}`);
  const i = comp.createInstance();
  i.setProperties({ [propKey(set, "Label")]: label });
  return i;
}
function input(label, value, state, hint) {
  const { set, comp } = variant("Input", `State=${state || "Default"}`);
  const i = comp.createInstance();
  const props = { [propKey(set, "Label")]: label, [propKey(set, "Value")]: value };
  if (hint) { props[propKey(set, "Hint")] = hint; props[propKey(set, "Show hint")] = true; }
  i.setProperties(props);
  return i;
}
function stepNumber(n, size) {
  const { set, comp } = variant("StepNumber", `Size=${size || "L"}`);
  const i = comp.createInstance();
  i.setProperties({ [propKey(set, "Number")]: String(n) });
  return i;
}

/** Иллюстрация, вписанная в рамку w×h с обрезкой (как object-fit: cover). */
function art(name, w, h, r) {
  const frame = figma.createFrame();
  frame.name = `Art/${name}`;
  frame.resize(w, h);
  frame.clipsContent = true;
  frame.fills = [];
  if (r) frame.cornerRadius = r;
  const inst = ds(`Illustration/${name}`).createInstance();
  const scale = Math.max(w / 400, h / 300);
  inst.rescale(scale);
  inst.x = (w - inst.width) / 2;
  inst.y = (h - inst.height) / 2;
  frame.appendChild(inst);
  return frame;
}

/**
 * Выполняет шаг построения «всё или ничего»: если внутри произошла ошибка,
 * удаляет всё, что успело появиться на странице, и пробрасывает ошибку дальше.
 * Так при повторном запуске не остаётся недостроенных компонентов и экранов.
 */
async function atomic(page, fn) {
  const before = new Set(page.children.map((n) => n.id));
  try {
    return await fn();
  } catch (e) {
    for (const n of page.children.slice()) if (!before.has(n.id)) n.remove();
    throw e;
  }
}

// ---------- Составные компоненты ----------
function findComp(name) {
  return DS.findOne((x) => (x.type === "COMPONENT" || x.type === "COMPONENT_SET") && x.name === name);
}

async function buildComposites() {
  await figma.setCurrentPageAsync(DS);
  return atomic(DS, buildCompositesUnsafe);
}

async function buildCompositesUnsafe() {
  const made = {};
  const baseY = 1560;

  // DestinationCard: иллюстрация + белая плашка снизу
  if (!findComp("DestinationCard")) {
    const c = figma.createComponent();
    c.name = "DestinationCard";
    c.resize(266, 320);
    c.layoutMode = "VERTICAL";
    c.primaryAxisAlignItems = "MAX";
    c.primaryAxisSizingMode = "FIXED";
    c.counterAxisSizingMode = "FIXED";
    c.paddingLeft = c.paddingRight = c.paddingTop = c.paddingBottom = 20;
    c.clipsContent = true;
    radius(c, "radius/xl");
    c.fills = [];
    const bg = art("Стамбул", 266, 320, 0);
    bg.name = "Art";
    c.appendChild(bg);
    bg.layoutPositioning = "ABSOLUTE";
    bg.x = 0; bg.y = 0;
    bg.constraints = { horizontal: "STRETCH", vertical: "STRETCH" };
    const plate = stack("VERTICAL", { name: "Plate", p: 16, gap: 4, bg: "color/white", radius: "radius/lg" });
    add(c, plate, { fillH: true });
    const n = await text("Стамбул", "Heading/Card", "color/ink"); n.name = "Name"; plate.appendChild(n);
    const co = await text("Турция", "Body/S", "color/muted"); co.name = "Country"; co.fontSize = 14; plate.appendChild(co);
    const pr = await text("от 289 000 ₸", "Label/M", "color/brand-700"); pr.name = "Price"; plate.appendChild(pr);
    const kName = c.addComponentProperty("Name", "TEXT", "Стамбул");
    const kCountry = c.addComponentProperty("Country", "TEXT", "Турция");
    const kPrice = c.addComponentProperty("Price", "TEXT", "от 289 000 ₸");
    n.componentPropertyReferences = { characters: kName };
    co.componentPropertyReferences = { characters: kCountry };
    pr.componentPropertyReferences = { characters: kPrice };
    const artInst = bg.children[0];
    const kArt = c.addComponentProperty("Illustration", "INSTANCE_SWAP", ds("Illustration/Стамбул").id);
    artInst.componentPropertyReferences = { mainComponent: kArt };
    c.description = "Карточка направления (src/components/sections/DestinationCard.tsx). Иллюстрация меняется свойством Illustration.";
    c.x = 0; c.y = baseY;
    made.DestinationCard = c.id;
  }

  // TourCard: два варианта раскладки
  if (!findComp("TourCard")) {
    const variants = [];
    for (const layout of ["Horizontal", "Vertical"]) {
      const horiz = layout === "Horizontal";
      const c = figma.createComponent();
      c.name = `Layout=${layout}`;
      // Горизонтальная: 802×212 (картинка 180 + отступы 16). Вертикальная: ширина 343, высота по содержимому
      c.resize(horiz ? 802 : 343, horiz ? 212 : 200);
      c.layoutMode = horiz ? "HORIZONTAL" : "VERTICAL";
      c.primaryAxisSizingMode = horiz ? "FIXED" : "AUTO";
      c.counterAxisSizingMode = "FIXED";
      c.itemSpacing = horiz ? 24 : 16;
      c.paddingLeft = c.paddingRight = c.paddingTop = c.paddingBottom = horiz ? 16 : 12;
      fill(c, "color/white");
      radius(c, "radius/xl");
      const pic = art("Стамбул", horiz ? 240 : 319, 180, 16);
      pic.name = "Art";
      c.appendChild(pic);
      const info = stack("VERTICAL", { name: "Info", gap: 10, pt: horiz ? 8 : 0, pb: horiz ? 8 : 4, px: horiz ? 0 : 4 });
      add(c, info, horiz ? { grow: true, fillV: true } : { fillH: true });
      const type = await text("Городской тур", "Label/S", "color/brand-700"); type.name = "Type"; info.appendChild(type);
      const title = await text("Стамбул: выходные на двоих", "Heading/H3", "color/ink"); title.name = "Title"; info.appendChild(title);
      title.layoutSizingHorizontal = "FILL"; title.textAutoResize = "HEIGHT";
      const sum = await text("4 ночи · перелёт · завтраки", "Body/S", "color/muted"); sum.name = "Summary"; info.appendChild(sum);
      const spacer = figma.createFrame(); spacer.name = "Spacer"; spacer.fills = []; spacer.resize(1, 8);
      info.appendChild(spacer); spacer.layoutSizingHorizontal = "FILL";
      if (horiz) spacer.layoutGrow = 1; // прижимает цену и кнопку к низу карточки
      const row = stack("HORIZONTAL", { name: "Footer", align: "CENTER", justify: "SPACE_BETWEEN", gap: 12 });
      add(info, row, { fillH: true });
      const price = await text("от 289 000 ₸", "Price/M", "color/ink"); price.name = "Price"; row.appendChild(price);
      row.appendChild(button("Забронировать", "Accent", "M"));
      const heart = figma.createNodeFromSvg('<svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="22" cy="22" r="22" fill="#FFFFFF"/><path d="M22 30s-7-4.35-9.33-8.67C10.9 18 12.9 14 16.6 14c2.07 0 3.4 1.1 4.4 2.5C22 15.1 23.33 14 25.4 14c3.7 0 5.7 4 3.93 7.33C29 25.65 22 30 22 30z" stroke="#0B6E6E" stroke-width="2" stroke-linejoin="round"/></svg>');
      heart.name = "Favorite";
      c.appendChild(heart);
      heart.layoutPositioning = "ABSOLUTE";
      heart.constraints = { horizontal: "MAX", vertical: "MIN" };
      heart.x = c.width - 44 - (horiz ? 24 : 20);
      heart.y = horiz ? 24 : 20;
      variants.push(c);
    }
    const set = figma.combineAsVariants(variants, DS);
    set.name = "TourCard";
    const kType = set.addComponentProperty("Type", "TEXT", "Городской тур");
    const kTitle = set.addComponentProperty("Title", "TEXT", "Стамбул: выходные на двоих");
    const kSummary = set.addComponentProperty("Summary", "TEXT", "4 ночи · перелёт · завтраки");
    const kPrice = set.addComponentProperty("Price", "TEXT", "от 289 000 ₸");
    const kArt = set.addComponentProperty("Illustration", "INSTANCE_SWAP", ds("Illustration/Стамбул").id);
    for (const v of /** @type {ComponentNode[]} */ (set.children)) {
      for (const t of v.findAll((n) => n.type === "TEXT")) {
        if (t.name === "Type") t.componentPropertyReferences = { characters: kType };
        if (t.name === "Title") t.componentPropertyReferences = { characters: kTitle };
        if (t.name === "Summary") t.componentPropertyReferences = { characters: kSummary };
        if (t.name === "Price") t.componentPropertyReferences = { characters: kPrice };
      }
      const artFrame = /** @type {FrameNode} */ (v.findOne((n) => n.name === "Art" && n.type === "FRAME"));
      if (artFrame && artFrame.children[0]) artFrame.children[0].componentPropertyReferences = { mainComponent: kArt };
    }
    set.children[0].x = 24; set.children[0].y = 24;
    set.children[1].x = 24 + 802 + 40; set.children[1].y = 24;
    let w = 0, h = 0;
    for (const v of set.children) { w = Math.max(w, v.x + v.width); h = Math.max(h, v.y + v.height); }
    set.resizeWithoutConstraints(w + 24, h + 24);
    set.description = "Карточка тура (src/components/sections/TourCard.tsx): горизонтальная для компьютера, вертикальная для телефона.";
    set.x = 320; set.y = baseY;
    made.TourCard = set.id;
  }

  // Header: два варианта фона
  if (!findComp("Header")) {
    const variants = [];
    for (const kind of ["Solid", "Transparent", "Mobile"]) {
      const c = figma.createComponent();
      c.name = `Kind=${kind}`;
      const mobile = kind === "Mobile";
      c.resize(mobile ? 375 : 1200, 80);
      c.layoutMode = "HORIZONTAL";
      c.primaryAxisSizingMode = "FIXED";
      c.counterAxisSizingMode = "AUTO";
      c.primaryAxisAlignItems = "SPACE_BETWEEN";
      c.counterAxisAlignItems = "CENTER";
      c.paddingLeft = c.paddingRight = mobile ? 16 : 32;
      c.paddingTop = c.paddingBottom = mobile ? 16 : 24;
      if (kind === "Transparent") c.fills = []; else fill(c, "color/brand-900");
      const logo = await text("Тропа", "Brand/Logo", "color/white"); logo.name = "Logo";
      if (mobile) logo.fontSize = 22;
      c.appendChild(logo);
      if (mobile) {
        const burger = figma.createNodeFromSvg('<svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 7h16M4 12h16M4 17h16" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/></svg>');
        burger.name = "Menu";
        c.appendChild(burger);
      } else {
        const nav = stack("HORIZONTAL", { name: "Navigation", gap: 32, align: "CENTER" });
        c.appendChild(nav);
        for (const label of ["Туры", "Направления", "О сервисе"]) {
          const l = await text(label, "Nav/Link", "color/white"); l.name = label; nav.appendChild(l);
        }
        const login = button("Войти", "Light", "M"); login.name = "Login";
        nav.appendChild(login);
      }
      variants.push(c);
    }
    const set = figma.combineAsVariants(variants, DS);
    set.name = "Header";
    let y = 24;
    for (const v of set.children) { v.x = 24; v.y = y; y += v.height + 24; }
    set.resizeWithoutConstraints(1248, y);
    fill(set, "color/surface");
    set.description = "Шапка сайта (src/components/layout/Header.tsx). Transparent — поверх градиента на главной.";
    set.x = 0; set.y = baseY + 520;
    made.Header = set.id;
  }

  // Footer
  if (!findComp("Footer")) {
    const c = figma.createComponent();
    c.name = "Footer";
    c.resize(1200, 200);
    c.layoutMode = "HORIZONTAL";
    c.primaryAxisSizingMode = "FIXED";
    c.counterAxisSizingMode = "AUTO";
    c.primaryAxisAlignItems = "SPACE_BETWEEN";
    c.paddingLeft = c.paddingRight = 32; c.paddingTop = 80; c.paddingBottom = 48;
    fill(c, "color/surface");
    const left = stack("VERTICAL", { name: "About", gap: 12 });
    c.appendChild(left);
    left.appendChild(await text("Тропа", "Price/L", "color/ink"));
    left.appendChild(await text("Сервис бронирования путешествий.\nУчебный прототип.", "Body/S", "color/muted"));
    const cols = stack("HORIZONTAL", { name: "Columns", gap: 64 });
    c.appendChild(cols);
    for (const [title, items] of [["Сервис", ["Туры", "Направления", "О сервисе", "Условия"]], ["Контакты", ["hello@tropa.example", "+7 000 000 00 00", "Учебная почта"]]]) {
      const col = stack("VERTICAL", { name: title, gap: 12 });
      cols.appendChild(col);
      const h = await text(title, "Label/M", "color/ink"); h.fontSize = 15; h.fontName = { family: "Inter", style: "Bold" };
      col.appendChild(h);
      for (const it of items) col.appendChild(await text(it, "Body/S", "color/muted"));
    }
    c.description = "Подвал сайта (src/components/layout/Footer.tsx).";
    c.x = 0; c.y = baseY + 900;
    made.Footer = c.id;
  }
  if (Object.keys(made).length) {
    const label = await text("Составные компоненты — DestinationCard, TourCard, Header, Footer", "Heading/H3", "color/ink");
    label.x = 0; label.y = baseY - 44;
  }
  return made;
}

// ---------- Экраны ----------
function screenFrame(name, w) {
  const f = figma.createFrame();
  f.name = name;
  f.resize(w, 800);
  f.layoutMode = "VERTICAL";
  f.primaryAxisSizingMode = "AUTO";
  f.counterAxisSizingMode = "FIXED";
  fill(f, "color/surface");
  f.clipsContent = true;
  return f;
}

function header(kind, width) {
  const { comp } = variant("Header", `Kind=${kind}`);
  const i = comp.createInstance();
  if (width) i.resize(width, i.height);
  return i;
}

function destinationCard(d, w, h) {
  const c = ds("DestinationCard");
  const i = c.createInstance();
  i.setProperties({
    [Object.keys(c.componentPropertyDefinitions).find((k) => k.startsWith("Name"))]: d.name,
    [Object.keys(c.componentPropertyDefinitions).find((k) => k.startsWith("Country"))]: d.country,
    [Object.keys(c.componentPropertyDefinitions).find((k) => k.startsWith("Price"))]: d.price,
    [Object.keys(c.componentPropertyDefinitions).find((k) => k.startsWith("Illustration"))]: ds(`Illustration/${d.name}`).id,
  });
  if (w) i.resize(w, h || 320);
  return i;
}

function tourCard(t, layout) {
  const { set, comp } = variant("TourCard", `Layout=${layout}`);
  const i = comp.createInstance();
  i.setProperties({
    [propKey(set, "Type")]: t.type,
    [propKey(set, "Title")]: t.title,
    [propKey(set, "Summary")]: t.summary,
    [propKey(set, "Price")]: t.price,
    [propKey(set, "Illustration")]: ds(`Illustration/${t.art}`).id,
  });
  return i;
}

async function footer(width) {
  const i = ds("Footer").createInstance();
  if (width) i.resize(width, i.height);
  return i;
}

async function mobileFooter() {
  const f = stack("VERTICAL", { name: "Footer (mobile)", gap: 24, px: 16, pt: 64, pb: 48 });
  f.appendChild(await text("Тропа", "Price/L", "color/ink"));
  f.appendChild(await text("Сервис бронирования путешествий.\nУчебный прототип.", "Body/S", "color/muted"));
  return f;
}

async function screenHomeMobile() {
  const s = screenFrame("Главная — телефон 375", 375);
  const hero = stack("VERTICAL", { name: "Hero", pb: 48, gap: 0 });
  gradient(hero, [[0, "#0a4a4c"], [0.55, "#0b6e6e"], [1, "#3fa39a"]]);
  hero.clipsContent = true;
  add(s, hero, { fillH: true });
  const mobileHeader = header("Mobile");
  add(hero, mobileHeader, { fillH: true });
  mobileHeader.fills = [];
  const body = stack("VERTICAL", { name: "Content", px: 16, gap: 20, pt: 16 });
  add(hero, body, { fillH: true });
  const h1 = await para(body, "Найдите путь, который вам по душе", "Heading/H1", "color/white");
  h1.fontSize = 40;
  await para(body, "Подбирайте направления, сравнивайте туры и бронируйте поездку за несколько шагов.", "Body/L", "color/on-dark-strong");
  const card = stack("VERTICAL", { name: "SearchForm", p: 16, gap: 16, bg: "color/white", radius: "radius/xl" });
  await card.setEffectStyleIdAsync(EFFECT["Shadow/Card"].id);
  add(body, card, { fillH: true });
  const chips = stack("HORIZONTAL", { name: "Chips", gap: 8 });
  add(card, chips, { fillH: true });
  chips.clipsContent = true;
  chips.appendChild(chip("Все туры", true));
  chips.appendChild(chip("Пляжный отдых", false));
  chips.appendChild(chip("Городской тур", false));
  for (const [l, v] of [["Куда", "Город или страна"], ["Даты", "дд.мм.гггг"], ["Путешественники", "2 взрослых"]]) add(card, input(l, v), { fillH: true });
  add(card, button("Найти туры", "Accent", "L"), { fillH: true });

  const pop = stack("VERTICAL", { name: "Popular", px: 16, pt: 64, gap: 16 });
  add(s, pop, { fillH: true });
  await para(pop, "Популярные направления", "Heading/H2", "color/ink");
  await para(pop, "Куда чаще всего отправляются наши путешественники", "Body/M", "color/muted");
  pop.appendChild(await text("Все направления →", "Button/Semibold", "color/brand-700"));
  for (const d of DESTINATIONS.slice(0, 4)) add(pop, destinationCard(d, 343, 260), { fillH: true });

  const why = stack("VERTICAL", { name: "Why", px: 16, pt: 64, gap: 16 });
  add(s, why, { fillH: true });
  await para(why, "Почему планировать поездку с Тропой удобно", "Heading/H2", "color/ink");
  const benefits = [
    ["Всё в одном месте", "Туры, отели и билеты собраны на одном сайте, не нужно переключаться между вкладками."],
    ["Понятное сравнение", "Цены, даты и условия показаны в одном виде, чтобы выбрать вариант без лишних шагов."],
    ["Бронирование без стресса", "Подтверждение сразу на экране и на почте, а изменить поездку можно из личного кабинета."],
  ];
  for (let i = 0; i < benefits.length; i++) {
    const b = stack("VERTICAL", { name: "Benefit", p: 24, gap: 8, bg: "color/white", radius: "radius/xl" });
    add(why, b, { fillH: true });
    b.appendChild(stepNumber(i + 1, "L"));
    await para(b, benefits[i][0], "Heading/H3", "color/ink");
    await para(b, benefits[i][1], "Body/M", "color/muted");
  }
  const ctaWrap = stack("VERTICAL", { name: "CTA", px: 16, pt: 64 });
  add(s, ctaWrap, { fillH: true });
  const cta = stack("VERTICAL", { name: "CTA card", p: 32, gap: 16, bg: "color/brand-900", radius: "radius/2xl" });
  add(ctaWrap, cta, { fillH: true });
  await para(cta, "Готовы выбрать следующую поездку?", "Heading/H2", "color/white");
  await para(cta, "Создайте аккаунт, сохраняйте понравившиеся туры и бронируйте в пару кликов.", "Body/L", "color/on-dark");
  cta.appendChild(button("Создать аккаунт", "Accent", "L"));
  add(s, await mobileFooter(), { fillH: true });
  return s;
}

async function screenCatalogMobile() {
  const s = screenFrame("Каталог — телефон 375", 375);
  const top = stack("VERTICAL", { name: "PageHero", bg: "color/brand-900", pb: 40 });
  add(s, top, { fillH: true });
  add(top, header("Mobile"), { fillH: true });
  const t = stack("VERTICAL", { name: "Title", px: 16, gap: 12, pt: 16 });
  add(top, t, { fillH: true });
  await para(t, "Туры", "Heading/H1", "color/white");
  await para(t, "Подобрано под ваш запрос", "Body/M", "color/on-dark");
  const body = stack("VERTICAL", { name: "Content", px: 16, pt: 24, gap: 20 });
  add(s, body, { fillH: true });
  const filters = stack("HORIZONTAL", { name: "Filters (collapsed)", px: 24, py: 18, bg: "color/white", radius: "radius/xl", justify: "SPACE_BETWEEN", align: "CENTER" });
  add(body, filters, { fillH: true });
  filters.appendChild(await text("Фильтры", "Heading/Card", "color/ink"));
  filters.appendChild(await text("Показать", "Label/M", "color/brand-700"));
  const meta = stack("HORIZONTAL", { name: "Meta", justify: "SPACE_BETWEEN", align: "CENTER" });
  add(body, meta, { fillH: true });
  meta.appendChild(await text("Найдено вариантов: 14", "Body/M", "color/muted"));
  meta.appendChild(await text("По популярности ▾", "Body/S", "color/ink"));
  for (const tour of TOURS.slice(0, 3)) add(body, tourCard(tour, "Vertical"), { fillH: true });
  add(s, await mobileFooter(), { fillH: true });
  return s;
}

async function screenTourDesktop() {
  const s = screenFrame("Страница тура — 1440", 1440);
  const top = stack("VERTICAL", { name: "Top", bg: "color/brand-900", align: "CENTER", pb: 120 });
  add(s, top, { fillH: true });
  top.appendChild(header("Solid"));
  const back = stack("HORIZONTAL", { name: "Back", width: 1200, px: 32 });
  top.appendChild(back);
  back.appendChild(await text("← Все туры", "Nav/Link", "color/on-dark"));
  const main = stack("VERTICAL", { name: "Main", width: 1200, px: 32, gap: 32, pb: 96 });
  add(s, main);
  s.counterAxisAlignItems = "CENTER";
  const banner = art("Стамбул", 1136, 380, 32);
  banner.name = "Banner";
  main.appendChild(banner);
  main.paddingTop = 0;
  const cols = stack("HORIZONTAL", { name: "Columns", gap: 32 });
  add(main, cols, { fillH: true });
  const article = stack("VERTICAL", { name: "Article", gap: 24 });
  add(cols, article, { grow: true });
  await para(article, "Городской тур", "Label/M", "color/brand-700");
  await para(article, "Стамбул: выходные на двоих", "Heading/H1", "color/ink");
  await para(article, "Стамбул, Турция   ·   4 ночи   ·   вылеты по четвергам   ·   Отель 4★ в районе Султанахмет", "Body/S", "color/muted");
  const about = stack("VERTICAL", { name: "About", p: 32, gap: 16, bg: "color/white", radius: "radius/xl" });
  add(article, about, { fillH: true });
  await para(about, "О туре", "Heading/H3", "color/ink");
  await para(about, "Короткое путешествие для двоих: живём в историческом центре, гуляем по главным достопримечательностям и оставляем время на базары и кофейни. Обзорная экскурсия по Старому городу уже включена.", "Body/M", "color/muted");
  const inc = stack("HORIZONTAL", { name: "Includes", gap: 8 });
  add(about, inc, { fillH: true });
  for (const it of ["перелёт", "завтраки", "отель 4★ в Султанахмете"]) {
    const p = stack("HORIZONTAL", { name: "Pill", px: 16, py: 8, bg: "color/brand-100", radius: "radius/full" });
    p.appendChild(await text(it, "Label/M", "color/brand-900"));
    inc.appendChild(p);
  }
  const prog = stack("VERTICAL", { name: "Program", p: 32, gap: 24, bg: "color/white", radius: "radius/xl" });
  add(article, prog, { fillH: true });
  await para(prog, "Программа", "Heading/H3", "color/ink");
  const days = [["Прилёт", "Трансфер в отель, вечерняя прогулка по площади Султанахмет."], ["Старый город", "Обзорная экскурсия с гидом: Айя-София, Голубая мечеть, Цистерна Базилика."], ["Босфор", "Паром на азиатский берег, район Кадыкёй и рынок."], ["Свободный день", "Покупки на Гранд-базаре или музей Топкапы — по желанию."], ["Вылет", "Завтрак и трансфер в аэропорт."]];
  for (let i = 0; i < days.length; i++) {
    const row = stack("HORIZONTAL", { name: `Day ${i + 1}`, gap: 16 });
    add(prog, row, { fillH: true });
    row.appendChild(stepNumber(i + 1, "M"));
    const col = stack("VERTICAL", { name: "Text", gap: 4 });
    add(row, col, { grow: true });
    await para(col, days[i][0], "Button/Semibold", "color/ink");
    await para(col, days[i][1], "Body/S", "color/muted");
  }
  const aside = stack("VERTICAL", { name: "Booking", p: 28, gap: 16, bg: "color/white", radius: "radius/xl", width: 380 });
  await aside.setEffectStyleIdAsync(EFFECT["Shadow/Soft"].id);
  cols.appendChild(aside);
  aside.appendChild(await text("Цена за взрослого", "Body/S", "color/muted"));
  aside.appendChild(await text("289 000 ₸", "Price/L", "color/ink"));
  add(aside, input("Дата вылета", "3 декабря 2026, чт", "Filled"), { fillH: true });
  const two = stack("HORIZONTAL", { name: "Travelers", gap: 12 });
  add(aside, two, { fillH: true });
  add(two, input("Взрослые", "2", "Filled"), { grow: true });
  add(two, input("Дети 2–11 лет", "0", "Filled"), { grow: true });
  const total = stack("HORIZONTAL", { name: "Total", justify: "SPACE_BETWEEN", align: "CENTER", pt: 16 });
  add(aside, total, { fillH: true });
  stroke(total, "color/divider", 1); total.strokeTopWeight = 1; total.strokeBottomWeight = 0; total.strokeLeftWeight = 0; total.strokeRightWeight = 0;
  total.appendChild(await text("Итого за 2 взрослых", "Body/S", "color/muted"));
  total.appendChild(await text("578 000 ₸", "Price/L", "color/ink"));
  add(aside, button("Забронировать", "Accent", "L"), { fillH: true });
  await para(aside, "Бесплатная отмена и смена дат — не позднее чем за 3 дня до вылета.", "Label/S", "color/muted");
  add(s, await footer(1200));
  return s;
}

async function screenAccountDesktop() {
  const s = screenFrame("Личный кабинет — 1440", 1440);
  s.counterAxisAlignItems = "CENTER";
  const top = stack("VERTICAL", { name: "PageHero", bg: "color/brand-900", align: "CENTER", pb: 40 });
  add(s, top, { fillH: true });
  top.appendChild(header("Solid"));
  const t = stack("VERTICAL", { name: "Title", width: 1200, px: 32, gap: 12 });
  top.appendChild(t);
  await para(t, "Здравствуйте, Айгерим", "Heading/H1", "color/white");
  await para(t, "aigerim@example.com", "Body/L", "color/on-dark");
  const tabs = stack("HORIZONTAL", { name: "Tabs", gap: 8, pt: 20 });
  t.appendChild(tabs);
  tabs.appendChild(button("Мои поездки", "Light", "M"));
  const fav = button("Избранное", "Soft", "M"); tabs.appendChild(fav);
  const prof = button("Профиль", "Soft", "M"); tabs.appendChild(prof);
  const main = stack("VERTICAL", { name: "Main", width: 1200, px: 32, pt: 40, pb: 80, gap: 20 });
  s.appendChild(main);
  await para(main, "Мои поездки", "Heading/H3", "color/ink");
  const item = stack("HORIZONTAL", { name: "BookingItem", p: 20, gap: 20, bg: "color/white", radius: "radius/xl" });
  add(main, item, { fillH: true });
  item.appendChild(art("Тбилиси", 200, 200, 16));
  const info = stack("VERTICAL", { name: "Info", gap: 12 });
  add(item, info, { grow: true });
  const code = stack("HORIZONTAL", { name: "Code", gap: 8, align: "CENTER" });
  info.appendChild(code);
  code.appendChild(await text("TR-59T6Y5", "Label/M", "color/ink"));
  const badge = stack("HORIZONTAL", { name: "Badge", px: 12, py: 4, bg: "color/brand-100", radius: "radius/full" });
  badge.appendChild(await text("оплачено", "Label/S", "color/brand-900"));
  code.appendChild(badge);
  info.appendChild(await text("Тбилиси и Кахетия", "Heading/Card", "color/ink"));
  info.appendChild(await text("4 декабря – 9 декабря 2026 · 2 взрослых", "Body/S", "color/muted"));
  info.appendChild(await text("478 000 ₸", "Price/M", "color/ink"));
  const actions = stack("HORIZONTAL", { name: "Actions", gap: 8 });
  info.appendChild(actions);
  actions.appendChild(button("Подробнее", "Soft", "M"));
  actions.appendChild(button("Изменить даты", "Outline", "M"));
  actions.appendChild(button("Отменить", "Outline", "M"));
  add(s, await footer(1200));
  return s;
}

async function screenDestinationsDesktop() {
  const s = screenFrame("Направления — 1440", 1440);
  s.counterAxisAlignItems = "CENTER";
  const top = stack("VERTICAL", { name: "PageHero", bg: "color/brand-900", align: "CENTER", pb: 56 });
  add(s, top, { fillH: true });
  top.appendChild(header("Solid"));
  const t = stack("VERTICAL", { name: "Title", width: 1200, px: 32, gap: 12 });
  top.appendChild(t);
  await para(t, "Направления", "Heading/H1", "color/white");
  await para(t, "8 направлений в 7 странах — от моря до гор", "Body/L", "color/on-dark");
  const grid = stack("VERTICAL", { name: "Grid", width: 1200, px: 32, pt: 48, pb: 80, gap: 24 });
  s.appendChild(grid);
  for (let r = 0; r < 2; r++) {
    const row = stack("HORIZONTAL", { name: `Row ${r + 1}`, gap: 24 });
    add(grid, row, { fillH: true });
    for (const d of DESTINATIONS.slice(r * 4, r * 4 + 4)) row.appendChild(destinationCard(d, 266, 320));
  }
  add(s, await footer(1200));
  return s;
}

async function buildScreens() {
  const page = figma.root.children.find((p) => p.name === SCREENS_PAGE) || (() => { const p = figma.createPage(); p.name = SCREENS_PAGE; return p; })();
  await figma.setCurrentPageAsync(page);
  const builders = [
    ["Главная — телефон 375", screenHomeMobile],
    ["Каталог — телефон 375", screenCatalogMobile],
    ["Страница тура — 1440", screenTourDesktop],
    ["Личный кабинет — 1440", screenAccountDesktop],
    ["Направления — 1440", screenDestinationsDesktop],
  ];
  const done = [];
  const skipped = [];
  let x = 0;
  for (const n of page.children) x = Math.max(x, n.x + n.width + 120);
  for (const [name, build] of builders) {
    // Экраны лежат на верхнем уровне страницы — ищем только среди них
    if (page.children.some((n) => n.type === "FRAME" && n.name === name)) { skipped.push(name); continue; }
    const frame = await atomic(page, build);
    frame.x = x; frame.y = 0;
    x += frame.width + 120;
    done.push(name);
  }
  const screens = page.children.filter((n) => builders.some(([name]) => n.name === name));
  if (screens.length) {
    figma.currentPage.selection = screens;
    figma.viewport.scrollAndZoomIntoView(screens);
  }
  return { done, skipped };
}

(async () => {
  try {
    await init();
    const comps = await buildComposites();
    const screens = await buildScreens();
    const msg = `Готово: компонентов ${Object.keys(comps).length}, экранов ${screens.done.length}` +
      (screens.skipped.length ? ` (пропущено уже существующих: ${screens.skipped.length})` : "");
    figma.closePlugin(msg);
  } catch (e) {
    figma.closePlugin(`Ошибка: ${e && e.message ? e.message : e}`);
  }
})();
