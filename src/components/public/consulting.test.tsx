import { load } from "cheerio";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { consultingPaths, services, serviceCatalog } from "@/modules/public/consulting";
import { Consulting } from "./consulting";

it("keeps service discovery, navigation, analytics and evidence aligned", () => {
  const index = load(renderToStaticMarkup(<Consulting />));
  const paths = services.map(service => "/consulting/" + service.slug);
  expect(consultingPaths).toEqual(["/consulting", ...paths]);
  expect(index("article a").toArray().map(node => index(node).attr("href"))).toEqual(paths);
  const catalog = serviceCatalog();
  expect(catalog.itemListElement).toHaveLength(13);
  expect(new Set(paths).size).toBe(13);
  expect(index("#services section").toArray().map(node => index(node).find("article").length)).toEqual([5, 4, 4]);
  services.forEach((service, i) => {
    const page = load(renderToStaticMarkup(<Consulting service={service} />));
    for (const text of [service.fit, service.firstStep, service.success, service.engagement]) {
      expect(page.root().text()).toContain(text);
    }
    expect(page("h1").text()).toEqual(service.title);
    expect(page("[data-analytics-event=service_evidence_click]")).toHaveLength(2);
    for (const view of [index, page]) {
      const contact = view("a[target=_blank][rel='noopener noreferrer']");
      expect(contact).toHaveLength(1);
      expect(contact.attr("href")).toBe("https://www.linkedin.com/in/tgoliveira");
      expect(view("a[href*='calendar.app.google']")).toHaveLength(0);
    }
    const graph = JSON.parse(page("script").text())["@graph"];
    expect(graph[0]).toEqual(catalog.itemListElement[i].itemOffered);
    expect(graph[1]["@type"]).toBe("BreadcrumbList");
  });
});
