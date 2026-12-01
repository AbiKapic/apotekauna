import { categoryIds, categoryLabel } from "../lib/category-tree"
import { categoryIcons } from "../components/CategoryIcon"
import { HeroCarousel } from "../components/HeroCarousel"
import { getHeroSlides } from "../lib/hero-slides"
import { Brand } from "../components/Brand"
import { ThemeToggle } from "../components/ThemeToggle"
import { readStorefrontCatalog } from "../lib/catalog"

import { ProductImage } from "../components/ProductImage"

import { Pagination } from "../components/Pagination"

import { paginate } from "../lib/pagination"

import { AdminAccess } from "../admin/AdminAccess"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  lazy,
  Suspense,
  type ReactNode,
} from "react"

import {
  createBrowserRouter,
  RouterProvider,
  Link,
  NavLink,
  Outlet,
  useParams,
  useSearchParams,
} from "react-router"

import {
  Construction,
  ArrowRight,
  ArrowUpRight,
  Search,
  ShoppingBag,
  ShieldCheck,
  Truck,
  Plus,
  Minus,
  X,
  Menu,
  MessageSquare,
  Check,
  Leaf,
  HeartPulse,
  Droplets,
  Baby,
  Sun,
  Pill,
  Clock,
  Mail,
  Phone,
} from "lucide-react"

import type { Product, Category, Advice, Catalog } from "../admin/catalog"
import {
  collectionsFor,
  collectionProducts,
  applyPromotions,
} from "../lib/collections"
type Item = {
  product: Product

  quantity: number
}

const Store = createContext<{
  data: Catalog | null

  error: string

  items: Item[]

  add: (product: Product) => void

  change: (id: string, delta: number) => void

  open: () => void
}>(null!)

const money = (value: number) =>
  `${value.toLocaleString("bs-BA", { minimumFractionDigits: 2 })} KM`

const primary =
  "inline-flex items-center justify-center gap-3 rounded-lg bg-brand bg-brand-gradient px-6 py-3.5 text-sm font-medium text-brand-ink transition hover:bg-brand-hover"

const wrap = "mx-auto max-w-[1240px] px-6 lg:px-10"

const icons: Record<string, typeof Leaf> = categoryIcons

