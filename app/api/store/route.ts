import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { randomUUID, createHmac } from "crypto";
import fs from "fs";
import seed from "../../../seed.json";
import type { Data } from "../../model";
const {
  ADMIN_PASSWORD: password,
  SUPABASE_URL: rawUrl,
  SUPABASE_SERVICE_ROLE_KEY: rawKey,
} = process.env;
const clean = (value?: string) =>
  (value || "")
    .trim()
    .replace(/^(['"])(.*)\1$/, "$2")
    .trim();
const key = clean(rawKey);
const url = clean(rawUrl).replace(/\/rest\/v1\/?$/i, "");
const validUrl =
  /^https:\/\/[a-z0-9.-]+\/?$/i.test(url) ||
  /^http:\/\/(localhost|127\.0\.1):\d+\/?$/.test(url);
const db =
  validUrl && key
    ? createClient(url, key, { auth: { persistSession: false } })
    : null;
const token = (exp: string) =>
  createHmac("sha256", password || "")
    .update("bkd:" + exp)
    .digest("hex");
function fail(message = "Invalid request"): never {
  throw Error(message);
}
async function request(req: NextRequest) {
  const [exp, sig] = req.cookies.get("bkd")?.value.split(".") || [];
  const admin = !!password && Number(exp) > Date.now() && sig === token(exp);
  const b = req.method === "POST" ? await req.json() : {};
  if (b.action === "login" || b.action === "logout") {
    const login = b.action === "login";
    if (login && (!password || password !== b.password))
      fail("Access denied. Check ADMIN_PASSWORD.");
    const res = NextResponse.json({ ok: true }),
      end = String(Date.now() + 28800000);
    res.cookies.set("bkd", end + "." + token(end), {
      httpOnly: true,
      sameSite: "strict",
      secure: req.nextUrl.protocol === "https:",
      maxAge: login ? 28800 : 0,
      path: "/",
    });
    return res;
  }
  if (!db && (url || key || process.env.VERCEL))
    fail(
      !url
        ? "BKD-URL-MISSING"
        : !validUrl
          ? "BKD-URL-FORMAT"
          : "BKD-KEY-MISSING",
    );
  const file = "local.json";
  const data: Data = db
    ? { products: [], categories: [], orders: [], admin }
    : fs.existsSync(file)
      ? JSON.parse(fs.readFileSync(file, "utf8"))
      : { ...structuredClone(seed), orders: [], admin: false };
  if (db)
    for (const table of ["categories", "products", "orders"] as const) {
      if (table === "orders" && !admin) continue;
      for (let start = 0; ; start += 500) {
        const {
          data: rows,
          error,
          status,
        } = await db
          .from(table)
          .select()
          .order("id")
          .range(start, start + 499);
        if (error) {
          const code = /^(PGRST[0-9]{3}|[0-9]{2}[A-Z0-9]{3})$/.test(error.code)
            ? error.code
            : "UNKNOWN";
          const reason =
            code === "42501"
              ? "PERMISSION"
              : status === 401
                ? "AUTH"
                : status === 403
                  ? "FORBIDDEN"
                  : status === 404
                    ? "NOT-FOUND"
                    : status === 0
                      ? "NETWORK"
                      : "QUERY";
          const diagnostic = ["BKD", table, status, reason, code].join("-");
          console.error(diagnostic);
          fail("Store unavailable. " + diagnostic);
        }
        data[table].push(...(rows as never[]));
        if (rows.length < 500) break;
      }
    }
  if (req.method === "GET")
    return { ...data, admin, orders: admin ? data.orders : [] };
  let result: object = { ok: true };
  if (b.action === "order") {
    const items = data.products
      .filter((p) => b.cart[p.id])
      .map((p) => {
        const quantity = b.cart[p.id];
        if (
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          quantity > p.stock_quantity ||
          !p.is_available ||
          b.prices[p.id] !== p.selling_price
        )
          fail("Price or stock changed. Refresh and review your cart.");
        return { ...p, quantity };
      });
    if (
      !items.length ||
      items.length !== Object.keys(b.cart).length ||
      !/^\d{10}$/.test(b.phone) ||
      !b.name?.trim() ||
      b.name.length > 80
    )
      fail("Check your details and cart");
    const total = items.reduce((a, p) => a + p.selling_price * p.quantity, 0);
    const order = {
      id: randomUUID(),
      customer_name: b.name,
      customer_phone: b.phone,
      items,
      total,
      subtotal: total,
      order_status: "Pending",
      order_type: "Store pickup",
    };
    if (db) {
      const { error } = await db.rpc("place_order", { payload: order });
      if (error) fail("Could not save order");
    } else data.orders.unshift(order);
    result = order;
  } else {
    if (!admin) fail("Please sign in");
    const { table, id } = b;
    if (table === "orders") {
      if (
        !["Pending", "Confirmed", "Ready", "Collected", "Cancelled"].includes(
          b.status,
        )
      )
        fail();
      if (db) {
        if (
          (
            await db
              .from("orders")
              .update({ order_status: b.status })
              .eq("id", id)
          ).error
        )
          fail();
      } else data.orders.find((o) => o.id === id)!.order_status = b.status;
    } else {
      if (table !== "products" && table !== "categories") fail();
      const rows: any[] = data[table as "products" | "categories"];
      if (b.action === "delete" && table === "products") {
        if (db) {
          if ((await db.from(table).delete().eq("id", id)).error) fail();
        } else {
          const index = rows.findIndex((r) => r.id === id);
          if (index < 0) fail();
          rows.splice(index, 1);
        }
      } else {
        const v = b.value;
        if (!v.name.trim() || !v.image_url) fail();
        if (
          table === "products" &&
          (!(v.mrp >= v.selling_price && v.selling_price > 0) ||
            !Number.isInteger(v.stock_quantity) ||
            v.stock_quantity < 0 ||
            !data.categories.some((c) => c.id === v.category_id))
        )
          fail("Check pricing, category and stock");
        if (v.image_url.startsWith("data:")) {
          const match = v.image_url.match(
            /^data:image\/(png|jpeg|webp);base64,(.+)$/,
          );
          if (!match) fail();
          const path = randomUUID() + "." + match[1],
            bytes = Buffer.from(match[2], "base64");
          if (db) {
            const bucket = db.storage.from("products");
            if (
              (
                await bucket.upload(path, bytes, {
                  contentType: "image/" + match[1],
                })
              ).error
            )
              fail("Upload failed");
            v.image_url = bucket.getPublicUrl(path).data.publicUrl;
          } else {
            fs.mkdirSync("public/uploads", { recursive: true });
            fs.writeFileSync("public/uploads/" + path, bytes);
            v.image_url = "/uploads/" + path;
          }
        }
        if (table === "products" && !id)
          v.slug =
            v.name.toLowerCase().replace(/\W+/g, "-") + "-" + randomUUID();
        if (db) {
          const { error } = await (id
            ? db.from(table).update(v).eq("id", id)
            : db.from(table).insert(v));
          if (error) fail("Save failed");
        } else if (id)
          Object.assign(
            rows.find((r) => r.id === id),
            v,
          );
        else rows.push({ ...v, id: Date.now() });
      }
    }
  }
  if (!db) {
    fs.writeFileSync(file + ".tmp", JSON.stringify(data));
    fs.renameSync(file + ".tmp", file);
  }
  return result;
}
async function handle(req: NextRequest) {
  try {
    const r = await request(req);
    return r instanceof Response
      ? r
      : NextResponse.json(r, {
          headers: { "Cache-Control": "private,no-store" },
        });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Request failed" },
      { status: 400 },
    );
  }
}
export { handle as GET, handle as POST };
