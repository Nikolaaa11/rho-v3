"use client";

import { useMemo } from "react";
import {
  fmtCLP,
  fmtMM,
  sum,
  isOperativo,
  movimientosHistoricos,
  PROYECTOS,
} from "@/lib/data";
import { SectionHeader } from "./HitosView";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { TrendingUp, Sparkles, Building2, Target } from "lucide-react";

export default function OverviewView() {
  const movs = movimientosHistoricos();

  // Acumulado mensual de aportes y ejecución operativa
  const mensualAcumulado = useMemo(() => {
    const map: Record<string, { mes: string; abono: number; egreso_op: number }> = {};
    for (const m of movs) {
      const mes = m.FECHA_STR.slice(0, 7);
      if (!map[mes]) map[mes] = { mes, abono: 0, egreso_op: 0 };
      if (
        m.ABONOS > 0 &&
        ["Primer_abono", "Segundo_abono", "Tercer_abono", "Cuarto_abono"].includes(m.Aporte_K)
      ) {
        map[mes].abono += m.ABONOS;
      }
      if (isOperativo(m)) map[mes].egreso_op += m.EGRESO || 0;
    }
    const sorted = Object.values(map).sort((a, b) => a.mes.localeCompare(b.mes));
    let accAb = 0;
    let accEg = 0;
    return sorted.map((m) => {
      accAb += m.abono;
      accEg += m.egreso_op;
      return { ...m, acumAbono: accAb, acumEgreso: accEg };
    });
  }, [movs]);

  // Distribución del gasto operativo por proyecto
  const porProyecto = useMemo(() => {
    const map: Record<string, number> = {};
    for (const m of movs.filter(isOperativo)) {
      if (!m.Centro_Negocios || m.Centro_Negocios === "Reversa") continue;
      map[m.Centro_Negocios] = (map[m.Centro_Negocios] || 0) + m.EGRESO;
    }
    return Object.entries(map)
      .map(([centro, valor]) => ({ centro, valor, meta: PROYECTOS[centro] || { nombre: centro, etapa: "Pipeline" } }))
      .sort((a, b) => b.valor - a.valor);
  }, [movs]);

  const totalOperativo = porProyecto.reduce((a, b) => a + b.valor, 0);

  return (
    <section className="py-12 md:py-20">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        {/* Story bar — 3 tarjetas que cuentan el caso */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-16 md:mb-20">
          <StoryCard
            icon={<Sparkles className="w-5 h-5" />}
            eyebrow="La oportunidad"
            title="Energía + almacenamiento"
            body="Chile lidera la transición energética en Latinoamérica. Almacenar la energía solar y eólica es el cuello de botella, y el mercado de BESS pasa de USD 560M conservadores en los próximos años."
          />
          <StoryCard
            icon={<Building2 className="w-5 h-5" />}
            eyebrow="Nuestra ventaja"
            title="93 MW + 396 MWh"
            body="Portafolio activo: el primer agrivoltaico de Chile (Panimávida) y BESS de gran escala (La Ligua, 90 MW co-ubicado con METLEN). Pipeline de 4 proyectos adicionales."
          />
          <StoryCard
            icon={<Target className="w-5 h-5" />}
            eyebrow="Capital trazable"
            title="Plan contractual notarial"
            body="Adenda N°2 firmada el 27 oct 2025 ante notario establece 6 cuotas por $1.800M. 715 transacciones bancarias y 117 OC respaldan cada peso ejecutado."
          />
        </div>

        <SectionHeader
          eyebrow="Visión consolidada"
          title="Capital aportado vs. ejecutado."
          subtitle="Curva acumulada que muestra cómo se ha desembolsado el plan de capital y a qué ritmo se ha ejecutado."
        />

        {/* Curva principal */}
        <div className="card-elevated p-8 mb-10">
          <ResponsiveContainer width="100%" height={420}>
            <AreaChart data={mensualAcumulado} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
              <defs>
                <linearGradient id="gradAbono" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3C8B3C" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#3C8B3C" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradEgreso" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1A4A1A" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#1A4A1A" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#F5F5F7" vertical={false} />
              <XAxis dataKey="mes" stroke="#86868B" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis
                stroke="#86868B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => fmtCLP(v, { compact: true })}
              />
              <Tooltip formatter={(v: number) => fmtCLP(v)} />
              <Legend wrapperStyle={{ paddingTop: 16 }} iconType="circle" />
              <Area
                type="monotone"
                dataKey="acumAbono"
                name="Capital aportado por el FIP"
                stroke="#3C8B3C"
                strokeWidth={2.5}
                fill="url(#gradAbono)"
              />
              <Area
                type="monotone"
                dataKey="acumEgreso"
                name="Capital ejecutado en proyectos"
                stroke="#1A4A1A"
                strokeWidth={2.5}
                fill="url(#gradEgreso)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Distribución del gasto por proyecto */}
        <div className="card-elevated p-8">
          <h3 className="text-xl font-semibold mb-1">¿Dónde se invirtió el capital?</h3>
          <p className="text-sm text-ink-tertiary mb-8">
            Cada proyecto del portafolio, ordenado por monto ejecutado a la fecha.
          </p>
          <div className="space-y-3">
            {porProyecto.map((p, i) => {
              const pct = totalOperativo > 0 ? (p.valor / totalOperativo) * 100 : 0;
              return (
                <div key={i}>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-ink-primary">{p.meta.nombre}</span>
                      {p.meta.etapa && (
                        <span className="text-xs text-ink-tertiary">· {p.meta.etapa}</span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-3">
                      <span className="text-sm tabular-nums text-ink-secondary">
                        {fmtCLP(p.valor)}
                      </span>
                      <span className="text-xs text-ink-tertiary tabular-nums w-12 text-right">
                        {pct.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2 bg-surface-tertiary rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-rho-medium to-rho-dark transition-all duration-1000"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function StoryCard({
  icon,
  eyebrow,
  title,
  body,
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <div className="card-elevated p-7">
      <div className="w-10 h-10 rounded-2xl bg-rho-ultralight flex items-center justify-center text-rho-dark mb-4">
        {icon}
      </div>
      <p className="text-xs font-medium text-rho-medium uppercase tracking-[0.1em] mb-2">{eyebrow}</p>
      <h3 className="text-xl font-semibold tracking-tight mb-2">{title}</h3>
      <p className="text-sm text-ink-secondary leading-relaxed">{body}</p>
    </div>
  );
}
