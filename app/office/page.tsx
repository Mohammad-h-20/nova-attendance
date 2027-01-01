"use client";
import BrandMark from "@/components/BrandMark";
import AppearanceSettings from "@/components/AppearanceSettings";
import { useTheme } from "@/components/ThemeProvider";
import {
  Menu,
  Sun,
  Moon,
  Palette,
  ChevronDown,
  Clock3,
  LogOut,
  Check,
  UserPlus,
  ArrowUpLeft,
} from "lucide-react";
import { PersianDate } from "@/components/payroll/ui";
import NumberPattern from "./NumberPattern";
import { useEffect, useState } from "react";
import {
  sections,
  keys,
  states,
  fields,
  defaults,
  types,
  digits,
  openItem,
  Kind,
} from "@/lib/office";
import {
  FolderOpen,
  Files,
  FileSignature,
  ShieldCheck,
  Package,
  NotepadText,
  Building2,
  Rows3,
  Workflow,
  Bell,
  History,
  Search,
  Plus,
  ChevronLeft,
  UserRound,
  Printer,
  Download,
  X,
  Landmark,
  Inbox,
  ChartColumn,
  Archive,
  LayoutDashboard,
  BookOpen,
} from "lucide-react";
import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
import "./office.css";

const names: any = {
  home: "پیشخوان",
  identity: "اطلاعات هویتی",
  alerts: "هشدارها",
  history: "تاریخچه",
  reports: "گزارش‌ها",
  archive: "بایگانی",
  ...Object.fromEntries(keys.map((k) => [k, sections[k][0]])),
};
const icons: any = {
  home: LayoutDashboard,
  person: FolderOpen,
  identity: UserRound,
  document: Files,
  contract: FileSignature,
  guarantee: ShieldCheck,
  order: Landmark,
  asset: Package,
  form: Rows3,
  task: Workflow,
  company: Building2,
  alerts: Bell,
  history: History,
  request: Inbox,
  reports: ChartColumn,
  archive: Archive,
  rule: BookOpen,
};
const fieldGroups: Record<string, Record<string, string>> = {
  person: {
    "کد ملی": "مشخصات هویتی",
    تلفن: "راه‌های ارتباطی",
    تحصیلات: "تحصیلات و تجربه",
    واحد: "اطلاعات سازمانی",
    "تاریخ خاتمه": "پایان همکاری و بایگانی",
  },
  company: {
    "شناسه ملی": "مشخصات ثبتی",
    "الگوی پرونده": "شماره‌گذاری",
    "روزهای هشدار": "سیاست‌های اداری",
    مدیران: "دسترسی‌ها",
  },
  document: { "شماره سند": "مشخصات و اعتبار", "تطبیق اصل": "بازبینی مدرک" },
  contract: {
    "شماره قرارداد": "مشخصات قرارداد",
    مبلغ: "اطلاعات مالی",
    "روش امضا": "امضا و پیگیری",
  },
  guarantee: {
    "نوع ضمانت": "مشخصات ضمانت",
    "تاریخ دریافت": "تحویل و نگهداری",
    "تاریخ آزادسازی": "استرداد",
  },
  order: { "شماره حکم": "جزئیات حکم", "تاریخ اجرا": "اجرا و تأیید" },
  asset: { "کد اموال": "مشخصات دارایی", "تاریخ تحویل": "تحویل و بازگشت" },
  rule: { واحد: "شرایط درخواست", "مهلت به روز": "زمان‌بندی و پیگیری" },
  note: { "نوع سابقه": "اطلاعات نامه و پیگیری" },
  request: { موضوع: "درخواست تغییر" },
  task: { مسئول: "پیگیری مراحل" },
};
const dateValue = (s: string) =>
  new DateObject({
    date: s,
    calendar: persian,
    format: "YYYY-MM-DD",
  }).valueOf();
