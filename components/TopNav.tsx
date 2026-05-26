"use client";

import Image from "next/image";

export default function TopNav({
  active,
  setActive,
}: {
  active: string;
  setActive: (v: string) => void;
}) {
  const tabs = [
    { id: "overview", label: "Resumen" },
    { id: "graficos", label: "Visualizaciones" },
    { id: "graficos-pro", label: "Gráficos Pro" },
    { id: "proyectos", label: "Proyectos" },
    { id: "desembolsos", label: "Plan de capital" },
    { id: "categorias", label: "Categorías" },
    { id: "oc", label: "Proveedores" },
    { id: "movimientos", label: "Transacciones" },
  ];

  return (
    <nav className="sticky top-0 z-50 nav-glass">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-3 flex items-center justify-between gap-6">
        <div className="flex items-center gap-3 shrink-0">
          <Image
            src="/logos/rho-icon.png"
            alt="Rho"
            width={28}
            height={28}
            className="rounded-md"
          />
          <div className="flex flex-col leading-tight">
            <span className="text-sm font-semibold tracking-tight text-ink-primary">
              Rho Generación
            </span>
            <span className="text-[10px] uppercase tracking-[0.12em] text-ink-tertiary">
              Reporte de Inversión · FIP CEHTA
            </span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-1 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActive(t.id)}
              className={`tab ${active === t.id ? "tab-active" : "tab-inactive"}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="md:hidden">
          <select
            value={active}
            onChange={(e) => setActive(e.target.value)}
            className="px-3 py-2 rounded-full bg-surface-tertiary text-sm font-medium border-none focus:outline-none"
          >
            {tabs.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </nav>
  );
}
