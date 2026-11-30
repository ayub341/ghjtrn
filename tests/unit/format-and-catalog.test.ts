import { test } from "node:test";
import assert from "node:assert/strict";
import { formatPrice, plural, travelersLabel, nightsLabel, formatDateRange } from "../../src/lib/format";
import { parseFilters } from "../../src/lib/catalog";
import { bookingSchema, registerSchema, fieldErrors } from "../../src/lib/validation";

test("склонения", () => {
  assert.equal(nightsLabel(1), "1 ночь");
  assert.equal(nightsLabel(4), "4 ночи");
  assert.equal(nightsLabel(11), "11 ночей");
  assert.equal(nightsLabel(21), "21 ночь");
  assert.equal(plural(14, ["вариант", "варианта", "вариантов"]), "вариантов");
  assert.equal(travelersLabel(2, 1), "2 взрослых, 1 ребёнок");
  assert.equal(travelersLabel(1), "1 взрослый");
});

test("цена и даты по-русски", () => {
  assert.equal(formatPrice(289000).replace(/\s/g, " "), "289 000 ₸");
  assert.equal(formatDateRange("2026-12-03", "2026-12-07"), "3 декабря – 7 декабря 2026");
});

test("разбор фильтров: мусор отбрасывается", () => {
  const f = parseFilters({ type: ["beach", "hack"], max: "300 000", duration: "week", sort: "drop table", adults: "99" });
  assert.deepEqual(f.types, ["beach"]);
  assert.equal(f.maxPrice, 300000);
  assert.equal(f.duration, "week");
  assert.equal(f.sort, "popular");
  assert.equal(f.adults, 6);
  assert.equal(parseFilters({ max: "-5", date: "2026-13-xx" }).maxPrice, null);
});

test("регистрация: пароли должны совпадать и нужно согласие", () => {
  const r = registerSchema.safeParse({ name: "Аня", email: "a@b.kz", password: "12345678", confirm: "123", });
  assert.equal(r.success, false);
  const errors = fieldErrors(r.error!);
  assert.equal(errors.confirm, "Пароли не совпадают");
  assert.equal(errors.terms, "Нужно принять условия использования");
});

test("бронь: телефон и количество путешественников проверяются", () => {
  const base = { tour: "x", date: "2026-12-03", adults: "2", children: "0", name: "Аня", phone: "+7 700 123 45 67", email: "a@b.kz", payment: "now", agree: "on" };
  assert.equal(bookingSchema.safeParse(base).success, true);
  const bad = bookingSchema.safeParse({ ...base, phone: "abc", adults: "9" });
  assert.equal(bad.success, false);
  const e = fieldErrors(bad.error!);
  assert.ok(e.phone && e.adults);
});
