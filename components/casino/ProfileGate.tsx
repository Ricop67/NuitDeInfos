"use client";

// ProfileGate — a tiny 3-field profile form the user fills BEFORE the Roue
// loads. The wheel claims "sur la base de votre profil" and this component
// is what makes that claim honest. Keyboard-only, aria-labels on every input.
import { useState } from "react";
import { useI18n } from "@/lib/i18n";

export type WheelProfile = {
  role: "dev" | "design" | "product" | "student";
  level: "beginner" | "intermediate";
  known: string[];
};

const ROLES: { id: WheelProfile["role"]; fr: string; en: string }[] = [
  { id: "dev", fr: "Dev", en: "Dev" },
  { id: "design", fr: "Designer", en: "Designer" },
  { id: "product", fr: "Produit", en: "Product" },
  { id: "student", fr: "Étudiant·e", en: "Student" },
];

const LEVELS: { id: WheelProfile["level"]; fr: string; en: string }[] = [
  { id: "beginner", fr: "Débutant·e", en: "Beginner" },
  { id: "intermediate", fr: "Intermédiaire", en: "Intermediate" },
];

const TOPICS: { id: string; fr: string; en: string }[] = [
  { id: "contrast", fr: "Contrastes", en: "Contrast" },
  { id: "keyboard", fr: "Navigation clavier", en: "Keyboard" },
  { id: "alt", fr: "Alt des images", en: "Image alt" },
  { id: "headings", fr: "Titres", en: "Headings" },
  { id: "forms", fr: "Formulaires", en: "Forms" },
  { id: "motion", fr: "Reduced motion", en: "Reduced motion" },
];

export function ProfileGate({ onSubmit }: { onSubmit: (p: WheelProfile) => void }) {
  const { locale } = useI18n();
  const [role, setRole] = useState<WheelProfile["role"]>("dev");
  const [level, setLevel] = useState<WheelProfile["level"]>("beginner");
  const [known, setKnown] = useState<string[]>([]);

  const toggle = (id: string) => {
    setKnown((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const L = (fr: string, en: string) => (locale === "en" ? en : fr);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ role, level, known });
      }}
      aria-labelledby="profile-heading"
      className="relative z-10 mx-auto max-w-[720px] grid gap-6 panel-blur rounded-lg p-6"
    >
      <header className="grid gap-2">
        <p className="legend text-xs" style={{ color: "var(--txt-muted)" }}>
          {L("PROFIL · pondération de la roue", "PROFILE · wheel weighting")}
        </p>
        <h2 id="profile-heading" className="legend text-xl text-zone-10">
          {L("Trois questions, puis l'IA pèse les topics pour vous.",
             "Three questions, then the AI weights the topics for you.")}
        </h2>
      </header>

      <fieldset className="grid gap-3">
        <legend className="legend text-[11px] text-zone-10">
          {L("1. Votre rôle", "1. Your role")}
        </legend>
        <div role="radiogroup" aria-label={L("Rôle", "Role")} className="flex flex-wrap gap-2">
          {ROLES.map((r) => (
            <label
              key={r.id}
              className="px-3 py-2 border font-mono text-[12px] uppercase tracking-wider cursor-pointer"
              style={{
                borderColor: role === r.id ? "var(--pink)" : "var(--txt-muted)",
                background: role === r.id ? "var(--pink)" : "transparent",
                color: role === r.id ? "#fff" : "var(--zone-10)",
              }}
            >
              <input
                type="radio"
                name="role"
                value={r.id}
                checked={role === r.id}
                onChange={() => setRole(r.id)}
                className="sr-only"
              />
              {L(r.fr, r.en)}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="grid gap-3">
        <legend className="legend text-[11px] text-zone-10">
          {L("2. Votre niveau en a11y", "2. Your a11y level")}
        </legend>
        <div role="radiogroup" aria-label={L("Niveau", "Level")} className="flex flex-wrap gap-2">
          {LEVELS.map((l) => (
            <label
              key={l.id}
              className="px-3 py-2 border font-mono text-[12px] uppercase tracking-wider cursor-pointer"
              style={{
                borderColor: level === l.id ? "var(--pink)" : "var(--txt-muted)",
                background: level === l.id ? "var(--pink)" : "transparent",
                color: level === l.id ? "#fff" : "var(--zone-10)",
              }}
            >
              <input
                type="radio"
                name="level"
                value={l.id}
                checked={level === l.id}
                onChange={() => setLevel(l.id)}
                className="sr-only"
              />
              {L(l.fr, l.en)}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="grid gap-3">
        <legend className="legend text-[11px] text-zone-10">
          {L("3. Sujets que vous maîtrisez déjà (optionnel)", "3. Topics you already master (optional)")}
        </legend>
        <div className="flex flex-wrap gap-2">
          {TOPICS.map((t) => {
            const on = known.includes(t.id);
            return (
              <label
                key={t.id}
                className="px-3 py-2 border font-mono text-[12px] uppercase tracking-wider cursor-pointer"
                style={{
                  borderColor: on ? "var(--pink)" : "var(--txt-muted)",
                  background: on ? "var(--pink)" : "transparent",
                  color: on ? "#fff" : "var(--zone-10)",
                }}
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(t.id)}
                  className="sr-only"
                />
                {L(t.fr, t.en)}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <button type="submit" className="chip-pink">
          {L("Pondérer la roue", "Weight the wheel")} <span aria-hidden>→</span>
        </button>
      </div>
    </form>
  );
}
