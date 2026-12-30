import { useState } from "react";
import { Data, api, Product, Category } from "./model";
export default function Admin({ data }: { data: Data }) {
  const [table, T] = useState<"categories" | "products" | "orders">("products"),
    [edit, S] = useState<Partial<Product & Category>>();
  async function send(body: object) {
    try {
      await api(body);
      location.reload();
    } catch (e) {
      alert(e);
    }
  }
  if (!data.admin)
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send({
            action: "login",
            password: new FormData(e.currentTarget).get("password"),
          });
        }}
      >
        <h2>Store administration</h2>
        <input type="password" name="password" required />
        <button className="btn">Sign in</button>
      </form>
    );
  return (
    <>
      <h2>Store administration</h2>
      <div className="actions flex-wrap">
        {(["products", "categories", "orders"] as const).map((k) => (
          <button
            key={k}
            className="btn"
            onClick={() => {
              T(k);
              S(undefined);
            }}
          >
            {k}
          </button>
        ))}
        <button onClick={() => send({ action: "logout" })}>Sign out</button>
      </div>
      {table === "orders" ? (
        data.orders.length ? (
          data.orders.map((o) => (
            <article key={o.id}>
              {o.id} · {o.customer_name} · {o.customer_phone} · ₹{o.total}
              {o.items.map((p) => (
                <p key={p.id}>
                  {p.name} {p.weight} × {p.quantity}
                </p>
              ))}
              <select
                value={o.order_status}
                onChange={(e) =>
                  send({ table, id: o.id, status: e.target.value })
                }
              >
                {[
                  "Pending",
                  "Confirmed",
                  "Ready",
                  "Collected",
                  "Cancelled",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </article>
          ))
        ) : (
          "No orders yet"
        )
      ) : edit ? (
        <form
          className="summary"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget),
              value: any = Object.fromEntries(f);
            const file = value.file as File;
            delete value.file;
            value.image_url = edit.image_url;
            if (file.size) {
              if (file.size > 2000000) return alert("Maximum 2 MB");
              value.image_url = await new Promise((resolve) => {
                const r = new FileReader();
                r.onload = () => resolve(r.result);
                r.readAsDataURL(file);
              });
            }
            if (table === "products") {
              for (const k of [
                "mrp",
                "selling_price",
                "category_id",
                "stock_quantity",
              ])
                value[k] = Number(value[k]);
              for (const k of ["is_available", "is_featured"])
                value[k] = f.has(k);
            }
            send({ table, value, id: edit.id });
          }}
        >
          {(
            [
              "name",
              "description",
              ...(table === "products"
                ? [
                    "brand",
                    "subcategory",
                    "weight",
                    "mrp",
                    "selling_price",
                    "stock_quantity",
                  ]
                : []),
            ] as (keyof Product)[]
          ).map((k) => (
            <label key={k}>
              {k.replaceAll("_", " ")}
              <input
                required
                name={k}
                type={
                  ["mrp", "selling_price", "stock_quantity"].includes(k)
                    ? "number"
                    : "text"
                }
                defaultValue={String(edit[k] ?? "")}
              />
            </label>
          ))}
          {table === "products" && (
            <>
              <select name="category_id" defaultValue={edit.category_id}>
                {data.categories.map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {(["is_available", "is_featured"] as const).map((k) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    defaultChecked={edit[k] ?? k === "is_available"}
                    name={k}
                  />
                  {k}
                </label>
              ))}
              Discount is calculated from MRP and selling price.
            </>
          )}
          <input
            type="file"
            name="file"
            required={!edit.id}
            accept="image/png,image/jpeg,image/webp"
          />
          <button className="btn">Save</button>
          <button type="button" onClick={() => S(undefined)}>
            Cancel
          </button>
        </form>
      ) : (
        <>
          <button className="btn my-5" onClick={() => S({})}>
            Add new
          </button>
          {data[table].map((x) => (
            <article className="line" key={x.id}>
              <img src={x.image_url} alt="" />
              <span className="grow">
                {"brand" in x ? x.brand + " ₹" + x.selling_price + " · " : ""}
                {x.name}
              </span>
              <button
                onClick={() => {
                  S(x);
                  scrollTo(0, 0);
                }}
              >
                Edit
              </button>
              {table === "products" && (
                <button
                  onClick={() =>
                    confirm("Delete " + x.name + "?") &&
                    send({ table, id: x.id, action: "delete" })
                  }
                >
                  Delete
                </button>
              )}
            </article>
          ))}
        </>
      )}
    </>
  );
}
