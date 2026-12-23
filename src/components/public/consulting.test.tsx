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
  expect(catalog.itemListElement).toHaveLength(6);
  services.forEach((service, i) => {
    const page = load(renderToStaticMarkup(<Consulting service={service} />));
    expect(page("h1").text()).toEqual(service.title);
    expect(page("[data-analytics-event=service_evidence_click]")).toHaveLength(2);
    expect(page("a[target=_blank][rel='noopener noreferrer']")).toHaveLength(2);
    const graph = JSON.parse(page("script").text())["@graph"];
    expect(graph[0]).toEqual(catalog.itemListElement[i].itemOffered);
    expect(graph[1]["@type"]).toBe("BreadcrumbList");
  });
});
