import { officeNumber } from "@/lib/office";

const labels: Record<string, string> = {
  prefix: "پیشوند شرکت",
  year: "سال",
  date: "تاریخ کامل",
  branch: "شعبه",
  kind: "نوع سند",
  seq: "شماره ترتیبی",
};
const formats = [
  ["prefix", "year", "seq"],
  ["prefix", "kind", "seq"],
  ["year", "seq"],
  ["prefix", "seq"],
  ["prefix", "branch", "year", "seq"],
  ["prefix", "date", "seq"],
  ["seq"],
];
function template(parts: string[], separator: string, size: string) {
  return parts
    .map((part) =>
      part === "seq" && size !== "4" ? "{seq:" + size + "}" : "{" + part + "}",
    )
    .join(separator);
}
export default function NumberPattern({
  title,
  value,
  prefix,
  date,
  onChange,
}: {
  title: string;
  value: string;
  prefix: string;
  date: string;
  onChange: (pattern: string) => void;
}) {
  const size = value.match(/\{seq(?::(\d+))?\}/)?.[1] || "4";
  const separator = value.match(/\}([-/. _]?)\{/)?.[1] ?? "-";
  const index = formats.findIndex(
    (parts) =>
      template(parts, separator, size) === value.replaceAll("{seq:4}", "{seq}"),
  );
  const example = officeNumber(
    value,
    prefix,
    title === "الگوی پرونده" ? "person" : "document",
    date,
    "02",
    10,
  );
  return (
    <fieldset className="wide number-pattern">
      <legend>{title}</legend>
      <div className="pattern-controls">
        <label>
          ترتیب اجزا
          <select
            value={index}
            onChange={(e) =>
              onChange(
                template(formats[Number(e.target.value)], separator, size),
              )
            }
          >
            {index === -1 && (
              <option value="-1" disabled>
                الگوی اختصاصی ذخیره‌شده
              </option>
            )}
            {formats.map((parts, i) => (
              <option key={i} value={i}>
                {parts.map((p) => labels[p]).join("، ")}
              </option>
            ))}
          </select>
        </label>
        <label>
          جداکننده
          <select
            value={separator}
            disabled={index < 0 || formats[index].length === 1}
            onChange={(e) =>
              onChange(template(formats[index], e.target.value, size))
            }
          >
            {Object.entries({
              "-": "خط تیره",
              "/": "ممیز",
              ".": "نقطه",
              _: "زیرخط",
              " ": "فاصله",
              "": "بدون فاصله",
            }).map(([v, t]) => (
              <option key={v} value={v}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label>
          حداقل ارقام
          <select
            value={size}
            onChange={(e) =>
              onChange(
                value.replace(
                  /\{seq(?::\d+)?\}/g,
                  e.target.value === "4"
                    ? "{seq}"
                    : "{seq:" + e.target.value + "}",
                ),
              )
            }
          >
            {Array.from(
              new Set(["1", "2", "3", "4", "5", "6", "7", "8", size]),
            ).map((n) => (
              <option key={n} value={n}>
                {Number(n).toLocaleString("fa-IR")} رقم
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="pattern-sample">
        نمونه برای شمارهٔ ۱۰ <output dir="ltr">{example}</output>
      </div>
    </fieldset>
  );
}
