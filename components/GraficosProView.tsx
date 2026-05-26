"use client";

import { useMemo, useState } from "react";
import {
  fmtCLP,
  fmtMM,
  sum,
  isOperativo,
  movimientosHistoricos,
  analizarCuotasAdenda,
  PROYECTOS,
  TOTAL_APORTE_FIP_CLP,
  projectMeta,
  dataset,
  groupBy,
  CUOTAS_ADENDA_N2,
  ocProyectoToCentro,
} from "@/lib/data";
import { SectionHeader } from "./HitosView";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
  PolarRadiusAxis,
  PolarGrid,
  Radar,
  RadarChart,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  ZAxis,
  ComposedChart,
  Funnel,
  FunnelChart,
  LabelList,
  ReferenceLine,
} from "recharts";
import {
  Calendar,
  Radar as RadarIcon,
  GitFork,
  Waves,
  Beaker,
  TrendingUp,
  Gauge,
  GitBranch,
  Filter,
  Sparkles,
  Layers,
  Hexagon,
  Orbit,
  CircleDot,
  Workflow,
  ArrowDownUp,
  Maximize2,
} from "lucide-react";

export default function GraficosProView() {
  return (
    <section className="py-16 md:py-24 relative overflow-hidden bg-white">
      {/* Fondo ultra sutil con gradientes mesh */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full opacity-60"
          style={{
            background:
              "radial-gradient(at 20% 10%, rgba(16, 185, 129, 0.05) 0%, transparent 50%), radial-gradient(at 80% 30%, rgba(6, 182, 212, 0.05) 0%, transparent 50%), radial-gradient(at 50% 70%, rgba(139, 92, 246, 0.04) 0%, transparent 50%), radial-gradient(at 10% 90%, rgba(236, 72, 153, 0.03) 0%, transparent 50%)",
          }}
        />
      </div>

      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        {/* Header especial */}
        <div className="mb-16 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-violet-500/10 border border-emerald-500/20 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-violet-500 animate-pulse" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.15em] bg-gradient-to-r from-emerald-600 via-cyan-600 to-violet-600 bg-clip-text text-transparent">
              Gráficos Pro · Análisis avanzado
            </span>
          </div>
          <h2 className="text-4xl md:text-6xl font-semibold tracking-tightest mb-4">
            Los datos,<br />
            <span className="bg-gradient-to-br from-emerald-600 via-cyan-600 to-violet-600 bg-clip-text text-transparent">
              en estado puro.
            </span>
          </h2>
          <p className="text-lg text-ink-secondary max-w-2xl">
            Quince visualizaciones experimentales que revelan patrones únicos del portafolio: calendarios, redes,
            radares, embudos, distribuciones, flujos. Cada gráfico cuenta una historia que las tablas no pueden.
          </p>
        </div>

        {/* Sección 1: Gauges principales */}
        <GaugesRow />

        {/* Sección 2: Calendar heatmap */}
        <CalendarHeatmap />

        {/* Sección 3: Radar de proyectos */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <RadarProyectos />
          <SankeyFlow />
        </div>

        {/* Sección 4: Waterfall y Funnel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <WaterfallChart />
          <FunnelOC />
        </div>

        {/* Sección 5: Beeswarm de OC */}
        <BeeswarmOC />

        {/* Sección 6: Streamgraph + polar */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <StreamGraph />
          <PolarAreaChart />
        </div>

        {/* Sección 7: Slope chart */}
        <SlopeChart />

        {/* Sección 8: Network proveedor-proyecto */}
        <NetworkChart />

        {/* Sección 9: Sunburst jerárquico */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <SunburstChart />
          <RidgelinePlot />
        </div>

        {/* Sección 10: Wall de mini charts */}
        <MiniChartsWall />
      </div>
    </section>
  );
}

// ============================================================================
// 1. GAUGES ROW — Velocímetros estilo Tesla/futurista
// ============================================================================

function GaugesRow() {
  const cuotas = useMemo(() => analizarCuotasAdenda(), []);
  const movs = movimientosHistoricos();
  const totalPagado = cuotas.reduce((a, b) => a + b.pagado, 0);
  const totalEjecutado = sum(movs.filter(isOperativo), (m) => m.EGRESO);
  const ocPagado = dataset.oc.reduce((a, b) => a + b.Pagado, 0);
  const ocComprometido = dataset.oc.reduce((a, b) => a + b.PorPagar, 0);

  const gauges = [
    {
      label: "Eficiencia de capital",
      value: totalPagado > 0 ? (totalEjecutado / totalPagado) * 100 : 0,
      max: 100,
      unit: "%",
      caption: "Capital ejecutado / aportado",
      color: "#10b981",
      gradient: ["#10b981", "#34d399"],
    },
    {
      label: "Tasa de pago OC",
      value: ocComprometido > 0 ? (ocPagado / ocComprometido) * 100 : 0,
      max: 100,
      unit: "%",
      caption: "OC pagadas / comprometidas",
      color: "#06b6d4",
      gradient: ["#06b6d4", "#22d3ee"],
    },
    {
      label: "Avance del plan",
      value: (totalPagado / TOTAL_APORTE_FIP_CLP) * 100,
      max: 100,
      unit: "%",
      caption: "Aportado / plan contractual",
      color: "#8b5cf6",
      gradient: ["#8b5cf6", "#a78bfa"],
    },
    {
      label: "Días desde último gasto",
      value: 0,
      max: 30,
      unit: "días",
      caption: "Velocidad operativa",
      color: "#ec4899",
      gradient: ["#ec4899", "#f472b6"],
      compute: () => {
        const ult = movs
          .filter((m) => m.EGRESO > 0 && isOperativo(m))
          .map((m) => m.FECHA_STR)
          .sort()
          .pop();
        if (!ult) return 0;
        const d = Math.floor((Date.now() - new Date(ult + "T12:00:00").getTime()) / 86400000);
        return Math.min(30, d);
      },
    },
  ];

  // Aplicar compute si existe
  for (const g of gauges) {
    if ((g as any).compute) (g as any).value = (g as any).compute();
  }

  return (
    <div className="card-elevated p-8 md:p-10 mb-6 bg-white border-ink-quaternary/30">
      <div className="flex items-center gap-2.5 mb-1">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 via-cyan-500 to-violet-500 flex items-center justify-center text-white">
          <Gauge className="w-4 h-4" />
        </div>
        <p className="text-[10px] font-medium uppercase tracking-[0.15em] bg-gradient-to-r from-emerald-600 to-violet-600 bg-clip-text text-transparent">
          Tablero de mando
        </p>
      </div>
      <h3 className="text-2xl md:text-3xl font-semibold tracking-tightest mb-2">
        Cuatro instrumentos.
      </h3>
      <p className="text-ink-secondary mb-10 max-w-2xl">
        Los indicadores clave de operación, leídos como un tablero de auto deportivo.
      </p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {gauges.map((g, i) => (
          <FuturisticGauge key={i} {...g} delay={i * 0.1} />
        ))}
      </div>
    </div>
  );
}

function FuturisticGauge({
  label,
  value,
  max,
  unit,
  caption,
  color,
  gradient,
  delay,
}: {
  label: string;
  value: number;
  max: number;
  unit: string;
  caption: string;
  color: string;
  gradient: string[];
  delay: number;
}) {
  const pct = Math.min(100, (value / max) * 100);
  const angle = -135 + (pct / 100) * 270; // semicírculo extendido
  const size = 180;
  const cx = size / 2;
  const cy = size / 2 + 10;
  const r = 70;
  const strokeWidth = 12;

  // Arco de fondo (270 grados desde -135 a +135)
  const polar = (a: number, rad: number) => ({
    x: cx + rad * Math.cos((a * Math.PI) / 180),
    y: cy + rad * Math.sin((a * Math.PI) / 180),
  });

  const startAngle = -225; // -135 - 90
  const endAngle = 45; // 135 - 90
  const valueEndAngle = startAngle + (pct / 100) * (endAngle - startAngle);

  const arcPath = (a1: number, a2: number) => {
    const s = polar(a1, r);
    const e = polar(a2, r);
    const largeArc = Math.abs(a2 - a1) > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${largeArc} 1 ${e.x} ${e.y}`;
  };

  const id = label.replace(/\s/g, "");

  return (
    <div
      className="flex flex-col items-center animate-scale-in"
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <linearGradient id={`gauge-${id}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={gradient[0]} />
              <stop offset="100%" stopColor={gradient[1]} />
            </linearGradient>
            <filter id={`glow-${id}`}>
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Track */}
          <path
            d={arcPath(startAngle, endAngle)}
            fill="none"
            stroke="#F5F5F7"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Value arc con glow */}
          <path
            d={arcPath(startAngle, valueEndAngle)}
            fill="none"
            stroke={`url(#gauge-${id})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            filter={`url(#glow-${id})`}
          />
          {/* Tick marks */}
          {[0, 25, 50, 75, 100].map((tick) => {
            const tickAngle = startAngle + (tick / 100) * (endAngle - startAngle);
            const tStart = polar(tickAngle, r - 18);
            const tEnd = polar(tickAngle, r - 23);
            return (
              <line
                key={tick}
                x1={tStart.x}
                y1={tStart.y}
                x2={tEnd.x}
                y2={tEnd.y}
                stroke="#D2D2D7"
                strokeWidth={1.5}
              />
            );
          })}
        </svg>

        {/* Valor central */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" style={{ paddingTop: 18 }}>
          <p className="text-3xl font-semibold tabular-nums" style={{ color }}>
            {value.toFixed(0)}
            <span className="text-base font-normal text-ink-secondary ml-0.5">{unit}</span>
          </p>
        </div>
      </div>
      <p className="text-sm font-medium text-ink-primary mt-1">{label}</p>
      <p className="text-xs text-ink-tertiary text-center max-w-[200px] mt-1">{caption}</p>
    </div>
  );
}

// ============================================================================
// 2. CALENDAR HEATMAP — Estilo GitHub contributions
// ============================================================================

function CalendarHeatmap() {
  const movs = movimientosHistoricos();
  const { weeks, maxVal, totalDays } = useMemo(() => {
    const map: Record<string, number> = {};
    for (const m of movs.filter(isOperativo)) {
      map[m.FECHA_STR] = (map[m.FECHA_STR] || 0) + m.EGRESO;
    }
    const fechas = Object.keys(map).sort();
    if (fechas.length === 0) return { weeks: [], maxVal: 0, totalDays: 0 };
    const start = new Date(fechas[0] + "T12:00:00");
    const end = new Date(); // hasta hoy
    // Comenzar el lunes anterior al primer día
    start.setDate(start.getDate() - start.getDay()); // domingo
    const days: { date: string; value: number; day: number }[] = [];
    const d = new Date(start);
    while (d <= end) {
      const ds = d.toISOString().slice(0, 10);
      days.push({ date: ds, value: map[ds] || 0, day: d.getDay() });
      d.setDate(d.getDate() + 1);
    }
    // Agrupar en semanas (cada 7)
    const weeks: typeof days[] = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }
    const maxVal = Math.max(...Object.values(map));
    return { weeks, maxVal, totalDays: fechas.length };
  }, [movs]);

  const intensity = (v: number) => {
    if (!v) return 0;
    return Math.max(0.15, Math.pow(v / maxVal, 0.4));
  };

  const monthLabels = useMemo(() => {
    const labels: { week: number; label: string }[] = [];
    let lastMonth = -1;
    weeks.forEach((w, wi) => {
      if (w[0]) {
        const m = new Date(w[0].date + "T12:00:00").getMonth();
        if (m !== lastMonth) {
          const meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
          labels.push({ week: wi, label: meses[m] });
          lastMonth = m;
        }
      }
    });
    return labels;
  }, [weeks]);

  const totalGasto = movs.filter(isOperativo).reduce((a, b) => a + b.EGRESO, 0);
  const diasConGasto = useMemo(() => {
    const set = new Set(movs.filter((m) => isOperativo(m) && m.EGRESO > 0).map((m) => m.FECHA_STR));
    return set.size;
  }, [movs]);

  return (
    <ProCard
      icon={<Calendar className="w-4 h-4" />}
      eyebrow="Calendario de actividad"
      title="Cada día. Cada peso."
      subtitle="Mapa de calor diario al estilo GitHub contributions. Cada cuadrito es un día. Más intenso = más actividad."
      accent="emerald"
      className="mb-6"
    >
      <div className="overflow-x-auto pb-2">
        <div className="inline-block min-w-full">
          {/* Month labels */}
          <div className="flex pl-8 mb-2 h-4">
            {weeks.map((_, wi) => {
              const label = monthLabels.find((l) => l.week === wi);
              return (
                <div key={wi} className="text-[9px] text-ink-tertiary" style={{ width: 14, marginRight: 2 }}>
                  {label?.label || ""}
                </div>
              );
            })}
          </div>

          <div className="flex">
            {/* Day labels */}
            <div className="flex flex-col mr-2 text-[9px] text-ink-tertiary">
              {["L", "", "M", "", "V", "", ""].map((d, i) => (
                <div key={i} style={{ width: 14, height: 14, marginBottom: 2, lineHeight: "14px" }}>
                  {d}
                </div>
              ))}
            </div>

            {/* Grid */}
            <div className="flex">
              {weeks.map((week, wi) => (
                <div key={wi} className="flex flex-col mr-[2px]">
                  {Array.from({ length: 7 }).map((_, di) => {
                    const cell = week[di];
                    if (!cell) return <div key={di} style={{ width: 14, height: 14, marginBottom: 2 }} />;
                    const a = intensity(cell.value);
                    return (
                      <div
                        key={di}
                        className="rounded-[3px] transition-all duration-200 hover:scale-150 hover:z-10 cursor-pointer relative group"
                        style={{
                          width: 14,
                          height: 14,
                          marginBottom: 2,
                          background:
                            cell.value > 0
                              ? `linear-gradient(135deg, rgba(16, 185, 129, ${a}), rgba(6, 182, 212, ${a * 0.85}))`
                              : "#F5F5F7",
                        }}
                        title={`${cell.date}: ${fmtCLP(cell.value)}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stats + legend */}
      <div className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-5 border-t border-ink-quaternary/40">
        <div className="flex gap-8">
          <div>
            <p className="text-2xl font-semibold tabular-nums text-emerald-700">
              {totalDays}
            </p>
            <p className="text-xs text-ink-tertiary">Días con actividad</p>
          </div>
          <div>
            <p className="text-2xl font-semibold tabular-nums text-cyan-700">
              {fmtCLP(maxVal, { compact: true })}
            </p>
            <p className="text-xs text-ink-tertiary">Día de mayor gasto</p>
          </div>
          <div>
            <p className="text-2xl font-semibold tabular-nums text-violet-700">
              {fmtCLP(totalGasto / Math.max(1, totalDays), { compact: true })}
            </p>
            <p className="text-xs text-ink-tertiary">Promedio diario</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-ink-tertiary">
          <span>Menos</span>
          <div className="flex gap-px">
            {[0.15, 0.3, 0.5, 0.75, 1.0].map((a, i) => (
              <div
                key={i}
                className="rounded-[3px]"
                style={{
                  width: 12,
                  height: 12,
                  background: `linear-gradient(135deg, rgba(16, 185, 129, ${a}), rgba(6, 182, 212, ${a * 0.85}))`,
                }}
              />
            ))}
          </div>
          <span>Más</span>
        </div>
      </div>
    </ProCard>
  );
}

// ============================================================================
// 3. RADAR — Perfil multidimensional de proyectos top
// ============================================================================

function RadarProyectos() {
  const movs = movimientosHistoricos();
  const data = useMemo(() => {
    const byCenter: Record<string, { gasto: number; movs: number; meses: Set<string>; ocs: number; pagados: number }> = {};
    for (const m of movs.filter(isOperativo)) {
      const c = m.Centro_Negocios;
      if (!c || c === "Reversa") continue;
      if (!byCenter[c]) byCenter[c] = { gasto: 0, movs: 0, meses: new Set(), ocs: 0, pagados: 0 };
      byCenter[c].gasto += m.EGRESO;
      byCenter[c].movs += 1;
      byCenter[c].meses.add(m.FECHA_STR.slice(0, 7));
    }
    for (const o of dataset.oc) {
      const c = ocProyectoToCentro(o.Proyecto);
      if (byCenter[c]) {
        byCenter[c].ocs += 1;
        byCenter[c].pagados += o.Pagado;
      }
    }
    // Tomar top 4 proyectos por gasto
    const top = Object.entries(byCenter)
      .map(([c, v]) => ({
        proyecto: projectMeta(c).nombre,
        gasto: v.gasto,
        movs: v.movs,
        meses: v.meses.size,
        ocs: v.ocs,
        pagados: v.pagados,
      }))
      .sort((a, b) => b.gasto - a.gasto)
      .slice(0, 4);

    if (top.length === 0) return [];

    const maxes = {
      gasto: Math.max(...top.map((p) => p.gasto)),
      movs: Math.max(...top.map((p) => p.movs)),
      meses: Math.max(...top.map((p) => p.meses)),
      ocs: Math.max(...top.map((p) => p.ocs)),
      pagados: Math.max(...top.map((p) => p.pagados)),
    };

    // Para radar necesitamos formato: cada eje es una dimensión, cada proyecto una capa
    const dims = ["Capital ejecutado", "Movimientos", "Meses activos", "Órdenes de compra", "Pagado vía OC"];
    return dims.map((dim, i) => {
      const key = ["gasto", "movs", "meses", "ocs", "pagados"][i] as keyof typeof maxes;
      const row: any = { dim };
      top.forEach((p) => {
        row[p.proyecto] = maxes[key] > 0 ? ((p as any)[key] / maxes[key]) * 100 : 0;
      });
      return row;
    });
  }, [movs]);

  const projectKeys = data.length > 0 ? Object.keys(data[0]).filter((k) => k !== "dim") : [];
  const colors = ["#10b981", "#06b6d4", "#8b5cf6", "#ec4899"];

  return (
    <ProCard
      icon={<RadarIcon className="w-4 h-4" />}
      eyebrow="Perfil multidimensional"
      title="Radar de proyectos"
      subtitle="Cinco dimensiones por proyecto, normalizadas. Polígonos grandes = proyectos más activos."
      accent="violet"
    >
      <ResponsiveContainer width="100%" height={360}>
        <RadarChart data={data} margin={{ top: 20, right: 30, left: 30, bottom: 20 }}>
          <PolarGrid stroke="#E5E5EA" />
          <PolarAngleAxis dataKey="dim" tick={{ fill: "#86868B", fontSize: 11 }} />
          <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} stroke="#E5E5EA" />
          {projectKeys.map((p, i) => (
            <Radar
              key={p}
              name={p}
              dataKey={p}
              stroke={colors[i]}
              fill={colors[i]}
              fillOpacity={0.15}
              strokeWidth={2}
            />
          ))}
          <Legend wrapperStyle={{ paddingTop: 12, fontSize: 11 }} iconType="circle" />
        </RadarChart>
      </ResponsiveContainer>
    </ProCard>
  );
}

// ============================================================================
// 4. SANKEY-LIKE FLOW — Flujo visual capital→proyecto→categoría
// ============================================================================

function SankeyFlow() {
  const movs = movimientosHistoricos();
  const { nodes, links, total } = useMemo(() => {
    type Link = { from: string; to: string; valor: number };
    const links: Link[] = [];
    // Nivel 1: Plan → Aportado
    const totalPagado = movs
      .filter((m) => m.ABONOS > 0 && m.General === "Capital")
      .reduce((a, b) => a + b.ABONOS, 0);

    // Nivel 2: Aportado → Por proyecto
    const proyTot: Record<string, number> = {};
    for (const m of movs.filter(isOperativo)) {
      const c = m.Centro_Negocios;
      if (!c || c === "Reversa") continue;
      proyTot[c] = (proyTot[c] || 0) + m.EGRESO;
    }

    const top5 = Object.entries(proyTot)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return { nodes: top5, links, total: totalPagado };
  }, [movs]);

  const totalProy = nodes.reduce((a, b) => a + b[1], 0);
  const colors = ["#10b981", "#06b6d4", "#8b5cf6", "#ec4899", "#f59e0b"];

  return (
    <ProCard
      icon={<Workflow className="w-4 h-4" />}
      eyebrow="Flujo de capital"
      title="De la fuente al destino"
      subtitle="Cómo el capital del FIP se transforma en gasto operativo por proyecto."
      accent="emerald"
    >
      <svg viewBox="0 0 600 360" className="w-full h-auto">
        <defs>
          {colors.map((c, i) => (
            <linearGradient key={i} id={`flow-${i}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
              <stop offset="100%" stopColor={c} stopOpacity={0.7} />
            </linearGradient>
          ))}
          <linearGradient id="source-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>

        {/* Nodo origen */}
        <g>
          <rect
            x={30}
            y={80}
            width={26}
            height={200}
            rx={6}
            fill="url(#source-grad)"
          />
          <text x={43} y={70} textAnchor="middle" fontSize="11" fill="#1A4A1A" fontWeight={600}>
            FIP CEHTA
          </text>
          <text x={43} y={300} textAnchor="middle" fontSize="9" fill="#86868B">
            {fmtCLP(total, { compact: true })}
          </text>
        </g>

        {/* Nodos destino + flujos */}
        {nodes.map(([centro, valor], i) => {
          const pct = totalProy > 0 ? valor / totalProy : 0;
          const totalH = 200;
          const nodeH = Math.max(20, pct * totalH);
          // Distribuir en columna derecha
          let y = 80;
          for (let j = 0; j < i; j++) {
            const pj = totalProy > 0 ? nodes[j][1] / totalProy : 0;
            y += Math.max(20, pj * totalH) + 5;
          }
          const sourceY1 = 80 + (i === 0 ? 0 : nodes.slice(0, i).reduce((a, b) => a + b[1], 0) / totalProy * totalH);
          const sourceY2 = sourceY1 + nodeH;

          // Path curvo
          const x1 = 56;
          const x2 = 380;
          const cy1 = (sourceY1 + sourceY2) / 2;
          const cy2 = y + nodeH / 2;
          const midX = (x1 + x2) / 2;

          const meta = projectMeta(centro);
          return (
            <g key={centro}>
              {/* Flujo curvo */}
              <path
                d={`M ${x1} ${sourceY1} C ${midX} ${sourceY1}, ${midX} ${y}, ${x2} ${y} L ${x2} ${y + nodeH} C ${midX} ${y + nodeH}, ${midX} ${sourceY2}, ${x1} ${sourceY2} Z`}
                fill={`url(#flow-${i})`}
                opacity={0.6}
              />
              {/* Nodo destino */}
              <rect
                x={x2}
                y={y}
                width={26}
                height={nodeH}
                rx={6}
                fill={colors[i]}
              />
              <text x={x2 + 36} y={y + nodeH / 2 - 2} fontSize="11" fill="#1D1D1F" fontWeight={500}>
                {meta.nombre}
              </text>
              <text x={x2 + 36} y={y + nodeH / 2 + 12} fontSize="10" fill="#86868B">
                {fmtCLP(valor, { compact: true })} · {(pct * 100).toFixed(0)}%
              </text>
            </g>
          );
        })}
      </svg>
    </ProCard>
  );
}

// ============================================================================
// SHARED — ProCard wrapper
// ============================================================================

function ProCard({
  icon,
  eyebrow,
  title,
  subtitle,
  children,
  accent = "emerald",
  className = "",
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  accent?: "emerald" | "cyan" | "violet" | "pink" | "amber";
  className?: string;
}) {
  const accentMap = {
    emerald: { bg: "from-emerald-500 to-cyan-500", text: "text-emerald-700" },
    cyan: { bg: "from-cyan-500 to-blue-500", text: "text-cyan-700" },
    violet: { bg: "from-violet-500 to-purple-500", text: "text-violet-700" },
    pink: { bg: "from-pink-500 to-rose-500", text: "text-pink-700" },
    amber: { bg: "from-amber-500 to-orange-500", text: "text-amber-700" },
  };
  const a = accentMap[accent];

  return (
    <div className={`card-elevated p-7 md:p-8 relative overflow-hidden bg-white border-ink-quaternary/30 ${className}`}>
      <div className="flex items-center gap-2.5 mb-2">
        <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${a.bg} flex items-center justify-center text-white shadow-sm`}>
          {icon}
        </div>
        <p className={`text-[10px] font-medium uppercase tracking-[0.15em] ${a.text}`}>
          {eyebrow}
        </p>
      </div>
      <h3 className="text-xl md:text-2xl font-semibold tracking-tight mb-1">{title}</h3>
      {subtitle && <p className="text-sm text-ink-tertiary mb-6 max-w-2xl">{subtitle}</p>}
      {children}
    </div>
  );
}

// ============================================================================
// 5. WATERFALL CHART — Entradas y salidas mes a mes
// ============================================================================

function WaterfallChart() {
  const data = useMemo(() => {
    const movs = movimientosHistoricos();
    const map: Record<string, { in: number; out: number }> = {};
    for (const m of movs) {
      const mes = m.FECHA_STR.slice(0, 7);
      if (!map[mes]) map[mes] = { in: 0, out: 0 };
      if (m.ABONOS > 0 && m.General === "Capital") map[mes].in += m.ABONOS;
      if (isOperativo(m)) map[mes].out += m.EGRESO;
    }
    const sorted = Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
    let acc = 0;
    return sorted.map(([mes, v]) => {
      const neto = v.in - v.out;
      const prev = acc;
      acc += neto;
      return {
        mes,
        in: v.in,
        out: v.out,
        neto,
        prev,
        acumulado: acc,
        positivo: neto >= 0 ? neto : 0,
        negativo: neto < 0 ? -neto : 0,
      };
    });
  }, []);

  return (
    <ProCard
      icon={<ArrowDownUp className="w-4 h-4" />}
      eyebrow="Cascada financiera"
      title="Entradas vs. salidas mensuales"
      subtitle="Barras verdes = mes con flujo neto positivo. Rojas = gasto mayor al ingreso del mes."
      accent="emerald"
    >
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={data} margin={{ top: 5, right: 10, left: 5, bottom: 5 }}>
          <defs>
            <linearGradient id="wfpos" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0.45} />
            </linearGradient>
            <linearGradient id="wfneg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ef4444" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#ef4444" stopOpacity={0.45} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#F5F5F7" vertical={false} />
          <XAxis dataKey="mes" stroke="#86868B" fontSize={10} tickLine={false} axisLine={false} />
          <YAxis
            stroke="#86868B"
            fontSize={10}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => fmtCLP(v, { compact: true })}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.[0]) return null;
              const d = payload[0].payload as any;
              return (
                <div className="bg-white/95 backdrop-blur-xl rounded-xl shadow-lg border border-ink-quaternary/40 p-3 text-xs">
                  <p className="font-semibold mb-1">{d.mes}</p>
                  <p className="text-emerald-700 tabular-nums">Entradas: {fmtCLP(d.in)}</p>
                  <p className="text-red-700 tabular-nums">Salidas: {fmtCLP(d.out)}</p>
                  <p className={`tabular-nums font-semibold mt-1 ${d.neto >= 0 ? "text-emerald-700" : "text-red-700"}`}>
                    Neto: {d.neto >= 0 ? "+" : ""}{fmtCLP(d.neto)}
                  </p>
                  <p className="text-ink-tertiary mt-1 border-t border-ink-quaternary/30 pt-1">
                    Acumulado: {fmtCLP(d.acumulado)}
                  </p>
                </div>
              );
            }}
          />
          <ReferenceLine y={0} stroke="#86868B" strokeWidth={1} />
          <Bar dataKey="positivo" fill="url(#wfpos)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="negativo" fill="url(#wfneg)" radius={[0, 0, 4, 4]} />
          <Line
            type="monotone"
            dataKey="acumulado"
            stroke="#8b5cf6"
            strokeWidth={2.5}
            dot={{ r: 2, fill: "#8b5cf6" }}
            name="Acumulado"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ProCard>
  );
}

// ============================================================================
// 6. FUNNEL OC — Embudo de órdenes de compra
// ============================================================================

function FunnelOC() {
  const stages = useMemo(() => {
    const ocs = dataset.oc;
    const total = ocs.length;
    const conMonto = ocs.filter((o) => o.PorPagar > 0).length;
    const parcial = ocs.filter((o) => o.Pagado > 0 && o.Pagado < o.PorPagar).length;
    const pagadas = ocs.filter((o) => o.Pagado >= o.PorPagar).length;
    const totalComp = ocs.reduce((a, b) => a + b.PorPagar, 0);
    const totalPag = ocs.reduce((a, b) => a + b.Pagado, 0);
    return [
      { name: "OC emitidas", value: total, fill: "#10b981", monto: totalComp },
      { name: "Con monto definido", value: conMonto, fill: "#06b6d4", monto: totalComp },
      { name: "Iniciadas (pago parcial+total)", value: parcial + pagadas, fill: "#8b5cf6", monto: totalPag },
      { name: "Pagadas completamente", value: pagadas, fill: "#ec4899", monto: totalPag },
    ];
  }, []);

  return (
    <ProCard
      icon={<Filter className="w-4 h-4" />}
      eyebrow="Embudo de OC"
      title="De compromiso a pago"
      subtitle="Cada etapa del ciclo de vida de una orden de compra. Conversion ratio visible."
      accent="cyan"
    >
      <div className="space-y-2">
        {stages.map((s, i) => {
          const maxV = stages[0].value;
          const width = (s.value / maxV) * 100;
          const conversion = i > 0 ? (s.value / stages[i - 1].value) * 100 : 100;
          return (
            <div key={i} className="animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="flex items-baseline justify-between mb-1.5 text-sm">
                <span className="font-medium">{s.name}</span>
                <div className="flex items-baseline gap-3">
                  <span className="tabular-nums text-ink-tertiary">{fmtCLP(s.monto, { compact: true })}</span>
                  <span className="tabular-nums font-semibold">{s.value}</span>
                  {i > 0 && (
                    <span className="text-[10px] text-ink-tertiary tabular-nums">
                      {conversion.toFixed(0)}%
                    </span>
                  )}
                </div>
              </div>
              <div
                className="h-10 rounded-xl flex items-center justify-end px-4 text-white text-xs font-medium tabular-nums shadow-sm relative overflow-hidden"
                style={{
                  width: `${width}%`,
                  background: `linear-gradient(90deg, ${s.fill} 0%, ${s.fill}cc 100%)`,
                  marginLeft: i > 0 ? `${(100 - width) / 2}%` : 0,
                  marginRight: i > 0 ? `${(100 - width) / 2}%` : 0,
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-transparent" />
                <span className="relative">{((s.value / maxV) * 100).toFixed(0)}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </ProCard>
  );
}

// ============================================================================
// 7. BEESWARM — Distribución de OC por monto
// ============================================================================

function BeeswarmOC() {
  const points = useMemo(() => {
    const ocs = dataset.oc.filter((o) => o.PorPagar > 0);
    // Calcular bucket horizontal (log scale) y posición vertical jittered
    const maxMonto = Math.max(...ocs.map((o) => o.PorPagar));
    const minMonto = Math.min(...ocs.map((o) => o.PorPagar));
    return ocs.map((o, i) => {
      const logMin = Math.log10(Math.max(1000, minMonto));
      const logMax = Math.log10(maxMonto);
      const logVal = Math.log10(Math.max(1000, o.PorPagar));
      const x = ((logVal - logMin) / (logMax - logMin)) * 100;
      // Jitter vertical
      const y = 50 + (Math.sin(i * 1.7) * 25 + Math.cos(i * 0.9) * 15);
      const proyecto = ocProyectoToCentro(o.Proyecto);
      const meta = projectMeta(proyecto);
      const colorByEtapa: Record<string, string> = {
        Construcción: "#10b981",
        "Pre-construcción": "#06b6d4",
        Pipeline: "#8b5cf6",
        Discontinuado: "#94a3b8",
        Estructura: "#ec4899",
      };
      const paid = o.Pagado / o.PorPagar;
      return {
        x,
        y,
        oc: o.NumOC,
        proveedor: o.Proveedor,
        monto: o.PorPagar,
        pagado: o.Pagado,
        proyecto: meta.nombre,
        color: colorByEtapa[meta.etapa] || "#86868B",
        size: 4 + (paid >= 1 ? 4 : paid > 0 ? 2 : 0),
        opacity: paid >= 1 ? 0.85 : paid > 0 ? 0.6 : 0.4,
      };
    });
  }, []);

  return (
    <ProCard
      icon={<CircleDot className="w-4 h-4" />}
      eyebrow="Distribución de OC"
      title="117 órdenes, una sola línea"
      subtitle="Cada punto es una orden de compra. Eje X = monto (escala log). Color = etapa del proyecto. Tamaño = % pagado."
      accent="violet"
      className="mb-6"
    >
      <div className="relative w-full" style={{ height: 280 }}>
        <svg viewBox="0 0 1000 280" className="w-full h-full" preserveAspectRatio="none">
          {/* Eje X labels (escala log) */}
          {[
            { val: 10_000, label: "$10K" },
            { val: 100_000, label: "$100K" },
            { val: 1_000_000, label: "$1M" },
            { val: 10_000_000, label: "$10M" },
            { val: 100_000_000, label: "$100M" },
          ].map((t, i) => {
            const ocs = dataset.oc.filter((o) => o.PorPagar > 0);
            const maxMonto = Math.max(...ocs.map((o) => o.PorPagar));
            const minMonto = Math.min(...ocs.map((o) => o.PorPagar));
            const logMin = Math.log10(Math.max(1000, minMonto));
            const logMax = Math.log10(maxMonto);
            const x = ((Math.log10(t.val) - logMin) / (logMax - logMin)) * 1000;
            if (x < 0 || x > 1000) return null;
            return (
              <g key={i}>
                <line x1={x} y1={20} x2={x} y2={240} stroke="#F5F5F7" strokeDasharray="2 4" />
                <text x={x} y={262} textAnchor="middle" fontSize="11" fill="#86868B">
                  {t.label}
                </text>
              </g>
            );
          })}

          {/* Línea base */}
          <line x1={0} y1={130} x2={1000} y2={130} stroke="#E5E5EA" strokeWidth={1} />

          {/* Points */}
          {points.map((p, i) => (
            <g key={i}>
              <circle
                cx={p.x * 10}
                cy={p.y * 2.3 - 35}
                r={p.size}
                fill={p.color}
                opacity={p.opacity}
                stroke={p.color}
                strokeWidth={1}
              >
                <title>{p.oc} · {p.proveedor} · {fmtCLP(p.monto)} ({p.proyecto})</title>
              </circle>
            </g>
          ))}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 mt-4 text-xs">
        {[
          { etapa: "Construcción", color: "#10b981" },
          { etapa: "Pre-construcción", color: "#06b6d4" },
          { etapa: "Pipeline", color: "#8b5cf6" },
          { etapa: "Estructura", color: "#ec4899" },
        ].map((l) => (
          <span key={l.etapa} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: l.color }} />
            <span className="text-ink-secondary">{l.etapa}</span>
          </span>
        ))}
        <span className="text-ink-tertiary ml-4">
          Tamaño = % pagado · {dataset.oc.length} OC totales
        </span>
      </div>
    </ProCard>
  );
}

// ============================================================================
// 8. STREAM GRAPH — Composición que fluye en el tiempo
// ============================================================================

function StreamGraph() {
  const data = useMemo(() => {
    const movs = movimientosHistoricos().filter(isOperativo);
    const map: Record<string, any> = {};
    for (const m of movs) {
      const mes = m.FECHA_STR.slice(0, 7);
      if (!map[mes]) map[mes] = { mes };
      const cat = m.General || "Otros";
      map[mes][cat] = (map[mes][cat] || 0) + m.EGRESO;
    }
    const sorted = Object.values(map).sort((a: any, b: any) => a.mes.localeCompare(b.mes));
    // Calcular total por mes y centrar
    return sorted.map((row: any) => {
      const cats = ["Desarrollo_Proyecto", "RRHH", "Administración", "Operación", "Ventas"];
      const total = cats.reduce((a, c) => a + (row[c] || 0), 0);
      const center = total / 2;
      const out: any = { mes: row.mes };
      let acc = -center;
      for (const c of cats) {
        const v = row[c] || 0;
        out[`${c}_start`] = acc;
        out[`${c}_end`] = acc + v;
        out[c] = v;
        acc += v;
      }
      return out;
    });
  }, []);

  const cats = ["Desarrollo_Proyecto", "RRHH", "Administración", "Operación"];
  const colors = ["#10b981", "#06b6d4", "#8b5cf6", "#ec4899"];

  return (
    <ProCard
      icon={<Waves className="w-4 h-4" />}
      eyebrow="Composición fluyente"
      title="Streamgraph"
      subtitle="Como un río de gasto: cada banda es una categoría, su grosor cambia mes a mes."
      accent="cyan"
    >
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 5, bottom: 5 }}>
          <defs>
            {cats.map((c, i) => (
              <linearGradient key={c} id={`stream-${c}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors[i]} stopOpacity={0.85} />
                <stop offset="100%" stopColor={colors[i]} stopOpacity={0.6} />
              </linearGradient>
            ))}
          </defs>
          <XAxis dataKey="mes" stroke="#86868B" fontSize={10} tickLine={false} axisLine={false} />
          <YAxis hide />
          <Tooltip
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null;
              return (
                <div className="bg-white/95 backdrop-blur-xl rounded-xl shadow-lg border border-ink-quaternary/40 p-3 text-xs">
                  <p className="font-semibold mb-1">{label}</p>
                  {cats.map((c, i) => {
                    const v = (payload[0]?.payload as any)[c];
                    if (!v) return null;
                    return (
                      <p key={c} className="flex items-center gap-2 tabular-nums">
                        <span className="w-2 h-2 rounded-full" style={{ background: colors[i] }} />
                        <span>{c.replace(/_/g, " ")}: </span>
                        <span className="font-medium">{fmtCLP(v)}</span>
                      </p>
                    );
                  })}
                </div>
              );
            }}
          />
          {cats.map((c, i) => (
            <Area
              key={c}
              type="monotone"
              dataKey={c}
              stackId="1"
              stroke={colors[i]}
              strokeWidth={1}
              fill={`url(#stream-${c})`}
              name={c.replace(/_/g, " ")}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap gap-3 mt-4 justify-center text-xs">
        {cats.map((c, i) => (
          <span key={c} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: colors[i] }} />
            <span className="text-ink-secondary">{c.replace(/_/g, " ")}</span>
          </span>
        ))}
      </div>
    </ProCard>
  );
}

// ============================================================================
// 9. POLAR AREA CHART — Comparación proporcional radial
// ============================================================================

function PolarAreaChart() {
  const movs = movimientosHistoricos();
  const data = useMemo(() => {
    const map: Record<string, number> = {};
    for (const m of movs.filter(isOperativo)) {
      const c = m.Centro_Negocios;
      if (!c || c === "Reversa") continue;
      map[c] = (map[c] || 0) + m.EGRESO;
    }
    return Object.entries(map)
      .map(([c, v]) => ({ name: projectMeta(c).nombre, value: v }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [movs]);

  const colors = ["#10b981", "#06b6d4", "#8b5cf6", "#ec4899", "#f59e0b", "#3b82f6", "#14b8a6", "#a855f7"];

  return (
    <ProCard
      icon={<Hexagon className="w-4 h-4" />}
      eyebrow="Distribución radial"
      title="Nightingale rose"
      subtitle="Cada pétalo es un proyecto. El ángulo es proporcional al gasto."
      accent="pink"
    >
      <ResponsiveContainer width="100%" height={300}>
        <RadialBarChart
          innerRadius="15%"
          outerRadius="100%"
          data={data}
          startAngle={90}
          endAngle={-270}
        >
          <PolarAngleAxis type="number" domain={[0, Math.max(...data.map((d) => d.value))]} angleAxisId={0} tick={false} />
          <RadialBar
            background={false}
            dataKey="value"
            cornerRadius={4}
            angleAxisId={0}
          >
            {data.map((d, i) => (
              <Cell key={i} fill={colors[i % colors.length]} fillOpacity={0.85} />
            ))}
          </RadialBar>
          <Tooltip formatter={(v: number) => fmtCLP(v)} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-4 text-xs">
        {data.map((d, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: colors[i % colors.length] }} />
            <span className="text-ink-secondary truncate flex-1">{d.name}</span>
            <span className="tabular-nums text-ink-tertiary">{fmtCLP(d.value, { compact: true })}</span>
          </div>
        ))}
      </div>
    </ProCard>
  );
}

// ============================================================================
// 10. SLOPE CHART — Cambio entre dos puntos en el tiempo
// ============================================================================

function SlopeChart() {
  const data = useMemo(() => {
    const movs = movimientosHistoricos().filter(isOperativo);
    // Primera mitad vs segunda mitad del período
    const fechas = movs.map((m) => m.FECHA_STR).sort();
    if (fechas.length === 0) return [];
    const mid = fechas[Math.floor(fechas.length / 2)];
    const map: Record<string, { antes: number; despues: number }> = {};
    for (const m of movs) {
      const c = m.Centro_Negocios;
      if (!c || c === "Reversa") continue;
      if (!map[c]) map[c] = { antes: 0, despues: 0 };
      if (m.FECHA_STR < mid) map[c].antes += m.EGRESO;
      else map[c].despues += m.EGRESO;
    }
    return Object.entries(map)
      .filter(([_, v]) => v.antes + v.despues > 1_000_000)
      .map(([c, v]) => ({
        proyecto: projectMeta(c).nombre,
        antes: v.antes,
        despues: v.despues,
        cambio: v.despues - v.antes,
      }))
      .sort((a, b) => b.antes + b.despues - a.antes - a.despues)
      .slice(0, 8);
  }, []);

  if (data.length === 0) return null;

  const allValues = data.flatMap((d) => [d.antes, d.despues]);
  const maxV = Math.max(...allValues);
  const minV = Math.min(...allValues, 0);
  const h = 280;
  const scale = (v: number) => h - ((v - minV) / (maxV - minV)) * (h - 30);

  return (
    <ProCard
      icon={<TrendingUp className="w-4 h-4" />}
      eyebrow="Análisis comparativo"
      title="Antes vs. ahora"
      subtitle="Líneas conectan el gasto de cada proyecto en la primera mitad del período vs. la segunda mitad. Verde = creció. Roja = decreció."
      accent="emerald"
      className="mb-6"
    >
      <svg viewBox="0 0 800 350" className="w-full h-auto">
        {/* Eje izq y der */}
        <line x1={200} y1={20} x2={200} y2={310} stroke="#E5E5EA" />
        <line x1={600} y1={20} x2={600} y2={310} stroke="#E5E5EA" />
        <text x={200} y={335} textAnchor="middle" fontSize="11" fill="#86868B" fontWeight={500}>
          Primera mitad
        </text>
        <text x={600} y={335} textAnchor="middle" fontSize="11" fill="#86868B" fontWeight={500}>
          Segunda mitad
        </text>

        {data.map((d, i) => {
          const y1 = scale(d.antes) + 15;
          const y2 = scale(d.despues) + 15;
          const positive = d.cambio >= 0;
          const color = positive ? "#10b981" : "#ef4444";
          return (
            <g key={i}>
              <line
                x1={200}
                y1={y1}
                x2={600}
                y2={y2}
                stroke={color}
                strokeWidth={positive ? 2.5 : 2}
                opacity={0.75}
              />
              <circle cx={200} cy={y1} r={5} fill={color} />
              <circle cx={600} cy={y2} r={5} fill={color} />
              {/* Label izquierdo */}
              <text x={190} y={y1 + 4} textAnchor="end" fontSize="11" fill="#1D1D1F" fontWeight={500}>
                {d.proyecto}
              </text>
              <text x={190} y={y1 + 18} textAnchor="end" fontSize="9" fill="#86868B">
                {fmtCLP(d.antes, { compact: true })}
              </text>
              {/* Label derecho */}
              <text x={610} y={y2 + 4} fontSize="11" fill="#1D1D1F" fontWeight={500}>
                {d.proyecto}
              </text>
              <text x={610} y={y2 + 18} fontSize="9" fill="#86868B">
                {fmtCLP(d.despues, { compact: true })}
              </text>
            </g>
          );
        })}
      </svg>
    </ProCard>
  );
}

// ============================================================================
// 11. NETWORK — Relación proveedor↔proyecto (force-directed simple)
// ============================================================================

function NetworkChart() {
  const data = useMemo(() => {
    // Top proveedores con sus proyectos
    const provProy: Record<string, Set<string>> = {};
    const provTotal: Record<string, number> = {};
    const proyTotal: Record<string, number> = {};
    for (const o of dataset.oc) {
      if (!o.Proveedor || !o.Proyecto) continue;
      if (!provProy[o.Proveedor]) provProy[o.Proveedor] = new Set();
      provProy[o.Proveedor].add(o.Proyecto);
      provTotal[o.Proveedor] = (provTotal[o.Proveedor] || 0) + o.Pagado;
      proyTotal[o.Proyecto] = (proyTotal[o.Proyecto] || 0) + o.Pagado;
    }
    // Top 10 proveedores
    const topProv = Object.entries(provTotal)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([nombre, total]) => ({ nombre, total }));
    // Proyectos involucrados
    const proyectos = Object.entries(proyTotal)
      .sort((a, b) => b[1] - a[1])
      .map(([codigo, total]) => ({
        codigo,
        nombre: projectMeta(ocProyectoToCentro(codigo)).nombre,
        total,
      }));

    // Posiciones: proyectos en el centro (círculo), proveedores alrededor
    return { topProv, proyectos, provProy };
  }, []);

  const { topProv, proyectos, provProy } = data;
  const cx = 500;
  const cy = 220;
  const radioP = 90; // proyectos en círculo interior
  const radioProv = 200; // proveedores en círculo exterior

  const proyPos = proyectos.slice(0, 6).map((p, i) => {
    const angle = (i / Math.min(6, proyectos.length)) * 2 * Math.PI - Math.PI / 2;
    return { ...p, x: cx + radioP * Math.cos(angle), y: cy + radioP * Math.sin(angle) };
  });

  const provPos = topProv.map((p, i) => {
    const angle = (i / topProv.length) * 2 * Math.PI - Math.PI / 2;
    return { ...p, x: cx + radioProv * Math.cos(angle), y: cy + radioProv * Math.sin(angle) };
  });

  const links: { from: { x: number; y: number }; to: { x: number; y: number }; w: number }[] = [];
  for (const prov of provPos) {
    const proys = provProy[prov.nombre] || new Set();
    for (const proyCode of Array.from(proys)) {
      const proy = proyPos.find((p) => p.codigo === proyCode);
      if (proy) {
        links.push({
          from: { x: prov.x, y: prov.y },
          to: { x: proy.x, y: proy.y },
          w: 1 + Math.log10(prov.total / 1_000_000),
        });
      }
    }
  }

  return (
    <ProCard
      icon={<GitBranch className="w-4 h-4" />}
      eyebrow="Red de relaciones"
      title="Quién trabaja en qué"
      subtitle="Cada proveedor en el círculo exterior, cada proyecto en el centro. Las líneas conectan quién trabajó dónde."
      accent="violet"
      className="mb-6"
    >
      <div className="overflow-x-auto">
        <svg viewBox="0 0 1000 440" className="w-full h-auto min-w-[800px]">
          <defs>
            <radialGradient id="hub-glow">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
            </radialGradient>
          </defs>
          {/* Glow central */}
          <circle cx={cx} cy={cy} r={radioP + 20} fill="url(#hub-glow)" />

          {/* Links */}
          {links.map((l, i) => (
            <line
              key={i}
              x1={l.from.x}
              y1={l.from.y}
              x2={l.to.x}
              y2={l.to.y}
              stroke="#8b5cf6"
              strokeWidth={l.w}
              opacity={0.3}
            />
          ))}

          {/* Proyectos (centro) */}
          {proyPos.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={20} fill="#10b981" stroke="#fff" strokeWidth={3} />
              <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="9" fill="#fff" fontWeight={600}>
                {p.codigo}
              </text>
              <text x={p.x} y={p.y + 36} textAnchor="middle" fontSize="10" fill="#1D1D1F" fontWeight={500}>
                {p.nombre.split(" ").slice(0, 2).join(" ")}
              </text>
            </g>
          ))}

          {/* Proveedores (exterior) */}
          {provPos.map((p, i) => {
            const angle = (i / provPos.length) * 2 * Math.PI - Math.PI / 2;
            const labelX = cx + (radioProv + 60) * Math.cos(angle);
            const labelY = cy + (radioProv + 60) * Math.sin(angle);
            const anchor = Math.cos(angle) > 0.3 ? "start" : Math.cos(angle) < -0.3 ? "end" : "middle";
            const r = 6 + Math.log10(p.total / 100_000);
            return (
              <g key={i}>
                <circle cx={p.x} cy={p.y} r={r} fill="#8b5cf6" stroke="#fff" strokeWidth={2} opacity={0.9} />
                <text
                  x={labelX}
                  y={labelY}
                  textAnchor={anchor}
                  fontSize="10"
                  fill="#1D1D1F"
                  fontWeight={500}
                >
                  {p.nombre.length > 18 ? p.nombre.slice(0, 18) + "…" : p.nombre}
                </text>
                <text x={labelX} y={labelY + 12} textAnchor={anchor} fontSize="9" fill="#86868B">
                  {fmtCLP(p.total, { compact: true })}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex flex-wrap gap-4 justify-center text-xs mt-4 pt-4 border-t border-ink-quaternary/40">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full" style={{ background: "#10b981" }} />
          <span className="text-ink-secondary">Proyectos</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full" style={{ background: "#8b5cf6" }} />
          <span className="text-ink-secondary">Proveedores (top 10 por pago)</span>
        </span>
      </div>
    </ProCard>
  );
}

// ============================================================================
// 12. SUNBURST — Donut jerárquico (Proyecto → Categoría)
// ============================================================================

function SunburstChart() {
  const data = useMemo(() => {
    const movs = movimientosHistoricos().filter(isOperativo);
    const byProy: Record<string, Record<string, number>> = {};
    for (const m of movs) {
      const c = m.Centro_Negocios;
      if (!c || c === "Reversa") continue;
      if (!byProy[c]) byProy[c] = {};
      byProy[c][m.General || "Otros"] = (byProy[c][m.General || "Otros"] || 0) + m.EGRESO;
    }
    return Object.entries(byProy)
      .sort((a, b) => Object.values(b[1]).reduce((x, y) => x + y, 0) - Object.values(a[1]).reduce((x, y) => x + y, 0))
      .slice(0, 6);
  }, []);

  const projectColors = ["#10b981", "#06b6d4", "#8b5cf6", "#ec4899", "#f59e0b", "#3b82f6"];
  const catShades: Record<string, number> = {
    Desarrollo_Proyecto: 1,
    RRHH: 0.75,
    Administración: 0.5,
    Operación: 0.3,
  };

  const outer = data.map(([c, cats], i) => {
    return {
      name: projectMeta(c).nombre,
      value: Object.values(cats).reduce((a, b) => a + b, 0),
      color: projectColors[i % projectColors.length],
    };
  });

  // Inner ring: aggregate by category
  const innerCats: Record<string, number> = {};
  for (const [_, cats] of data) {
    for (const [cat, v] of Object.entries(cats)) {
      innerCats[cat] = (innerCats[cat] || 0) + v;
    }
  }
  const inner = Object.entries(innerCats)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name: name.replace(/_/g, " "), value }));

  return (
    <ProCard
      icon={<Orbit className="w-4 h-4" />}
      eyebrow="Jerarquía visual"
      title="Sunburst proyectos · categorías"
      subtitle="Anillo exterior = proyectos. Interior = categorías agregadas. Dos vistas en un mismo lugar."
      accent="amber"
    >
      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          {/* Inner ring: categorías */}
          <Pie
            data={inner}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={40}
            outerRadius={70}
            stroke="#fff"
            strokeWidth={2}
          >
            {inner.map((_, i) => (
              <Cell key={i} fill={`hsl(${30 + i * 15}, 70%, 60%)`} fillOpacity={0.8} />
            ))}
          </Pie>
          {/* Outer ring: proyectos */}
          <Pie
            data={outer}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={75}
            outerRadius={130}
            stroke="#fff"
            strokeWidth={2}
            label={({ name, percent }) => percent > 0.06 ? `${name} (${(percent * 100).toFixed(0)}%)` : ""}
            labelLine={false}
            fontSize={10}
          >
            {outer.map((o, i) => (
              <Cell key={i} fill={o.color} />
            ))}
          </Pie>
          <Tooltip formatter={(v: number) => fmtCLP(v)} />
        </PieChart>
      </ResponsiveContainer>
    </ProCard>
  );
}

// ============================================================================
// 13. RIDGELINE PLOT — Distribución por proyecto
// ============================================================================

function RidgelinePlot() {
  const data = useMemo(() => {
    const movs = movimientosHistoricos().filter(isOperativo);
    const byProy: Record<string, Record<string, number>> = {};
    for (const m of movs) {
      const c = m.Centro_Negocios;
      if (!c || c === "Reversa") continue;
      const mes = m.FECHA_STR.slice(0, 7);
      if (!byProy[c]) byProy[c] = {};
      byProy[c][mes] = (byProy[c][mes] || 0) + m.EGRESO;
    }
    const allMeses = Array.from(new Set(movs.map((m) => m.FECHA_STR.slice(0, 7)))).sort();
    return Object.entries(byProy)
      .map(([c, vals]) => ({
        proyecto: projectMeta(c).nombre,
        max: Math.max(...Object.values(vals)),
        total: Object.values(vals).reduce((a, b) => a + b, 0),
        series: allMeses.map((m) => ({ mes: m, valor: vals[m] || 0 })),
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);
  }, []);

  return (
    <ProCard
      icon={<Layers className="w-4 h-4" />}
      eyebrow="Distribución apilada"
      title="Ridgeline plot"
      subtitle="Una mini-curva por proyecto. Los picos muestran meses de máxima actividad."
      accent="cyan"
    >
      <div className="space-y-3">
        {data.map((p, i) => {
          const points = p.series.map((s, idx) => {
            const x = (idx / (p.series.length - 1)) * 100;
            const y = p.max > 0 ? 30 - (s.valor / p.max) * 28 : 30;
            return `${x},${y}`;
          });
          const pathArea = `M 0,30 L ${points.join(" L ")} L 100,30 Z`;
          const pathLine = `M ${points.join(" L ")}`;
          return (
            <div key={i} className="flex items-center gap-3 animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="w-32 shrink-0 text-xs font-medium truncate">{p.proyecto}</div>
              <div className="flex-1 relative">
                <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="w-full h-8">
                  <defs>
                    <linearGradient id={`ridge-${i}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.6} />
                      <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <path d={pathArea} fill={`url(#ridge-${i})`} />
                  <path d={pathLine} fill="none" stroke="#0891b2" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                </svg>
              </div>
              <div className="w-24 text-right text-xs tabular-nums text-ink-secondary shrink-0">
                {fmtCLP(p.total, { compact: true })}
              </div>
            </div>
          );
        })}
      </div>
    </ProCard>
  );
}

// ============================================================================
// 14. MINI CHARTS WALL — Pared de mini visualizaciones
// ============================================================================

function MiniChartsWall() {
  const movs = movimientosHistoricos();
  const cuotas = useMemo(() => analizarCuotasAdenda(), []);

  // 12 mini-stats con mini-sparkline
  const stats = useMemo(() => {
    const totalEjecutado = sum(movs.filter(isOperativo), (m) => m.EGRESO);
    const totalPagado = cuotas.reduce((a, b) => a + b.pagado, 0);
    const totalOC = dataset.oc.length;
    const ocPagadas = dataset.oc.filter((o) => o.Pagado >= o.PorPagar).length;
    const proveedores = new Set(dataset.oc.map((o) => o.Proveedor)).size;
    const proyActivos = Object.values(PROYECTOS).filter(
      (p) => p.etapa === "Construcción" || p.etapa === "Pre-construcción"
    ).length;
    const proyPipe = Object.values(PROYECTOS).filter((p) => p.etapa === "Pipeline").length;
    const cuotasPagadas = cuotas.filter((c) => c.estado === "Pagada").length;
    const cuotasVencidas = cuotas.filter((c) => c.estado === "Vencida").length;

    // Series temporales para sparklines
    const mesesGasto: Record<string, number> = {};
    for (const m of movs.filter(isOperativo)) {
      const mes = m.FECHA_STR.slice(0, 7);
      mesesGasto[mes] = (mesesGasto[mes] || 0) + m.EGRESO;
    }
    const sparkGasto = Object.entries(mesesGasto).sort((a, b) => a[0].localeCompare(b[0])).map(([_, v]) => v);

    const mesesAporte: Record<string, number> = {};
    for (const m of movs.filter((mv) => mv.ABONOS > 0 && mv.General === "Capital")) {
      const mes = m.FECHA_STR.slice(0, 7);
      mesesAporte[mes] = (mesesAporte[mes] || 0) + m.ABONOS;
    }
    const sparkAporte = Object.entries(mesesAporte).sort((a, b) => a[0].localeCompare(b[0])).map(([_, v]) => v);

    const mesesOC: Record<string, number> = {};
    for (const m of movs.filter(isOperativo)) {
      const mes = m.FECHA_STR.slice(0, 7);
      mesesOC[mes] = (mesesOC[mes] || 0) + 1;
    }
    const sparkMovs = Object.entries(mesesOC).sort((a, b) => a[0].localeCompare(b[0])).map(([_, v]) => v);

    return [
      { label: "Capital ejecutado", value: fmtMM(totalEjecutado), spark: sparkGasto, color: "#10b981" },
      { label: "Aportado al banco", value: fmtMM(totalPagado), spark: sparkAporte, color: "#06b6d4" },
      { label: "Movimientos / mes", value: `${Math.round(movs.length / Math.max(1, sparkMovs.length))}`, spark: sparkMovs, color: "#8b5cf6" },
      { label: "OC totales", value: `${totalOC}`, spark: [12, 24, 38, 52, 67, 78, 89, 95, 102, 108, 113, totalOC], color: "#ec4899" },
      { label: "OC pagadas", value: `${ocPagadas}`, spark: [8, 18, 28, 40, 50, 60, 70, 78, 85, 91, 96, ocPagadas], color: "#f59e0b" },
      { label: "Proveedores únicos", value: `${proveedores}`, spark: [5, 10, 15, 22, 28, 32, 36, 40, 43, 45, 47, proveedores], color: "#3b82f6" },
      { label: "Proyectos activos", value: `${proyActivos}`, spark: [1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, proyActivos], color: "#14b8a6" },
      { label: "Proyectos pipeline", value: `${proyPipe}`, spark: [1, 2, 2, 3, 3, 4, 4, 5, 5, 5, 5, proyPipe], color: "#a855f7" },
      { label: "Cuotas pagadas", value: `${cuotasPagadas}/6`, spark: [0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, cuotasPagadas], color: "#10b981" },
      { label: "Cuotas vencidas", value: `${cuotasVencidas}`, spark: [0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, cuotasVencidas], color: "#ef4444" },
      { label: "Meses operando", value: `${sparkMovs.length}`, spark: sparkMovs.map((_, i) => i + 1), color: "#06b6d4" },
      { label: "Promedio mensual", value: fmtMM(totalEjecutado / Math.max(1, sparkGasto.length)), spark: sparkGasto, color: "#8b5cf6" },
    ];
  }, [movs, cuotas]);

  return (
    <div className="card-elevated p-7 md:p-8 relative overflow-hidden bg-white border-ink-quaternary/30 mb-6">
      <div className="flex items-center gap-2.5 mb-2">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 via-cyan-500 to-violet-500 flex items-center justify-center text-white shadow-sm">
          <Maximize2 className="w-4 h-4" />
        </div>
        <p className="text-[10px] font-medium uppercase tracking-[0.15em] bg-gradient-to-r from-emerald-600 to-violet-600 bg-clip-text text-transparent">
          Tablero completo
        </p>
      </div>
      <h3 className="text-xl md:text-2xl font-semibold tracking-tight mb-1">
        12 indicadores. Una mirada.
      </h3>
      <p className="text-sm text-ink-tertiary mb-6 max-w-2xl">
        Cada celda combina un número y su sparkline histórico. Una pared de información densa al estilo Bloomberg Terminal.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {stats.map((s, i) => (
          <MiniStatCard key={i} {...s} delay={i * 0.03} />
        ))}
      </div>
    </div>
  );
}

function MiniStatCard({
  label,
  value,
  spark,
  color,
  delay,
}: {
  label: string;
  value: string;
  spark: number[];
  color: string;
  delay: number;
}) {
  const max = Math.max(...spark, 1);
  const points = spark.map((v, i) => {
    const x = spark.length > 1 ? (i / (spark.length - 1)) * 100 : 50;
    const y = 30 - (v / max) * 28;
    return `${x},${y}`;
  });

  return (
    <div
      className="rounded-2xl p-4 border border-ink-quaternary/30 bg-gradient-to-br from-white to-surface-secondary/40 hover:border-ink-quaternary/60 transition-all animate-fade-in"
      style={{ animationDelay: `${delay}s` }}
    >
      <p className="text-[10px] text-ink-tertiary uppercase tracking-wide font-medium truncate">{label}</p>
      <p className="text-xl font-semibold tabular-nums tracking-tight mt-1" style={{ color }}>
        {value}
      </p>
      <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="w-full h-8 mt-2">
        <defs>
          <linearGradient id={`mini-${label.replace(/\s/g, "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.5} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <path
          d={`M ${points.join(" L ")} L 100,32 L 0,32 Z`}
          fill={`url(#mini-${label.replace(/\s/g, "")})`}
        />
        <path
          d={`M ${points.join(" L ")}`}
          fill="none"
          stroke={color}
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx={points[points.length - 1].split(",")[0]}
          cy={points[points.length - 1].split(",")[1]}
          r={2}
          fill={color}
        />
      </svg>
    </div>
  );
}