const num = (v: number) => v.toLocaleString("fa-IR");
const newField = () => ({ type: "متن", label: "", required: false });
const columnLabels: Record<string, string> = {
  person: "واحد و شغل",
  identity: "کد ملی",
  form: "تعداد فیلدها",
  company: "مدیرعامل",
  rule: "مسئول بررسی",
  history: "موضوع رخداد",
  task: "مرحله جاری",
};
function readableValues(record: any) {
  const fields = record?.fields || record?.settings || {};
  const values: Record<string, string> = {};
  const add = (label: string, value: any) => {
    if (value !== null && value !== undefined && value !== "")
      values[label] = String(value);
  };
  add("عنوان", record?.title || record?.name);
  add("وضعیت", record?.state);
  add("کد", record?.code);
  add("نسخه", record?.version);
  for (const [key, v] of Object.entries(fields)) {
    if (key === "schema") {
      if (!fields.values)
        add(
          "فیلدها",
          fields.schema.map((x) => x.label + " (" + x.type + ")").join("، "),
        );
    } else if (key === "values")
      fields.values.forEach((item, i) =>
        add(fields.schema?.[i]?.label || "پاسخ " + num(i + 1), item),
      );
    else if (key === "steps") add("مراحل", fields.steps.join(" ← "));
    else if (key === "index")
      add("مرحله", fields.steps?.[Number(v)] || "پایان");
    else if (typeof v === "string")
      add(
        key,
        v.replace(
          /\{(prefix|year|date|kind|seq|branch)(?::\d+)?\}/g,
          (_, t) =>
            ({
              prefix: "پیشوند",
              year: "سال",
              date: "تاریخ",
              kind: "نوع",
              seq: "شماره",
              branch: "شعبه",
            })[t],
        ),
      );
  }
  return values;
}
function RecordDetails({ item }: { item: any }) {
  const before = readableValues(item.before);
  const after = readableValues(item.at ? item.after : item);
  const labels = Array.from(
    new Set([...Object.keys(before), ...Object.keys(after)]),
  ).filter((key) => before[key] !== after[key]);
  return (
    <section className="recordDetails">
      {item.at && (
        <div className="auditHead">
          <UserRound />
          <b>{item.actorName}</b>
          <small>{new Date(item.at).toLocaleString("fa-IR")}</small>
          {item.reason && <p>{item.reason}</p>}
        </div>
      )}
      <dl>
        {labels.map((key) => (
          <div key={key}>
            <dt>{key}</dt>
            <dd>
              {before[key] && (
                <>
                  <del>{before[key]}</del>
                  <ChevronLeft />
                </>
              )}
              <bdi>{after[key] || "حذف شده"}</bdi>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
export default function Office() {
  const { isDark, toggleTheme } = useTheme();
  const [mobile, openMenu] = useState(false);
  const [appearance, customize] = useState(false);
  const [d, set] = useState<any>(),
    [tab, go] = useState("home"),
    [query, search] = useState(""),
    [person, focus] = useState(""),
    [draft, edit] = useState<any>(),
    [error, warn] = useState(""),
    [busy, wait] = useState(false),
    [status, filter] = useState(""),
    [sort, order] = useState(false),
    [detail, show] = useState<any>();
  async function load(company = "") {
    try {
      const r = await fetch("/api/office?company=" + company, {
        cache: "no-store",
      });
      if (r.status === 401) {
        location.assign("/auth/login");
        return;
      }
      if (!r.ok) throw Error();
      set(await r.json());
    } catch {
      warn("دریافت اطلاعات ممکن نشد. صفحه را دوباره باز کنید.");
    }
  }
  useEffect(() => {
    const t = new URLSearchParams(location.search).get("tab");
    if (t && Object.hasOwn(names, t)) go(t);
    load();
  }, []);
  function change(t: string, p = "") {
    openMenu(false);
    customize(false);
    window.scrollTo(0, 0);
    go(t);
    search("");
    focus(p);
    filter("");
    warn("");
    show(null);
    edit(null);
  }
  useEffect(() => {
    if (!mobile && !detail && !draft) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        openMenu(false);
        edit(null);
        show(null);
        warn("");
      }
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", close);
    };
  }, [mobile, !!detail, !!draft]);
  if (!d)
    return (
      <main className="p-12">{error || "در حال دریافت اطلاعات اداری…"}</main>
    );
  const employee = d.access === "employee",
    review = d.access === "reviewer",
    manage = d.owner || d.access === "manager";
  const menu = manage
    ? [
        "home",
        "person",
        "identity",
        "document",
        "contract",
        "guarantee",
        "order",
        "asset",
        "note",
        "request",
        "rule",
        "form",
        "answer",
        "task",
        "alerts",
        "reports",
        "archive",
        "history",
        ...(d.owner ? ["company"] : []),
      ]
    : review
      ? ["document", "alerts"]
      : [
          "home",
          "document",
          "answer",
          "request",
          "contract",
          "order",
          "asset",
          "alerts",
        ];
  const current = menu.includes(tab) ? tab : menu[0];
  const records: any[] = d.records || [],
    people: any[] = d.people || [],
    company = d.company;
  const lookup = (id: string) => people.find((p) => p.id === id)?.title || "—";
  const kind: Kind =
    current === "identity" || current === "archive"
      ? "person"
      : (current as Kind);
  const count = (k: string) => records.filter((r) => r.kind === k).length;
  const alerts = records
    .filter(
      (r) =>
        openItem(r) &&
        [
          "document",
          "asset",
          "guarantee",
          "contract",
          "task",
          "answer",
        ].includes(r.kind),
    )
    .map((r) => {
      const due = r.fields["انقضا"] || r.fields["مهلت"];
      const days = due
        ? Math.round((dateValue(due) - dateValue(d.today)) / 86400000)
        : Infinity;
      const cap = Math.max(
        0,
        ...digits(company.settings["روزهای هشدار"] || "30")
          .split(/[,، ]/)
          .map(Number)
          .filter(Number.isFinite),
      );
      const pending = [
        "درخواست شده",
        "نیازمند اصلاح",
        "در انتظار تکمیل",
        "در انتظار بررسی",
        "در انتظار بارگذاری",
      ].includes(r.state);
      if (
        !pending &&
        (!due || days > cap || (!r.fields["انقضا"] && r.state === "تأیید شده"))
      )
        return null;
      return {
        ...r,
        alert:
          days < 0
            ? r.fields["انقضا"]
              ? "منقضی شده"
              : "گذشته از مهلت"
            : days === 0
              ? "امروز"
              : days <= cap
                ? num(days) + " روز مانده"
                : r.state,
        days,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.days - b.days);
  const data: any[] =
    current === "alerts"
      ? alerts
      : current === "reports"
        ? records
        : current === "history"
          ? (d.history || []).map((h: any) => ({
              ...h,
              title: h.after?.title || h.after?.name || h.action,
              state: h.action,
              code: h.actorName,
              fields: {},
              updatedAt: h.at,
            }))
          : current === "company"
            ? company
              ? [
                  {
                    ...company,
                    kind: "company",
                    title: company.name,
                    state: "فعال",
                    fields: company.settings,
                  },
                ]
              : []
            : records.filter(
                (r) =>
                  r.kind === kind &&
                  (kind !== "person" ||
                    (current === "archive"
                      ? r.state === "بایگانی"
                      : r.state !== "بایگانی")),
              );
  const rows = data
    .filter(
      (r) =>
        (!person || r.dossier === person || r.id === person) &&
        (!status || status === r.state) &&
        [
          r.title,
          r.code,
          r.fields["واحد"],
          r.fields["کد ملی"],
          lookup(r.dossier),
          names[r.kind],
        ]
          .join(" ")
          .includes(query),
    )
    .sort((a, b) => (sort ? a.title.localeCompare(b.title, "fa") : 0));
  const k: Kind = draft?.kind;
  const f = draft?.fields || {};
  function patch(v: any) {
    edit({ ...draft, ...v });
  }
  function update(key: string, value: any) {
    patch({ fields: { ...f, [key]: value } });
  }
  function start(type: Kind, r?: any) {
    warn("");
    show(null);
    edit({
      kind: type,
      title: "",
      state: states(type)[0],
      dossier: employee ? people[0]?.id : person,
      fields: type === "company" ? { ...defaults } : {},
      ...r,
      schema: r?.fields.schema || [newField()],
      steps: r?.fields.steps || ["بررسی اطلاعات", "تأیید نهایی"],
      values: r?.fields.values || [],
    });
  }
  async function save(e: any) {
    e.preventDefault();
    wait(true);
    warn("");
    try {
      const body = new FormData(e.currentTarget);
      body.set("record", JSON.stringify({ ...draft, company: company?.id }));
      const res = await fetch("/api/office", { method: "POST", body });
      const result = await res.json();
      if (!res.ok) throw Error(result.error);
      await load(result.company);
      edit(null);
      if (k === "company") change("home");
    } catch (e: any) {
      warn(e.message);
    } finally {
      wait(false);
    }
  }
  async function excel() {
    const x = await import("xlsx"),
      book = x.utils.book_new();
    const list = rows.map((r) => ({
      عنوان: r.title,
      کد: r.code,
      پرونده: lookup(r.dossier),
      بخش: names[r.kind],
      وضعیت: r.state,
      هشدار: r.alert,
      ...Object.fromEntries(
        Object.entries(r.fields).filter(([, v]) => typeof v === "string"),
      ),
    }));
    x.utils.book_append_sheet(book, x.utils.json_to_sheet(list), "گزارش");
    x.writeFile(book, "office.xlsx");
  }
  const cards = [
    ["person", "پرونده فعال", people.filter((p) => p.state === "فعال").length],
    ["document", "مدارک", count("document")],
    ["contract", "قراردادها", count("contract")],
    ["alerts", "نیازمند پیگیری", alerts.length],
  ];
  const canCreate =
    keys.includes(kind) &&
    current !== "archive" &&
    (manage || kind === "request");
  function view(r: any) {
    if (
      current === "history" ||
      (!manage &&
        !review &&
        !(
          (r.kind === "document" &&
            ["درخواست شده", "در انتظار بارگذاری", "نیازمند اصلاح"].includes(
              r.state,
            )) ||
          (r.kind === "answer" &&
            ["در انتظار تکمیل", "نیازمند اصلاح"].includes(r.state))
        ))
    )
      show(r);
    else start(r.kind, r);
  }
  const list = current === "home" ? records.slice(0, 8) : rows;
  const column = columnLabels[current] || "پرونده";
  const codeTitle =
    current === "history"
      ? "کاربر"
      : current === "company"
        ? "شماره ثبت"
        : "کد";
  function contextOf(r: any) {
    switch (current) {
      case "identity":
        return r.fields["کد ملی"];
      case "company":
        return r.fields["مدیرعامل"];
      case "rule":
        return r.fields["مسئول"];
      case "person":
        return [r.fields["واحد"], r.fields["شغل"]].filter(Boolean).join(" · ");
      case "form":
        return num(r.fields.schema?.length || 0) + " فیلد";
      case "task":
        return r.fields.steps?.[r.fields.index] || r.state;
      case "history":
        return r.after?.code || r.actorRole;
      default:
        return r.dossier
          ? lookup(r.dossier)
          : r.fields["واحد"] || names[r.kind];
    }
  }
  const TitleIcon = icons[current] || NotepadText;
  const groups = [
    ["", ["home", "alerts"]],
    [
      "پرونده و اسناد",
      [
        "person",
        "identity",
        "document",
        "contract",
        "guarantee",
        "order",
        "asset",
        "note",
      ],
    ],
    ["فرایندها", ["request", "rule", "form", "answer", "task"]],
    ["مدیریت", ["reports", "archive", "history", "company"]],
  ] as const;
  const docs = records.filter((r) => r.kind === "document");
  const stages = [
    ["تأیید شده", "تأیید شده"],
    ["در انتظار بررسی", "در انتظار بررسی"],
    ["نیازمند اصلاح", "نیازمند اصلاح"],
    ["درخواست شده", "درخواست شده"],
  ];
  const SheetIcon = icons[k || detail?.kind] || TitleIcon;
  return (
    <div className="office" dir="rtl">
      {mobile && (
        <button
          aria-label="بستن منو"
          className="officeShade"
          onClick={() => openMenu(false)}
        />
      )}
      <aside className={mobile ? "opened" : ""}>
        <div className="brand">
          <BrandMark />
          <div>
            <h2>حضورک</h2>
            <small>{employee ? "میز شخصی کارمند" : "امور اداری و اسناد"}</small>
          </div>
          <button
            className="mobileOnly"
            onClick={() => openMenu(false)}
            aria-label="بستن"
          >
            <X />
          </button>
        </div>
        <nav aria-label="منوی اداری">
          {groups.map(([label, tabs]) => {
            const visible = tabs.filter((t) => menu.includes(t));
            if (!visible.length) return null;
            return (
              <div key={label}>
                {label && <small>{label}</small>}
                {visible.map((t) => {
                  const Icon = icons[t] || NotepadText;
                  return (
                    <button
                      key={t}
                      aria-current={
                        !appearance && current === t ? "page" : undefined
                      }
                      onClick={() => change(t)}
                    >
                      <Icon />
                      {names[t]}
                      {t === "alerts" && alerts.length > 0 && (
                        <b>{num(alerts.length)}</b>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>
        <button
          className="customize"
          aria-current={appearance ? "page" : undefined}
          onClick={() => {
            customize(true);
            openMenu(false);
            window.scrollTo(0, 0);
          }}
        >
          <Palette />
          تنظیمات ظاهری
        </button>
      </aside>
      <main>
        <header className="officeTop">
          <div>
            <button
              className="mobileOnly"
              aria-label="منوی اداری"
              onClick={() => openMenu(true)}
            >
              <Menu />
            </button>
            <Building2 />
            {company ? (
              <select
                aria-label="شرکت"
                value={company.id}
                onChange={(e) => {
                  change("home");
                  set(null);
                  load(e.target.value);
                }}
              >
                {d.companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            ) : (
              "امور اداری"
            )}
          </div>
          <div>
            <button
              className="themeSwitch"
              aria-label="تغییر حالت روشن و تیره"
              title="تغییر حالت روشن و تیره"
              onClick={toggleTheme}
            >
              {isDark ? <Sun /> : <Moon />}
            </button>
            <button
              className="bell"
              aria-label="هشدارها"
              onClick={() => change("alerts")}
            >
              <Bell />
              {alerts.length > 0 && <b>{num(alerts.length)}</b>}
            </button>
            <details
              className="profile"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node))
                  e.currentTarget.open = false;
              }}
            >
              <summary>
                <UserRound />
                <span>{d.name}</span>
                <ChevronDown />
              </summary>
              <div>
                <button
                  onClick={(e) => {
                    e.currentTarget.closest("details")!.open = false;
                    customize(true);
                  }}
                >
                  <Palette />
                  تنظیمات ظاهری
                </button>
                {d.owner && (
                  <button
                    onClick={(e) => {
                      e.currentTarget.closest("details")!.open = false;
                      start("company");
                    }}
                  >
                    <Plus />
                    شرکت جدید
                  </button>
                )}
                <a href="/auth/login">
                  <Rows3 />
                  تغییر بخش
                </a>
                <button
                  onClick={async () => {
                    const r = await fetch("/api/auth/session", {
                      method: "DELETE",
                    });
                    if (r.ok) location.assign("/auth/login");
                    else warn("خروج ناموفق بود");
                  }}
                >
                  <LogOut />
                  خروج از حساب
                </button>
              </div>
            </details>
          </div>
        </header>
        {appearance ? (
          <div className="officeAppearance p-6">
            <button className="mb-4" onClick={() => customize(false)}>
              بازگشت به {names[current]}
            </button>
            <AppearanceSettings previewLabel="مدارک" previewValue={num(docs.length)} />
          </div>
        ) : (
          <div className="workspace">
            <div className="heading">
              <TitleIcon />
              <div>
                <small>امور اداری / {company?.name || "شروع کار"}</small>
                <h1>
                  {employee && current === "home"
                    ? "پرونده من"
                    : names[current]}
                </h1>
              </div>
              {company && current === "home" && manage && (
                <button className="primary" onClick={() => start("person")}>
                  <UserPlus />
                  پرونده جدید
                </button>
              )}
              {company && canCreate && (
                <button className="primary" onClick={() => start(kind)}>
                  <Plus />
                  {kind === "person"
                    ? "پرونده جدید"
                    : kind === "company"
                      ? "شرکت جدید"
                      : "ثبت جدید"}
                </button>
              )}
            </div>
            {error && !draft && <p role="alert">{error}</p>}
            {!company ? (
              <section className="empty">
                <Building2 />
                <h2>
                  {d.owner
                    ? "اولین شرکت را تعریف کنید"
                    : "پرونده فعالی به این حساب متصل نیست"}
                </h2>
                {d.owner && (
                  <>
                    <p>
                      نام و الگوی کدگذاری را مشخص کنید. سپس پرونده‌های شرکت را
                      بسازید یا به پرسنل موجود وصل کنید.
                    </p>
                    <button
                      className="primary"
                      onClick={() => start("company")}
                    >
                      تعریف شرکت
                    </button>
                  </>
                )}
              </section>
            ) : (
              <>
                {current === "home" && (
                  <>
                    <div className="cards">
                      {cards
                        .filter(([t]) => menu.includes(String(t)))
                        .map(([t, label, n]) => {
                          const Icon = icons[t];
                          return (
                            <button
                              key={t}
                              onClick={() => {
                                change(String(t));
                                if (t === "person") filter("فعال");
                              }}
                            >
                              <Icon />
                              <span>
                                {label}
                                <strong>{num(Number(n))}</strong>
                              </span>
                              <ChevronLeft />
                            </button>
                          );
                        })}
                    </div>
                    <div className="overview">
                      <section>
                        <div className="blockTitle">
                          <Clock3 />
                          <h2>اولویت‌های پیگیری</h2>
                          <button onClick={() => change("alerts")}>
                            همه هشدارها
                            <ChevronLeft />
                          </button>
                        </div>
                        {alerts.slice(0, 4).map((r) => (
                          <button
                            className="follow"
                            key={r.id}
                            onClick={() => view(r)}
                          >
                            <i className={r.days <= 0 ? "urgent" : ""} />
                            <span>
                              {r.title}
                              <small>{lookup(r.dossier)}</small>
                            </span>
                            <span
                              className={r.days <= 0 ? "danger" : "pending"}
                            >
                              {r.alert}
                            </span>
                            <ChevronLeft />
                          </button>
                        ))}
                        {!alerts.length && <p>موردی برای پیگیری وجود ندارد.</p>}
                      </section>
                      <section>
                        <div className="blockTitle">
                          <Files />
                          <h2>وضعیت مدارک</h2>
                          <button
                            aria-label="مشاهده مدارک"
                            onClick={() => change("document")}
                          >
                            <ArrowUpLeft />
                          </button>
                        </div>
                        {stages.map(([state, label]) => {
                          const n = docs.filter(
                            (r) => r.state === state,
                          ).length;
                          return (
                            <button
                              key={state}
                              className="progressRow"
                              onClick={() => {
                                change("document");
                                filter(state);
                              }}
                            >
                              <span>{label}</span>
                              <b>{num(n)}</b>
                              <span className="track">
                                <i
                                  style={{
                                    width:
                                      (docs.length
                                        ? (n * 100) / docs.length
                                        : 0) + "%",
                                  }}
                                />
                              </span>
                            </button>
                          );
                        })}
                      </section>
                    </div>
                    {d.profile && (
                      <section>
                        {Object.entries(d.profile).map(([key, v]) => (
                          <p key={key}>
                            {key} · {String(v)}
                          </p>
                        ))}
                      </section>
                    )}
                  </>
                )}
                <section className="records">
                  <div className="tools" hidden={current === "home"}>
                    {current === "home" ? null : (
                      <>
                        <label className="search">
                          جست‌وجو
                          <Search />
                          <input
                            aria-label="جست‌وجو"
                            placeholder="نام، کد، واحد یا عنوان"
                            value={query}
                            onChange={(e) => search(digits(e.target.value))}
                          />
                        </label>
                        {!employee && current !== "history" && (
                          <label>
                            پرونده
                            <select
                              value={person}
                              aria-label="پرونده"
                              onChange={(e) => focus(e.target.value)}
                            >
                              <option value="">همه پرونده‌ها</option>
                              {people.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.title} · {p.code}
                                </option>
                              ))}
                            </select>
                          </label>
                        )}
                        <label>
                          وضعیت
                          <select
                            value={status}
                            aria-label="وضعیت"
                            onChange={(e) => filter(e.target.value)}
                          >
                            <option value="">همه وضعیت‌ها</option>
                            {Array.from(new Set(data.map((r) => r.state))).map(
                              (s) => (
                                <option key={s}>{s}</option>
                              ),
                            )}
                          </select>
                        </label>
                        {manage && (
                          <>
                            <button onClick={excel} disabled={!rows.length}>
                              <Download />
                              اکسل
                            </button>
                            <button onClick={() => window.print()}>
                              <Printer />
                              چاپ و PDF
                            </button>
                          </>
                        )}
                      </>
                    )}
                    {(status || person || query) && (
                      <button onClick={() => change(current)}>
                        <X />
                        پاک‌کردن فیلترها
                      </button>
                    )}
                  </div>
                  <div className="listTitle">
                    <TitleIcon />
                    <h2>
                      {current === "home" ? "آخرین تغییرات" : names[current]}
                    </h2>
                    <small>{num(list.length)} مورد</small>
                  </div>
                  <div className="scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>
                            <button onClick={() => order(!sort)}>
                              عنوان {sort ? "↑" : "↕"}
                            </button>
                          </th>
                          <th>{codeTitle}</th>
                          <th>{column}</th>
                          <th>{current === "history" ? "عملیات" : "وضعیت"}</th>
                          <th>موعد / آخرین تغییر</th>
                          <th>جزئیات</th>
                        </tr>
                      </thead>
                      <tbody>
                        {list.map((r) => (
                          <tr key={r.id}>
                            <td>
                              <button
                                className="recordLink"
                                onClick={() => view(r)}
                              >
                                <span className="rowMark">
                                  {r.title?.slice(0, 1)}
                                </span>
                                <span>
                                  {r.title}
                                  <small>{names[r.kind]}</small>
                                </span>
                              </button>
                            </td>
                            <td data-label={codeTitle}>
                              <bdi className="recordCode">
                                {r.code || r.fields["شماره ثبت"] || "—"}
                              </bdi>
                            </td>
                            <td data-label={column}>{contextOf(r) || "—"}</td>
                            <td
                              data-label={
                                current === "history" ? "عملیات" : "وضعیت"
                              }
                            >
                              <span
                                className={
                                  r.days <= 0 ||
                                  /اصلاح|رد شده|ابطال/.test(r.state)
                                    ? "danger"
                                    : r.alert ||
                                        /انتظار|درخواست|پیگیری|جریان/.test(
                                          r.state,
                                        )
                                      ? "pending"
                                      : /فعال|تأیید|تکمیل|اجرا شده|امضاشده/.test(
                                            r.state,
                                          )
                                        ? "ok"
                                        : "tag"
                                }
                              >
                                {r.alert || r.state}
                              </span>
                            </td>
                            <td data-label="موعد / آخرین تغییر">
                              <bdi dir="ltr">
                                {(
                                  r.fields["انقضا"] ||
                                  r.fields["مهلت"] ||
                                  (r.updatedAt
                                    ? new Date(r.updatedAt).toLocaleDateString(
                                        "fa-IR",
                                      )
                                    : "—")
                                )
                                  .replaceAll("-", "/")
                                  .replace(/[0-9]/g, (n) => num(+n))}
                              </bdi>
                            </td>
                            <td>
                              <button onClick={() => view(r)}>
                                مشاهده
                                <ChevronLeft />
                              </button>
                              {r.kind === "person" && (
                                <button onClick={() => change("reports", r.id)}>
                                  کل پرونده
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {!list.length && (
                    <div className="empty">
                      <FolderOpen />
                      <h2>
                        {data.length
                          ? "نتیجه‌ای با این فیلتر پیدا نشد"
                          : "هنوز موردی ثبت نشده"}
                      </h2>
                      {manage && !people.length && (
                        <button
                          className="primary"
                          onClick={() => start("person")}
                        >
                          ساخت اولین پرونده
                        </button>
                      )}
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        )}
      </main>
      {(draft || detail) && (
        <div
          className="veil"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              edit(null);
              show(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="جزئیات"
            className="sheet"
          >
            <header>
              <SheetIcon />
              <div>
                <small>
                  {draft?.id ? "ویرایش" : draft ? "ثبت جدید" : "جزئیات"}
                </small>
                <h2>{draft ? names[k] : detail.title}</h2>
              </div>
              <button
                aria-label="بستن"
                onClick={() => {
                  edit(null);
                  show(null);
                  warn("");
                }}
              >
                <X />
              </button>
            </header>
            {detail ? (
              <RecordDetails item={detail} />
            ) : (
              <form onSubmit={save}>
                {draft.id && (
                  <div className="draftInfo">
                    <b>{draft.title}</b>
                    <small>
                      {draft.code}{" "}
                      {draft.dossier && " · " + lookup(draft.dossier)}
                    </small>
                  </div>
                )}
                <div className="gridFields">
                  {k === "person" && !draft.id && d.owner && (
                    <label className="wide">
                      اتصال به پرسنل موجود
                      <select
                        value={draft.personnelId || ""}
                        onChange={(e) => {
                          const p = d.accounts.find(
                            (a) => a.id === e.target.value,
                          );
                          patch({
                            personnelId: p?.id,
                            title: p ? p.firstName + " " + p.lastName : "",
                            fields: p
                              ? { "کد ملی": p.nationalCode, تلفن: p.phone }
                              : {},
                          });
                        }}
                      >
                        <option value="">ثبت مستقیم</option>
                        {d.accounts.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.firstName} {p.lastName} · {p.personnelCode}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {!["person", "company", "rule", "form"].includes(k) && (
                    <label className="wide">
                      پرونده پرسنلی
                      <select
                        required
                        disabled={!!draft.id}
                        value={draft.dossier || ""}
                        onChange={(e) => patch({ dossier: e.target.value })}
                      >
                        <option value="">انتخاب پرونده</option>
                        {people.map((p) => (
                          <option value={p.id} key={p.id}>
                            {p.title} · {p.code}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label>
                    {k === "person"
                      ? "نام و نام خانوادگی"
                      : k === "company"
                        ? "نام شرکت"
                        : "عنوان"}
                    <input
                      required
                      readOnly={!manage && !!draft.id}
                      value={draft.title}
                      onChange={(e) => patch({ title: e.target.value })}
                    />
                  </label>
                  <label>
                    وضعیت
                    <select
                      disabled={employee}
                      value={draft.state}
                      onChange={(e) => patch({ state: e.target.value })}
                    >
                      {states(k).map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  {[...fields(k), "توضیحات"].map((key) => {
                    const group = fieldGroups[k]?.[key];
                    const locked = employee && !!draft.id;
                    return (
                      <div key={key} className="fieldSlot">
                        {group && <h3 className="wide">{group}</h3>}
                        {k === "company" &&
                        ["الگوی پرونده", "الگوی سند"].includes(key) ? (
                          <NumberPattern
                            title={key}
                            prefix={f["پیشوند"] || ""}
                            date={d.today}
                            value={f[key] || defaults[key]}
                            onChange={(v) => update(key, v)}
                          />
                        ) : (
                          <label
                            className={
                              [
                                "توضیحات",
                                "نشانی",
                                "شرایط مالی",
                                "نتیجه بررسی",
                              ].includes(key)
                                ? "wide"
                                : ""
                            }
                          >
                            {key}
                            {["مدیران", "بازبین مدارک"].includes(key) && (
                              <small>
                                نام‌های کاربری را با ویرگول جدا کنید
                              </small>
                            )}
                            {key === "توضیحات" ? (
                              <textarea
                                rows={3}
                                readOnly={locked}
                                value={f[key] || ""}
                                onChange={(e) => update(key, e.target.value)}
                              />
                            ) : !locked && /^(تاریخ|انقضا|مهلت$)/.test(key) ? (
                              <PersianDate
                                value={f[key] || ""}
                                onChange={(v) => update(key, v)}
                              />
                            ) : (
                              <input
                                dir="auto"
                                readOnly={locked}
                                value={f[key] || ""}
                                onChange={(e) => update(key, e.target.value)}
                              />
                            )}
                          </label>
                        )}
                      </div>
                    );
                  })}
                  {k === "form" && (
                    <div className="wide">
                      <button
                        type="button"
                        onClick={() =>
                          patch({
                            schema: [
                              "نام",
                              "نام خانوادگی",
                              "کد ملی",
                              "تلفن",
                            ].map((label) => ({ ...newField(), label })),
                          })
                        }
                      >
                        قالب مشخصات اولیه
                      </button>
                      {draft.schema.map((x, i) => (
                        <section key={i} className="gridFields">
                          {["label", "hint", "options", "condition"].map(
                            (key, j) => (
                              <label key={key}>
                                {
                                  [
                                    "عنوان فیلد",
                                    "راهنما",
                                    "گزینه‌ها با ویرگول",
                                    "اگر پاسخ قبلی برابر بود با",
                                  ][j]
                                }
                                <input
                                  value={x[key] || ""}
                                  onChange={(e) =>
                                    patch({
                                      schema: draft.schema.map((v, n) =>
                                        n === i
                                          ? { ...x, [key]: e.target.value }
                                          : v,
                                      ),
                                    })
                                  }
                                />
                              </label>
                            ),
                          )}
                          <select
                            value={x.type}
                            onChange={(e) =>
                              patch({
                                schema: draft.schema.map((v, n) =>
                                  n === i ? { ...x, type: e.target.value } : v,
                                ),
                              })
                            }
                          >
                            {types.map((t) => (
                              <option key={t}>{t}</option>
                            ))}
                          </select>
                          <label>
                            <input
                              type="checkbox"
                              checked={x.required}
                              onChange={() =>
                                patch({
                                  schema: draft.schema.map((v, n) =>
                                    n === i
                                      ? { ...x, required: !x.required }
                                      : v,
                                  ),
                                })
                              }
                            />{" "}
                            الزامی
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              patch({
                                schema: draft.schema.filter((_, n) => n !== i),
                              })
                            }
                          >
                            حذف فیلد
                          </button>
                        </section>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          patch({ schema: [...draft.schema, newField()] })
                        }
                      >
                        افزودن فیلد
                      </button>
                    </div>
                  )}
                  {k === "answer" && (
                    <div className="wide">
                      {!draft.id && (
                        <select
                          required
                          value={draft.template || ""}
                          onChange={(e) => {
                            const r = records.find(
                              (r) => r.id === e.target.value,
                            );
                            patch({
                              template: r?.id,
                              title: r?.title || "",
                              schema: r?.fields.schema || [],
                              values: [],
                            });
                          }}
                        >
                          <option value="">انتخاب فرم</option>
                          {records
                            .filter(
                              (r) => r.kind === "form" && r.state === "فعال",
                            )
                            .map((r) => (
                              <option key={r.id} value={r.id}>
                                {r.title}
                              </option>
                            ))}
                        </select>
                      )}
                      {(draft.id || draft.template) &&
                        draft.schema.map((x, i) => {
                          if (
                            x.condition &&
                            draft.values[i - 1] !== x.condition
                          )
                            return null;
                          const setValue = (v: string) => {
                            const values = [...draft.values];
                            values[i] = v;
                            patch({ values });
                          };
                          const options = x.options
                            ?.split(/[,،]/)
                            .map((s) => s.trim());
                          const value = draft.values[i] || "";
                          return (
                            <label key={i}>
                              {x.label}
                              {x.required ? " *" : ""}
                              <small>{x.hint}</small>
                              {["گزینه", "چندگزینه", "فهرست"].includes(
                                x.type,
                              ) ? (
                                <select
                                  multiple={x.type === "چندگزینه"}
                                  value={
                                    x.type === "چندگزینه"
                                      ? value.split("،")
                                      : value
                                  }
                                  onChange={(e) =>
                                    setValue(
                                      Array.from(
                                        e.target.selectedOptions,
                                        (o) => o.value,
                                      ).join("،"),
                                    )
                                  }
                                >
                                  <option value="">انتخاب</option>
                                  {options.map((t) => (
                                    <option key={t}>{t}</option>
                                  ))}
                                </select>
                              ) : x.type === "متن بلند" ? (
                                <textarea
                                  value={value}
                                  onChange={(e) => setValue(e.target.value)}
                                />
                              ) : x.type === "چک‌باکس" ? (
                                <input
                                  type="checkbox"
                                  checked={!!value}
                                  onChange={(e) =>
                                    setValue(e.target.checked ? "بله" : "")
                                  }
                                />
                              ) : (
                                <input
                                  type={
                                    {
                                      ایمیل: "email",
                                      عدد: "number",
                                      ساعت: "time",
                                      تلفن: "tel",
                                    }[x.type] || "text"
                                  }
                                  value={value}
                                  onChange={(e) => setValue(e.target.value)}
                                />
                              )}
                            </label>
                          );
                        })}
                    </div>
                  )}
                  {k === "task" && (
                    <div className="wide">
                      {draft.steps.map((s, i) => (
                        <label
                          draggable={!draft.id}
                          onDragStart={(e) =>
                            e.dataTransfer.setData("text/plain", String(i))
                          }
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            if (draft.id) return;
                            const steps = [...draft.steps];
                            steps.splice(
                              i,
                              0,
                              steps.splice(
                                Number(e.dataTransfer.getData("text/plain")),
                                1,
                              )[0],
                            );
                            patch({ steps });
                          }}
                          key={i}
                        >
                          مرحله {num(i + 1)}{" "}
                          {i === (f.index || 0) ? "• جاری" : ""}
                          <input
                            readOnly={!!draft.id}
                            value={s}
                            onChange={(e) =>
                              patch({
                                steps: draft.steps.map((v, n) =>
                                  n === i ? e.target.value : v,
                                ),
                              })
                            }
                          />
                        </label>
                      ))}
                      {draft.id ? (
                        <label>
                          <input
                            type="checkbox"
                            onChange={(e) =>
                              patch({ advance: e.target.checked })
                            }
                          />{" "}
                          تأیید مرحله جاری
                        </label>
                      ) : (
                        <button
                          type="button"
                          onClick={() => patch({ steps: [...draft.steps, ""] })}
                        >
                          افزودن مرحله
                        </button>
                      )}
                    </div>
                  )}
                  {!review && k !== "company" && (
                    <label className="wide">
                      پیوست · PDF یا تصویر تا ۵ مگابایت
                      <input
                        name="file"
                        type="file"
                        accept=".jpg,.jpeg,.png,.pdf"
                      />
                    </label>
                  )}
                  {draft.id && (
                    <label className="wide">
                      علت تغییر
                      <input
                        required
                        onChange={(e) => patch({ reason: e.target.value })}
                      />
                    </label>
                  )}
                </div>
                {error && <p role="alert">{error}</p>}
                <footer>
                  <button
                    type="button"
                    onClick={() => {
                      edit(null);
                      warn("");
                    }}
                  >
                    انصراف
                  </button>
                  <button className="primary" disabled={busy}>
                    {busy ? "در حال ثبت…" : "ذخیره اطلاعات"}
                    <Check />
                  </button>
                </footer>
              </form>
            )}
            {(draft || detail).files?.map((file) => (
              <a
                className="download"
                key={file.id}
                href={"/api/office?company=" + company.id + "&file=" + file.id}
              >
                <Download />
                نسخه {num(file.version)} · {file.name}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
