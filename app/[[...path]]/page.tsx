"use client";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useState, useEffect, createContext, useContext } from "react";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import {
  ShoppingCart,
  Search,
  Menu,
  ArrowRight,
  Leaf,
  Store,
  ShieldCheck,
  BadgePercent,
  MessageCircle,
  Trash2,
  ChevronRight,
  ChevronLeft,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { api, discount, Product, Data, Cart, Order } from "../model";
import Admin from "../Admin";
const Scene = dynamic(() => import("../Scene"), { ssr: false });
const Context = createContext<StoreState>(null!);
type StoreState = {
  data: Data;
  cart: Cart;
  change: (p: Product, q: number) => void;
};
const nav = ["Home", "Shop", "Categories", "About Us", "Contact Us"];
const routes = ["/", "/shop", "/categories", "/about", "/contact"];
const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
function Logo() {
  return (
    <Link className="logo" href="/">
      <img src="/bkd.svg" alt="BKD Store" />
    </Link>
  );
}
function Loading({ page }: { page: string }) {
  return (
    <main aria-label="Loading">
      {page === "/" && <div className="shine h-[480px]" />}
      {page.startsWith("/product") ? (
        <div className="detail">
          <div className="shine h-96" />
          <div>
            {[80, 30, 45, 55].map((n) => (
              <div key={n} className="shine mb-4" style={{ height: n }} />
            ))}
          </div>
        </div>
      ) : page === "/cart" ? (
        [1, 2, 3].map((n) => <div key={n} className="shine mb-4 h-28" />)
      ) : (
        <>
          <div className="shine h-10 w-56 my-8" />
          <div className="gridP">
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i}>
                <div className="shine h-44" />
                <div className="shine h-5 my-3" />
                <div className="shine h-5 w-20" />
                <div className="shine h-10 mt-4" />
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
function Buy({ p }: { p: Product }) {
  const { cart, change } = useContext(Context),
    q = cart[p.id] || 0;
  return (
    <div className="buy">
      <strong>
        ₹{p.selling_price} <s>₹{p.mrp}</s>
      </strong>
      {q ? (
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          className="qty"
        >
          <button aria-label="Decrease" onClick={() => change(p, q - 1)}>
            −
          </button>
          {q}
          <button
            aria-label="Increase"
            disabled={q >= p.stock_quantity}
            onClick={() => change(p, q + 1)}
          >
            +
          </button>
        </motion.div>
      ) : (
        <motion.button
          whileTap={{ scale: 0.96 }}
          className="add"
          disabled={!p.stock_quantity}
          onClick={() => change(p, 1)}
        >
          {p.stock_quantity ? "Add to Cart" : "Sold out"}
        </motion.button>
      )}
    </div>
  );
}
function Grid({ items }: { items: Product[] }) {
  return items.length ? (
    <div className="gridP">
      {items.map((p) => (
        <motion.article whileHover={{ y: -4 }} key={p.id}>
          <Link href={"/product/" + p.slug}>
            <mark>{discount(p)}% OFF</mark>
            <img loading="lazy" src={p.image_url} alt={p.name} />
            <small>{p.brand}</small>
            <h3>{p.name}</h3>
            <p>{p.weight}</p>
          </Link>
          <Buy p={p} />
        </motion.article>
      ))}
    </div>
  ) : (
    <p>No products found.</p>
  );
}
function Categories({ home = false }) {
  const { data } = useContext(Context);
  const [start, set] = useState(0);
  return (
    <section>
      <div className="row">
        <h2>Shop by Category</h2>
        {home && (
          <div className="flex items-center gap-2">
            <Link className="more" href="/categories">
              View all <ArrowRight />
            </Link>
            {[-1, 1].map((n) => (
              <button
                aria-label={n === 1 ? "Next categories" : "Previous categories"}
                className="round"
                key={n}
                onClick={() =>
                  set(
                    (start + n + data.categories.length) %
                      data.categories.length,
                  )
                }
              >
                {n === 1 ? <ChevronRight /> : <ChevronLeft />}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className={"cats " + (home ? "rail" : "")}>
        {(home
          ? [
              ...data.categories.slice(start),
              ...data.categories.slice(0, start),
            ].slice(0, 5)
          : data.categories
        ).map((c) => (
          <Link
            key={c.id}
            style={{
              background: [
                "#fcf0d8",
                "#e2eff8",
                "#ffeadf",
                "#f9efd0",
                "#e6f3d9",
                "#efe6fa",
              ][(c.id - 1) % 6],
            }}
            href={"/shop/" + c.id}
          >
            <img src={c.image_url} alt="" />
            <h3>{c.name}</h3>
            <p>{c.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
function WhatsApp() {
  const [open, toggle] = useState(false);
  return (
    <div className="whatsapp">
      {open && (
        <article id="wa-info">
          <h3>WhatsApp · BKD Store</h3>
          <p>
            Store chat is coming soon. You can preview your pickup message at
            checkout.
          </p>
          <Link href="/cart" onClick={() => toggle(false)}>
            View cart →
          </Link>
        </article>
      )}
      <button
        aria-label="Chat on WhatsApp"
        aria-expanded={open}
        onClick={() =>
          number
            ? window.open(
                "https://wa.me/" +
                  number +
                  "?text=" +
                  encodeURIComponent("Hello BKD! I have a grocery question."),
                "_blank",
                "noopener,noreferrer",
              )
            : toggle(!open)
        }
      >
        {open ? (
          <X />
        ) : (
          <svg
            width="34"
            height="34"
            viewBox="0 0 32 32"
            fill="white"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M3 29l2-7a13.5 13.5 0 1 1 5 5ZM6 26l4.4-1.3A11.2 11.2 0 1 0 7.5 22Z"
            />
            <path d="M11 9q-4 3 1 9t10 5q2-1 2-3l-5-2-2 2q-4-2-5-5l2-2-2-4Z" />
          </svg>
        )}
      </button>
    </div>
  );
}
function Showcase({ items, close }: { items: Product[]; close: () => void }) {
  const [index, set] = useState(0);
  const shift = (n: number) =>
    set((i) => (i + n + items.length) % items.length);
  const p = items[index];
  return (
    <motion.div
      className="showcase"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") shift(1);
        if (e.key === "ArrowLeft") shift(-1);
        if (e.key === "Escape") close();
      }}
    >
      <div className="row">
        <button onClick={close}>← Back</button>
        <b>Featured groceries</b>
        <span>
          {index + 1} / {items.length}
        </span>
      </div>
      <motion.div
        className="lineup"
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.15}
        onDragEnd={(_, info) => {
          if (Math.abs(info.offset.x) > 32) shift(info.offset.x < 0 ? 1 : -1);
        }}
      >
        {items.map((x, i) => {
          let pos = (i - index + items.length) % items.length;
          if (pos > items.length / 2) pos -= items.length;
          return (
            <motion.button
              key={x.id}
              tabIndex={Math.abs(pos) > 1 ? -1 : 0}
              aria-label={x.name}
              onClick={() => shift(pos)}
              animate={{
                x: pos * 115 + "%",
                scale: pos ? 0.65 : 1,
                rotateY: pos * -22,
                opacity: Math.abs(pos) > 1 ? 0 : pos ? 0.65 : 1,
              }}
              transition={{ type: "spring", damping: 25, stiffness: 170 }}
            >
              <img draggable={false} src={x.image_url} alt="" />
            </motion.button>
          );
        })}
      </motion.div>
      <div className="controls">
        <button
          className="round"
          aria-label="Previous product"
          onClick={() => shift(-1)}
        >
          <ChevronLeft />
        </button>
        <motion.div
          key={p.id}
          aria-live="polite"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Link href={"/product/" + p.slug}>
            <h3>
              {p.brand} {p.name}
            </h3>
          </Link>
          <p>{p.weight} · Demo price</p>
          <Buy p={p} />
        </motion.div>
        <button
          aria-label="Next product"
          className="round"
          onClick={() => shift(1)}
        >
          <ChevronRight />
        </button>
      </div>
      <motion.div
        className="meter"
        animate={{ scaleX: (index + 1) / items.length }}
      />
    </motion.div>
  );
}

function Home() {
  const {
    data: { products },
  } = useContext(Context);
  const [show, setShow] = useState(false);
  const featured = products.filter((p) => p.is_featured);
  const reduce = useReducedMotion();
  const [web, set] = useState(false);
  useEffect(() => {
    try {
      set(!!document.createElement("canvas").getContext("webgl2"));
    } catch {}
  }, []);
  return (
    <>
      <div className="hero">
        {show && featured.length ? (
          <Showcase items={featured} close={() => setShow(false)} />
        ) : (
          <>
            <motion.div
              className="copy"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
            >
              <div className="eyebrow">
                <Leaf size={17} /> YOUR LOCAL GROCERY STORE
              </div>
              <h1>
                Your Everyday
                <br />
                Essentials, Just a<br />
                <em>Click Away.</em>
              </h1>
              <p>
                Discover everyday groceries, household essentials and more at
                prices you’ll love. Shop conveniently with BKD.
              </p>
              <div className="actions">
                <Link className="btn" href="/shop">
                  Explore Products <ArrowRight />
                </Link>
                <Link className="btn outline" href="/categories">
                  Shop Categories
                </Link>
              </div>
            </motion.div>
            <div className="visual">
              <img src="/hero.webp" alt="BKD bag of fresh groceries" />
              {web && !reduce && <Scene />}
            </div>
            {featured.length > 0 && (
              <button className="discover" onClick={() => setShow(true)}>
                Browse featured groceries <ArrowRight size={17} />
              </button>
            )}
          </>
        )}
      </div>
      <Categories home />
      {["Best Sellers", "Today’s Deals"].map((t, i) => (
        <motion.section
          key={t}
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="row">
            <h2>{t}</h2>
            <Link className="more" href={i ? "/shop/deals" : "/shop"}>
              View all <ArrowRight />
            </Link>
          </div>
          <p className="notice">Demo prices · Illustrative packaging</p>
          <Grid
            items={(i
              ? [...products].sort((a, b) => discount(b) - discount(a))
              : products.filter((p) => p.is_featured)
            ).slice(0, 5)}
          />
        </motion.section>
      ))}
      <section>
        <h2>Why Choose BKD?</h2>
        <div className="features">
          {[ShieldCheck, BadgePercent, MessageCircle, Store].map((Icon, i) => (
            <article key={i}>
              <Icon />
              <h3>
                {
                  [
                    "Quality Products",
                    "Affordable Prices",
                    "Convenient Ordering",
                    "Trusted Local Store",
                  ][i]
                }
              </h3>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2>Customer Reviews</h2>
        <div className="features">
          {[
            "I can put my weekly basket together on the bus home.",
            "The savings total makes it easy to stay within budget.",
            "I love being able to check my order with the store on WhatsApp.",
          ].map((t) => (
            <article key={t}>
              “{t}”<small>Demo testimonial</small>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
function Shop({ param }: { param: string }) {
  const {
    data: { products, categories },
  } = useContext(Context);
  const [cat, C] = useState(Number(param) || 0),
    [sub, S] = useState(""),
    [brand, B] = useState(""),
    [max, M] = useState(""),
    [sort, T] = useState(param === "deals" ? "Discount" : "Popularity"),
    [limit, L] = useState(16),
    [open, O] = useState(false);
  const list = products.filter(
    (p) =>
      (!cat || cat === p.category_id) &&
      (!param?.startsWith("q-") ||
        matches(p, decodeURIComponent(param.slice(2)))),
  );
  const items = list
    .filter(
      (p) =>
        (!sub || sub === p.subcategory) &&
        (!brand || brand === p.brand) &&
        (!max || p.selling_price <= +max),
    )
    .sort((a, b) =>
      sort === "Discount"
        ? discount(b) - discount(a)
        : sort === "Popularity"
          ? +b.is_featured - +a.is_featured
          : (a.selling_price - b.selling_price) * (sort === "Price ↑" ? 1 : -1),
    );
  return (
    <>
      <div className="row">
        <h2>
          {param?.startsWith("q-")
            ? "Results for “" + decodeURIComponent(param.slice(2)) + "”"
            : categories.find((c) => c.id === cat)?.name || "Shop all"}
        </h2>
        <button className="mobile" onClick={() => O(true)}>
          <SlidersHorizontal /> Filters
        </button>
        <select
          aria-label="Sort"
          value={sort}
          onChange={(e) => T(e.target.value)}
        >
          {["Popularity", "Price ↑", "Price ↓", "Discount"].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <p className="notice">{items.length} products · Demo prices and images</p>
      <div className="shop">
        <motion.aside className={open ? "open" : ""}>
          <button className="mobile" onClick={() => O(false)}>
            View results <X />
          </button>
          <h3>Categories</h3>
          {[{ id: 0, name: "All products" }, ...categories].map((c) => (
            <button
              key={c.id}
              className={cat === c.id ? "selected" : ""}
              onClick={() => {
                C(c.id);
                B("");
                S("");
              }}
            >
              {c.name}
            </button>
          ))}
          {(["subcategory", "brand"] as const).map((k, i) => (
            <label key={k}>
              {i ? "Brand" : "Subcategory"}
              <select
                value={i ? brand : sub}
                onChange={(e) => (i ? B : S)(e.target.value)}
              >
                <option value="">All</option>
                {Array.from(new Set(list.map((p) => p[k]))).map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          ))}
          <label>
            Max price ₹
            <input
              type="number"
              min="0"
              value={max}
              onChange={(e) => M(e.target.value)}
            />
          </label>
          <button
            onClick={() => {
              C(0);
              B("");
              S("");
              M("");
            }}
          >
            Clear filters
          </button>
        </motion.aside>
        <div>
          <Grid items={items.slice(0, limit)} />
          {limit < items.length && (
            <button className="btn mt-6" onClick={() => L(limit + 16)}>
              Load more
            </button>
          )}
        </div>
      </div>
    </>
  );
}
function matches(p: Product, q: string) {
  return [p.brand, p.name, p.subcategory]
    .join(" ")
    .toLowerCase()
    .includes(q.trim().toLowerCase());
}
function Basket() {
  const { data, cart, change } = useContext(Context);
  const [checkout, set] = useState(false),
    [message, show] = useState(""),
    [busy, wait] = useState(false);
  const items = data.products.filter((p) => cart[p.id]);
  const total = items.reduce((n, p) => n + p.selling_price * cart[p.id], 0);
  return (
    <section>
      <h2>Shopping Cart</h2>
      {!items.length ? (
        <>
          <p>Your cart is empty.</p>
          <Link className="btn mt-4" href="/shop">
            Shop now
          </Link>
        </>
      ) : (
        <>
          {items.map((p) => (
            <article className="line" key={p.id}>
              <img src={p.image_url} alt="" />
              <div className="grow">
                <h3>
                  {p.brand} {p.name}
                </h3>
                {p.weight}
                <Buy p={p} />
              </div>
              <b>₹{cart[p.id] * p.selling_price}</b>
              <button aria-label="Remove" onClick={() => change(p, 0)}>
                <Trash2 />
              </button>
            </article>
          ))}
          <article className="summary">
            <p>
              Demo subtotal ₹{total} · You save ₹
              {items.reduce((n, p) => n + p.mrp * cart[p.id], 0) - total}
            </p>
            <h2>Total ₹{total}</h2>
            {!checkout ? (
              <button className="btn" onClick={() => set(true)}>
                Proceed to Order
              </button>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  wait(true);
                  const f = new FormData(e.currentTarget);
                  try {
                    const o: Order = await api({
                      action: "order",
                      name: f.get("name"),
                      phone: f.get("phone"),
                      cart,
                      prices: Object.fromEntries(
                        items.map((p) => [p.id, p.selling_price]),
                      ),
                    });
                    const msg = [
                      "Hello BKD!",
                      "I would like to place an order.",
                      o.id,
                      "Customer Name: " + o.customer_name,
                      "Phone: " + o.customer_phone,
                      "Items:",
                      ...o.items.map(
                        (p, i) =>
                          i +
                          1 +
                          ". " +
                          p.brand +
                          " " +
                          p.name +
                          " – " +
                          p.weight +
                          " × " +
                          p.quantity +
                          " = ₹" +
                          p.quantity * p.selling_price,
                      ),
                      "Subtotal: ₹" + o.total,
                      "Order Type: Store Pickup",
                      "Please confirm my order.",
                    ].join("\n");
                    show(msg);
                    if (number)
                      location.assign(
                        "https://wa.me/" +
                          number +
                          "?text=" +
                          encodeURIComponent(msg),
                      );
                  } catch (err) {
                    alert(err);
                  } finally {
                    wait(false);
                  }
                }}
              >
                <label>
                  <input type="radio" required name="pickup" /> Store pickup
                </label>
                <input
                  name="name"
                  required
                  maxLength={80}
                  placeholder="Customer name"
                />
                <input
                  name="phone"
                  type="tel"
                  required
                  pattern="[0-9]{10}"
                  placeholder="10-digit phone"
                />
                <p>
                  The store must confirm your order.{" "}
                  {number
                    ? "Send the message in WhatsApp after saving your request."
                    : "Demo only. Use sample details. Saves a pending request and previews the message until WhatsApp is configured."}
                </p>
                <button disabled={busy} className="btn">
                  {number ? "Order on WhatsApp" : "Preview WhatsApp order"}
                </button>
              </form>
            )}
          </article>
        </>
      )}
      {message && (
        <div className="overlay">
          <motion.article initial={{ scale: 0.95 }} animate={{ scale: 1 }}>
            <button onClick={() => show("")}>
              <X />
            </button>
            <h3>Pending store confirmation</h3>
            <p>No message is sent automatically.</p>
            <div className="whitespace-pre-wrap break-all">{message}</div>
          </motion.article>
        </div>
      )}
    </section>
  );
}
export default function Page() {
  const path = usePathname(),
    router = useRouter(),
    [, page, param] = path.split("/");
  const [data, D] = useState<Data>(),
    [cart, K] = useState<Cart>({}),
    [error, E] = useState(""),
    [q, Q] = useState(""),
    [menu, M] = useState(false);
  useEffect(() => {
    api()
      .then(D)
      .catch((e) => E(e.message));
    K(JSON.parse(localStorage.bkd || "{}"));
  }, []);
  const products = data?.products.filter((p) => p.is_available) || [],
    p = products.find((p) => p.slug === param);
  const links = nav.map((n, i) => (
    <Link
      key={n}
      className={routes[i] === "/" + page ? "active" : ""}
      href={routes[i]}
    >
      {n}
    </Link>
  ));
  function change(p: Product, n: number) {
    const next = Object.fromEntries(
      products.filter((x) => cart[x.id]).map((x) => [x.id, cart[x.id]]),
    );
    if (n) next[p.id] = n;
    else delete next[p.id];
    localStorage.bkd = JSON.stringify(next);
    K(next);
  }
  return (
    <MotionConfig reducedMotion="user">
      <header>
        <div className="wrap">
          <Logo />
          <nav className={menu ? "open" : ""} onClick={() => M(false)}>
            {links}
          </nav>
          <form
            className="search"
            onSubmit={(e) => {
              e.preventDefault();
              router.push("/shop/q-" + encodeURIComponent(q.trim()));
              Q("");
            }}
          >
            <Search size={20} />
            <input
              type="search"
              value={q}
              placeholder="Search for products..."
              onChange={(e) => Q(e.target.value)}
            />
            {q && (
              <div className="suggest" onClick={() => Q("")}>
                {!data ? (
                  <div className="shine h-16" />
                ) : (
                  products
                    .filter((p) => matches(p, q))
                    .slice(0, 5)
                    .map((p) => (
                      <Link key={p.id} href={"/product/" + p.slug}>
                        {p.brand} {p.name}
                      </Link>
                    ))
                )}
                <button>Search “{q}”</button>
              </div>
            )}
          </form>
          <Link className="cart" href="/cart">
            <ShoppingCart size={20} /> Cart{" "}
            <motion.b
              key={JSON.stringify(cart)}
              initial={{ scale: 0.75 }}
              animate={{ scale: 1 }}
            >
              {Object.values(cart).reduce((a, b) => a + b, 0)}
            </motion.b>
          </Link>
          <button aria-label="Menu" className="mobile" onClick={() => M(!menu)}>
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {error ? (
        <main>
          {error} <button onClick={() => location.reload()}>Retry</button>
        </main>
      ) : !data ? (
        <Loading page={path} />
      ) : (
        <Context.Provider value={{ data: { ...data, products }, cart, change }}>
          <motion.main
            key={path}
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 1 }}
          >
            {!page ? (
              <Home />
            ) : page === "shop" ? (
              <Shop param={param} />
            ) : page === "categories" ? (
              <Categories />
            ) : page === "cart" ? (
              <Basket />
            ) : page === "admin" ? (
              <Admin data={data} />
            ) : page === "product" && p ? (
              <>
                <div className="detail">
                  <img src={p.image_url} alt={p.name} />
                  <article>
                    <small>{p.brand}</small>
                    <h2>{p.name}</h2>
                    <p>{p.weight}</p>
                    <p>{p.description}</p>
                    <p>Demo price · {discount(p)}% off MRP</p>
                    <Buy p={p} />
                  </article>
                </div>
                <h2>Related products</h2>
                <Grid
                  items={products
                    .filter((x) => x.category_id === p.category_id && x !== p)
                    .slice(0, 5)}
                />
              </>
            ) : page === "about" ? (
              <>
                <h2>About BKD</h2>BKD is your local grocery store. Browse
                everyday essentials online, send your list via WhatsApp and pick
                it up once the store confirms.
              </>
            ) : page === "contact" ? (
              <>
                <h2>Contact Us</h2>
                {number ? (
                  <a href={"https://wa.me/" + number}>WhatsApp +{number}</a>
                ) : (
                  "WhatsApp and address coming soon."
                )}
              </>
            ) : (
              <h2>Page unavailable</h2>
            )}
          </motion.main>
        </Context.Provider>
      )}
      <footer>
        <div className="wrap">
          <Logo />
          {links}
          <span>
            Store pickup ·{" "}
            {number ? "+" + number : "Contact & social links coming soon"}
          </span>
          © {new Date().getFullYear()} BKD
        </div>
      </footer>
      {page !== "admin" && <WhatsApp />}
    </MotionConfig>
  );
}
