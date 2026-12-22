import { catalogWrite } from "@/modules/public/catalog-writer";
import { guardedRedirects } from "./redirect-index";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db/get-db";
import { redirects } from "./redirects.schema";
import type { NewRedirect, Redirect } from "./redirects.types";

export async function insertRedirect(values: NewRedirect): Promise<Redirect> {
  const write = (client: Pick<typeof db,"insert">) => client.insert(redirects).values(values).returning();
  const [row] = await guardedRedirects() ? await catalogWrite(write) : await write(db);
  return row;
}

export async function findRedirectBySourcePath(sourcePath: string): Promise<Redirect | undefined> {
  const [row] = await db
    .select()
    .from(redirects)
    .where(eq(redirects.sourcePath, sourcePath))
    .limit(1);
  return row;
}

export async function listRedirects(): Promise<Redirect[]> {
  return db.select().from(redirects).orderBy(asc(redirects.sourcePath));
}

export async function deleteRedirectById(id: string): Promise<boolean> {
  const write = (client: Pick<typeof db,"delete">) => client
    .delete(redirects)
    .where(eq(redirects.id, id))
    .returning({ id: redirects.id });
  const result = await guardedRedirects() ? await catalogWrite(write) : await write(db);
  return result.length > 0;
}
