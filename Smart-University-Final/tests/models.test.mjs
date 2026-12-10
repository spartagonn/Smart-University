import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import {
  demoPrograms,
  UniversityProgram,
  calculateAverage,
  isValidGrade,
  isRole,
  findProgram
} from "../dist/models.js";

test("The application contains the required 12 education programs", () => {
  const source = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
  const matches = source.match(/\{ id: \d+, name: "/g) || [];
  assert.equal(matches.length, 12);
  assert.equal(demoPrograms.length, 2);
});

test("UniversityProgram formats its summary and annual price", () => {
  const item = new UniversityProgram(1, "Тест", "IT", 100000, "Описание");
  assert.equal(item.getSummary(), "Тест — IT");
  assert.equal(item.getAnnualPrice(), 100000);
});

test("Grade validation accepts 0..100 and rejects out-of-range values", () => {
  assert.equal(isValidGrade(0), true);
  assert.equal(isValidGrade(100), true);
  assert.equal(isValidGrade(101), false);
  assert.equal(isValidGrade(Number.NaN), false);
});

test("Average grade calculation works for typed Grade objects", () => {
  const rows = [
    { id: 1, studentId: "s1", teacherId: "t1", scheduleId: 4, subject: "Math", score: 80, comment: "" },
    { id: 2, studentId: "s1", teacherId: "t1", scheduleId: 5, subject: "Math", score: 100, comment: "" }
  ];
  assert.equal(calculateAverage(rows), 90);
  assert.equal(calculateAverage([]), 0);
});

test("Role guard and program lookup return expected values", () => {
  assert.equal(isRole("admin"), true);
  assert.equal(isRole("root"), false);
  assert.equal(findProgram(demoPrograms, 2)?.name, "Программная инженерия");
  assert.equal(findProgram(demoPrograms, 99), undefined);
});


test("All project routes and their local scripts exist", () => {
  const root = new URL("../", import.meta.url);
  const htmlFiles = readdirSync(root).filter((name) => name.endsWith(".html"));
  assert.ok(htmlFiles.length >= 7, `Expected at least 7 HTML routes, found ${htmlFiles.length}`);
  for (const page of htmlFiles) {
    const html = readFileSync(new URL(page, root), "utf8");
    for (const match of html.matchAll(/<script[^>]+src=["']([^"']+)["']/g)) {
      const src = match[1];
      if (/^https?:\/\//.test(src) || src.startsWith("//")) continue;
      assert.ok(existsSync(new URL(src, root)), `${page} references missing script ${src}`);
    }
    for (const match of html.matchAll(/<link[^>]+href=["']([^"']+)["']/g)) {
      const href = match[1];
      if (/^https?:\/\//.test(href) || href.startsWith("//")) continue;
      assert.ok(existsSync(new URL(href, root)), `${page} references missing stylesheet ${href}`);
    }
  }
});

test("Role-based pages are included", () => {
  const root = new URL("../", import.meta.url);
  for (const page of ["admin.html", "teacher.html", "grades.html", "dashboard.html", "login.html", "schedule.html"]) {
    assert.ok(existsSync(new URL(page, root)), `Missing ${page}`);
  }
});
