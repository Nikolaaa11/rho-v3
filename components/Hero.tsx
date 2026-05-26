"use client";

import {
  fmtMM,
  sum,
  isOperativo,
  TOTAL_APORTE_FIP_CLP,
  movimientosHistoricos,
  PROYECTOS,
  analizarCuotasAdenda,
} from "@/lib/data";
import Image from "next/image";
import { Zap, Building2, Calendar, AlertCircle } from "lucide-react";

export default function Hero() {
  const movs = movimientosHistoricos();
  const egresosOperativos = sum(movs.filter(isOperativo), (m) => m.EGRESO);
  const cuotas = analizarCuotasAdenda();
  const totalPagado = cuotas.reduce((a, b) => a + b.pagado, 0);
  const cuotasPagadas = cuotas.filter((c) => c.estado === "Pagada").length;
  const cuotasVencidas = cuotas.filter((c) => c.estado === "Vencida");
  const montoVencido = cuotasVencidas.reduce((a, b) => a + b.monto, 0);

  const proyectosActivos = Object.values(PROYECTOS).filter(
    (p) => p.etapa === "Construcción" || p.etapa === "Pre-construcción"
  );
  const proyectosPipeline = Object.values(PROYECTOS).filter((p) => p.etapa === "Pipeline").length;

  const mwTotal = 3 + 90;
  const mwhBESS = 36 + 360;

  const fechaCorteReal =
    movs
      .filter((m) => m.EGRESO > 0 || m.ABONOS > 0)
      .map((m) => m.FECHA_STR)
      .sort()
      .pop() ?? new Date().toISOString().slice(0, 10);
  const fechaCorte = new Date(fechaCorteReal + "T12:00:00").toLocaleDateString("es-CL", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <section className="relative pt-16 md:pt-24 pb-12 overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-[700px] h-[700px] bg-rho-light/8 rounded-full blur-3xl" />
        <div className="absolute top-32 right-1/4 w-[500px] h-[500px] bg-rho-medium/6 rounded-full blur-3xl" />
      </div>

      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <div className="flex flex-col items-center text-center mb-10 md:mb-14 animate-fade-in">
          <div className="mb-6">
            <Image
              src="/logos/rho-full.png"
              alt="Rho Generación"
              width={200}
              height={120}
              priority
              className="w-32 md:w-40 h-auto"
            />
          </div>
          <div className="pill pill-green mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-rho-medium animate-pulse" />
            Reporte para inversionistas · al {fechaCorte}
          </div>
          <h1 className="h-display max-w-4xl">
            Energía renovable en Chile,
            <br className="hidden md:block" />
            <span className="text-rho-dark">con capital trazable.</span>
          </h1>
          <p className="mt-5 text-lg md:text-xl text-ink-secondary max-w-3xl leading-snug">
            Independent Power Producer chileno especializado en proyectos agrivoltaicos y
            almacenamiento (BESS). Reporte ejecutivo del FIP CEHTA: capital ejecutado, avance del
            portafolio y cronograma contractual de pagos.
          </p>
        </div>

        {/* KPIs financieros */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-ink-quaternary/40 rounded-3xl overflow-hidden card-elevated animate-slide-up mb-6">
          <BigStat
            label="Plan contractual"
            value={fmtMM(TOTAL_APORTE_FIP_CLP)}
            sub="Adenda N°2 · 5.665 acciones"
          />
          <BigStat
            label="Pagado al banco"
            value={fmtMM(totalPagado)}
            sub={`${cuotasPagadas} de 6 cuotas · ${((totalPagado / TOTAL_APORTE_FIP_CLP) * 100).toFixed(1)}%`}
            accent
          />
          <BigStat
            label="Capital ejecutado"
            value={fmtMM(egresosOperativos)}
            sub="En gastos operativos"
          />
          <BigStat
            label="Cuotas vencidas"
            value={fmtMM(montoVencido)}
            sub={`${cuotasVencidas.length} cuotas con plazo cumplido`}
            warning
          />
        </div>

        {/* KPIs del portafolio físico */}
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-slide-up"
          style={{ animationDelay: "0.1s" }}
        >
          <PortfolioStat
            icon={<Building2 className="w-5 h-5" />}
            value={`${proyectosActivos.length}`}
            label="Proyectos activos"
            sub={`+${proyectosPipeline} en pipeline`}
          />
          <PortfolioStat
            icon={<Zap className="w-5 h-5" />}
            value={`${mwTotal} MW`}
            label="Capacidad portafolio"
            sub="Solar + almacenamiento"
          />
          <PortfolioStat
            icon={<Zap className="w-5 h-5" />}
            value={`${mwhBESS} MWh`}
            label="Almacenamiento BESS"
            sub="Panimávida + La Ligua"
          />
          <PortfolioStat
            icon={<Calendar className="w-5 h-5" />}
            value="2027"
            label="Primer COD esperado"
            sub="Panimávida Q1 · La Ligua Q4"
          />
        </div>
      </div>
    </section>
  );
}

function BigStat({
  label,
  value,
  sub,
  accent,
  warning,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
  warning?: boolean;
}) {
  return (
    <div
      className={`p-6 md:p-8 flex flex-col gap-2 ${
        accent ? "bg-rho-ultralight/40" : warning ? "bg-red-50/40" : "bg-white"
      }`}
    >
      <span className="stat-label">{label}</span>
      <span
        className={`stat-value ${
          accent ? "text-rho-dark" : warning ? "text-red-600" : ""
        }`}
      >
        {value}
      </span>
      {sub && <span className="text-sm text-ink-tertiary">{sub}</span>}
    </div>
  );
}

function PortfolioStat({
  icon,
  value,
  label,
  sub,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  sub: string;
}) {
  return (
    <div className="card p-5 flex items-start gap-4">
      <div className="w-10 h-10 rounded-2xl bg-rho-ultralight flex items-center justify-center text-rho-dark shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
        <p className="text-xs text-ink-tertiary uppercase tracking-wide font-medium mt-0.5">{label}</p>
        <p className="text-xs text-ink-secondary mt-1 truncate">{sub}</p>
      </div>
    </div>
  );
}
