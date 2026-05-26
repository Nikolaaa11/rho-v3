# Rho Generación · Reporte de Capital para Inversionistas

Dashboard ejecutivo construido para presentar a los inversionistas del FIP CEHTA ESG el estado consolidado de la inversión en Rho Generación SpA. Conecta los datos transaccionales del banco con el plan contractual establecido en la **Adenda N°2 al Contrato de Suscripción de Acciones**, firmada ante notario el 27 de octubre de 2025.

## Lo que muestra

1. **Resumen ejecutivo** — Capital trazable: $1.800M plan, $799M pagado, $796M ejecutado, $1.001M en cuotas vencidas. Portafolio físico: 93 MW + 396 MWh BESS, 2 proyectos activos + 5 en pipeline.

2. **Proyectos** — Ficha completa por cada centro de negocio: capital ejecutado, breakdown por categoría, evolución mensual, top proveedores, todas las OC con estado de pago.

3. **Plan de capital** — Las 6 cuotas de la Adenda N°2 con estado real (Pagada / Vencida / Próxima), comparación visual plan vs. pagado, distribución del uso de fondos para las cuotas pendientes.

4. **Categorías** — Estructura del gasto productivo ($785M operativo): Desarrollo de proyectos 60%, RRHH 33%, Administración 6%, Operación bancaria 0.5%.

5. **Proveedores** — 117 OC emitidas, $271M comprometido, $245M pagado (90.3%). Búsqueda por proyecto y proveedor + exportación CSV.

6. **Transacciones** — Registro completo de las 715 transacciones de la cuenta Santander con clasificación contable, búsqueda, filtros por categoría/centro/cuota y exportación CSV.

## Stack técnico

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** con tema RHO (verde oscuro `#1A4A1A`, verde medio `#3C8B3C`)
- **Recharts** para visualizaciones (barras, áreas, líneas, donuts, treemaps)
- **Lucide** para iconografía
- Diseño inspirado en el lenguaje visual de Apple — fondo blanco, tipografía SF, glassmorphism sutil

## Estructura

```
rho-dashboard/
├── app/
│   ├── globals.css      # Sistema de diseño
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── TopNav.tsx           # Navegación sticky con glassmorphism
│   ├── Hero.tsx             # KPIs primarios + portafolio físico
│   ├── OverviewView.tsx     # Story cards + curva + distribución
│   ├── ProyectosView.tsx    # Grid de proyectos + ficha detallada
│   ├── DesembolsosView.tsx  # Las 6 cuotas Adenda N°2 + uso de fondos
│   ├── CategoriasView.tsx   # Treemap + breakdown por categoría
│   ├── OCView.tsx           # Órdenes de compra + top proveedores
│   ├── MovimientosView.tsx  # Tabla completa con filtros
│   └── Footer.tsx
├── data/
│   └── data.json            # Datos exportados de la CC Santander
├── lib/
│   ├── data.ts              # Helpers + metadata proyectos + Adenda N°2
│   └── types.ts
├── public/logos/            # Logos Rho Generación
└── scripts/export.py        # Regenera data.json desde Excel
```

## Despliegue

### Local

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.

### GitHub + Vercel

```bash
git init
git add .
git commit -m "Initial: Rho Dashboard para inversionistas"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/rho-dashboard.git
git push -u origin main
```

Luego en Vercel: **New Project** → importa el repo → Deploy. Framework auto-detectado (Next.js). Sin variables de entorno requeridas.

## Actualización de datos

Los datos viven en `data/data.json`. Para regenerarlo desde un Excel actualizado:

```bash
python3 scripts/export.py /ruta/al/nuevo_excel.xlsx
git commit -am "Update: corte al [fecha]"
git push
```

Vercel re-desplegará automáticamente.

## Documento contractual

Toda la sección "Plan de capital" se basa en el documento legal:

> **Adenda N°2 al Contrato de Suscripción de Acciones** entre RHO GENERACIÓN SpA
> (RUT 77.931.386-7) y FONDO DE INVERSIÓN PRIVADO CEHTA ESG (RUT 77.751.766-K),
> suscrita el 27 de octubre de 2025 ante el Notario Público Sr. Juan Ricardo San
> Martín Urrejola. Código de verificación: 20251027170542JRZ.

Las 6 cuotas (a-f) y sus plazos contractuales están codificados en `lib/data.ts` → `CUOTAS_ADENDA_N2`.

## Notas de uso

- Información financiera sensible — limitar acceso a stakeholders autorizados.
- Los importes son auditables contra el Excel `2026_02_17_CC_SANTANDER_VA.xlsx`.
- "Cuota vencida" significa: plazo notarial cumplido sin pago bancario registrado, no significa incumplimiento doloso — son cuotas con renegociación pendiente.

---

© Rho Generación SpA · FIP CEHTA ESG
