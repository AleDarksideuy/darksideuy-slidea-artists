"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Plus,
  Send,
} from "lucide-react";

import {
  FORM_ACTION,
  HAS_UNRELEASED,
  SONGS,
  STEPS,
  type Field,
} from "../../data/postulacion";

/* ═══════════════════════════════════════════════════════════════
   POSTULATE A DARKSIDE SPOTLIGHT
   El "Formulario de ingreso" de Google, armado dentro del sitio y en
   pasos. Al enviar, las respuestas van al Google Form (formResponse),
   así que llegan igual que si la persona lo hubiera llenado ahí.
   Lo que se va escribiendo queda guardado en el dispositivo hasta
   enviarlo, para no perderlo si se cierra la página.
   ═══════════════════════════════════════════════════════════════ */

const DRAFT_KEY = "darkside-spotlight:postulacion";

type Values = Record<string, string>;
interface Draft {
  values: Values;
  songs: number;
}

/* Solo en el navegador (el borrador vive en localStorage) */
const noop = () => () => {};
function useIsClient() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

function readDraft(): Draft {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
    if (d && typeof d === "object" && d.values)
      return {
        values: d.values,
        songs: Math.min(5, Math.max(1, Number(d.songs) || 1)),
      };
  } catch {}
  return { values: {}, songs: 1 };
}

export default function Postulacion() {
  const isClient = useIsClient();
  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 pt-5 md:px-8 md:pt-10">
      {isClient ? <Wizard /> : <div className="h-[60vh]" />}
    </div>
  );
}

