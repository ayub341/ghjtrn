import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addDays, calcTotal, canModifyBooking, firstDepartureFrom, generateBookingCode, isValidDeparture, upcomingDepartures,
} from "../../src/lib/booking-rules";

test("цена: дети считаются по 70 %", () => {
  assert.equal(calcTotal(100_000, 2, 0), 200_000);
  assert.equal(calcTotal(100_000, 2, 1), 270_000);
  assert.equal(calcTotal(289_000, 1, 2), 289_000 + 404_600);
});

test("addDays переходит через месяц и год", () => {
  assert.equal(addDays("2026-12-30", 4), "2027-01-03");
  assert.equal(addDays("2027-02-27", 2), "2027-03-01");
});

test("вылеты: нужный день недели, не раньше чем через 3 дня, шаг неделя", () => {
  // 2026-11-30 — понедельник; ближайший четверг не раньше 3 декабря
  const dates = upcomingDepartures(4, "2026-11-30", 3);
  assert.deepEqual(dates, ["2026-12-03", "2026-12-10", "2026-12-17"]);
  // Понедельник: сегодня понедельник, но +3 дня → следующий понедельник
  assert.equal(upcomingDepartures(1, "2026-11-30", 1)[0], "2026-12-07");
});

test("ближайший вылет от выбранной даты", () => {
  assert.equal(firstDepartureFrom(6, "2026-12-20", "2026-11-30"), "2026-12-26");
  assert.equal(firstDepartureFrom(6, "2026-11-01", "2026-11-30"), "2026-12-05"); // прошлая дата → от сегодня
});

test("проверка даты вылета", () => {
  assert.equal(isValidDeparture(4, "2026-12-03", "2026-11-30"), true);
  assert.equal(isValidDeparture(4, "2026-12-04", "2026-11-30"), false); // пятница
  assert.equal(isValidDeparture(1, "2026-11-30", "2026-11-30"), false); // слишком рано
  assert.equal(isValidDeparture(4, "не дата", "2026-11-30"), false);
});

test("номер брони: формат TR-XXXXXX без похожих символов", () => {
  for (let i = 0; i < 200; i++) assert.match(generateBookingCode(), /^TR-[A-HJ-NP-Z2-9]{6}$/);
});

test("менять бронь можно не позже чем за 3 дня", () => {
  assert.equal(canModifyBooking("2026-12-03", "confirmed", "2026-11-30"), true);
  assert.equal(canModifyBooking("2026-12-02", "confirmed", "2026-11-30"), false);
  assert.equal(canModifyBooking("2026-12-20", "cancelled", "2026-11-30"), false);
});
