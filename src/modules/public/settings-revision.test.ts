import { afterEach, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { readRevision, readSharedSettings } from "./settings-revision";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@vercel/blob", () => ({ get }));
vi.mock("./settings-store", () => ({ privateCredentials: () => ({token:"fixture"}) }));
const namespace = randomUUID();
const record = {schema:1, namespace, state:"ready", id:randomUUID(),
  fields:{blogTitle:null,blogDescription:null,postsPerPage:null,defaultSeoImage:null,baseUrl:"https://fixture.example",analyticsEnabled:"false",rssEnabled:"false"}};
afterEach(() => { vi.unstubAllEnvs(); vi.resetAllMocks(); });

it("accepts only the current namespace, schema and public fields", () => {
  expect(readRevision(JSON.stringify(record),namespace).get("analyticsEnabled")).toBe("false");
  for (const change of [{namespace:randomUUID()}, {state:"pending"}, {schema:2},
    {fields:{...record.fields,analyticsEnabled:undefined}}, {fields:{...record.fields,account:"private"}}, {fields:{baseUrl:"javascript:alert(1)"}}, {id:undefined}]) {
    expect(() => readRevision(JSON.stringify({...record,...change}),namespace)).toThrow();
  }
});

it("keeps preview and unconfigured readers away from the private store",async () => {
  vi.stubEnv("READER_SETTINGS_STORE","private");
  vi.stubEnv("VERCEL_ENV","preview");
  expect(await readSharedSettings(namespace)).toBeNull();
  expect(get).not.toHaveBeenCalled();
});

it("reads the private origin afresh and falls back on outage, transition or invalid data",async () => {
  vi.stubEnv("READER_SETTINGS_STORE","private");
  vi.stubEnv("VERCEL_ENV","production");
  const origin = "https://fixture.private.blob.vercel-storage.com";
  vi.stubEnv("READER_SETTINGS_ORIGIN",origin);
  const response = (obj:unknown,url=origin) => ({
    stream:new Response(JSON.stringify(obj)).body,
    blob:{size:200,url:url+"/reader-settings/"+namespace+".json"},
  });
  get.mockResolvedValueOnce(response(record)).mockResolvedValueOnce(response({...record,state:"pending"}))
    .mockResolvedValueOnce(response(record,"https://other.example"))
    .mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(null);
  expect((await readSharedSettings(namespace))?.get("rssEnabled")).toBe("false");
  expect(get).toHaveBeenCalledWith("reader-settings/"+namespace+".json",expect.objectContaining({
    access:"private",useCache:false,token:"fixture",
  }));
  for (let n=0;n<4;n++) expect(await readSharedSettings(namespace)).toBeNull();
  expect(get).toHaveBeenCalledTimes(5);
});
