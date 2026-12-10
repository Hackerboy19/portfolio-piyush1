import { createServerFn } from "@tanstack/react-start";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import {
  defaultSiteContent,
  mergeSiteContent,
  siteContentKeys,
  type JsonValue,
  type SiteContentKey,
  type SiteContentMap,
} from "@/config/site-content";

const contentKeySchema = z.enum(siteContentKeys);
const JsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(JsonValueSchema),
    z.record(z.string(), JsonValueSchema),
  ]),
);
const contentPayloadSchema = z.record(z.string(), JsonValueSchema);

function createPublicClient(url: string, key: string) {
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        headers.set("apikey", key);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        return fetch(input, { ...init, headers });
      },
    },
  });
}

function mapContentRows(
  rows: Array<{ content_key: string; payload: Database["public"]["Tables"]["site_content"]["Row"]["payload"] }>,
): SiteContentMap {
  const content = { ...defaultSiteContent };
  for (const row of rows) {
    if ((siteContentKeys as readonly string[]).includes(row.content_key)) {
      const key = row.content_key as SiteContentKey;
      content[key] = mergeSiteContent(key, row.payload as JsonValue);
    }
  }
  return content;
}

async function assertAdmin(supabase: SupabaseClient<Database>, userId: string) {
  const { data: isAdmin, error } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  if (error) throw new Response("Could not verify editor access.", { status: 500 });
  if (!isAdmin) throw new Response("This account cannot edit the portfolio.", { status: 403 });
}

export const getPublicContent = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ key: contentKeySchema }).parse(input))
  .handler(async ({ data }) => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) return defaultSiteContent[data.key];

    const { data: row, error } = await createPublicClient(url, key)
      .from("site_content")
      .select("payload")
      .eq("content_key", data.key)
      .maybeSingle();
    if (error || !row) return defaultSiteContent[data.key];
    return mergeSiteContent(data.key, row.payload as JsonValue);
  });

export const getAdminContent = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const [contentResult, profileResult] = await Promise.all([
      context.supabase.from("site_content").select("content_key, payload"),
      context.supabase
        .from("profiles")
        .select("user_id, username, display_name, avatar_url, preferences")
        .eq("user_id", context.userId)
        .maybeSingle(),
    ]);
    if (contentResult.error || profileResult.error) {
      throw new Response("Could not load the editor data.", { status: 500 });
    }
    return {
      content: mapContentRows(contentResult.data ?? []),
      profile: profileResult.data,
    };
  });

export const saveSiteContent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        key: contentKeySchema,
        payload: contentPayloadSchema,
      })
      .parse(input),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("site_content").upsert({
      content_key: data.key,
      payload: data.payload,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Response("Could not save this section.", { status: 500 });
    return { ok: true as const };
  });

const ProfileSchema = z.object({
  username: z.string().max(80).nullable(),
  display_name: z.string().max(120).nullable(),
  avatar_url: z.union([z.string().url(), z.literal("")]).nullable(),
  preferences: z.record(z.string(), JsonValueSchema),
});

export const saveAdminProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => ProfileSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase
      .from("profiles")
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq("user_id", context.userId);
    if (error) throw new Response("Could not save the private profile.", { status: 500 });
    return { ok: true as const };
  });