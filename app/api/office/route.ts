import {officeNumber} from "@/lib/office";
import { NextResponse as Response } from "next/server";
import { requireAccess, Actor } from "@/lib/auth";
import { database, transaction } from "@/lib/database";
import { today, validDate, normalizeDate } from "@/lib/request-rules";
import {
  sections,
  states,
  fields,
  keys,
  Kind,
  digits,
  defaults,
  types,
  openItem,
} from "@/lib/office";
import DateObject from "react-date-object";
import persian from "react-date-object/calendars/persian";
const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });
const text = (v: unknown) =>
  typeof v === "string" ? v.trim().slice(0, 4000) : "";
function role(c: any, a: Actor) {
  const has = (key: string) =>
    text(c.settings[key])
      .split(/[,،\s]+/)
      .includes(a.username);
  return a.systemAdmin
    ? "owner"
    : has("مدیران")
      ? "manager"
      : has("بازبین مدارک")
        ? "reviewer"
        : "employee";
}
const addDays = (date: string, n: number) =>
  new DateObject({ date, calendar: persian, format: "YYYY-MM-DD" })
    .add(n, "day")
    .format("YYYY-MM-DD");
const files = {
  select: { id: true, name: true, version: true, createdAt: true },
  orderBy: { version: "desc" as const },
};
async function scope(c: any, a: Actor) {
  const access = role(c, a);
  const companyId = c.id;
  const own = a.personnelId
    ? await database().officeRecord.findFirst({
        where: { companyId, personnelId: a.personnelId, state: "فعال" },
      })
    : null;
  if (access === "employee")
    return {
      companyId,
      dossier: own?.id || "none",
      kind: {
        in: ["document", "contract", "order", "asset", "request", "answer"],
      },
    };
  if (access === "reviewer") return { companyId, kind: "document" };
  return { companyId };
}
export async function GET(req: Request) {
  const a = await requireAccess();
  if (a instanceof Response) return a;
  const q = new URL(req.url).searchParams;
  const db = database();
  const companies = (
    await db.officeCompany.findMany({ orderBy: { name: "asc" } })
  ).filter((c) => role(c, a) !== "employee");
  const own = a.personnelId
    ? await db.officeRecord.findMany({
        where: { personnelId: a.personnelId, state: "فعال" },
        include: { company: true },
      })
    : [];
  for (const r of own)
    if (!companies.some((c) => c.id === r.companyId)) companies.push(r.company);
  const c = companies.find((c) => c.id === q.get("company")) || companies[0];
  const base = {
    companies: companies.map(({ id, name }) => ({ id, name })),
    name: a.name,
    owner: a.systemAdmin,
    today: today(),
  };
  if (!c) return Response.json(base);
  const access = role(c, a),
    manager = ["manager", "owner"].includes(access);
  const where = await scope(c, a);
  const file = q.get("file");
  if (file) {
    const f = await db.officeFile.findFirst({
      where: { id: file, record: where },
    });
    if (!f) return fail("سند در دسترس نیست", 403);
    await audit(a, c.id, f.recordId, "دریافت پیوست", f.name, null, {
      version: f.version,
    });
    return new Response(new Uint8Array(f.content), {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition":
          "attachment; filename*=UTF-8''" + encodeURIComponent(f.name),
      },
    });
  }
  const records = await db.officeRecord.findMany({
    where,
    include: { files },
    orderBy: { updatedAt: "desc" },
  });
  const personal = own.find((r) => r.companyId === c.id);
  const people = await db.officeRecord.findMany({
    where: {
      companyId: c.id,
      kind: "person",
      ...(access === "employee"
        ? { id: personal?.id || "none" }
        : access === "reviewer"
          ? { id: { in: records.map((r) => r.dossier!) } }
          : {}),
    },
    select: { title: true, id: true, code: true, state: true },
  });
  const accounts = a.systemAdmin
    ? await db.personnel.findMany({
        select: {
          id: true,
          firstName: true,
          lastName: true,
          nationalCode: true,
          phone: true,
          personnelCode: true,
        },
      })
    : [];
  const history = manager
    ? await db.auditEvent.findMany({
        where: { entity: "office/" + c.id },
        orderBy: { at: "desc" },
        take: 500,
      })
    : [];
  if (access === "employee") {
    for (const r of records) {
      const data = r.fields as any;
      if (r.kind === "document") delete data["مسئول"];
      if (r.kind === "order") delete data["مرجع ارزیابی"];
    }
  }
  const settings: any = c.settings;
  return Response.json({
    ...base,
    access,
    records,
    people,
    history,
    accounts,
    company: {
      id: c.id,
      name: c.name,
      settings: a.systemAdmin
        ? settings
        : { "روزهای هشدار": settings["روزهای هشدار"] },
    },
    profile:
      access === "employee" && personal
        ? Object.fromEntries(
            ["تلفن", "ایمیل", "نشانی", "شغل", "واحد"].map((k) => [
              k,
              (personal.fields as any)[k],
            ]),
          )
        : null,
  });
}
async function audit(
  a: Actor,
  company: string,
  id: string,
  action: string,
  reason: string,
  before: any,
  after: any,
) {
  await database().auditEvent.create({
    data: {
      entity: "office/" + company,
      entityId: id,
      action,
      reason,
      userId: a.id,
      actorName: a.name,
      actorRole: a.role,
      ...(before ? { before } : {}),
      after,
    },
  });
}
async function code(c: any, k: string, f: any) {
  const { serial } = await database().officeCompany.update({
    where: { id: c.id },
    data: { serial: { increment: 1 } },
  });
  const settings = { ...defaults, ...c.settings };
  const pattern = settings[k === "person" ? "الگوی پرونده" : "الگوی سند"];
  const start = f["تاریخ شروع"] || today();
  return officeNumber(pattern,settings["پیشوند"],k,start,f["شعبه"]||"",serial);
}
class Invalid extends Error {}
function check(ok: unknown, msg: string) {
  if (!ok) throw new Invalid(msg);
}
export async function POST(req: Request) {
  const a = await requireAccess();
  if (a instanceof Response) return a;
  if (Number(req.headers.get("content-length")) > 5600000)
    return fail("حداکثر حجم فایل ۵ مگابایت است");
  try {
    const form = await req.formData(),
      b = JSON.parse(String(form.get("record"))),
      file = form.get("file");
    const k: Kind = b.kind,
      title = text(b.title),
      reason = text(b.reason);
    check(
      keys.includes(k) && title && states(k).includes(b.state),
      "عنوان یا وضعیت نامعتبر است",
    );
    let upload = null;
    if (file instanceof File && file.size) {
      const content = Buffer.from(await file.arrayBuffer());
      check(
        content.length <= 5242880 &&
          ["255044462d", "89504e470d0a1a0a", "ffd8ff"].some((x) =>
            content.subarray(0, 8).toString("hex").startsWith(x),
          ),
        "فقط PDF، PNG و JPEG تا ۵ مگابایت",
      );
      upload = {
        content,
        name: file.name.replace(/[\/\\\r\n]/g, "_").slice(0, 180),
      };
    }
    const f: any = {};
    for (const name of [...fields(k), "توضیحات"]) {
      let v = text(b.fields?.[name]);
      if (v && (/^(تاریخ|انقضا)/.test(name) || name === "مهلت")) {
        v = normalizeDate(digits(v));
        check(validDate(v), "تاریخ شمسی معتبر وارد کنید");
      }
      if (
        v &&
        [
          "کد ملی",
          "تلفن",
          "مهلت به روز",
          "اعتبار به روز",
          "مبلغ",
          "سال نگهداری",
        ].includes(name)
      ) {
        v = digits(v);
        check(/^\d+$/.test(v), "مقدار عددی لازم است");
      }
      f[name] = v;
    }
    return await transaction(async () => {
      const db = database();
      if (k === "company") {
        check(a.systemAdmin, "فقط مالک مجاز است");
        for (const key of ["الگوی پرونده", "الگوی سند"])
          check(/\{seq(:\d{1,2})?\}/.test(f[key]), "الگو باید شماره ترتیبی داشته باشد");
        const old = b.id
          ? await db.officeCompany.findUniqueOrThrow({ where: { id: b.id } })
          : null;
        const data = { name: title, settings: f };
        const c = old
          ? await db.officeCompany.update({ where: { id: old.id }, data })
          : await db.officeCompany.create({ data });
        await audit(a, c.id, c.id, "شرکت", reason, old, c);
        return Response.json({ company: c.id });
      }
      const c = await db.officeCompany.findUniqueOrThrow({
        where: { id: b.company },
      });
      const access = role(c, a),
        manager = ["owner", "manager"].includes(access);
      const old = b.id
        ? await db.officeRecord.findFirstOrThrow({
            where: { ...(await scope(c, a)), id: b.id, kind: k },
          })
        : null;
      if (old)
        check(
          old.version === b.version && reason,
          "علت تغییر را بنویسید و نسخه را بررسی کنید",
        );
      let dossier = old?.dossier || text(b.dossier) || null;
      if (["rule", "form", "person"].includes(k)) dossier = null;
      else
        check(
          dossier &&
            (await db.officeRecord.count({
              where: { id: dossier, companyId: c.id, kind: "person" },
            })),
          "پرونده را انتخاب کنید",
        );
      if (access === "employee") {
        check(
          a.personnelId &&
            (await db.officeRecord.count({
              where: {
                id: dossier!,
                companyId: c.id,
                personnelId: a.personnelId,
                state: "فعال",
              },
            })),
          "پرونده معتبر نیست",
        );
        check(
          (k === "request" && !old) ||
            (k === "document" &&
              old &&
              upload &&
              ["درخواست شده", "در انتظار بارگذاری", "نیازمند اصلاح"].includes(
                old.state,
              )) ||
            (k === "answer" &&
              old &&
              ["در انتظار تکمیل", "نیازمند اصلاح"].includes(old.state)),
          "دسترسی محدود است",
        );
        b.state = "در انتظار بررسی";
        if (old) Object.assign(f, old.fields);
      } else
        check(
          manager || (k === "document" && old && !upload),
          "دسترسی محدود است",
        );
      if (access === "reviewer") {
        Object.assign(f, {
          ...(old!.fields as object),
          "تطبیق اصل": f["تطبیق اصل"],
          "نتیجه بررسی": f["نتیجه بررسی"],
        });
      }
      if (k === "document" && upload) {
        check(b.state !== "تأیید شده", "نسخه جدید ابتدا باید بررسی شود");
        b.state = "در انتظار بررسی";
        delete f["بازبین"];
        f["تاریخ بررسی"] = "";
        f["تطبیق اصل"] = "";
        f["نتیجه بررسی"] = "";
      }
      let identity = null,
        personnelId = old?.personnelId || null;
      if (k === "person") {
        if (!old && b.personnelId) {
          check(a.systemAdmin, "اتصال فقط با مالک");
          personnelId = (
            await db.personnel.findUniqueOrThrow({
              where: { id: b.personnelId },
            })
          ).id;
        }
        identity = f["کد ملی"];
        check(/^\d{10}$/.test(identity), "کد ملی ده رقمی لازم است");
        if (personnelId)
          check(
            (
              await db.personnel.findUniqueOrThrow({
                where: { id: personnelId },
              })
            ).nationalCode === identity,
            "کد ملی با پرسنل یکسان نیست",
          );
        if (["خاتمه‌یافته", "بایگانی"].includes(b.state)) {
          check(
            f["تاریخ خاتمه"] && f["علت خاتمه"],
            "تاریخ و علت خاتمه لازم است",
          );
          if (old && b.state === "بایگانی")
            check(
              !(
                await db.officeRecord.findMany({
                  where: {
                    dossier: old.id,
                    kind: { in: ["asset", "contract", "guarantee"] },
                  },
                })
              ).some(openItem),
              "ابتدا تسویه اموال، قرارداد و ضمانت را ثبت کنید",
            );
        }
      }
      if (k === "document" && f["تاریخ صدور"] && !f["انقضا"]) {
        const rule = await db.officeRecord.findFirst({
          where: { companyId: c.id, kind: "rule", state: "فعال", title },
        });
        const days = Number((rule?.fields as any)?.["اعتبار به روز"]);
        if (days) f["انقضا"] = addDays(f["تاریخ صدور"], days);
      }
      if (k === "document" && b.state === "تأیید شده") {
        check(
          old &&
            (await db.officeFile.count({ where: { recordId: old.id } })) &&
            !upload,
          "ابتدا نسخه مدرک را ثبت کنید",
        );
        check(f["تطبیق اصل"] !== "مغایرت", "مغایرت را برای اصلاح برگردانید");
        f["تاریخ بررسی"] = today();
        f["بازبین"] = a.name;
      }
      if (k === "contract")
        check(
          f["شماره قرارداد"] &&
            f["تاریخ شروع"] &&
            f["انقضا"] >= f["تاریخ شروع"],
          "شماره و بازه قرارداد را بررسی کنید",
        );
      if (k === "rule")
        for (const name of ["مهلت به روز", "اعتبار به روز"])
          check(Number(f[name]) <= 36500, "تعداد روز معتبر نیست");
      if (k === "form") {
        check(
          Array.isArray(b.schema) && b.schema.length && b.schema.length <= 60,
          "یک تا ۶۰ فیلد تعریف کنید",
        );
        f.schema = b.schema.map((x: any) => {
          check(
            text(x.label) && types.includes(x.type),
            "نوع یا عنوان فیلد معتبر نیست",
          );
          return {
            label: text(x.label),
            type: x.type,
            required: !!x.required,
            options: text(x.options),
            hint: text(x.hint),
            condition: text(x.condition),
          };
        });
      }
      if (k === "answer") {
        const template = old
          ? (old.fields as any)
          : ((
              await db.officeRecord.findFirstOrThrow({
                where: {
                  id: b.template,
                  companyId: c.id,
                  kind: "form",
                  state: "فعال",
                },
              })
            ).fields as any);
        f.schema = template.schema;
        f.values = f.schema.map((x: any, i: number) => {
          const value = text(b.values?.[i]);
          if (x.condition && b.values?.[i - 1] !== x.condition) return "";
          if (value) {
            const number = digits(value);
            if (x.type === "کد ملی")
              check(/^\d{10}$/.test(number), "کد ملی نامعتبر");
            if (x.type === "تلفن")
              check(/^\+?\d{7,15}$/.test(number), "شماره نامعتبر");
            if (x.type === "ایمیل")
              check(/^[^ @]+@[^ @]+[.][^ @]+$/.test(value), "ایمیل نامعتبر");
            if (x.type === "تاریخ")
              check(validDate(normalizeDate(value)), "تاریخ نامعتبر");
            if (x.type === "عدد")
              check(Number.isFinite(Number(number)), "عدد نامعتبر");
            if (x.type === "ساعت")
              check(/^([01]\d|2[0-3]):[0-5]\d$/.test(number), "ساعت نامعتبر");
            if (["گزینه", "فهرست", "چندگزینه"].includes(x.type)) {
              const choices = x.options.split(/[,،]/).map(text);
              check(
                (x.type === "چندگزینه" ? value.split("،") : [value]).every(
                  (v) => choices.includes(v),
                ),
                "گزینه نامعتبر",
              );
            }
          }
          check(
            b.state === "در انتظار تکمیل" || !x.required || value,
            "فیلد اجباری را کامل کنید",
          );
          return value;
        });
      }
      if (k === "task") {
        const steps = old
          ? (old.fields as any).steps
          : b.steps.map(text).filter(Boolean);
        check(steps.length > 0, "مرحله تعریف کنید");
        f.steps = steps;
        f.index = (old?.fields as any)?.index || 0;
        if (old && b.advance && old.state === "در جریان") f.index++;
        b.state =
          f.index >= steps.length
            ? "تکمیل شده"
            : b.state === "تکمیل شده"
              ? "در جریان"
              : b.state;
      }
      const data = {
        title: old && !manager ? old.title : title,
        state: b.state,
        fields: f,
        identity,
        personnelId,
      };
      const record = old
        ? await db.officeRecord.update({
            where: { id: old.id },
            data: { ...data, version: { increment: 1 } },
          })
        : await db.officeRecord.create({
            data: {
              ...data,
              companyId: c.id,
              kind: k,
              dossier,
              code: await code(c, k, f),
            },
          });
      if (upload)
        await db.officeFile.create({
          data: { ...upload, recordId: record.id, version: record.version },
        });
      await audit(a, c.id, record.id, sections[k][0], reason, old, record);
      if (k === "person" && record.state === "فعال") {
        const rules = await db.officeRecord.findMany({
          where: { companyId: c.id, kind: "rule", state: "فعال" },
        });
        for (const rule of rules) {
          const r = rule.fields as any;
          if (
            ["واحد", "شغل", "سطح", "نوع قرارداد", "نوع همکاری"].some(
              (key) => r[key] && r[key] !== f[key],
            )
          )
            continue;
          if (
            await db.officeRecord.count({
              where: {
                dossier: record.id,
                kind: "document",
                title: rule.title,
              },
            })
          )
            continue;
          const doc = await db.officeRecord.create({
            data: {
              companyId: c.id,
              kind: "document",
              dossier: record.id,
              code: await code(c, "document", f),
              title: rule.title,
              state: "درخواست شده",
              fields: {
                مسئول: r["مسئول"],
                مهلت: addDays(today(), Number(r["مهلت به روز"] || 7)),
              },
            },
          });
          await audit(a, c.id, doc.id, "درخواست خودکار", rule.title, null, doc);
        }
      }
      return Response.json({ id: record.id, company: c.id });
    });
  } catch (e: any) {
    return fail(
      e instanceof Invalid
        ? e.message
        : e.code === "P2002"
          ? "کد یا پرونده در این شرکت تکراری است"
          : "اطلاعات یا دسترسی را بررسی کنید",
    );
  }
}
