import { confirmedCategoryFlags } from "../lib/product-categorization"
import { Categorization } from "./Categorization"
import { categoryIds, categoryLabel } from "../lib/category-tree"
import { ThemeToggle } from "../components/ThemeToggle"
import { CategoryIcon } from "../components/CategoryIcon"
import { CollectionsEditor } from "./CollectionsEditor"
import { Percent, Star } from "lucide-react"
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react"

import { Link, NavLink, useParams } from "react-router"

import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Package,
  Mail,
  FolderTree,
  FileText,
  Plus,
  Search,
  SlidersHorizontal,
  Pencil,
  Trash2,
  X,
  Check,
  CheckCircle2,
  Image,
  Leaf,
  CircleHelp,
  PanelLeftClose,
  ChevronRight,
  Download,
  Inbox,
  ShieldCheck,
  RefreshCw,
} from "lucide-react"

import {
  useCatalog,
  remoteCatalog,
  type Catalog,
  type Product,
  type Category,
  type Advice,
} from "./catalog"

import {
  matchesProduct,
  effectiveReviewFlags,
  reviewLabels,
} from "./product-tools"

import { Pagination } from "../components/Pagination"

import { paginate } from "../lib/pagination"

type Section = "produkti" | "kategorije" | "clanci" | "posta"

type Entry = Product | Category | Advice

type Edit = { kind: Exclude<Section, "posta">; entry?: Entry }

const button =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-brand bg-brand-gradient px-4 py-2.5 text-xs font-medium text-brand-ink transition hover:bg-brand-hover disabled:opacity-40"

const input =
  "w-full rounded-lg border border-border bg-surface bg-panel-gradient px-3.5 py-2.5 text-sm outline-none focus:border-brand"

const currency = (amount: number) =>
  `${amount.toLocaleString("bs-BA", { minimumFractionDigits: 2 })} KM`

const navigation = [
  { id: "razvrstavanje", label: "Razvrstavanje", icon: FolderTree },
  { id: "akcija", label: "U Akciji", icon: Percent },
  { id: "popularno", label: "Popularno", icon: Star },
  { id: "produkti", label: "Produkti", icon: Package },
  { id: "posta", label: "Pošta", icon: Mail },
  { id: "kategorije", label: "Kategorije", icon: FolderTree },
  { id: "clanci", label: "Članci", icon: FileText },
]

function Modal({
  children,
  close,
  label,
}: {
  children: ReactNode
  close: () => void
  label: string
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-label={label}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-[660px] overflow-auto rounded-2xl border border-border bg-background bg-panel-gradient p-0 text-brand-ink shadow-2xl backdrop:bg-brand-ink/35"
    >
      {children}
    </dialog>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-medium text-muted">
        {label}
      </span>
      {children}
    </label>
  )
}

function Thumbnail({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false)

  useEffect(() => setFailed(false), [product.image])

  return failed || !product.image.trim() ? (
    <span
      className="grid size-12 shrink-0 place-items-center rounded-lg border border-border bg-brand-tint bg-panel-gradient text-muted"
      aria-label="Fotografija nije dostupna"
    >
      <Image size={19} strokeWidth={1.4} />
    </span>
  ) : (
    <img
      src={product.image}
      alt={product.name}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="size-12 shrink-0 rounded-lg border border-border bg-brand-tint bg-panel-gradient object-cover"
    />
  )
}

