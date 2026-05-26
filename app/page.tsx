"use client";

import { useState } from "react";
import TopNav from "@/components/TopNav";
import Hero from "@/components/Hero";
import OverviewView from "@/components/OverviewView";
import DesembolsosView from "@/components/DesembolsosView";
import ProyectosView from "@/components/ProyectosView";
import CategoriasView from "@/components/CategoriasView";
import OCView from "@/components/OCView";
import MovimientosView from "@/components/MovimientosView";
import GraficosView from "@/components/GraficosView";
import GraficosProView from "@/components/GraficosProView";
import Footer from "@/components/Footer";

export default function HomePage() {
  const [active, setActive] = useState("overview");

  return (
    <main className="min-h-screen bg-white">
      <TopNav active={active} setActive={setActive} />

      {active === "overview" && (
        <>
          <Hero />
          <OverviewView />
        </>
      )}
      {active === "graficos" && <GraficosView />}
      {active === "graficos-pro" && <GraficosProView />}
      {active === "proyectos" && <ProyectosView />}
      {active === "desembolsos" && <DesembolsosView />}
      {active === "categorias" && <CategoriasView />}
      {active === "oc" && <OCView />}
      {active === "movimientos" && <MovimientosView />}

      <Footer />
    </main>
  );
}
