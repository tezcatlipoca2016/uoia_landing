import { useEffect, useState } from "react";
import { getEnrollmentOrigin } from "@shared/enrollmentRequirements";

export interface EnrollmentCountrySelectProps {
  id: string;
  value: string;
  onChange: (country: string) => void;
  language: "en" | "es";
  required?: boolean;
  disabled?: boolean;
  dark?: boolean;
  describedBy?: string;
  invalid?: boolean;
}

/** Country is declared by the family; it is never inferred from language or IP. */
export default function EnrollmentCountrySelect({
  id, value, onChange, language, required = false, disabled = false,
  dark = false, describedBy, invalid,
}: EnrollmentCountrySelectProps) {
  const spanish = language === "es";
  const origin = getEnrollmentOrigin(value);
  const [otherSelected, setOtherSelected] = useState(origin === "OTHER");
  useEffect(() => {
    if (!value || ["Mexico", "United States", "Canada"].includes(value)) setOtherSelected(false);
    else if (getEnrollmentOrigin(value) === "OTHER") setOtherSelected(true);
  }, [value]);
  const selected = otherSelected ? "Other" : origin === "MX" ? "Mexico" : origin === "US" ? "United States" : origin === "CA" ? "Canada" : value ? "Other" : "";
  const fieldClass = "mt-2 min-h-11 w-full min-w-0 max-w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-950 outline-offset-2 focus-visible:outline-2 focus-visible:outline-emerald-700 disabled:opacity-60";
  const labelClass = `block text-sm font-semibold ${dark ? "text-white/90" : "text-slate-900"}`;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={labelClass}>
        {spanish ? "País de procedencia del estudiante" : "Country the student is coming from"}{required ? " *" : spanish ? " (opcional)" : " (optional)"}
      </label>
      <select id={id} value={selected} required={required} disabled={disabled}
        aria-describedby={describedBy} aria-invalid={invalid || undefined}
        className={fieldClass} onChange={event => { setOtherSelected(event.currentTarget.value === "Other"); onChange(event.currentTarget.value); }}>
        <option value="">{spanish ? "Elige un país" : "Choose a country"}</option>
        <option value="Mexico">{spanish ? "México" : "Mexico"}</option>
        <option value="United States">{spanish ? "Estados Unidos" : "United States"}</option>
        <option value="Canada">{spanish ? "Canadá" : "Canada"}</option>
        <option value="Other">{spanish ? "Otro país" : "Other country"}</option>
      </select>
      {selected === "Other" && <div className="mt-3">
        <label htmlFor={`${id}-other`} className={labelClass}>{spanish ? "Nombre del país" : "Country name"}{required ? " *" : ""}</label>
        <input id={`${id}-other`} type="text" value={value === "Other" ? "" : value}
          onChange={event => onChange(event.currentTarget.value || "Other")}
          maxLength={100} required={required} disabled={disabled} autoComplete="country-name"
          className={fieldClass} aria-describedby={describedBy} />
      </div>}
    </div>
  );
}