function Root() {
  const [data, setData] = useState<Catalog | null>(null)

  const [error, setError] = useState("")

  const [items, setItems] = useState<Item[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("pharmacy-cart") || "[]")

      return Array.isArray(saved)
        ? saved.filter(
            (item) =>
              item?.product?.id &&
              Number.isFinite(item.product.price) &&
              item.quantity > 0,
          )
        : []
    } catch {
      return []
    }
  })

  const [cart, setCart] = useState(false)

  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    readStorefrontCatalog(controller.signal)

      .then((result) => {
        if (
          !Array.isArray(result.products) ||
          !Array.isArray(result.categories) ||
          !Array.isArray(result.advice)
        )
          throw new Error()

        setData(applyPromotions(result))
      })

      .catch((err) => {
        if (err.name !== "AbortError")
          setError(
            "Ponudu trenutno nije moguće učitati. Molimo pokušajte ponovo.",
          )
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (!data) return
    setItems(previous => previous.flatMap(item => {
      const product = data.products.find(product => product.id === item.product.id)
      return product ? [{ ...item, product }] : []
    }))
  }, [data])
  useEffect(() => {
    localStorage.setItem("pharmacy-cart", JSON.stringify(items))
  }, [items])

  useEffect(() => {
    if (!cart) return

    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCart(false)
    }

    document.addEventListener("keydown", handler)

    return () => document.removeEventListener("keydown", handler)
  }, [cart])

  const add = (product: Product) =>
    setItems((previous) =>
      previous.some((item) => item.product.id === product.id)
        ? previous.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          )
        : [...previous, { product, quantity: 1 }],
    )

  const change = (id: string, delta: number) =>
    setItems((previous) =>
      previous

        .map((item) =>
          item.product.id === id
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )

        .filter((item) => item.quantity > 0),
    )

  const links = [
    ["/", "Početna"],

    ["/kategorije", "Kategorije"],

    ["/proizvodi", "Proizvodi"],

    ["/akcija", "U Akciji"],
    ["/popularno", "Popularno"],
    ["/clanci", "Članci"],

    ["/kontakt", "Kontakt"],
  ]

  return (
    <Store.Provider
      value={{ data, error, items, add, change, open: () => setCart(true) }}
    >
      <div className="announcement brand-banner border-b border-border px-4 py-2.5 text-center text-xs tracking-[0.015em]">
        Mala pažnja za vaše zdravlje.{" "}
        <span className="ml-2 font-semibold">
          Besplatna dostava iznad 60 KM.
        </span>
      </div>
      <header className="store-header border-b border-border bg-surface">
        <div className="development-notice" role="status">
          <div className={`${wrap} flex min-h-10 items-center gap-2 py-2 text-xs font-semibold`}>
            <Construction size={16} className="shrink-0" aria-hidden="true" />
            <span>Stranica je u izradi. Online naručivanje trenutno nije dostupno.</span>
          </div>
        </div>
        <div
          className={`${wrap} flex h-20 items-center justify-between gap-3 lg:gap-5`}
        >
          <button
            className="grid size-11 place-items-center rounded-xl border border-border lg:hidden"
            onClick={() => setMenu(!menu)}
            aria-label="Otvori navigaciju"
            aria-expanded={menu}
          >
            <Menu size={22} />
          </button>
          <Brand />
          <nav className="hidden h-full items-center gap-4 lg:flex">
            {links.map(([href, label]) => (
              <NavLink
                end={href === "/"}
                key={href}
                to={href}
                className={({ isActive }) =>
                  `flex h-full items-center border-b-2 text-[13px] font-medium ${
                    isActive
                      ? "border-brand text-brand-strong"
                      : "border-transparent text-muted hover:text-brand-strong"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:gap-3">
            <Link to="/proizvodi" aria-label="Pretraži proizvode" className="hidden size-11 items-center justify-center rounded-xl border border-border text-muted hover:text-foreground sm:flex">
              <Search size={20} strokeWidth={1.6} />
            </Link>
            <ThemeToggle />
            <button
              onClick={() => setCart(true)}
              className="flex min-h-11 items-center gap-2 rounded-xl border border-border px-3 text-sm font-medium"
            >
              <ShoppingBag size={20} strokeWidth={1.6} />
              <span className="hidden sm:inline">Korpa</span>
              <span className="grid size-5 place-items-center rounded-full bg-brand-soft bg-brand-wash text-[10px]">
                {items.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            </button>
          </div>
        </div>
        {menu && (
          <nav className="grid grid-cols-2 gap-2 border-t border-border p-4 lg:hidden">
            {links.map(([href, label]) => (
              <Link className="rounded-lg px-4 py-3 text-sm hover:bg-brand-soft" key={href} to={href} onClick={() => setMenu(false)}>
                {label}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="brand-footer border-t border-border bg-brand-tint">
        <div
          className={`${wrap} flex flex-col justify-between gap-8 py-12 md:flex-row`}
        >
          <div>
            <p className="text-lg font-medium">Zdravlje zaslužuje pažnju.</p>
            <p className="mt-3 max-w-sm text-xs leading-6 text-muted">
              Pažljivo odabrana ponuda i stručna podrška za vaše svakodnevno
              zdravlje.
            </p>
          </div>
          <div className="flex flex-wrap gap-7 text-xs">
            {links.slice(1).map(([href, label]) => (
              <Link key={href} to={href}>
                {label}
              </Link>
            ))}
          </div>
        </div>
        <div
          className={`${wrap} flex justify-between border-t border-border py-5 text-[10px] text-muted`}
        >
          <span>© 2026 Online apoteka</span>
        </div>
      </footer>
      {cart && (
        <div
          className="fixed inset-0 z-50 bg-black/30"
          onClick={() => setCart(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="Vaša korpa"
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-background bg-panel-gradient p-7 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl">Vaša korpa</h2>
              <button
                autoFocus
                onClick={() => setCart(false)}
                aria-label="Zatvori korpu"
              >
                <X />
              </button>
            </div>
            <div className="mt-8 flex-1 overflow-auto">
              {!items.length && (
                <p className="text-sm text-muted">
                  Vaša korpa je prazna. Pronađite nešto za sebe.
                </p>
              )}
              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="flex gap-4 border-b border-border py-5"
                >
                  <ProductImage
                    className="size-16 rounded object-cover"
                    src={item.product.image}
                    alt={item.product.name}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.product.name}</p>
                    <p className="my-2 text-xs">{money(item.product.price)}</p>
                    <div className="flex items-center gap-4">
                      <button
                        aria-label={`Smanji količinu ${item.product.name}`}
                        onClick={() => change(item.product.id, -1)}
                      >
                        <Minus size={16} />
                      </button>
                      {item.quantity}
                      <button
                        aria-label={`Povećaj količinu ${item.product.name}`}
                        onClick={() => change(item.product.id, 1)}
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex justify-between border-t border-border pt-5 font-medium">
              <span>Ukupno</span>
              <span>
                {money(
                  items.reduce(
                    (sum, item) => sum + item.quantity * item.product.price,

                    0,
                  ),
                )}
              </span>
            </div>
            <p className="mt-4 text-xs leading-5 text-muted">
              Korpa se čuva na ovom uređaju. Online naručivanje bit će dostupno
              nakon povezivanja sistema za narudžbe.
            </p>
          </section>
        </div>
      )}
    </Store.Provider>
  )
}

function Loading() {
  const { error } = useContext(Store)

  return (
    <div
      role="status"
      className={`${wrap} py-20 text-center text-sm text-muted`}
    >
      {error || "Učitavamo ponudu…"}
    </div>
  )
}

function Heading({
  eyebrow,

  title,

  link,

  to,
}: {
  eyebrow: string

  title: string

  link?: string

  to?: string
}) {
  return (
    <div className="mb-7 flex items-end justify-between gap-5">
      <div>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.17em] text-muted">
          {eyebrow}
        </p>
        <h2 className="text-2xl font-medium leading-snug md:text-[30px]">
          {title}
        </h2>
      </div>
      {link && (
        <Link
          to={to!}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg py-2 text-xs font-semibold text-brand-strong hover:underline sm:text-sm"
        >
          {link}
          <ArrowRight size={16} />
        </Link>
      )}
    </div>
  )
}

function Categories({ full = false }: { full?: boolean }) {
  const { data } = useContext(Store)

  return (
    <div
      className={`grid grid-cols-2 gap-3 ${
        full ? "md:grid-cols-3" : "md:grid-cols-3 lg:grid-cols-6"
      }`}
    >
      {data?.categories.filter(category => !category.parentId).map((category) => {
        const Icon = icons[category.icon] || Leaf

        return (
          <Link
            key={category.id}
            to={`/kategorije/${category.id}`}
            className="category-card group flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-5 transition hover:border-brand hover:bg-brand-tint"
          >
            <Icon
              size={25}
              strokeWidth={1.35}
              className="shrink-0 text-brand-strong"
            />
            <div>
              <h3 className="text-[13px] font-medium">{category.name}</h3>
              {full && (
                <p className="mt-2 text-xs text-muted">
                  {category.description}
                </p>
              )}
            </div>
          </Link>
        )
      })}
    </div>
  )
}

function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { add } = useContext(Store)

  const [added, setAdded] = useState(false)

  return (
    <article className="product-card group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface">
      <Link to={`/proizvodi/${product.id}`} className="relative block">
        <div className={`${compact ? "h-[170px]" : "h-[235px]"} overflow-hidden bg-brand-tint`}>
          <ProductImage
            src={product.image}
            alt={product.name}
            className="h-full w-full object-contain p-5 transition duration-300 group-hover:scale-[1.03]"
          />
        </div>
        {(product.badge ||
          (product.oldPrice && product.oldPrice > product.price)) && (
          <span className={product.oldPrice && product.oldPrice > product.price ? "discount-badge absolute left-3 top-3 grid size-11 place-items-center rounded-full bg-brand bg-brand-gradient text-xs font-semibold text-brand-ink shadow-sm" : "absolute left-3 top-3 rounded bg-surface/95 px-2.5 py-1 text-[10px] font-medium"}>
            {product.oldPrice && product.oldPrice > product.price
              ? `−${Math.round((1 - product.price / product.oldPrice) * 100)}%`
              : product.badge}
          </span>
        )}
      </Link>
      <div className={`${compact ? "p-4" : "p-5"} flex flex-1 flex-col`}>
        <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
          {product.brand}
        </p>
        <Link
          to={`/proizvodi/${product.id}`}
          className="mt-2 line-clamp-2 min-h-10 text-sm font-medium leading-5"
        >
          {product.name}
        </Link>
        {!compact && <p className="mt-1 text-[11px] text-muted">{product.description}</p>}
        <div className="mt-auto flex items-end justify-between gap-2 pt-5">
          <div>
            <span className="block text-base font-semibold tabular-nums">
              {money(product.price)}
            </span>
            {product.oldPrice && (
              <span className="mt-1 block text-[11px] text-muted line-through tabular-nums">
                {money(product.oldPrice)}
              </span>
            )}
          </div>
          <button
            aria-label={`Dodaj ${product.name} u korpu`}
            onClick={() => {
              add(product)

              setAdded(true)

              window.setTimeout(() => setAdded(false), 1600)
            }}
            className="grid size-11 shrink-0 place-items-center rounded-xl border border-border bg-brand-soft text-brand-strong transition hover:border-brand hover:bg-brand-wash"
          >
            {added ? <Check size={18} /> : <Plus size={18} />}
          </button>
        </div>
      </div>
    </article>
  )
}

function Pharmacist() {
  return (
    <section className="brand-feature relative overflow-hidden rounded-xl border border-border bg-brand-tint p-8 lg:p-11">
      <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.13em] text-muted">
        <MessageSquare size={15} />
        Stručna podrška
      </div>
      <h2 className="mt-6 text-[29px] font-medium">Pitajte farmaceuta.</h2>
      <p className="mt-3 max-w-sm text-[13px] leading-6 text-muted">
        Pravi savjet čini razliku. Obratite nam se za stručne informacije o
        proizvodima i njihovoj primjeni.
      </p>
      <Link to="/kontakt?tema=farmaceut" className={`${primary} mt-7`}>
        Postavite pitanje
        <ArrowUpRight size={16} />
      </Link>
      <div className="mt-7 flex items-center gap-2 border-t border-border pt-5 text-[10px] text-muted">
        <ShieldCheck size={14} />
        Diskretno, pažljivo i bez obaveze.
      </div>
    </section>
  )
}

function Home() {

  const { data } = useContext(Store)

  const [query, setQuery] = useState("")

  return (
    <>
      <section className="brand-hero border-b border-border">
        <div
          className={`${wrap} grid items-center gap-10 py-10 md:grid-cols-[1.05fr_1fr] md:py-16 lg:gap-16`}
        >
          <div className="py-4">
            <p className="mb-6 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.17em] text-brand-strong">
              <span className="h-px w-6 bg-brand-aqua" />
              Za zdraviji svaki dan
            </p>
            <h1 className="max-w-lg text-[40px] font-semibold leading-[1.12] tracking-[-0.035em] sm:text-[48px] lg:text-[56px]">
              Vaše zdravlje.
              <br />
              Naša <span className="text-brand-strong">svakodnevna</span>
              <br />
              <span className="text-brand-strong">briga.</span>
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-7 text-muted">
              Provjereni proizvodi, stručni savjeti i pažnja koju zaslužujete.
              Za male izbore koji čine veliku razliku.
            </p>
            <form
              action="/proizvodi"
              className="mt-7 flex max-w-[405px] items-center gap-3 rounded-xl border border-border bg-surface p-2 shadow-sm"
            >
              <Search size={17} className="ml-2 text-muted" />
              <input
                aria-label="Pretražite proizvode"
                name="q"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Šta tražite danas?"
                className="min-h-11 min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
              <button className="min-h-11 rounded-lg bg-brand bg-brand-gradient px-4 py-3 text-sm font-semibold text-brand-ink">
                Pretraži
              </button>
            </form>
            <p className="mt-4 text-[10px] text-muted">
              Njega, imunitet, vitamini i još mnogo toga.
            </p>
          </div>
          {data ? <HeroCarousel slides={getHeroSlides(data)} /> : <div className="h-[360px] rounded-3xl border border-border bg-brand-wash sm:h-[390px] md:h-[440px]" role="status" aria-label="Učitavamo izdvojenu ponudu" />}
        </div>
      </section>
      <div className="border-b border-border">
        <div className={`${wrap} grid grid-cols-1 gap-5 py-5 sm:grid-cols-3`}>
          {[
            [
              ShieldCheck,

              "Provjeren kvalitet",

              "Originalni i pažljivo odabrani proizvodi",
            ],

            [Truck, "Pouzdana dostava", "Na vašu adresu, širom BiH"],

            [
              MessageSquare,

              "Stručan savjet",

              "Farmaceut kojem se možete obratiti",
            ],
          ].map(([Icon, title, subtitle]) => {
            const Glyph = Icon as typeof ShieldCheck

            return (
              <div
                key={String(title)}
                className="flex items-center gap-3 sm:justify-center"
              >
                <Glyph size={23} strokeWidth={1.3} className="text-muted" />
                <div>
                  <p className="text-[11px] font-medium">{String(title)}</p>
                  <p className="mt-1 text-[10px] text-muted">
                    {String(subtitle)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
      {!data ? (
        <Loading />
      ) : (
        <>
          <section className={`${wrap} py-12`}>
            <Heading
              eyebrow="Pronađite ono što vam treba"
              title="Njega za svaku potrebu"
              link="Sve kategorije"
              to="/kategorije"
            />
            <Categories />
          </section>
          <CollectionSection kind="sale" />
          <CollectionSection kind="popular" />
          <section
            className={`${wrap} grid gap-6 pb-16 md:grid-cols-[1.2fr_1fr]`}
          >
            {data.advice[0] && <AdviceCard advice={data.advice[0]} />}
            <Pharmacist />
          </section>
          <section className={`${wrap} pb-16`}>
            <Heading eyebrow="Zdravstveni kutak" title="Članci" link="Svi članci" to="/clanci" />
            <ArticleList />
          </section>
        </>
      )}
    </>
  )
}

function CollectionSection({
  kind,
  full = false,
}: {
  kind: "sale" | "popular"
  full?: boolean
}) {
  const { data } = useContext(Store)
  const [params, setParams] = useSearchParams()
  if (!data) return <Loading />
  const collection = collectionsFor(data)[kind]
  if (!collection.enabled)
    return full ? (
      <Page title={collection.title} subtitle="Ponuda trenutno nije dostupna.">
        {null}
      </Page>
    ) : null
  const products = collectionProducts(data, collection)
  const pagination = paginate(
    products,
    full ? Number(params.get("page") || 1) : 1,
    full ? 12 : kind === "sale" ? 6 : 5,
  )
  return (
    <section className={wrap + " py-10"}>
      <Heading
        eyebrow={kind === "sale" ? "Posebna ponuda" : "Vaš odabir"}
        title={collection.title}
        link={full ? undefined : "Pogledajte sve"}
        to={kind === "sale" ? "/akcija" : "/popularno"}
      />
      <div className={full ? "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6" : "product-rail grid auto-cols-[190px] grid-flow-col gap-4 overflow-x-auto pb-4 sm:auto-cols-[205px] lg:auto-cols-fr"}>
        {pagination.items.map((product) => (
          <ProductCard key={product.id} product={product} compact />
        ))}
      </div>
      {!products.length && (
        <p className="text-sm text-muted">Ponuda je uskoro dostupna.</p>
      )}
      {full && (
        <Pagination
          {...pagination}
          total={products.length}
          onChange={(page) => setParams({ page: String(page) })}
        />
      )}
    </section>
  )
}
function ArticleList() {
  const { data } = useContext(Store)
  const [params, setParams] = useSearchParams()
  const pagination = paginate(
    data?.advice || [],
    Number(params.get("clanciPage") || 1),
    6,
  )
  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {pagination.items.map((item) => (
          <AdviceCard key={item.id} advice={item} compact />
        ))}
      </div>
      {!data?.advice.length && (
        <p className="text-sm text-muted">
          Članci će uskoro biti dostupni.
        </p>
      )}
      <Pagination
        {...pagination}
        total={data?.advice.length || 0}
        onChange={(page) =>
          setParams((previous) => {
            const next = new URLSearchParams(previous)
            next.set("clanciPage", String(page))
            return next
          })
        }
      />
    </>
  )
}
function AdviceCard({ advice, compact = false }: { advice: Advice; compact?: boolean }) {
  return (
    <Link
      to={`/clanci/${advice.id}`}
      className={`article-card group relative flex overflow-hidden rounded-2xl bg-brand-ink ${compact ? "min-h-[300px]" : "min-h-[350px]"}`}
    >
      <img
        src={advice.image}
        alt={advice.title}
        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-brand-ink/95 to-brand-ink/20" />
      <div className={`relative flex flex-col justify-end text-white ${compact ? "p-6" : "max-w-[440px] p-8 lg:p-9"}`}>
        <p className="text-[9px] uppercase tracking-[0.17em] text-brand-soft">
          Zdravstveni kutak · {advice.tag}
        </p>
        <h2 className={`${compact ? "mt-4 text-[23px]" : "mt-5 text-[30px]"} font-semibold leading-[1.2] tracking-[-.02em]`}>
          {advice.title}
        </h2>
        <p className="mt-3 text-xs leading-6 text-white/70">{advice.summary}</p>
        <span className="mt-6 flex items-center gap-3 text-xs">
          Pročitajte savjet
          <ArrowRight size={16} />
        </span>
      </div>
    </Link>
  )
}

function Page({
  title,

  subtitle,

  children,
}: {
  title: string

  subtitle?: string

  children: ReactNode
}) {
  return (
    <div className={`${wrap} min-h-[60vh] py-12`}>
      <Link to="/" className="text-[11px] text-muted">
        Početna / {title}
      </Link>
      <h1 className="mt-5 text-4xl font-medium">{title}</h1>
      {subtitle && (
        <p className="mt-4 max-w-xl text-sm leading-6 text-muted">
          {subtitle}
        </p>
      )}
      <div className="mt-9">{children}</div>
    </div>
  )
}

function CategoryPage() {
  const { data } = useContext(Store)

  return (
    <Page
      title="Kategorije"
      subtitle="Pronađite njegu i podršku prilagođenu svojim potrebama."
    >
      {data ? <div className="space-y-8">{data.categories.filter(c => !c.parentId).map(parent => <section key={parent.id} className="rounded-2xl border border-border bg-surface p-5 sm:p-6"><Link to={'/kategorije/' + parent.id} className="inline-flex items-center gap-3 text-lg font-semibold"><span className="grid size-10 place-items-center rounded-xl bg-brand-wash">{(() => { const Icon = icons[parent.icon] || Leaf; return <Icon size={22}/> })()}</span>{parent.name}<ArrowRight size={17}/></Link>{parent.description && <p className="mt-3 text-sm text-muted">{parent.description}</p>}<div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{data.categories.filter(c => c.parentId === parent.id).map(child => <Link className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-border px-3 py-3 text-sm hover:bg-brand-tint" key={child.id} to={'/kategorije/' + child.id}>{child.name}<ArrowRight size={14} className="shrink-0 text-muted"/></Link>)}</div></section>)}</div> : <Loading />}
    </Page>
  )
}

function ProductsPage() {
  const { data } = useContext(Store)

  const { categoryId } = useParams()

  const [params, setParams] = useSearchParams()

  const sort = params.get("sort") || "default"

  if (!data) return <Loading />

  const category = data.categories.find((item) => item.id === categoryId)

  if (categoryId && !category) return <NotFound />

  const query = params.get("q") || ""

  const selected = categoryId || params.get("category") || ""

  const selectedIds = selected ? categoryIds(data.categories, selected) : null

  const products = data.products

    .filter(
      (item) =>
        (!selectedIds || selectedIds.has(item.category)) &&
        `${item.name} ${item.brand}`

          .toLowerCase()

          .includes(query.toLowerCase()),
    )

    .sort((first, second) =>
      sort === "low"
        ? first.price - second.price
        : sort === "high"
          ? second.price - first.price
          : 0,
    )

  const pagination = paginate(products, Number(params.get("page") || 1), 12)

  const changePage = (page: number) => {
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      next.set("page", String(page))
      return next
    })
  }

  return (
    <Page
      title={category?.name || "Proizvodi"}
      subtitle="Pažljivo odabrana ponuda za vaše zdravlje i njegu."
    >
      {category?.parentId && <Link className="mb-5 inline-flex items-center gap-2 text-sm text-brand-strong" to={'/kategorije/' + category.parentId}><ArrowRight size={14} className="rotate-180"/>{categoryLabel(data.categories, category.parentId)}</Link>}
      {category && <div className="mb-6 flex flex-wrap gap-2">{data.categories.filter(c => c.parentId === category.id).map(child => <Link key={child.id} to={'/kategorije/' + child.id} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm hover:border-brand">{child.name}</Link>)}</div>}
      <div className="mb-8 flex flex-wrap gap-3">
        <input
          className="rounded-lg border border-border bg-surface bg-panel-gradient px-4 py-3 text-sm"
          aria-label="Pretraga proizvoda"
          placeholder="Pretražite proizvode…"
          value={query}
          onChange={(event) =>
            setParams((previous) => {
              previous.set("q", event.target.value)

              previous.delete("page")

              return previous
            })
          }
        />
        {!categoryId && (
          <select
            aria-label="Kategorija"
            className="rounded-lg border border-border px-3 text-sm"
            value={selected}
            onChange={(event) =>
              setParams((previous) => {
                previous.set("category", event.target.value)

                previous.delete("page")

                return previous
              })
            }
          >
            <option value="">Sve kategorije</option>
            {data.categories.map((item) => (
              <option key={item.id} value={item.id}>
                {categoryLabel(data.categories, item.id)}
              </option>
            ))}
          </select>
        )}
        <select
          aria-label="Sortiranje"
          value={sort}
          onChange={(event) =>
            setParams((previous) => {
              const next = new URLSearchParams(previous)
              next.set("sort", event.target.value)
              next.delete("page")
              return next
            })
          }
          className="rounded-lg border border-border px-3 py-3 text-sm"
        >
          <option value="default">Preporučeno</option>
          <option value="low">Cijena: niža prvo</option>
          <option value="high">Cijena: viša prvo</option>
        </select>
      </div>
      <p className="mb-5 text-xs text-muted">{products.length} proizvoda</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {pagination.items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      <Pagination
        {...pagination}
        total={products.length}
        onChange={changePage}
      />
      {!products.length && (
        <p className="py-10 text-sm">Nema proizvoda za odabrane kriterije.</p>
      )}
    </Page>
  )
}

function ProductDetail() {
  const { data, add, open } = useContext(Store)

  const { id } = useParams()

  if (!data) return <Loading />

  const product = data.products.find((item) => item.id === id)

  if (!product) return <NotFound />

  return (
    <Page title={product.name}>
      <div className="grid items-center gap-12 md:grid-cols-2">
        <ProductImage
          src={product.image}
          alt={product.name}
          className="h-[450px] w-full rounded-xl object-cover"
        />
        <div>
          <p className="text-xs uppercase tracking-widest text-muted">
            {product.brand}
          </p>
          <p className="mt-5 text-sm leading-7">{product.description}</p>
          <p className="mt-6 text-3xl">{money(product.price)}</p>
          <button
            className={`${primary} mt-7`}
            onClick={() => {
              add(product)

              open()
            }}
          >
            <ShoppingBag size={18} />
            Dodaj u korpu
          </button>
          <p className="mt-5 text-xs text-muted">
            Za informacije o primjeni, obratite se farmaceutu.
          </p>
        </div>
      </div>
    </Page>
  )
}

function AdvicePage() {
  const { data } = useContext(Store)

  const { id } = useParams()

  if (!data) return <Loading />

  const advice = data.advice.find((item) => item.id === id)

  if (id && !advice) return <NotFound />

  return (
    <Page
      title={advice?.title || "Članci"}
      subtitle={
        advice?.summary ||
        "Korisne informacije za male, zdravije svakodnevne izbore."
      }
    >
      {advice ? (
        <article className="max-w-3xl">
          <img
            className="mb-8 max-h-[430px] w-full rounded-xl object-cover"
            src={advice.image}
            alt={advice.title}
          />
          <p className="whitespace-pre-line text-sm leading-8">
            {advice.content}
          </p>
          <p className="mt-8 rounded-lg bg-brand-tint bg-panel-gradient p-5 text-xs leading-6">
            Sadržaj je informativan i ne zamjenjuje savjet ljekara ili
            farmaceuta.
          </p>
        </article>
      ) : (
        <ArticleList />
      )}
    </Page>
  )
}

function Contact() {
  const { data } = useContext(Store)

  const [params] = useSearchParams()

  return (
    <Page
      title={params.get("tema") ? "Pitajte farmaceuta" : "Kontakt"}
      subtitle="Tu smo da saslušamo, pojasnimo i pomognemo vam napraviti informisan izbor."
    >
      <div className="grid gap-12 md:grid-cols-2">
        <Pharmacist />
        <div>
          <h2 className="text-xl font-medium">Obratite nam se</h2>
          {data ? (
            <div className="mt-6 space-y-5 text-sm">
              <a
                className="flex items-center gap-3"
                href={`mailto:${data.contact.email}`}
              >
                <Mail size={19} />
                {data.contact.email}
              </a>
              <a
                className="flex items-center gap-3"
                href={`tel:${data.contact.phone.replace(/\s/g, "")}`}
              >
                <Phone size={19} />
                {data.contact.phone}
              </a>
              <p className="flex items-center gap-3">
                <Clock size={19} />
                {data.contact.hours}
              </p>
              <p className="mt-8 text-xs leading-6 text-muted">
                Kontakt podaci u demonstraciji su primjeri. Za hitna zdravstvena
                stanja obratite se hitnoj medicinskoj službi.
              </p>
            </div>
          ) : (
            <Loading />
          )}
        </div>
      </div>
    </Page>
  )
}

function NotFound() {
  return (
    <Page title="Stranica nije pronađena">
      <Link to="/" className={primary}>
        Povratak na početnu
        <ArrowRight size={16} />
      </Link>
    </Page>
  )
}

const AdminDesign = lazy(() =>
  import("../admin/Admin").then((module) => ({ default: module.Admin })),
)

function AdminPreview() {
  return (
    <AdminAccess>
      <Suspense
        fallback={<div className="p-8">Učitavanje administracije…</div>}
      >
        <AdminDesign />
      </Suspense>
    </AdminAccess>
  )
}

const router = createBrowserRouter([
  { path: "admin", Component: AdminPreview },

  { path: "admin/:section", Component: AdminPreview },

  {
    Component: Root,

    children: [
      { index: true, Component: Home },

      { path: "kategorije", Component: CategoryPage },

      { path: "kategorije/:categoryId", Component: ProductsPage },

      { path: "proizvodi", Component: ProductsPage },

      { path: "proizvodi/:id", Component: ProductDetail },

      { path: "akcija", element: <CollectionSection kind="sale" full /> },
      { path: "popularno", element: <CollectionSection kind="popular" full /> },
      { path: "clanci", Component: AdvicePage },
      { path: "clanci/:id", Component: AdvicePage },
      { path: "savjeti", Component: AdvicePage },

      { path: "savjeti/:id", Component: AdvicePage },

      { path: "kontakt", Component: Contact },

      { path: "*", Component: NotFound },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