function Wizard() {
  const [{ values: initial, songs: initialSongs }] = useState(readDraft);
  const [values, setValues] = useState<Values>(initial);
  const [songs, setSongs] = useState(initialSongs);
  const [stepIdx, setStepIdx] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const top = useRef<HTMLDivElement>(null);

  /* Si no tiene tema inédito, se saltea esa sección (como en Google) */
  const steps = STEPS.filter(
    (s) => s.page !== 2 || values[HAS_UNRELEASED] === "Sí",
  );
  const step = steps[Math.min(stepIdx, steps.length - 1)];
  const last = stepIdx >= steps.length - 1;

  /* Guarda el borrador */
  useEffect(() => {
    if (status === "sent") return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ values, songs }));
    } catch {}
  }, [values, songs, status]);

  const set = (entry: number, v: string) => {
    setValues((prev) => ({ ...prev, [entry]: v }));
    setErrors((prev) => {
      if (!prev[entry]) return prev;
      const next = { ...prev };
      delete next[entry];
      return next;
    });
  };

  const stepFields = (page: number): Field[] => {
    const s = STEPS.find((x) => x.page === page)!;
    if (page !== 1) return s.fields;
    return [
      ...SONGS.slice(0, songs).flatMap((p) => [p.title, p.link]),
      ...s.fields,
    ];
  };

  const validate = (page: number) => {
    const errs: Record<string, string> = {};
    for (const f of stepFields(page)) {
      const v = (values[f.entry] ?? "").trim();
      if (f.required && !v)
        errs[f.entry] =
          f.kind === "consent"
            ? "Tenés que marcar la autorización."
            : "Este dato es obligatorio.";
      else if (v && f.kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
        errs[f.entry] = "Revisá el mail.";
    }
    /* un título sin link (o al revés) en las canciones opcionales */
    if (page === 1)
      SONGS.slice(1, songs).forEach(({ title, link }) => {
        const t = (values[title.entry] ?? "").trim();
        const l = (values[link.entry] ?? "").trim();
        if (t && !l) errs[link.entry] = "Falta el link de esta canción.";
        if (l && !t) errs[title.entry] = "Falta el título de esta canción.";
      });
    setErrors(errs);
    /* el primero en el orden del formulario (las claves numéricas de un
       objeto se ordenan de menor a mayor, no en el orden de carga) */
    const first = stepFields(page).find((f) => errs[f.entry])?.entry;
    if (first)
      document.getElementById(`f-${first}`)?.focus({ preventScroll: false });
    return !first;
  };

  const goTo = (i: number) => {
    setStepIdx(i);
    requestAnimationFrame(() =>
      top.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  };

  const next = () => {
    if (validate(step.page)) goTo(stepIdx + 1);
  };

  const send = async () => {
    if (!validate(step.page)) return;
    setStatus("sending");
    const body = new URLSearchParams();
    for (const s of steps)
      for (const f of stepFields(s.page)) {
        const v = (values[f.entry] ?? "").trim();
        if (!v) continue;
        if (f.kind === "date") {
          const [y, m, d] = v.split("-");
          body.append(`entry.${f.entry}_year`, y);
          body.append(`entry.${f.entry}_month`, String(Number(m)));
          body.append(`entry.${f.entry}_day`, String(Number(d)));
        } else if (f.kind === "consent") {
          body.append(`entry.${f.entry}`, f.consent!);
        } else body.append(`entry.${f.entry}`, v);
      }
    body.append("fvv", "1");
    body.append("pageHistory", steps.map((s) => s.page).join(","));
    try {
      /* Google no deja leer la respuesta (no-cors): si la red respondió,
         la postulación llegó */
      await fetch(FORM_ACTION, { method: "POST", mode: "no-cors", body });
      setStatus("sent");
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {}
      requestAnimationFrame(() =>
        top.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent")
    return <Sent name={values[STEPS[0].fields[0].entry]} topRef={top} />;

  return (
    <div ref={top} className="scroll-mt-24">
      {/* Encabezado */}
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ds-red-soft">
        Postulate a Darkside Spotlight
      </p>
      <h1 className="mt-1.5 font-display text-[clamp(1.9rem,8vw,2.75rem)] font-bold leading-[1.05] tracking-tight">
        {step.title}
      </h1>
      {step.intro && (
        <p className="mt-2 text-sm text-white/65 md:text-base">{step.intro}</p>
      )}

      {/* Progreso */}
      <div className="mt-5 flex items-center gap-3">
        <div className="flex flex-1 gap-1.5">
          {steps.map((s, i) => (
            <span
              key={s.page}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= stepIdx ? "bg-ds-red" : "bg-white/10"}`}
            />
          ))}
        </div>
        <span className="shrink-0 text-xs font-semibold text-white/50">
          Paso {stepIdx + 1} de {steps.length}
        </span>
      </div>

      <form
        className="mt-7 space-y-5"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (last) send();
          else next();
        }}
      >
        {step.page === 1 && (
          <div className="space-y-3">
            {SONGS.slice(0, songs).map(({ title, link }, i) => (
              <div
                key={title.entry}
                className="rounded-2xl bg-white/[0.04] p-4 ring-1 ring-white/[0.06]"
              >
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-white/45">
                  Canción {i + 1}
                  {i > 0 && " · opcional"}
                </p>
                <div className="space-y-4">
                  <Input
                    field={{ ...title, label: "Título" }}
                    value={values[title.entry] ?? ""}
                    error={errors[title.entry]}
                    onChange={set}
                  />
                  <Input
                    field={{ ...link, label: "Link" }}
                    value={values[link.entry] ?? ""}
                    error={errors[link.entry]}
                    onChange={set}
                  />
                </div>
              </div>
            ))}
            {songs < SONGS.length && (
              <button
                type="button"
                onClick={() => setSongs((n) => n + 1)}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 text-sm font-semibold text-white/75 transition active:scale-[0.99] md:hover:border-white/40 md:hover:text-white"
              >
                <Plus size={16} /> Agregar otra canción ({songs}/5)
              </button>
            )}
          </div>
        )}

        {step.fields.map((f) => (
          <Input
            key={f.entry}
            field={f}
            value={values[f.entry] ?? ""}
            error={errors[f.entry]}
            onChange={set}
          />
        ))}

        {status === "error" && (
          <p
            role="alert"
            className="rounded-xl bg-ds-red/15 p-3 text-sm text-ds-red-soft ring-1 ring-ds-red/30"
          >
            No se pudo enviar. Revisá tu conexión y probá de nuevo: lo que
            escribiste sigue guardado.
          </p>
        )}

        {/* Navegación */}
        <div className="flex gap-3 pt-2">
          {stepIdx > 0 && (
            <button
              type="button"
              onClick={() => goTo(stepIdx - 1)}
              className="flex h-12 items-center justify-center gap-1.5 rounded-full px-5 text-sm font-semibold text-white/80 ring-1 ring-white/15 transition active:scale-[0.97] md:hover:bg-white/5"
            >
              <ArrowLeft size={16} /> Atrás
            </button>
          )}
          <button
            type="submit"
            disabled={status === "sending"}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-ds-red text-sm font-bold uppercase tracking-wide shadow-[0_10px_30px_rgba(229,9,20,0.35)] transition active:scale-[0.98] disabled:opacity-60 md:hover:brightness-110"
          >
            {status === "sending" ? (
              <>
                <Loader2 size={17} className="animate-spin" /> Enviando…
              </>
            ) : last ? (
              <>
                <Send size={16} /> Enviar postulación
              </>
            ) : (
              <>
                Siguiente <ArrowRight size={16} />
              </>
            )}
          </button>
        </div>
        <p className="text-center text-xs text-white/40">
          Lo que escribís queda guardado en este dispositivo hasta que lo
          envíes.
        </p>
      </form>
    </div>
  );
}

/* ── Un campo ── */
function Input({
  field: f,
  value,
  error,
  onChange,
}: {
  field: Field;
  value: string;
  error?: string;
  onChange: (entry: number, v: string) => void;
}) {
  const id = `f-${f.entry}`;
  const describedBy =
    [f.help ? `${id}-help` : "", error ? `${id}-err` : ""]
      .filter(Boolean)
      .join(" ") || undefined;
  const box = `w-full rounded-xl bg-white/[0.06] px-4 text-base text-white placeholder:text-white/30 outline-none ring-1 transition focus:bg-white/[0.08] focus:ring-2 ${
    error ? "ring-ds-red" : "ring-white/10 focus:ring-white/40"
  }`;

  if (f.kind === "consent")
    return (
      <div>
        <label
          htmlFor={id}
          className={`flex cursor-pointer gap-3 rounded-2xl p-4 ring-1 transition ${value ? "bg-ds-red/10 ring-ds-red/40" : "bg-white/[0.04] ring-white/10"} ${error ? "ring-ds-red" : ""}`}
        >
          <span className="relative mt-0.5 shrink-0">
            <input
              id={id}
              type="checkbox"
              checked={!!value}
              onChange={(e) => onChange(f.entry, e.target.checked ? "1" : "")}
              aria-invalid={!!error}
              aria-describedby={describedBy}
              className="peer h-6 w-6 appearance-none rounded-md bg-white/10 ring-1 ring-white/25 checked:bg-ds-red checked:ring-ds-red"
            />
            <Check
              size={16}
              strokeWidth={3}
              className="pointer-events-none absolute left-1 top-1 hidden peer-checked:block"
            />
          </span>
          <span className="text-sm leading-relaxed text-white/80">
            <span className="mb-1 block font-semibold text-white">
              {f.label} <Req />
            </span>
            {f.consent}
          </span>
        </label>
        <ErrorText id={`${id}-err`} error={error} />
      </div>
    );

  if (f.kind === "yesno")
    return (
      <fieldset aria-describedby={describedBy}>
        <legend className="text-sm font-semibold">
          {f.label} <Req />
        </legend>
        <Help id={`${id}-help`}>{f.help}</Help>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {["Sí", "No"].map((opt, i) => (
            <label
              key={opt}
              className={`flex h-12 cursor-pointer items-center justify-center rounded-xl text-sm font-semibold ring-1 transition active:scale-[0.98] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-white ${
                value === opt
                  ? "bg-white text-black ring-white"
                  : `bg-white/[0.06] text-white/80 ${error ? "ring-ds-red" : "ring-white/10"}`
              }`}
            >
              <input
                id={i === 0 ? id : undefined}
                type="radio"
                name={id}
                value={opt}
                checked={value === opt}
                onChange={() => onChange(f.entry, opt)}
                className="sr-only"
              />
              {opt}
            </label>
          ))}
        </div>
        <ErrorText id={`${id}-err`} error={error} />
      </fieldset>
    );

  const common = {
    id,
    value,
    required: f.required,
    placeholder: f.placeholder,
    autoComplete: f.autoComplete,
    "aria-invalid": !!error,
    "aria-describedby": describedBy,
  };

  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {f.label} {f.required && <Req />}
      </label>
      <Help id={`${id}-help`}>{f.help}</Help>
      <div className="mt-2">
        {f.kind === "textarea" ? (
          <textarea
            {...common}
            rows={4}
            onChange={(e) => onChange(f.entry, e.target.value)}
            className={`${box} resize-y py-3 leading-relaxed`}
          />
        ) : (
          <input
            {...common}
            type={
              f.kind === "date"
                ? "date"
                : f.kind === "url"
                  ? "url"
                  : f.kind === "email"
                    ? "email"
                    : f.kind === "tel"
                      ? "tel"
                      : "text"
            }
            inputMode={
              f.kind === "url"
                ? "url"
                : f.kind === "email"
                  ? "email"
                  : f.kind === "tel"
                    ? "tel"
                    : undefined
            }
            onChange={(e) => onChange(f.entry, e.target.value)}
            className={`${box} h-12 [color-scheme:dark]`}
          />
        )}
      </div>
      <ErrorText id={`${id}-err`} error={error} />
    </div>
  );
}

function Req() {
  return (
    <span className="text-ds-red-soft" aria-label="obligatorio">
      *
    </span>
  );
}

function Help({ id, children }: { id: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1 text-xs leading-relaxed text-white/50">
      {children}
    </p>
  );
}

function ErrorText({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 text-xs font-semibold text-ds-red-soft"
    >
      {error}
    </p>
  );
}

/* ── Enviado ── */
function Sent({
  name,
  topRef,
}: {
  name?: string;
  topRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div ref={topRef} className="scroll-mt-24 py-6 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ds-red shadow-[0_12px_40px_rgba(229,9,20,0.45)]">
        <Check size={30} strokeWidth={3} />
      </span>
      <h1 className="mt-6 font-display text-[clamp(1.9rem,8vw,2.75rem)] font-bold leading-[1.05] tracking-tight">
        ¡Listo{name ? `, ${name.trim()}` : ""}!
      </h1>
      <p className="mx-auto mt-3 max-w-md text-white/70">
        Recibimos tu postulación a Darkside Spotlight. La revisamos y te
        escribimos por WhatsApp o mail para armar tu espacio.
      </p>
      <Link
        href="/spotlight"
        className="mx-auto mt-8 flex h-12 max-w-xs items-center justify-center rounded-full bg-white px-6 text-sm font-bold text-black transition active:scale-[0.97] md:hover:scale-[1.03]"
      >
        Volver a Spotlight
      </Link>
    </div>
  );
}