function Editor({
  edit,
  data,
  save,
  close,
}: {
  edit: Edit
  data: Catalog
  save: (data: Catalog) => Promise<void>
  close: () => void
}) {
  const [busy, setBusy] = useState(false)

  const [error, setError] = useState("")

  const [image, setImage] = useState(
    edit.entry && "image" in edit.entry ? edit.entry.image || "" : "",
  )

  const [categoryIcon, setCategoryIcon] = useState(
    edit.entry && "icon" in edit.entry ? edit.entry.icon : "leaf",
  )
  const product =
    edit.kind === "produkti" ? edit.entry as Product | undefined : undefined

  const category =
    edit.kind === "kategorije" ? edit.entry as Category | undefined : undefined

  const article =
    edit.kind === "clanci" ? edit.entry as Advice | undefined : undefined

  const title = `${edit.entry ? "Uredi" : "Dodaj"} ${
    edit.kind === "produkti"
      ? "produkt"
      : edit.kind === "kategorije"
        ? "kategoriju"
        : "članak"
  }`

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setBusy(true)

    const form = new FormData(event.currentTarget)

    const text = (name: string) => String(form.get(name) || "").trim()

    const id = edit.entry?.id || crypto.randomUUID()

    try {
      if (!text(edit.kind === "clanci" ? "title" : "name"))
        throw new Error("Naziv ne može biti prazan.")

      let next = data

      if (edit.kind === "produkti") {
        let price = Number(text("price"))

        let oldPrice = text("oldPrice") ? Number(text("oldPrice")) : undefined

        if (text("discount")) {
          const discount = Number(text("discount"))
          if (!Number.isFinite(discount) || discount < 1 || discount > 99) throw new Error("Popust mora biti između 1 i 99%.")
          oldPrice = oldPrice || price
          price = Math.round(oldPrice * (1 - discount / 100) * 100) / 100
        }
        if (
          !Number.isFinite(price) ||
          price < 0 ||
          (oldPrice !== undefined &&
            (!Number.isFinite(oldPrice) || oldPrice <= price))
        )
          throw new Error(
            "Provjerite cijene. Stara cijena mora biti viša od nove.",
          )

        const entry: Product = {
          ...product,
          id,
          status: text("status") as Product["status"],
          name: text("name"),
          brand: text("brand"),
          category: text("category"),
          price,
          oldPrice,
          image: text("image"),
          badge: text("badge"),
          description: text("description"),
          reviewFlags: text("confirmCategory") === "on" || (text("category") && (!product || text("category") !== product.category)) ? confirmedCategoryFlags(product?.reviewFlags) : product?.reviewFlags,
        }

        if (
          entry.status === "published" &&
          (!data.categories.some((item) => item.id === entry.category) ||
            entry.price <= 0)
        )
          throw new Error(
            "Za objavu odaberite kategoriju i unesite cijenu veću od 0.",
          )

        if (!entry.category && product?.category) entry.reviewFlags = [...(entry.reviewFlags || []).filter(flag => !["category_manual","category_auto_v1","category_review"].includes(flag)), "category_review"]
        if (text("confirmCategory") === "on" && !data.categories.some(c=>c.id===entry.category)) throw new Error("Prije potvrde odaberite kategoriju.")
        if (entry.image && !entry.image.startsWith("https://"))
          throw new Error("Slika mora koristiti HTTPS adresu.")

        next = {
          ...data,
          products: edit.entry
            ? data.products.map((item) => (item.id === id ? entry : item))
            : [...data.products, entry],
        }
      } else if (edit.kind === "kategorije") {
        if (
          data.categories.some(
            (item) =>
              item.id !== id &&
              item.name.toLocaleLowerCase() ===
                text("name").toLocaleLowerCase() && (item.parentId || "") === text("parentId"),
          )
        )
          throw new Error("Kategorija s ovim nazivom već postoji.")

        const entry: Category = {
          ...category,
          id,
          name: text("name"),
          description: text("description"),
          icon: text("icon"),
          parentId: text("parentId") || undefined,
        }

        if (entry.parentId && (!data.categories.some(c => c.id === entry.parentId) || categoryIds(data.categories, id).has(entry.parentId))) throw new Error("Odaberite ispravnu nadređenu kategoriju.")
        next = {
          ...data,
          categories: edit.entry
            ? data.categories.map((item) => (item.id === id ? entry : item))
            : [...data.categories, entry],
        }
      } else {
        const entry: Advice = {
          id,
          title: text("title"),
          summary: text("summary"),
          image: text("image"),
          content: text("content"),
          tag: text("tag"),
        }

        next = {
          ...data,
          advice: edit.entry
            ? data.advice.map((item) => (item.id === id ? entry : item))
            : [...data.advice, entry],
        }
      }

      await save(next)
      close()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Spremanje nije uspjelo.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      close={() => {
        if (!busy) close()
      }}
      label={title}
    >
      <form onSubmit={submit}>
        <div className="flex items-center justify-between border-b border-border px-7 py-5">
          <div>
            <p className="mb-1 text-xs uppercase tracking-[0.14em] text-muted">
              Upravljanje sadržajem
            </p>
            <h2 className="text-xl font-medium">{title}</h2>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={close}
            aria-label="Zatvori obrazac"
          >
            <X size={20} />
          </button>
        </div>
        <div className="space-y-5 p-7">
          {edit.kind !== "clanci" && (
            <Field label="Naziv *">
              <input
                autoFocus
                className={input}
                name="name"
                required
                defaultValue={product?.name || category?.name}
              />
            </Field>
          )}
          {edit.kind === "produkti" && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Brend">
                  <input
                    className={input}
                    name="brand"
                    defaultValue={product?.brand}
                  />
                </Field>
                <Field label="Kategorija">
                  <select
                    className={input}
                    name="category"
                    defaultValue={product?.category || ""}
                  >
                    <option value="">Bez kategorije</option>
                    {data.categories.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Cijena (KM) *">
                  <input
                    className={input}
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    name="price"
                    defaultValue={product?.price}
                  />
                </Field>
                <Field label="Stara cijena (KM)">
                  <input
                    className={input}
                    type="number"
                    min="0"
                    step="0.01"
                    name="oldPrice"
                    defaultValue={product?.oldPrice}
                  />
                </Field>
              </div>
              <Field label="Novi popust (%)"><input className={input} name="discount" type="number" min="1" max="99" step="1" placeholder="Npr. 15"/><span className="mt-2 block text-xs text-muted">Računa novu cijenu od stare cijene, ili unesene cijene ako stara nije navedena. Svaki sniženi proizvod automatski dobija kružnu oznaku popusta.</span></Field>
              <Field label="Oznaka na kartici">
                <input
                  className={input}
                  name="badge"
                  placeholder="Npr. Novo, Popularno, −20%"
                  defaultValue={product?.badge}
                />
              </Field>
              <Field label="Kratki opis">
                <textarea
                  className={input}
                  name="description"
                  rows={3}
                  defaultValue={product?.description}
                />
              </Field>
            </>
          )}
          {edit.kind === "produkti" && (
            <>
              <Field label="Potvrda kategorije"><span className="flex items-start gap-3 text-sm"><input type="checkbox" name="confirmCategory" className="mt-1"/><span>Potvrđujem odabranu kategoriju. Automatsko razvrstavanje je ubuduće neće mijenjati.</span></span></Field>
              <Field label="Status">
                <select
                  className={input}
                  name="status"
                  defaultValue={product?.status || "draft"}
                >
                  <option value="draft">Nacrt — samo u adminu</option>
                  <option value="published">
                    Objavljeno — vidljivo na stranici
                  </option>
                </select>
              </Field>
              {product?.sourceId && (
                <div className="rounded-lg border border-border bg-brand-tint bg-panel-gradient p-4 text-xs leading-6">
                  <p>
                    ID iz programa: {product.sourceId} · Šifra: {product.sku}
                  </p>
                  <p className="break-all">Barkod: {product.barcode}</p>
                  <p>
                    Izvorna vrsta: {product.sourceType} · Jedinica:{" "}
                    {product.unit}
                  </p>
                  {effectiveReviewFlags(product).map((flag) => (
                    <p key={flag} className="text-[#a46550]">
                      {reviewLabels[flag] || flag}
                    </p>
                  ))}
                </div>
              )}
            </>
          )}
          {edit.kind === "kategorije" && (
            <>
              <Field label="Nadređena kategorija"><select className={input} name="parentId" defaultValue={category?.parentId || ''}><option value="">Glavna kategorija</option>{data.categories.filter(c => !categoryIds(data.categories, category?.id || '').has(c.id)).map(c => <option key={c.id} value={c.id}>{categoryLabel(data.categories, c.id)}</option>)}</select></Field>
              <Field label="Opis kategorije">
                <textarea
                  className={input}
                  name="description"
                  rows={3}
                  defaultValue={category?.description}
                />
              </Field>
              <Field label="Ikonica">
                <span className="mb-3 inline-flex rounded-lg bg-brand-soft bg-brand-wash p-3">
                  <CategoryIcon icon={categoryIcon} />
                </span>
                <select
                  className={input}
                  name="icon"
                  value={categoryIcon}
                  onChange={(event) => setCategoryIcon(event.target.value)}
                >
                  <option value="leaf">Priroda · list</option>
                  <option value="heart">Zdravlje · srce</option>
                  <option value="beauty">Njega · kap</option>
                  <option value="pill">Vitamini · kapsula</option>
                  <option value="baby">Mama i beba</option>
                  <option value="sun">Sunce</option><option value="bone">Kosti i zglobovi</option><option value="shield">Zaštita</option><option value="energy">Vitalnost</option><option value="eye">Oči</option><option value="brain">Nervni sistem</option><option value="droplet">Kap</option><option value="plus">Ostalo</option><option value="gauge">Aparati i pomagala</option><option value="sport">Sport i rekreacija</option>
                </select>
              </Field>
            </>
          )}
          {edit.kind === "clanci" && (
            <>
              <Field label="Naslov *">
                <input
                  autoFocus
                  className={input}
                  name="title"
                  required
                  defaultValue={article?.title}
                />
              </Field>
              <Field label="Tema *">
                <input
                  className={input}
                  name="tag"
                  required
                  defaultValue={article?.tag}
                />
              </Field>
              <Field label="Sažetak *">
                <textarea
                  className={input}
                  name="summary"
                  required
                  rows={2}
                  defaultValue={article?.summary}
                />
              </Field>
              <Field label="Sadržaj članka *">
                <textarea
                  className={input}
                  name="content"
                  required
                  rows={8}
                  defaultValue={article?.content}
                />
              </Field>
            </>
          )}
          {edit.kind !== "kategorije" && (
            <Field
              label={
                edit.kind === "produkti"
                  ? "URL fotografije (opcionalno)"
                  : "URL fotografije *"
              }
            >
              <input
                className={input}
                name="image"
                type="url"
                required={edit.kind === "clanci"}
                value={image}
                onChange={(event) => setImage(event.target.value)}
                placeholder="https://…"
              />
              <span className="mt-2 block text-[13px] text-muted">
                Koristite URL fotografije iz vašeg sistema za datoteke.
              </span>
              {image.startsWith("https://") && (
                <img
                  className="mt-3 h-32 w-full rounded-lg bg-brand-soft bg-brand-wash object-contain"
                  src={image}
                  alt="Pregled fotografije"
                />
              )}
            </Field>
          )}
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-xs text-red-800"
            >
              {error}
            </p>
          )}
          <div className="flex items-center gap-2 rounded-lg bg-brand-tint bg-panel-gradient p-3 text-[13px] text-muted">
            <CheckCircle2 size={16} />
            Nacrti ostaju u adminu. Samo objavljeni proizvodi prikazuju se na
            stranici.
          </div>
        </div>
        <div className="flex justify-end gap-3 border-t border-border px-7 py-5">
          <button
            type="button"
            disabled={busy}
            onClick={close}
            className="rounded-lg border border-border px-5 py-2.5 text-xs"
          >
            Odustani
          </button>
          <button className={button} disabled={busy}>
            <Check size={16} />
            {busy ? "Spremanje…" : "Sačuvaj promjene"}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function Admin() {
  const { section = "produkti" } = useParams()

  const current = navigation.find((item) => item.id === section)

  const { data, error, save } = useCatalog()

  const [query, setQuery] = useState("")

  const [filter, setFilter] = useState("")

  const [imageFilter, setImageFilter] = useState("")

  const [statusFilter, setStatusFilter] = useState("")

  const [reviewFilter, setReviewFilter] = useState("")

  const [sort, setSort] = useState("default")

  const [page, setPage] = useState(1)

  const [selected, setSelected] = useState<string[]>([])

  const [edit, setEdit] = useState<Edit | null>(null)

  const [deleting, setDeleting] = useState<string[] | null>(null)

  const [notice, setNotice] = useState("")

  const [deleteError, setDeleteError] = useState("")

  const [busy, setBusy] = useState(false)

  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    setQuery("")
    setFilter("")
    setImageFilter("")
    setStatusFilter("")
    setReviewFilter("")
    setPage(1)
    setSelected([])
    setNotice("")
  }, [section])

  useEffect(() => {
    setPage(1)
    setSelected([])
  }, [query, filter, sort, imageFilter, statusFilter, reviewFilter])

  const saved = async (next: Catalog) => {
    await save(next)
    setNotice("Promjene su sačuvane. Nacrti ostaju vidljivi samo u adminu.")
  }

  const askDelete = (ids: string[]) => {
    setDeleteError("")
    setDeleting(ids)
  }

  const remove = async () => {
    if (!data || !deleting) return

    setBusy(true)
    setDeleteError("")

    try {
      if (
        section === "kategorije" &&
        data.products.some((item) => deleting.includes(item.category))
      )
        throw new Error(
          "Kategorija sadrži produkte. Premjestite ili obrišite produkte prije brisanja kategorije.",
        )

      if (section === "kategorije" && data.categories.some(c => c.parentId && deleting.includes(c.parentId) && !deleting.includes(c.id))) throw new Error("Kategorija sadrži potkategorije. Prvo ih premjestite ili uklonite.")
      await save({
        ...data,
        products:
          section === "produkti"
            ? data.products.filter((item) => !deleting.includes(item.id))
            : data.products,
        categories:
          section === "kategorije"
            ? data.categories.filter((item) => !deleting.includes(item.id))
            : data.categories,
        advice:
          section === "clanci"
            ? data.advice.filter((item) => !deleting.includes(item.id))
            : data.advice,
      })

      setSelected([])
      setDeleting(null)
      setNotice("Odabrani sadržaj je obrisan.")
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Brisanje nije uspjelo.",
      )
    } finally {
      setBusy(false)
    }
  }

  const matchingCategoryIds = filter && filter !== "__none" && data ? categoryIds(data.categories, filter) : null
  const products = (data?.products || [])
    .filter((item) =>
      matchesProduct(
        item,
        query,
        matchingCategoryIds ? "" : filter,
        imageFilter,
        statusFilter,
        reviewFilter,
      ) && (!matchingCategoryIds || matchingCategoryIds.has(item.category)),
    )
    .sort((first, second) =>
      sort === "name"
        ? first.name.localeCompare(second.name)
        : sort === "price"
          ? first.price - second.price
          : 0,
    )

  const pagination = paginate(products, page, 8)

  const visible = pagination.items

  const allChecked =
    visible.length > 0 && visible.every((item) => selected.includes(item.id))

  const toggle = (id: string) =>
    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    )

  return (
    <div className="admin-shell min-h-screen bg-background text-brand-ink md:flex">
      <aside
        className={`flex shrink-0 flex-col border-r border-border bg-background bg-brand-wash md:sticky md:top-0 md:h-screen ${
          collapsed ? "md:w-[88px]" : "md:w-[242px]"
        }`}
      >
        <div
          className={`flex items-center gap-3 px-6 py-8 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand bg-brand-gradient text-brand-ink">
            <Leaf size={19} strokeWidth={1.5} />
          </span>
          {!collapsed && (
            <div>
              <p className="text-sm font-semibold">Administracija</p>
              <p className="mt-1 text-xs text-muted">APOTEKA UNA</p>
            </div>
          )}
        </div>
        {!collapsed && (
          <p className="px-7 pb-3 pt-3 text-[13px] font-medium uppercase tracking-[0.16em] text-muted">
            Radni prostor
          </p>
        )}
        <nav className="flex gap-1 overflow-x-auto px-3 md:flex-col">
          {navigation.map((item) => (
            <NavLink
              title={item.label}
              to={`/admin/${item.id}`}
              key={item.id}
              className={() =>
                `flex shrink-0 items-center gap-2 rounded-lg px-2 py-3.5 text-[13px] transition md:gap-3 md:px-4 md:text-xs ${
                  section === item.id
                    ? "bg-brand-soft bg-brand-wash font-semibold text-brand-ink"
                    : "text-muted hover:bg-brand-tint"
                }`
              }
            >
              <item.icon size={18} strokeWidth={1.6} />
              {!collapsed && (
                <>
                  <span>{item.label}</span>
                  {item.id === "produkti" && (
                    <span className="ml-auto rounded bg-surface/70 px-1.5 py-0.5 text-[9px]">
                      {data?.products.length || 0}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto hidden p-4 md:block">
          {!collapsed && (
            <div className="mb-5 rounded-xl border border-border bg-brand-tint bg-panel-gradient p-4">
              <span className="grid size-7 place-items-center rounded-lg bg-surface bg-panel-gradient">
                <CircleHelp size={16} className="text-muted" />
              </span>
              <p className="mt-3 text-xs font-medium">Sve na jednom mjestu.</p>
              <p className="mt-2 text-xs leading-5 text-muted">
                Vaša ponuda i sadržaj, uvijek pod kontrolom.
              </p>
              <StorefrontLink
                to="/"
                className="mt-4 flex items-center gap-2 text-xs font-medium"
              >
                Pogledaj web stranicu
                <ArrowUpRight size={13} />
              </StorefrontLink>
            </div>
          )}
          <button
            aria-label="Promijeni širinu navigacije"
            onClick={() => setCollapsed(!collapsed)}
            className="flex w-full items-center gap-3 border-t border-border px-3 pt-5 text-[13px] text-muted"
          >
            <PanelLeftClose size={17} />
            {!collapsed && "Sažmi navigaciju"}
          </button>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex h-[78px] items-center justify-between gap-4 border-b border-border bg-background bg-panel-gradient px-6 lg:px-9">
          <div className="flex items-center gap-2 text-[13px] text-muted">
            <span>Radni prostor</span>
            <ChevronRight size={13} />
            <span className="text-brand-ink">
              {current?.label || "Stranica"}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 text-xs text-muted sm:flex">
              <span className="size-1.5 rounded-full bg-brand" />
              {remoteCatalog ? "API povezan" : "Demo prostor"}
            </span>
            <ThemeToggle />
            <StorefrontLink
              to="/"
              className="flex items-center gap-2 rounded-lg border border-border bg-surface bg-panel-gradient px-3 py-2 text-[13px]"
            >
              Otvori stranicu
              <ArrowUpRight size={14} />
            </StorefrontLink>
          </div>
        </header>
        <main className="mx-auto max-w-[1450px] px-5 py-8 lg:px-9 lg:py-10">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.17em] text-muted">
                Upravljanje{" "}
                {section === "posta" ? "komunikacijom" : "sadržajem"}
              </p>
              <h1 className="text-[30px] font-medium tracking-[-0.015em]">
                {current?.label || "Stranica nije pronađena"}
                <span className="text-muted">.</span>
              </h1>
              <p className="mt-2 text-xs text-muted">
                {section === "produkti"
                  ? "Organizujte ponudu. Svaki produkt, na pravom mjestu."
                  : section === "kategorije"
                    ? "Jasne kategorije za jednostavnije pronalaženje proizvoda."
                    : section === "razvrstavanje" ? "Provjerite prijedloge i potvrdite raspored proizvoda po kategorijama." : section === "akcija" || section === "popularno"
                      ? "Odaberite proizvode i uredite njihov prikaz na stranici."
                      : section === "clanci"
                        ? "Korisni savjeti i stručan sadržaj za vaše posjetioce."
                        : "Sva pitanja i poruke vaših posjetilaca na jednom mjestu."}
              </p>
            </div>
            {current &&
              section !== "posta" &&
              section !== "akcija" &&
              section !== "popularno" && section !== "razvrstavanje" && (
                <button
                  disabled={!data}
                  className={button}
                  onClick={() => setEdit({ kind: section as Edit["kind"] })}
                >
                  <Plus size={16} />
                  {section === "produkti"
                    ? "Dodaj produkt"
                    : section === "kategorije"
                      ? "Dodaj kategoriju"
                      : "Dodaj članak"}
                </button>
              )}
          </div>
          {!remoteCatalog && (
            <div className="mb-6 flex items-start gap-2 rounded-lg border border-border bg-brand-tint bg-panel-gradient px-4 py-3 text-xs leading-5 text-muted">
              <ShieldCheck size={15} className="mt-0.5 shrink-0" />
              <span>
                Demo administracija · Promjene se čuvaju samo u ovom
                pregledniku; javna stranica se ne mijenja. Za produkciju su
                potrebni backend i zaštićena administratorska prijava.
              </span>
            </div>
          )}
          {notice && (
            <div
              role="status"
              className="mb-5 flex items-center justify-between rounded-lg border border-border bg-brand-soft bg-brand-wash p-3 text-xs"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 size={16} />
                {notice}
              </span>
              <button
                onClick={() => setNotice("")}
                aria-label="Zatvori obavijest"
              >
                <X size={14} />
              </button>
            </div>
          )}
          {!data ? (
            <div
              role="status"
              className="rounded-xl border border-border bg-surface bg-panel-gradient p-12 text-center text-sm text-muted"
            >
              {error || "Učitavamo radni prostor…"}
            </div>
          ) : (
            <>
              {(section === "akcija" || section === "popularno") && (
                <CollectionsEditor
                  key={section}
                  data={data}
                  kind={section === "akcija" ? "sale" : "popular"}
                  save={saved}
                />
              )}
              {section === "razvrstavanje" && <Categorization data={data} save={saved} editProduct={product => setEdit({kind:"produkti",entry:product})} />}
              {section === "produkti" && (
                <>
                  <div className="mb-7 grid grid-cols-2 gap-4 xl:grid-cols-4">
                    {[
                      {
                        label: "Ukupno produkata",
                        value: data.products.length,
                        icon: Package,
                        sub: "Vaša cjelokupna ponuda",
                      },
                      {
                        label: "Aktivne kategorije",
                        value: data.categories.length,
                        icon: FolderTree,
                        sub: "Organizovane prema potrebama",
                      },
                      {
                        label: "Bez slike",
                        value: data.products.filter(
                          (item) => !item.image.trim(),
                        ).length,
                        icon: Image,
                        sub: "Za postepeno dopunjavanje",
                      },
                      {
                        label: "Objavljeno na stranici",
                        value: data.products.filter(
                          (item) => item.status === "published",
                        ).length,
                        icon: CheckCircle2,
                        sub: "Vidljivo vašim posjetiocima",
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-xl border border-border bg-surface px-5 py-5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs text-muted">
                            {stat.label}
                          </p>
                          <stat.icon
                            size={16}
                            strokeWidth={1.4}
                            className="text-muted"
                          />
                        </div>
                        <p className="mt-3 text-[28px] font-medium leading-none">
                          {String(stat.value).padStart(2, "0")}
                        </p>
                        <p className="mt-3 text-[9px] text-muted">
                          {stat.sub}
                        </p>
                      </div>
                    ))}
                  </div>
                  <section className="overflow-hidden rounded-xl border border-border bg-background bg-panel-gradient">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-5">
                      <div className="flex items-center gap-3">
                        <h2 className="text-sm font-medium">Svi produkti</h2>
                        <span className="rounded-full bg-brand-soft bg-brand-wash px-2 py-0.5 text-xs text-muted">
                          {data.products.length}
                        </span>
                      </div>
                      <div className="flex gap-4">
                        <span className="hidden items-center gap-1.5 text-xs text-muted sm:flex">
                          <RefreshCw size={12} />
                          Usklađeno s web stranicom
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 px-5 py-4">
                      <div className="flex min-w-[210px] flex-1 items-center gap-2 rounded-lg border border-border bg-background bg-panel-gradient px-3">
                        <Search size={16} className="text-muted" />
                        <input
                          value={query}
                          onChange={(event) => setQuery(event.target.value)}
                          placeholder="Naziv, brend, šifra ili barkod…"
                          aria-label="Pretraži produkte"
                          className="w-full bg-transparent py-2.5 text-[13px] outline-none"
                        />
                      </div>
                      <select
                        className="rounded-lg border border-border bg-surface bg-panel-gradient px-3 py-2.5 text-[13px] text-muted"
                        value={filter}
                        aria-label="Filtriraj kategorije"
                        onChange={(event) => setFilter(event.target.value)}
                      >
                        <option value="">Sve kategorije</option>
                        <option value="__none">Bez kategorije</option>
                        {data.categories.map((item) => (
                          <option value={item.id} key={item.id}>
                            {categoryLabel(data.categories, item.id)}
                          </option>
                        ))}
                      </select>
                      <select
                        className="rounded-lg border border-border bg-surface bg-panel-gradient px-3 py-2.5 text-[13px] text-muted"
                        value={sort}
                        aria-label="Sortiraj produkte"
                        onChange={(event) => setSort(event.target.value)}
                      >
                        <option value="default">Redoslijed prikaza</option>
                        <option value="name">Naziv A–Z</option>
                        <option value="price">Cijena: niža prvo</option>
                      </select>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 border-t border-border px-5 py-4">
                      <select
                        aria-label="Filtriraj slike"
                        value={imageFilter}
                        onChange={(event) => setImageFilter(event.target.value)}
                        className="rounded-lg border border-border bg-surface bg-panel-gradient px-3 py-2.5 text-xs"
                      >
                        <option value="">Sve slike</option>
                        <option value="missing">Bez slike</option>
                        <option value="present">Sa slikom</option>
                      </select>
                      <select
                        aria-label="Filtriraj status"
                        value={statusFilter}
                        onChange={(event) =>
                          setStatusFilter(event.target.value)
                        }
                        className="rounded-lg border border-border bg-surface bg-panel-gradient px-3 py-2.5 text-xs"
                      >
                        <option value="">Svi statusi</option>
                        <option value="draft">Nacrti</option>
                        <option value="published">Objavljeni</option>
                      </select>
                      <select
                        aria-label="Filtriraj provjeru"
                        value={reviewFilter}
                        onChange={(event) =>
                          setReviewFilter(event.target.value)
                        }
                        className="rounded-lg border border-border bg-surface bg-panel-gradient px-3 py-2.5 text-xs"
                      >
                        <option value="">Svi podaci</option>
                        <option value="review">Za provjeru</option><option value="category">Kategorija za pregled</option><option value="regulatory">Provjeriti regulatorni status</option>
                      </select>
                      <p className="text-xs text-muted">
                        {products.length} rezultata · Bez slike znači da URL
                        nije dodan.
                      </p>
                    </div>
                    {selected.length > 0 && (
                      <div className="flex items-center gap-5 bg-brand-tint bg-panel-gradient px-5 py-3 text-xs">
                        <span>{selected.length} odabrano</span>
                        <button
                          className="flex items-center gap-2 text-[#a46550]"
                          onClick={() => askDelete(selected)}
                        >
                          <Trash2 size={14} />
                          Obriši odabrane
                        </button>
                        <button
                          onClick={() => setSelected([])}
                          className="ml-auto"
                        >
                          Poništi odabir
                        </button>
                      </div>
                    )}
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[730px] text-left">
                        <thead className="border-y border-border bg-background bg-panel-gradient text-[9px] font-medium uppercase tracking-[0.07em] text-muted">
                          <tr>
                            <th className="w-12 py-3 pl-5">
                              <input
                                type="checkbox"
                                aria-label="Odaberi sve vidljive produkte"
                                checked={allChecked}
                                onChange={() =>
                                  setSelected((previous) =>
                                    allChecked
                                      ? previous.filter(
                                          (id) =>
                                            !visible.some(
                                              (item) => item.id === id,
                                            ),
                                        )
                                      : Array.from(
                                          new Set([
                                            ...previous,
                                            ...visible.map((item) => item.id),
                                          ]),
                                        ),
                                  )
                                }
                                className="size-3.5 accent-brand"
                              />
                            </th>
                            <th className="px-2">Produkt</th>
                            <th className="px-4">Kategorija</th>
                            <th className="px-4">Cijena</th>
                            <th className="px-4">Status</th>
                            <th className="pr-5 text-right">Opcije</th>
                          </tr>
                        </thead>
                        <tbody>
                          {visible.map((product) => (
                            <tr
                              key={product.id}
                              className="border-b border-border transition hover:bg-background"
                            >
                              <td className="pl-5">
                                <input
                                  type="checkbox"
                                  checked={selected.includes(product.id)}
                                  onChange={() => toggle(product.id)}
                                  aria-label={`Odaberi ${product.name}`}
                                  className="size-3.5 accent-brand"
                                />
                              </td>
                              <td className="px-2 py-5">
                                <div className="flex items-center gap-3">
                                  <Thumbnail product={product} />
                                  <div>
                                    <button
                                      onClick={() =>
                                        setEdit({
                                          kind: "produkti",
                                          entry: product,
                                        })
                                      }
                                      className="text-xs font-medium"
                                    >
                                      {product.name}
                                    </button>
                                    <p className="mt-1 text-xs text-muted">
                                      {product.brand ||
                                        "Proizvođač nije unesen"}
                                    </p>
                                    <p className="mt-1 break-all text-xs text-muted">
                                      Šifra: {product.sku || "—"} · Barkod:{" "}
                                      {product.barcode || "—"}
                                    </p>
                                    {effectiveReviewFlags(product).length >
                                      0 && (
                                      <p className="mt-1 text-xs text-[#a46550]">
                                        Za provjeru ·{" "}
                                        {effectiveReviewFlags(product).length}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="px-4">
                                <span className="rounded-md bg-brand-tint bg-panel-gradient px-2 py-1 text-xs text-muted">
                                  {data.categories.find(
                                    (item) => item.id === product.category,
                                  )?.name || "Bez kategorije"}
                                </span>
                              </td>
                              <td className="px-4">
                                <p className="text-[13px] font-medium tabular-nums">
                                  {currency(product.price)}
                                </p>
                                {product.oldPrice && (
                                  <p className="mt-1 text-[9px] text-muted line-through">
                                    {currency(product.oldPrice)}
                                  </p>
                                )}
                              </td>
                              <td className="px-4">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint bg-panel-gradient px-2 py-1 text-[9px] text-muted">
                                  <span className="size-1 rounded-full bg-brand" />
                                  {product.status === "published"
                                    ? "Objavljeno"
                                    : "Nacrt"}
                                </span>
                              </td>
                              <td className="pr-5">
                                <div className="flex justify-end gap-2">
                                  <button
                                    title="Uredi produkt"
                                    aria-label={`Uredi ${product.name}`}
                                    onClick={() =>
                                      setEdit({
                                        kind: "produkti",
                                        entry: product,
                                      })
                                    }
                                    className="rounded-md p-2 text-muted hover:bg-brand-soft"
                                  >
                                    <Pencil size={14} />
                                  </button>
                                  <button
                                    title="Obriši produkt"
                                    aria-label={`Obriši ${product.name}`}
                                    onClick={() => askDelete([product.id])}
                                    className="rounded-md p-2 text-[#ad9e8f] hover:bg-[#f7e8df]"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {!visible.length && (
                        <div className="p-14 text-center">
                          <Package
                            className="mx-auto mb-4 text-muted"
                            size={30}
                          />
                          <p className="text-sm">Nema pronađenih produkata</p>
                          <p className="mt-2 text-xs text-muted">
                            Promijenite kriterije ili dodajte prvi produkt.
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="px-5">
                      <Pagination
                        {...pagination}
                        total={products.length}
                        onChange={setPage}
                      />
                    </div>
                  </section>
                  <div className="mt-6 flex items-center gap-2 text-xs text-muted">
                    <Image size={14} />
                    Slike, nazivi i cijene dolaze iz zajedničkog kataloga — bez
                    duplog unosa.
                  </div>
                </>
              )}
              {(section === "kategorije" || section === "clanci") && (
                <>
                  <div className="mb-6 flex max-w-md items-center gap-3 rounded-lg border border-border bg-surface bg-panel-gradient px-4">
                    <Search size={17} className="text-muted" />
                    <input
                      className="w-full bg-transparent py-3 text-xs outline-none"
                      aria-label="Pretraži sadržaj"
                      placeholder={
                        section === "kategorije"
                          ? "Pretražite kategorije…"
                          : "Pretražite članke…"
                      }
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                    />
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {(section === "kategorije" ? data.categories : data.advice)
                      .filter((item) =>
                        ("name" in item ? item.name : item.title)
                          .toLocaleLowerCase()
                          .includes(query.toLocaleLowerCase()),
                      )
                      .map((item) => (
                        <article
                          key={item.id}
                          className="overflow-hidden rounded-xl border border-border bg-background bg-panel-gradient"
                        >
                          {"title" in item ? (
                            <img
                              src={item.image}
                              alt={item.title}
                              className="h-40 w-full object-cover"
                            />
                          ) : (
                            <div className="px-5 pt-5">
                              <span className="grid size-10 place-items-center rounded-lg bg-brand-soft bg-brand-wash">
                                <CategoryIcon icon={item.icon} />
                              </span>
                            </div>
                          )}
                          <div className="p-5">
                            <p className="mb-2 text-xs text-muted">
                              {"title" in item
                                ? item.tag
                                : `${data.products.filter((product) => product.category === item.id).length} produkata`}
                            </p>
                            <h2 className="text-base font-medium">
                              {"name" in item ? categoryLabel(data.categories, item.id) : item.title}
                            </h2>
                            <p className="mt-3 line-clamp-2 text-xs leading-6 text-muted">
                              {"description" in item
                                ? item.description
                                : item.summary}
                            </p>
                            <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                              <StorefrontLink
                                className="flex items-center gap-1 text-xs text-muted"
                                to={
                                  section === "kategorije"
                                    ? `/kategorije/${item.id}`
                                    : `/clanci/${item.id}`
                                }
                              >
                                Pogledaj na stranici
                                <ArrowUpRight size={12} />
                              </StorefrontLink>
                              <div className="flex gap-3">
                                <button
                                  aria-label="Uredi"
                                  onClick={() =>
                                    setEdit({
                                      kind: section as Edit["kind"],
                                      entry: item,
                                    })
                                  }
                                >
                                  <Pencil
                                    size={14}
                                    className="text-muted"
                                  />
                                </button>
                                <button
                                  aria-label="Obriši"
                                  onClick={() => askDelete([item.id])}
                                >
                                  <Trash2
                                    size={14}
                                    className="text-[#af9d8b]"
                                  />
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                      ))}
                  </div>
                  {!(
                    section === "kategorije" ? data.categories : data.advice
                  ).some((item) =>
                    ("name" in item ? item.name : item.title)
                      .toLocaleLowerCase()
                      .includes(query.toLocaleLowerCase()),
                  ) && (
                    <p className="rounded-xl border border-border bg-surface bg-panel-gradient p-12 text-center text-sm text-muted">
                      Nema sadržaja za prikaz. Dodajte novu stavku ili
                      promijenite pretragu.
                    </p>
                  )}
                </>
              )}
              {section === "posta" && (
                <section className="overflow-hidden rounded-xl border border-border bg-background bg-panel-gradient">
                  <div className="flex items-center gap-3 border-b border-border p-5">
                    <Inbox size={18} className="text-muted" />
                    <h2 className="text-sm font-medium">Dolazna pošta</h2>
                    <span className="rounded-full bg-brand-tint bg-panel-gradient px-2 py-0.5 text-xs text-muted">
                      0
                    </span>
                  </div>
                  <div className="mx-auto flex max-w-md flex-col items-center px-6 py-20 text-center">
                    <span className="grid size-20 place-items-center rounded-2xl border border-border bg-brand-tint bg-panel-gradient">
                      <Mail
                        size={33}
                        strokeWidth={1.25}
                        className="text-muted"
                      />
                    </span>
                    <h2 className="mt-7 text-xl font-medium">
                      Spremni za razgovor.
                    </h2>
                    <p className="mt-3 text-xs leading-6 text-muted">
                      Ovdje će se prikazivati pitanja za farmaceuta i poruke s
                      kontakt stranice.
                    </p>
                    <p className="mt-5 rounded-lg bg-brand-tint bg-panel-gradient p-4 text-[13px] leading-6 text-muted">
                      Prijem i slanje poruka još nisu povezani s backendom. Nema
                      demonstracijskih poruka niti simuliranog slanja.
                    </p>
                    <StorefrontLink
                      to="/kontakt"
                      className="mt-6 flex items-center gap-2 text-xs text-muted"
                    >
                      Pogledaj kontakt stranicu
                      <ArrowUpRight size={14} />
                    </StorefrontLink>
                  </div>
                </section>
              )}
              {!current && (
                <StorefrontLink to="/admin" className={button}>
                  Povratak na produkte
                </StorefrontLink>
              )}
            </>
          )}
          <footer className="mt-10 flex items-center justify-between border-t border-border pt-5 text-[9px] text-muted">
            <span>Online apoteka · Administrativni prostor</span>
            <span>Pažljivo, u svakom detalju.</span>
          </footer>
        </main>
      </div>
      {edit && data && (
        <Editor
          edit={edit}
          data={data}
          save={saved}
          close={() => setEdit(null)}
        />
      )}
      {deleting && (
        <Modal
          label="Potvrda brisanja"
          close={() => {
            if (!busy) setDeleting(null)
          }}
        >
          <div className="p-7">
            <span className="grid size-11 place-items-center rounded-xl bg-[#f6e9df] text-[#ad7e61]">
              <Trash2 size={21} />
            </span>
            <h2 className="mt-5 text-xl font-medium">
              Obrisati odabrani sadržaj?
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              Broj odabranih stavki: {deleting.length}. Sadržaj će biti uklonjen
              i s javne stranice. Ova radnja se ne može poništiti.
            </p>
            {deleteError && (
              <p
                role="alert"
                className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-800"
              >
                {deleteError}
              </p>
            )}
            <div className="mt-7 flex justify-end gap-3">
              <button
                disabled={busy}
                onClick={() => setDeleting(null)}
                className="rounded-lg border border-border px-4 py-2.5 text-xs"
              >
                Odustani
              </button>
              <button
                disabled={busy}
                onClick={remove}
                className="rounded-lg bg-[#a46e53] px-4 py-2.5 text-xs text-white disabled:opacity-40"
              >
                {busy ? "Brisanje…" : "Da, obriši"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

function StorefrontLink({
  to,
  children,
  className,
}: {
  to: string
  children: ReactNode
  className?: string
}) {
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  )
}
