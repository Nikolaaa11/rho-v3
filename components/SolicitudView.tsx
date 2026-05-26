"use client";

import { useMemo } from "react";
import {
  dataset,
  fmtCLP,
  sum,
  isOperativo,
  HITOS,
  TOTAL_APORTE_FIP_CLP,
} from "@/lib/data";
import { SectionHeader } from "./HitosView";
import { CheckCircle2, Sparkles, ArrowRight, FileText, AlertCircle } from "lucide-react";

export default function SolicitudView() {
  const movs = dataset.movimientos;

  const hitosEjecutados = useMemo(() => {
    const order = ["Primer_abono", "Segundo_abono", "Tercer_abono", "Cuarto_abono"];
    return order.map((k) => ({
      key: k,
      label: HITOS[k].label,
      monto: HITOS[k].aporte_clp,
      acciones: HITOS[k].acciones,
      ejecutado: sum(
        movs.filter((m) => m.Aporte_K === k && isOperativo(m)),
        (m) => m.EGRESO
      ),
    }));
  }, [movs]);

  const totalAportadoEjecutado = hitosEjecutados.reduce((a, b) => a + b.ejecutado, 0);
  const totalAportadoComprometido = hitosEjecutados.reduce((a, b) => a + b.monto, 0);
  const remanenteFIP = TOTAL_APORTE_FIP_CLP - totalAportadoComprometido;

  // Sugerencia: completar el remanente o un hito de continuidad
  const hito5Sugerido = remanenteFIP > 0 ? remanenteFIP : 350_000_000;
  const accionesH5 = Math.round(hito5Sugerido / 317_741); // valor por acción ref.

  // Compromisos pendientes
  const ocs = dataset.oc;
  const ocComprometido = sum(ocs, (o) => o.PorPagar);
  const ocPagado = sum(ocs, (o) => o.Pagado);

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-white via-surface-secondary to-white">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <SectionHeader
          eyebrow="Solicitud al Directorio"
          title="Hito 5 — Próximo desembolso de capital."
          subtitle="Resumen ejecutivo, justificación, y monto requerido para continuar la ejecución del plan de inversiones."
        />

        {/* Hero card */}
        <div className="card-elevated p-10 md:p-12 mb-10 relative overflow-hidden animate-slide-up">
          <div className="absolute top-0 right-0 w-96 h-96 bg-rho-medium/8 rounded-full blur-3xl -translate-y-1/3 translate-x-1/3" />
          <div className="relative">
            <div className="pill pill-green mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              Recomendación al Directorio
            </div>
            <h2 className="text-3xl md:text-5xl font-semibold tracking-tightest mb-4">
              Solicitamos {fmtCLP(hito5Sugerido)}
            </h2>
            <p className="text-lg text-ink-secondary max-w-3xl leading-relaxed mb-8">
              Equivalentes a <span className="font-semibold text-ink-primary tabular-nums">{accionesH5.toLocaleString("es-CL")} acciones</span> al valor de referencia
              de $317.741 por acción, para completar el plan de inversiones del FIP CEHTA
              comprometido en {fmtCLP(TOTAL_APORTE_FIP_CLP)} y continuar la ejecución
              de los proyectos Panimávida (construcción), La Ligua (PPA y suministro) y el pipeline de pre-desarrollo.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <SolicitudKpi label="Capital ya aportado" value={fmtCLP(totalAportadoComprometido)} />
              <SolicitudKpi label="Capital ejecutado" value={fmtCLP(totalAportadoEjecutado)} accent />
              <SolicitudKpi label="% de ejecución" value={`${((totalAportadoEjecutado / totalAportadoComprometido) * 100).toFixed(1)}%`} />
              <SolicitudKpi label="Remanente del plan" value={fmtCLP(remanenteFIP)} />
            </div>
          </div>
        </div>

        {/* Justificación */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
          <div className="card-elevated p-8">
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-rho-medium" />
              Lo que se ha ejecutado
            </h3>
            <ul className="space-y-4">
              {hitosEjecutados.map((h) => {
                const pct = h.monto > 0 ? (h.ejecutado / h.monto) * 100 : 0;
                return (
                  <li key={h.key} className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-rho-ultralight flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4 text-rho-dark" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-baseline justify-between gap-2 mb-1">
                        <span className="font-medium">
                          {h.label}: {fmtCLP(h.monto)}
                        </span>
                        <span className="text-sm text-ink-tertiary tabular-nums">
                          {pct.toFixed(1)}% ejec.
                        </span>
                      </div>
                      <p className="text-sm text-ink-secondary">
                        {h.acciones.toLocaleString("es-CL")} acciones · {fmtCLP(h.ejecutado)} ejecutados
                      </p>
                      <div className="h-1 bg-surface-tertiary rounded-full overflow-hidden mt-2">
                        <div
                          className="h-full bg-gradient-to-r from-rho-medium to-rho-dark"
                          style={{ width: `${Math.min(100, pct)}%` }}
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="card-elevated p-8">
            <h3 className="text-xl font-semibold mb-6 flex items-center gap-3">
              <ArrowRight className="w-5 h-5 text-rho-medium" />
              Lo que viene con el Hito 5
            </h3>
            <ul className="space-y-5">
              <UseOfFunds
                title="Panimávida — Construcción"
                amount="~40%"
                detail="Inicio de obras agrivoltaico PV 3MW + BESS 9MW/36MWh. Primer agrivoltaico de Chile, ancla para Sinosure."
              />
              <UseOfFunds
                title="La Ligua / San Expedito — Pre-construcción"
                amount="~30%"
                detail="Cierre PPA con Energy Asset, equity 20% para BESS 90MW/360MWh, desarrollo SPV San Expedito Energy SpA."
              />
              <UseOfFunds
                title="Pipeline de desarrollo"
                amount="~20%"
                detail="Santa Victoria, Ruil, PMGD Ranguil III, Agua Santa — estudios de conexión, DIA y permisos."
              />
              <UseOfFunds
                title="Estructura y administración"
                amount="~10%"
                detail="RRHH, oficina, contabilidad, viajes a China para LOI CATL, due diligence proveedores."
              />
            </ul>
          </div>
        </div>

        {/* Compromisos abiertos */}
        <div className="card-elevated p-8 mb-10">
          <h3 className="text-xl font-semibold mb-2 flex items-center gap-3">
            <FileText className="w-5 h-5 text-rho-medium" />
            Compromisos abiertos (Órdenes de compra)
          </h3>
          <p className="text-ink-secondary mb-6">
            Estado consolidado de obligaciones contractuales emitidas.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SummaryStat label="Total comprometido en OC" value={fmtCLP(ocComprometido)} sub={`${ocs.length} órdenes de compra`} />
            <SummaryStat label="Total pagado en OC" value={fmtCLP(ocPagado)} sub={`${((ocPagado / ocComprometido) * 100).toFixed(1)}% del comprometido`} accent />
            <SummaryStat label="Saldo por ejecutar" value={fmtCLP(Math.max(0, ocComprometido - ocPagado))} sub="Sujeto a cierre de OC" />
          </div>
        </div>

        {/* Riesgo y bloqueo */}
        <div className="card-elevated p-8 mb-10 border-l-4 border-amber-400">
          <div className="flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-amber-500 shrink-0 mt-1" />
            <div>
              <h3 className="text-xl font-semibold mb-2">Bloqueo crítico identificado</h3>
              <p className="text-ink-secondary leading-relaxed">
                El capital aportado debe figurar como <span className="font-semibold text-ink-primary">efectivamente pagado</span> en el balance de Rho Generación SpA — no solo comprometido vía cartas de respaldo —
                antes de que Sinosure, Jinko y los bancos (Santander, BCI) confirmen las líneas de crédito y garantías.
                El desembolso del Hito 5 es el último paso necesario para destrabar la estructura financiera completa
                que permite ejecutar los proyectos en construcción.
              </p>
            </div>
          </div>
        </div>

        {/* Closer */}
        <div className="card-elevated p-10 text-center bg-gradient-to-br from-rho-dark to-rho-medium text-white">
          <h3 className="text-3xl md:text-4xl font-semibold tracking-tightest mb-4">
            Listos para ejecutar.
          </h3>
          <p className="text-white/80 max-w-2xl mx-auto mb-8 text-lg">
            La estructura operativa, los proveedores, los permisos y los acuerdos comerciales están en su lugar.
            El Hito 5 transforma el plan en operación.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="pill bg-white/20 text-white backdrop-blur-md">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {dataset.metadata.total_movimientos} movimientos auditados
            </span>
            <span className="pill bg-white/20 text-white backdrop-blur-md">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {dataset.oc.length} OC trazables
            </span>
            <span className="pill bg-white/20 text-white backdrop-blur-md">
              <CheckCircle2 className="w-3.5 h-3.5" />
              4 hitos CORFO completados
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function SolicitudKpi({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <p className="stat-label mb-1.5">{label}</p>
      <p className={`text-2xl font-semibold tabular-nums ${accent ? "text-rho-dark" : ""}`}>{value}</p>
    </div>
  );
}

function UseOfFunds({ title, amount, detail }: { title: string; amount: string; detail: string }) {
  return (
    <li className="flex items-start gap-4">
      <div className="w-12 h-12 rounded-2xl bg-rho-ultralight flex items-center justify-center shrink-0 text-rho-dark font-semibold text-sm">
        {amount}
      </div>
      <div>
        <p className="font-medium text-ink-primary mb-1">{title}</p>
        <p className="text-sm text-ink-secondary leading-snug">{detail}</p>
      </div>
    </li>
  );
}

function SummaryStat({ label, value, sub, accent }: { label: string; value: string; sub: string; accent?: boolean }) {
  return (
    <div className={`rounded-2xl p-5 ${accent ? "bg-rho-ultralight/40" : "bg-surface-secondary"}`}>
      <p className="stat-label mb-1.5">{label}</p>
      <p className={`text-2xl font-semibold tabular-nums mb-1 ${accent ? "text-rho-dark" : ""}`}>{value}</p>
      <p className="text-xs text-ink-tertiary">{sub}</p>
    </div>
  );
}
