"use client";

import { useMemo } from "react";
import {
  dataset,
  fmtCLP,
  sum,
  HITOS,
  TOTAL_APORTE_FIP_CLP,
  isOperativo,
} from "@/lib/data";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";
import { CheckCircle2, Clock, ArrowRight } from "lucide-react";

export default function HitosView() {
  const movs = dataset.movimientos;

  const hitosData = useMemo(() => {
    const order = ["Primer_abono", "Segundo_abono", "Tercer_abono", "Cuarto_abono"];
    return order.map((key) => {
      const meta = HITOS[key];
      const hitoMovs = movs.filter((m) => m.Aporte_K === key);
      const aportado = sum(
        hitoMovs.filter((m) => m.ABONOS > 0 && (m.General === "Capital" || m.Detallado === "Aumento")),
        (m) => m.ABONOS
      );
      // ejecutado: egresos operativos asignados a ese hito
      const ejecutado = sum(hitoMovs.filter(isOperativo), (m) => m.EGRESO);
      const ejecutadoTodo = sum(hitoMovs, (m) => m.EGRESO);
      return {
        id: key,
        label: meta.label,
        comprometido: meta.aporte_clp,
        aportado,
        ejecutado,
        ejecutadoTodo,
        acciones: meta.acciones,
        ejecutadoPct: meta.aporte_clp > 0 ? (ejecutado / meta.aporte_clp) * 100 : 0,
        estado: meta.aporte_clp > 0 && ejecutado >= meta.aporte_clp * 0.85 ? "Ejecutado" : "En curso",
      };
    });
  }, [movs]);

  const totalComprometido = hitosData.reduce((a, b) => a + b.comprometido, 0);
  const totalEjecutado = hitosData.reduce((a, b) => a + b.ejecutado, 0);

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <SectionHeader
          eyebrow="Hitos CORFO"
          title="Cuatro desembolsos. Cuatro hitos ejecutados."
          subtitle="Estado de cada hito de capital aportado al FIP CEHTA y su ejecución contra el plan."
        />

        {/* Resumen barra */}
        <div className="card-elevated p-8 mb-10 animate-slide-up">
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
            <div>
              <p className="stat-label mb-2">Avance acumulado de hitos</p>
              <h3 className="h-section">
                {fmtCLP(totalEjecutado, { compact: false })}{" "}
                <span className="text-ink-tertiary font-normal">
                  de {fmtCLP(totalComprometido, { compact: false })}
                </span>
              </h3>
            </div>
            <div className="text-right">
              <p className="stat-label mb-1">Porcentaje ejecutado</p>
              <p className="text-3xl font-semibold tabular-nums">
                {((totalEjecutado / totalComprometido) * 100).toFixed(1)}%
              </p>
            </div>
          </div>
          <div className="h-3 bg-surface-tertiary rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-rho-medium to-rho-dark transition-all duration-1000 ease-out"
              style={{
                width: `${Math.min(100, (totalEjecutado / totalComprometido) * 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Tarjetas por hito */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {hitosData.map((h, i) => (
            <HitoCard key={h.id} hito={h} idx={i} />
          ))}
        </div>

        {/* Gráfico comparativo */}
        <div className="card-elevated p-8 mt-12">
          <h3 className="h-section mb-2">Ejecución vs. Comprometido</h3>
          <p className="text-ink-secondary mb-8">
            Comparación visual del capital comprometido y el monto efectivamente ejecutado por hito.
          </p>
          <ResponsiveContainer width="100%" height={360}>
            <BarChart data={hitosData} margin={{ top: 20, right: 30, left: 30, bottom: 5 }}>
              <CartesianGrid stroke="#F5F5F7" vertical={false} />
              <XAxis dataKey="label" stroke="#86868B" fontSize={13} tickLine={false} axisLine={false} />
              <YAxis
                stroke="#86868B"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => fmtCLP(v, { compact: true })}
              />
              <Tooltip formatter={(v: number) => fmtCLP(v)} cursor={{ fill: "rgba(0,0,0,0.03)" }} />
              <Bar dataKey="comprometido" name="Comprometido" radius={[8, 8, 0, 0]} fill="#D2D2D7" />
              <Bar dataKey="ejecutado" name="Ejecutado" radius={[8, 8, 0, 0]}>
                {hitosData.map((_, i) => (
                  <Cell key={i} fill={i === 3 ? "#6DBE6D" : "#3C8B3C"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

function HitoCard({ hito, idx }: { hito: any; idx: number }) {
  const pct = Math.min(100, hito.ejecutadoPct);
  const isCurrent = idx === 3;
  return (
    <div
      className={`card p-6 animate-scale-in ${isCurrent ? "ring-1 ring-rho-medium" : ""}`}
      style={{ animationDelay: `${idx * 0.08}s` }}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-3xl font-semibold tracking-tightest text-ink-primary">
          {hito.label}
        </span>
        {pct >= 85 ? (
          <CheckCircle2 className="w-5 h-5 text-rho-medium" />
        ) : (
          <Clock className="w-5 h-5 text-ink-tertiary" />
        )}
      </div>
      <div className="space-y-3 mb-5">
        <Row label="Comprometido" value={fmtCLP(hito.comprometido)} />
        <Row label="Ejecutado" value={fmtCLP(hito.ejecutado)} accent />
        <Row label="Acciones" value={`${hito.acciones.toLocaleString("es-CL")}`} />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-ink-tertiary">Avance</span>
          <span className="font-medium tabular-nums">{pct.toFixed(1)}%</span>
        </div>
        <div className="h-1.5 bg-surface-tertiary rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-rho-medium to-rho-dark transition-all duration-1000"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-xs text-ink-tertiary uppercase tracking-wide">{label}</span>
      <span
        className={`tabular-nums font-medium ${
          accent ? "text-rho-dark" : "text-ink-primary"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-10 md:mb-14 animate-fade-in">
      <p className="text-sm font-medium text-rho-medium uppercase tracking-[0.12em] mb-3">
        {eyebrow}
      </p>
      <h2 className="h-section max-w-3xl">{title}</h2>
      {subtitle && (
        <p className="mt-3 text-lg text-ink-secondary max-w-2xl">{subtitle}</p>
      )}
    </div>
  );
}
