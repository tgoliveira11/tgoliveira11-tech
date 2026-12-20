import { load } from "cheerio";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { CASES, COMPETENCIES } from "@/modules/public/case-studies";
import { CaseCatalog, SelectedCases } from "./case-catalog";
import { CaseDetail } from "./case-detail";

it("keeps the six legacy anchors and a direct route for each case", () => {
  const $ = load(renderToStaticMarkup(<CaseCatalog />));
  expect($("li")).toHaveLength(6);
  expect($("button").toArray().map(el => $(el).text())).toEqual(["All", ...COMPETENCIES]);
  for (const skill of COMPETENCIES) expect(CASES.some(item => item.skills.includes(skill))).toBe(true);
  for (const item of CASES) {
    const card = $("#" + item.id);
    expect(card.text()).toContain(item.ownership);
    expect(card.text()).toContain(item.impact);
    expect(card.find("a").attr("href")).toBe("/projects/" + item.id);
  }
});

it("selects four case studies in executive reading order", () => {
  const $ = load(renderToStaticMarkup(<SelectedCases />));
  expect($("li").toArray().map(el => el.attribs.id)).toEqual([
    "enterprise-ai", "gol-aircraft-maintenance", "b2b-mobility", "gol-multi-cloud",
  ]);
});

it.each(CASES)("shows the interview narrative and catalog return for $id", item => {
  const $ = load(renderToStaticMarkup(<CaseDetail item={item} />));
  expect($("article h1").text()).toBe(item.title);
  expect($("article h2")).toHaveLength(9);
  expect($("figure li")).toHaveLength(3);
  expect($("header").text()).toContain(item.period);
  expect($("header").text()).toContain(item.role);
  expect($("a").last().attr("href")).toBe("/projects#" + item.id);
});
