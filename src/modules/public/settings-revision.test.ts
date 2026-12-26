import { afterEach, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { matchesObjectUrl, readRevision, readSharedSettings } from "./settings-revision";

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

it("accepts Blob store host casing without relaxing the exact object binding", () => {
  const url = "https://store1.private.blob.vercel-storage.com/reader-settings/Ab.json";
  expect(matchesObjectUrl(url.replace("store1", "StOrE1"), url)).toBe(true);
  for (const wrong of [undefined, url.replace("Ab", "ab"), url.replace("store1", "store2"),
    url.replace("https:", "http:"), url + "?version=old", url + "#old", url.replace("store1", "x@store1")]) {
    expect(matchesObjectUrl(wrong, url)).toBe(false);
  }
});

function privateSettings() {
  for (const [key,value] of Object.entries({
    READER_SETTINGS_STORE: "private", READER_CATALOG: "true", READER_CATALOG_READS: "true",
    READER_EDITORIAL_SETTINGS: "true", READER_CATALOG_RETRY: "true", VERCEL_ENV: "production",
    READER_SETTINGS_NAMESPACE: namespace, READER_PRIVATE_READ_WRITE_TOKEN: "synthetic",
    READER_SETTINGS_ORIGIN: "https://fixture.private.blob.vercel-storage.com",
  })) vi.stubEnv(key,value);
  const transport = vi.fn();
  vi.stubGlobal("fetch", transport);
  return transport;
}

afterEach(() => vi.unstubAllGlobals());

it("uses the new independent settings revision after a transient error and rejects withdrawal", async () => {
  const transport = privateSettings();
  const next = {...record,id:randomUUID(),fields:{...record.fields,blogTitle:"New revision"}};
  transport.mockResolvedValueOnce(Response.json(record))
    .mockResolvedValueOnce(new Response(null,{status:503})).mockResolvedValueOnce(Response.json(next))
    .mockResolvedValueOnce(new Response(null,{status:503})).mockResolvedValueOnce(Response.json({...next,state:"pending"}));
  expect((await readSharedSettings(namespace))?.get("blogTitle")).toBe(record.fields.blogTitle ?? undefined);
  expect((await readSharedSettings(namespace))?.get("blogTitle")).toBe("New revision");
  expect(await readSharedSettings(namespace)).toBeNull();
  expect(transport).toHaveBeenCalledTimes(5);
  expect(transport.mock.calls[1][0]).toBe("https://fixture.private.blob.vercel-storage.com/reader-settings/"+namespace+".json?cache=0");
});

it("rejects invalid independent revisions without retry and propagates cancellation", async () => {
  const transport = privateSettings();
  const changes = [{namespace:randomUUID()}, {state:"pending"}, {schema:2}, {id:"invalid"},
    {fields:{...record.fields,private:true}}];
  for (const change of changes) {
    transport.mockResolvedValueOnce(Response.json({...record,...change}));
    expect(await readSharedSettings(namespace)).toBeNull();
  }
  expect(transport).toHaveBeenCalledTimes(changes.length);
  const controller = new AbortController();
  transport.mockImplementationOnce(() => {
    controller.abort();
    return new Response(null,{status:503});
  });
  await expect(readSharedSettings(namespace,controller.signal)).rejects.toMatchObject({name:"AbortError"});
  expect(transport).toHaveBeenCalledTimes(changes.length+1);
});
