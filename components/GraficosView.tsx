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
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  ZAxis,
  ComposedChart,
  Treemap,
} from "recharts";
import {
  TrendingUp,
  Activity,
  Layers,
  Sparkles,
  Zap,
  BarChart3,
  PieChart as PieIcon,
  Grid3x3,
  Network,
  Target,
  GitBranch,
  CircleDot,
} from "lucide-react";

const GRADIENT_COLORS = ["#1A4A1A", "#3C8B3C", "#6DBE6D", "#A8DBA8", "#5B8C5A", "#2E5D2E", "#86C586", "#C8E6C9", "#4A7A4A", "#1F3A1F"];
const ACCENT_GRADIENT = ["#10b981", "#06b6d4", "#8b5cf6"]; // verde→cyan→violeta

export default function GraficosView() {
  return (
    <section className="py-16 md:py-24 relative overflow-hidden">
      {/* Fondo con gradientes muy sutiles */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-20 left-1/3 w-[800px] h-[800px] bg-emerald-100/30 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-1/4 w-[600px] h-[600px] bg-cyan-50/40 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-1/4 w-[500px] h-[500px] bg-purple-50/30 rounded-full blur-3xl" />
      </div>

      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <SectionHeader
          eyebrow="Visualizaciones"
          title="Todos los datos. En forma."
          subtitle="Galería de visualizaciones interactivas: timeline, flujo de capital, distribución por proyecto, eficiencia de ejecución, ranking de proveedores y mucho más."
        />

        <RingsChart />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <CashflowCumulative />
          <ProjectsBubble />
        </div>

        <HeatmapProyectoMes />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <ParetoCategorias />
          <CuotasRadial />
        </div>

        <CapitalFlow />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <MonthlyVelocity />
          <CategoryEvolution />
        </div>

        <ProveedoresRanking />

        <FootprintCard />
      </div>
    </section>
  );
}

// ============================================================================
// 1. APPLE WATCH-STYLE RINGS
// ============================================================================

function RingsChart() {
  const cuotas = useMemo(() => analizarCuotasAdenda(), []);
  const movs = movimientosHistoricos();
  const totalPagado = cuotas.reduce((a, b) => a + b.pagado, 0);
  const totalEjecutado = sum(movs.filter(isOperativo), (m) => m.EGRESO);
  const cuotasPagadas = cuotas.filter((c) => c.estado === "Pagada").length;

  const rings = [
    {
      label: "Plan ejecutado",
      pct: (totalPagado / TOTAL_APORTE_FIP_CLP) * 100,
      value: fmtMM(totalPagado),
      sub: `de ${fmtMM(TOTAL_APORTE_FIP_CLP)}`,
      color: "#10b981",
      track: "#d1fae5",
    },
    {
      label: "Capital utilizado",
      pct: totalPagado > 0 ? (totalEjecutado / totalPagado) * 100 : 0,
      value: fmtMM(totalEjecutado),
      sub: `${((totalEjecutado / totalPagado) * 100).toFixed(0)}% del aportado`,
      color: "#06b6d4",
      track: "#cffafe",
    },
    {
      label: "Cuotas pagadas",
      pct: (cuotasPagadas / 6) * 100,
      value: `${cuotasPagadas}/6`,
      sub: `${((cuotasPagadas / 6) * 100).toFixed(0)}% del calendario`,
      color: "#8b5cf6",
      track: "#ede9fe",
    },
  ];

  return (
    <div className="card-elevated p-8 md:p-10 mb-6 relative overflow-hidden bg-gradient-to-br from-white via-white to-emerald-50/20">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white">
          <Activity className="w-4 h-4" />
        </div>
        <p className="text-xs font-medium text-emerald-700 uppercase tracking-[0.12em]">
          Indicadores de avance
        </p>
      </div>
      <h3 className="text-2xl md:text-3xl font-semibold tracking-tightest mb-8">
        Tres anillos, un solo objetivo.
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
        {rings.map((r, i) => (
          <ActivityRing key={i} {...r} delay={i * 0.15} />
        ))}
      </div>
    </div>
  );
}

function ActivityRing({
  label,
  pct,
  value,
  sub,
  color,
  track,
  delay,
}: {
  label: string;
  pct: number;
  value: string;
  sub: string;
  color: string;
  track: string;
  delay: number;
}) {
  const pctClamped = Math.min(100, pct);
  const data = [{ name: label, value: pctClamped }];
  return (
    <div
      className="flex flex-col items-center text-center animate-scale-in"
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="relative w-56 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            innerRadius="75%"
            outerRadius="100%"
            data={data}
            startAngle={90}
            endAngle={-270}
          >
            <defs>
              <linearGradient id={`ring-${color}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={1} />
                <stop offset="100%" stopColor={color} stopOpacity={0.6} />
              </linearGradient>
            </defs>
            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
            <RadialBar
              background={{ fill: track }}
              dataKey="value"
              cornerRadius={20}
              fill={`url(#ring-${color})`}
              angleAxisId={0}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        {/* Texto centrado */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <p className="text-3xl font-semibold tabular-nums" style={{ color }}>
            {pct.toFixed(0)}%
          </p>
          <p className="text-xs text-ink-tertiary mt-1 uppercase tracking-wide">{label}</p>
        </div>
      </div>
      <p className="text-2xl font-semibold tabular-nums mt-4">{value}</p>
      <p className="text-sm text-ink-tertiary">{sub}</p>
    </div>
  );
}

// ============================================================================
// 2. CASHFLOW CUMULATIVE — Curva acumulada con doble área
// ============================================================================

function CashflowCumulative() {
  const data = useMemo(() => {
    const movs = movimientosHistoricos();
    const map: Record<string, { mes: string; abono: number; egreso_op: number }> = {};
    for (const m of movs) {
      const mes = m.FECHA_STR.slice(0, 7);
      if (!map[mes]) map[mes] = { mes, abono: 0, egreso_op: 0 };
      if (m.ABONOS > 0 && m.General === "Capital") map[mes].abono += m.ABONOS;
      if (isOperativo(m)) map[mes].egreso_op += m.EGRESO;
    }
    const sorted = Object.values(map).sort((a, b) => a.mes.localeCompare(b.mes));
    let accAb = 0, accEg = 0;
    return sorted.map((m) => {
      accAb += m.abono;
      accEg += m.egreso_op;
      return { ...m, acumAbono: accAb, acumEgreso: accEg };
    });
  }, []);

  return (
    <ChartCard
      icon={<TrendingUp className="w-4 h-4" />}
      eyebrow="Acumulado mensual"
      title="Curva de capital"
      subtitle="Cómo entra el capital del FIP y a qué ritmo se ejecuta en proyectos."
      accent="emerald"
    >
      <ResponsiveContainer width="100%" height={360}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 5, bottom: 5 }}>
          <defs>
            <linearGradient id="gradAporte" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradEjec" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity={0} />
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
          <Tooltip formatter={(v: number) => fmtCLP(v)} />
          <Legend wrapperStyle={{ paddingTop: 12, fontSize: 12 }} iconType="circle" />
          <Area
            type="monotone"
            dataKey="acumAbono"
            name="Aportes acumulados"
            stroke="#10b981"
            strokeWidth={3}
            fill="url(#gradAporte)"
            dot={false}
          />
          <Area
            type="monotone"
            dataKey="acumEgreso"
            name="Ejecución acumulada"
            stroke="#06b6d4"
            strokeWidth={3}
            fill="url(#gradEjec)"
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// ============================================================================
// 3. PROJECTS BUBBLE — Capacidad MW × Inversión × Etapa
// ============================================================================

function ProjectsBubble() {
  const movs = movimientosHistoricos();
  const data = useMemo(() => {
    const byCenter: Record<string, number> = {};
    for (const m of movs.filter(isOperativo)) {
      if (!m.Centro_Negocios || m.Centro_Negocios === "Reversa") continue;
      byCenter[m.Centro_Negocios] = (byCenter[m.Centro_Negocios] || 0) + m.EGRESO;
    }
    const mwByCenter: Record<string, number> = {
      "Panimávida(BESS RHO)": 3,
      "La Ligua (San Expedito) ": 90,
      "Santa Victoria 15 MW": 15,
      "PMGD Ranguil III": 9,
      "PMGD Quebrada Escobar": 9,
    };
    return Object.entries(byCenter)
      .filter(([c]) => mwByCenter[c])
      .map(([centro, valor]) => {
        const meta = projectMeta(centro);
        return {
          name: meta.nombre,
          mw: mwByCenter[centro] || 1,
          inv: valor,
          etapa: meta.etapa,
          z: Math.max(20, valor / 5_000_000),
        };
      });
  }, [movs]);

  const colorByEtapa: Record<string, string> = {
    Construcción: "#10b981",
    "Pre-construcción": "#06b6d4",
    Pipeline: "#8b5cf6",
    Discontinuado: "#94a3b8",
  };

  return (
    <ChartCard
      icon={<CircleDot className="w-4 h-4" />}
      eyebrow="Portafolio físico"
      title="Capacidad × inversión"
      subtitle="Cada burbuja: un proyecto. Tamaño = capital ejecutado. Eje X = MW de capacidad."
      accent="violet"
    >
      <ResponsiveContainer width="100%" height={360}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 10, left: 10 }}>
          <CartesianGrid stroke="#F5F5F7" />
          <XAxis
            type="number"
            dataKey="mw"
            name="MW"
            stroke="#86868B"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            label={{ value: "Capacidad (MW)", position: "insideBottom", offset: -5, fontSize: 11, fill: "#86868B" }}
            domain={[0, 100]}
          />
          <YAxis
            type="number"
            dataKey="inv"
            name="Inversión"
            stroke="#86868B"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => fmtCLP(v, { compact: true })}
          />
          <ZAxis type="number" dataKey="z" range={[200, 1800]} />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            content={({ active, payload }) => {
              if (!active || !payload?.[0]) return null;
              const d = payload[0].payload as any;
              return (
                <div className="bg-white/95 backdrop-blur-xl rounded-xl shadow-lg border border-ink-quaternary/40 p-3 text-sm">
                  <p className="font-semibold">{d.name}</p>
                  <p className="text-ink-tertiary text-xs">{d.etapa}</p>
                  <p className="tabular-nums mt-1">{d.mw} MW · {fmtCLP(d.inv)}</p>
                </div>
              );
            }}
          />
          <Scatter data={data}>
            {data.map((d, i) => (
              <Cell key={i} fill={colorByEtapa[d.etapa] || "#3C8B3C"} fillOpacity={0.75} stroke={colorByEtapa[d.etapa]} strokeWidth={2} />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap gap-3 mt-4 justify-center text-xs">
        {Object.entries(colorByEtapa).map(([etapa, c]) => (
          <span key={etapa} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
            <span className="text-ink-secondary">{etapa}</span>
          </span>
        ))}
      </div>
    </ChartCard>
  );
}

// ============================================================================
// 4. HEATMAP — Proyecto × Mes (matriz visual densa)
// ============================================================================

function HeatmapProyectoMes() {
  const movs = movimientosHistoricos();
  const { matriz, proyectos, meses, maxVal } = useMemo(() => {
    const proyectos = Array.from(
      new Set(movs.filter(isOperativo).map((m) => m.Centro_Negocios).filter((c) => c && c !== "Reversa"))
    );
    const meses = Array.from(new Set(movs.map((m) => m.FECHA_STR.slice(0, 7)))).sort();
    const matriz: Record<string, Record<string, number>> = {};
    for (const p of proyectos) matriz[p] = {};
    for (const m of movs.filter(isOperativo)) {
      if (!m.Centro_Negocios || m.Centro_Negocios === "Reversa") continue;
      const mes = m.FECHA_STR.slice(0, 7);
      matriz[m.Centro_Negocios][mes] = (matriz[m.Centro_Negocios][mes] || 0) + m.EGRESO;
    }
    let maxVal = 0;
    for (const p of proyectos)
      for (const mes of meses) if ((matriz[p][mes] || 0) > maxVal) maxVal = matriz[p][mes];
    // Ordenar proyectos por total
    proyectos.sort((a, b) => {
      const ta = Object.values(matriz[a]).reduce((x, y) => x + y, 0);
      const tb = Object.values(matriz[b]).reduce((x, y) => x + y, 0);
      return tb - ta;
    });
    return { matriz, proyectos, meses, maxVal };
  }, [movs]);

  const intensity = (v: number) => {
    if (!v) return 0;
    return Math.max(0.08, Math.pow(v / maxVal, 0.4)); // power scale for visibility
  };

  return (
    <ChartCard
      icon={<Grid3x3 className="w-4 h-4" />}
      eyebrow="Matriz de ejecución"
      title="Mapa de calor proyecto × mes"
      subtitle="Cada celda muestra el gasto operativo de un proyecto en un mes. Más intenso = más gasto."
      accent="emerald"
      className="mb-6"
    >
      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Header de meses */}
          <div className="flex">
            <div className="w-44 shrink-0" />
            <div className="flex-1 grid" style={{ gridTemplateColumns: `repeat(${meses.length}, minmax(0, 1fr))` }}>
              {meses.map((m, i) => (
                <div
                  key={m}
                  className="text-[9px] text-ink-tertiary text-center px-0.5 py-1 font-mono"
                  style={{ transform: "rotate(-45deg)", transformOrigin: "center", height: 30 }}
                >
                  {i % 2 === 0 ? m.slice(2) : ""}
                </div>
              ))}
            </div>
          </div>

          {/* Filas */}
          {proyectos.map((p, pi) => {
            const meta = projectMeta(p);
            const total = Object.values(matriz[p]).reduce((x, y) => x + y, 0);
            return (
              <div
                key={p}
                className="flex items-center mb-0.5 animate-fade-in"
                style={{ animationDelay: `${pi * 0.05}s` }}
              >
                <div className="w-44 shrink-0 pr-3">
                  <p className="text-xs font-medium text-ink-primary truncate">{meta.nombre}</p>
                  <p className="text-[10px] text-ink-tertiary tabular-nums">
                    {fmtCLP(total, { compact: true })}
                  </p>
                </div>
                <div
                  className="flex-1 grid gap-px"
                  style={{ gridTemplateColumns: `repeat(${meses.length}, minmax(0, 1fr))` }}
                >
                  {meses.map((m) => {
                    const v = matriz[p][m] || 0;
                    const a = intensity(v);
                    return (
                      <div
                        key={m}
                        className="aspect-square rounded transition-transform hover:scale-125 hover:z-10 relative cursor-pointer group"
                        style={{
                          background: v > 0
                            ? `linear-gradient(135deg, rgba(16, 185, 129, ${a}), rgba(6, 182, 212, ${a * 0.8}))`
                            : "#F5F5F7",
                        }}
                        title={`${meta.nombre} · ${m}: ${fmtCLP(v)}`}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-end gap-3 text-xs text-ink-tertiary">
        <span>Menor</span>
        <div className="flex gap-px">
          {[0.1, 0.25, 0.45, 0.7, 1.0].map((a, i) => (
            <div
              key={i}
              className="w-5 h-3 rounded-sm"
              style={{
                background: `linear-gradient(135deg, rgba(16, 185, 129, ${a}), rgba(6, 182, 212, ${a * 0.8}))`,
              }}
            />
          ))}
        </div>
        <span>Mayor</span>
      </div>
    </ChartCard>
  );
}

// ============================================================================
// 5. PARETO — Categorías 80/20
// ============================================================================

function ParetoCategorias() {
  const data = useMemo(() => {
    const movs = movimientosHistoricos().filter(isOperativo);
    const map: Record<string, number> = {};
    for (const m of movs) {
      if (!m.Especifico) continue;
      map[m.Especifico] = (map[m.Especifico] || 0) + m.EGRESO;
    }
    const sorted = Object.entries(map)
      .map(([nombre, valor]) => ({ nombre, valor }))
      .sort((a, b) => b.valor - a.valor)
      .slice(0, 12);
    const total = sorted.reduce((a, b) => a + b.valor, 0);
    let acc = 0;
    return sorted.map((d) => {
      acc += d.valor;
      return { ...d, acumPct: (acc / total) * 100 };
    });
  }, []);

  return (
    <ChartCard
      icon={<BarChart3 className="w-4 h-4" />}
      eyebrow="Análisis Pareto 80/20"
      title="¿Dónde está el grueso del gasto?"
      subtitle="Las 12 sub-categorías con más gasto. La línea morada acumula el % del total."
      accent="violet"
    >
      <ResponsiveContainer width="100%" height={340}>
        <ComposedChart data={data} margin={{ top: 10, right: 30, left: 5, bottom: 50 }}>
          <defs>
            <linearGradient id="paretoBar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={1} />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.7} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#F5F5F7" vertical={false} />
          <XAxis
            dataKey="nombre"
            stroke="#86868B"
            fontSize={10}
            angle={-35}
            textAnchor="end"
            tickLine={false}
            axisLine={false}
            height={50}
          />
          <YAxis
            yAxisId="left"
            stroke="#86868B"
            fontSize={10}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => fmtCLP(v, { compact: true })}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            stroke="#8b5cf6"
            fontSize={10}
            tickLine={false}
            axisLine={false}
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            formatter={(v: number, name) =>
              name === "acumPct" ? `${v.toFixed(1)}%` : fmtCLP(v)
            }
          />
          <Bar
            yAxisId="left"
            dataKey="valor"
            fill="url(#paretoBar)"
            radius={[6, 6, 0, 0]}
            name="Gasto"
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="acumPct"
            stroke="#8b5cf6"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "#8b5cf6" }}
            name="acumPct"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// ============================================================================
// 6. CUOTAS RADIAL — Estado de las 6 cuotas
// ============================================================================

function CuotasRadial() {
  const cuotas = useMemo(() => analizarCuotasAdenda(), []);

  const estadoColor: Record<string, string> = {
    Pagada: "#10b981",
    "Pagada parcial": "#f59e0b",
    Vencida: "#ef4444",
    Próxima: "#94a3b8",
  };

  return (
    <ChartCard
      icon={<Target className="w-4 h-4" />}
      eyebrow="Adenda N°2 — calendario"
      title="Las seis cuotas en una vista"
      subtitle="Cada anillo es una cuota. Verde = pagada · Rojo = vencida sin pago."
      accent="cyan"
    >
      <div className="grid grid-cols-3 gap-4 mt-2">
        {cuotas.map((c, i) => (
          <MiniRing
            key={c.id}
            letra={c.letra}
            label={c.label}
            plazo={c.plazo}
            pct={Math.min(100, c.pctPago)}
            color={estadoColor[c.estado]}
            estado={c.estado}
            monto={c.monto}
            delay={i * 0.08}
          />
        ))}
      </div>
    </ChartCard>
  );
}

function MiniRing({
  letra,
  label,
  plazo,
  pct,
  color,
  estado,
  monto,
  delay,
}: {
  letra: string;
  label: string;
  plazo: string;
  pct: number;
  color: string;
  estado: string;
  monto: number;
  delay: number;
}) {
  // Para visualizar cuotas con 0%, mostramos un anillo "fantasma" rojo del background
  const displayPct = pct === 0 ? 100 : pct;
  const isEmpty = pct === 0;
  return (
    <div
      className="flex flex-col items-center text-center p-3 rounded-2xl bg-white/60 backdrop-blur-sm border border-ink-quaternary/30 animate-scale-in"
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="relative w-24 h-24">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            innerRadius="65%"
            outerRadius="100%"
            data={[{ value: displayPct }]}
            startAngle={90}
            endAngle={-270}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
            <RadialBar
              background={{ fill: isEmpty ? `${color}33` : "#F5F5F7" }}
              dataKey="value"
              cornerRadius={20}
              fill={isEmpty ? `${color}55` : color}
              angleAxisId={0}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <p className="text-lg font-semibold tabular-nums" style={{ color }}>
            {pct.toFixed(0)}%
          </p>
          <p className="text-[9px] uppercase tracking-wide font-medium" style={{ color }}>
            {letra}
          </p>
        </div>
      </div>
      <p className="text-xs font-medium text-ink-primary mt-2">{label}</p>
      <p className="text-[10px] text-ink-tertiary">{plazo}</p>
      <p className="text-[10px] tabular-nums text-ink-secondary mt-1">{fmtCLP(monto, { compact: true })}</p>
      <span
        className="text-[9px] font-medium uppercase tracking-wide mt-1 px-2 py-0.5 rounded-full"
        style={{ background: `${color}22`, color }}
      >
        {estado}
      </span>
    </div>
  );
}

// ============================================================================
// 7. CAPITAL FLOW — Sankey-like flujo
// ============================================================================

function CapitalFlow() {
  const movs = movimientosHistoricos();
  const flow = useMemo(() => {
    const proyMap: Record<string, Record<string, number>> = {};
    for (const m of movs.filter(isOperativo)) {
      if (!m.Centro_Negocios || m.Centro_Negocios === "Reversa") continue;
      const p = m.Centro_Negocios;
      const c = m.General || "Otros";
      if (!proyMap[p]) proyMap[p] = {};
      proyMap[p][c] = (proyMap[p][c] || 0) + m.EGRESO;
    }
    const proyectos = Object.entries(proyMap)
      .map(([p, cats]) => ({
        nombre: projectMeta(p).nombre,
        total: Object.values(cats).reduce((a, b) => a + b, 0),
        cats,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);
    const grandTotal = proyectos.reduce((a, b) => a + b.total, 0);
    return { proyectos, grandTotal };
  }, [movs]);

  const catLabels: Record<string, string> = {
    Desarrollo_Proyecto: "Desarrollo",
    RRHH: "RRHH",
    Administración: "Admin.",
    Operación: "Op. bancaria",
  };
  const catColors: Record<string, string> = {
    Desarrollo_Proyecto: "#10b981",
    RRHH: "#06b6d4",
    Administración: "#8b5cf6",
    Operación: "#94a3b8",
  };

  return (
    <ChartCard
      icon={<Network className="w-4 h-4" />}
      eyebrow="Flujo de capital"
      title="De dónde vino, dónde fue."
      subtitle="Visualización del flujo del capital ejecutado por proyecto y por categoría."
      accent="emerald"
      className="mb-6"
    >
      <div className="space-y-3">
        {flow.proyectos.map((p, i) => {
          const pct = (p.total / flow.grandTotal) * 100;
          return (
            <div
              key={i}
              className="animate-fade-in"
              style={{ animationDelay: `${i * 0.08}s` }}
            >
              <div className="flex items-baseline justify-between mb-2">
                <span className="font-medium text-ink-primary">{p.nombre}</span>
                <div className="flex items-baseline gap-3">
                  <span className="text-sm tabular-nums text-ink-secondary">
                    {fmtCLP(p.total)}
                  </span>
                  <span className="text-xs text-ink-tertiary tabular-nums w-12 text-right">
                    {pct.toFixed(1)}%
                  </span>
                </div>
              </div>
              <div className="flex h-8 rounded-xl overflow-hidden shadow-sm" style={{ width: `${pct * 1.5}%`, minWidth: "10%", maxWidth: "100%" }}>
                {Object.entries(p.cats)
                  .sort((a, b) => b[1] - a[1])
                  .map(([cat, val], j) => {
                    const catPct = (val / p.total) * 100;
                    return (
                      <div
                        key={j}
                        className="flex items-center justify-center text-[10px] font-medium text-white transition-all hover:brightness-110"
                        style={{
                          width: `${catPct}%`,
                          background: catColors[cat] || "#94a3b8",
                          minWidth: catPct > 5 ? "auto" : 0,
                        }}
                        title={`${catLabels[cat] || cat}: ${fmtCLP(val)} (${catPct.toFixed(1)}%)`}
                      >
                        {catPct > 12 ? catLabels[cat] || cat : ""}
                      </div>
                    );
                  })}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-4 mt-6 pt-5 border-t border-ink-quaternary/40 text-xs">
        {Object.entries(catColors).map(([cat, c]) => (
          <span key={cat} className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md" style={{ background: c }} />
            <span className="text-ink-secondary">{catLabels[cat] || cat}</span>
          </span>
        ))}
      </div>
    </ChartCard>
  );
}

// ============================================================================
// 8. MONTHLY VELOCITY — Velocidad mensual
// ============================================================================

function MonthlyVelocity() {
  const data = useMemo(() => {
    const movs = movimientosHistoricos().filter(isOperativo);
    const map: Record<string, number> = {};
    for (const m of movs) {
      const mes = m.FECHA_STR.slice(0, 7);
      map[mes] = (map[mes] || 0) + m.EGRESO;
    }
    return Object.entries(map)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([mes, valor]) => ({ mes, valor }));
  }, []);

  const promedio = data.reduce((a, b) => a + b.valor, 0) / data.length;

  return (
    <ChartCard
      icon={<Zap className="w-4 h-4" />}
      eyebrow="Velocidad de ejecución"
      title="Gasto mensual"
      subtitle="Identifica picos, valles y la línea base de actividad operativa."
      accent="cyan"
    >
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={data} margin={{ top: 5, right: 10, left: 5, bottom: 5 }}>
          <defs>
            <linearGradient id="velBar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.3} />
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
          <Tooltip formatter={(v: number) => fmtCLP(v)} />
          <Bar dataKey="valor" fill="url(#velBar)" radius={[6, 6, 0, 0]} />
          <Line
            type="monotone"
            dataKey={() => promedio}
            stroke="#8b5cf6"
            strokeWidth={2}
            strokeDasharray="6 4"
            dot={false}
            name={`Promedio ${fmtCLP(promedio, { compact: true })}`}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// ============================================================================
// 9. CATEGORY EVOLUTION — Stacked area por categoría a lo largo del tiempo
// ============================================================================

function CategoryEvolution() {
  const data = useMemo(() => {
    const movs = movimientosHistoricos().filter(isOperativo);
    const map: Record<string, any> = {};
    for (const m of movs) {
      const mes = m.FECHA_STR.slice(0, 7);
      if (!map[mes]) map[mes] = { mes };
      const cat = m.General || "Otros";
      map[mes][cat] = (map[mes][cat] || 0) + m.EGRESO;
    }
    return Object.values(map).sort((a: any, b: any) => a.mes.localeCompare(b.mes));
  }, []);

  return (
    <ChartCard
      icon={<Layers className="w-4 h-4" />}
      eyebrow="Composición temporal"
      title="Evolución por categoría"
      subtitle="Cómo cambia la mezcla del gasto operativo mes a mes."
      accent="violet"
    >
      <ResponsiveContainer width="100%" height={320}>
        <AreaChart data={data} margin={{ top: 5, right: 10, left: 5, bottom: 5 }}>
          <defs>
            <linearGradient id="cat-dev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.85} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0.4} />
            </linearGradient>
            <linearGradient id="cat-rrhh" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.85} />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.4} />
            </linearGradient>
            <linearGradient id="cat-adm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.85} />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.4} />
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
          <Tooltip formatter={(v: number) => fmtCLP(v)} />
          <Legend wrapperStyle={{ paddingTop: 8, fontSize: 11 }} iconType="circle" />
          <Area
            type="monotone"
            dataKey="Desarrollo_Proyecto"
            stackId="1"
            stroke="#10b981"
            strokeWidth={2}
            fill="url(#cat-dev)"
            name="Desarrollo"
          />
          <Area
            type="monotone"
            dataKey="RRHH"
            stackId="1"
            stroke="#06b6d4"
            strokeWidth={2}
            fill="url(#cat-rrhh)"
            name="RRHH"
          />
          <Area
            type="monotone"
            dataKey="Administración"
            stackId="1"
            stroke="#8b5cf6"
            strokeWidth={2}
            fill="url(#cat-adm)"
            name="Administración"
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// ============================================================================
// 10. PROVEEDORES RANKING — Top 15 con bars animadas
// ============================================================================

function ProveedoresRanking() {
  const data = useMemo(() => {
    const map: Record<string, number> = {};
    for (const o of dataset.oc) {
      if (!o.Proveedor) continue;
      map[o.Proveedor] = (map[o.Proveedor] || 0) + o.Pagado;
    }
    return Object.entries(map)
      .map(([proveedor, valor]) => ({ proveedor, valor }))
      .sort((a, b) => b.valor - a.valor)
      .slice(0, 15);
  }, []);

  const max = data[0]?.valor || 1;

  return (
    <ChartCard
      icon={<GitBranch className="w-4 h-4" />}
      eyebrow="Capital humano y servicios"
      title="Top 15 proveedores por monto pagado"
      subtitle="Quiénes están construyendo Rho. Cada barra es un proveedor con su monto facturado."
      accent="emerald"
      className="mb-6"
    >
      <div className="space-y-2.5">
        {data.map((d, i) => {
          const pct = (d.valor / max) * 100;
          const isHigh = pct > 60;
          return (
            <div
              key={i}
              className="flex items-center gap-3 animate-fade-in"
              style={{ animationDelay: `${i * 0.04}s` }}
            >
              <div className="w-6 text-xs text-ink-tertiary tabular-nums font-mono shrink-0">
                #{i + 1}
              </div>
              <div className="w-40 shrink-0 text-sm font-medium truncate">{d.proveedor}</div>
              <div className="flex-1 h-7 bg-surface-tertiary rounded-lg overflow-hidden relative">
                <div
                  className="h-full rounded-lg transition-all duration-1000 relative overflow-hidden"
                  style={{
                    width: `${pct}%`,
                    background: isHigh
                      ? "linear-gradient(90deg, #10b981 0%, #06b6d4 50%, #8b5cf6 100%)"
                      : "linear-gradient(90deg, #10b981, #06b6d4)",
                  }}
                >
                  {/* Sutil brillo */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </div>
              </div>
              <div className="w-28 text-right text-sm font-medium tabular-nums shrink-0">
                {fmtCLP(d.valor, { compact: true })}
              </div>
            </div>
          );
        })}
      </div>
    </ChartCard>
  );
}

// ============================================================================
// 11. FOOTPRINT CARD — Resumen visual del impacto
// ============================================================================

function FootprintCard() {
  const movs = movimientosHistoricos();
  const totalProyectos = Object.values(PROYECTOS).filter((p) => p.etapa !== "Estructura" && p.etapa !== "Discontinuado").length;
  const totalProv = new Set(dataset.oc.map((o) => o.Proveedor)).size;
  const totalOps = movs.length;
  const mesesActivos = new Set(movs.map((m) => m.FECHA_STR.slice(0, 7))).size;

  return (
    <div className="relative card-elevated p-10 md:p-12 mb-6 overflow-hidden bg-gradient-to-br from-emerald-50/40 via-white to-cyan-50/40">
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-200/30 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-100/40 rounded-full blur-3xl -translate-x-1/3 translate-y-1/3 pointer-events-none" />

      <div className="relative">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-emerald-500 flex items-center justify-center text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <p className="text-xs font-medium uppercase tracking-[0.12em] bg-gradient-to-r from-emerald-600 via-cyan-600 to-violet-600 bg-clip-text text-transparent">
            Huella operativa
          </p>
        </div>
        <h3 className="text-3xl md:text-4xl font-semibold tracking-tightest mb-2">
          Lo que se ha construido.
        </h3>
        <p className="text-ink-secondary mb-10 max-w-2xl">
          Más allá del capital invertido: una organización en operación con proveedores, proyectos y procesos auditables.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <MegaStat value={`${totalProyectos}`} label="Proyectos activos" sub="2 en construcción · 5 en pipeline" color="emerald" />
          <MegaStat value={`${totalProv}`} label="Proveedores únicos" sub="Pagados vía OC formales" color="cyan" />
          <MegaStat value={`${totalOps.toLocaleString("es-CL")}`} label="Transacciones bancarias" sub="Todas trazables y auditables" color="violet" />
          <MegaStat value={`${mesesActivos}`} label="Meses de operación" sub="Desde sept 2024" color="emerald" />
        </div>
      </div>
    </div>
  );
}

function MegaStat({
  value,
  label,
  sub,
  color,
}: {
  value: string;
  label: string;
  sub: string;
  color: "emerald" | "cyan" | "violet";
}) {
  const colorMap = {
    emerald: "from-emerald-500 to-emerald-700",
    cyan: "from-cyan-500 to-cyan-700",
    violet: "from-violet-500 to-violet-700",
  };
  return (
    <div className="animate-scale-in">
      <p
        className={`text-5xl md:text-6xl font-semibold tracking-tightest tabular-nums bg-gradient-to-br ${colorMap[color]} bg-clip-text text-transparent leading-none`}
      >
        {value}
      </p>
      <p className="text-sm font-medium text-ink-primary mt-3">{label}</p>
      <p className="text-xs text-ink-tertiary mt-0.5">{sub}</p>
    </div>
  );
}

// ============================================================================
// SHARED — ChartCard wrapper con look futurista
// ============================================================================

function ChartCard({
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
  accent?: "emerald" | "cyan" | "violet";
  className?: string;
}) {
  const accentMap = {
    emerald: {
      bg: "from-emerald-500 to-cyan-500",
      text: "text-emerald-700",
    },
    cyan: {
      bg: "from-cyan-500 to-blue-500",
      text: "text-cyan-700",
    },
    violet: {
      bg: "from-violet-500 to-purple-500",
      text: "text-violet-700",
    },
  };
  const a = accentMap[accent];

  return (
    <div className={`card-elevated p-7 md:p-8 relative overflow-hidden bg-white/90 backdrop-blur-sm ${className}`}>
      <div className="flex items-center gap-2.5 mb-2">
        <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${a.bg} flex items-center justify-center text-white`}>
          {icon}
        </div>
        <p className={`text-[10px] font-medium uppercase tracking-[0.12em] ${a.text}`}>
          {eyebrow}
        </p>
      </div>
      <h3 className="text-xl md:text-2xl font-semibold tracking-tight mb-1">{title}</h3>
      {subtitle && <p className="text-sm text-ink-tertiary mb-6 max-w-2xl">{subtitle}</p>}
      {children}
    </div>
  );
}
