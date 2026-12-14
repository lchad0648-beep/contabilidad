import Link from "next/link";
import { getCurrentEmpresa } from "@/lib/empresa-auth";
import { listMateriales, listBodegas, listMovimientos, precioUnitario, totalMaterial } from "@/lib/empresa-materiales";
import { crearBodegaAction, eliminarBodegaAction, eliminarMaterialAction, registrarMovimientoAction } from "@/lib/empresa-actions";
import Icon from "@/components/Icon";
import LogisticaRefresh from "@/components/LogisticaRefresh";

const TIPO_LABEL: Record<string, string> = {
  unidad: "Por unidad",
  stack64: "Stack de 64",
  stack_custom: "Stack personalizado",
};

export default async function LogisticaPage() {
  const empresa = await getCurrentEmpresa();
  if (!empresa) return null;

  const [materiales, bodegas, movimientos] = await Promise.all([
    listMateriales(empresa.id), listBodegas(empresa.id), listMovimientos(empresa.id),
  ]);
  const totalGeneral = materiales.reduce((acc, m) => acc + totalMaterial(m), 0);

  return (
    <div className="animate-fade-in-up">
      <LogisticaRefresh />
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold text-gray-900 dark:text-slate-100">
            <Icon name="box" size={22} /> Logística
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">{materiales.length} material(es)</p>
        </div>
        <Link
          href="/empresa/logistica/nuevo"
          className="glass-button-accent rounded-full px-4 py-2 text-sm font-medium text-white"
        >
          + Añadir objeto
        </Link>
      </div>

      <div className="mb-6 glass-card rounded-2xl p-5">
        <p className="text-xs text-gray-500 dark:text-slate-400">Total general del inventario</p>
        <p className="text-2xl font-semibold text-gray-900 dark:text-slate-100">
          {totalGeneral.toLocaleString("es", { style: "currency", currency: "USD" })}
        </p>
      </div>

      <div className="mb-6 glass-card rounded-2xl p-5">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold dark:text-slate-100"><Icon name="building2" size={20} /> Bodegas</h2>
        <form action={crearBodegaAction} className="mb-4 flex flex-wrap gap-2">
          <input name="nombre" required maxLength={120} placeholder="Nombre, por ejemplo Moscú" aria-label="Nombre de la nueva bodega" className="rounded-xl border border-black/10 bg-white/60 px-3 py-2 text-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-100" />
          <button className="glass-button-accent rounded-full px-4 py-2 text-sm text-white">Crear bodega</button>
        </form>
        {bodegas.length === 0 ? <p className="text-sm text-gray-500">Crea tu primera bodega para añadir materiales.</p> :
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{bodegas.map((b) => {
            const items = materiales.filter((m) => m.bodega_id === b.id);
            const valor = items.reduce((sum, m) => sum + totalMaterial(m), 0);
            return <div key={b.id} className="rounded-xl border border-black/10 p-4 dark:border-white/10">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium dark:text-slate-100">{b.nombre}</p>
                {items.length === 0 && <form action={eliminarBodegaAction.bind(null, b.id)}>
                  <button type="submit" className="text-xs text-red-600 hover:underline dark:text-red-400" aria-label={`Eliminar bodega ${b.nombre}`}>Eliminar</button>
                </form>}
              </div>
              <p className="text-sm text-gray-500 dark:text-slate-400">{items.length} material(es) · {valor.toLocaleString("es", { style: "currency", currency: "USD" })}</p>
              <p className="mt-2 text-xs text-gray-500 dark:text-slate-400">{items.map((m) => `${m.nombre}: ${m.cantidad.toLocaleString("es")}`).join(" · ") || "Sin materiales"}</p>
              {items.length > 0 && <p className="mt-2 text-xs text-gray-500 dark:text-slate-400">Para eliminarla, retira primero sus materiales.</p>}
            </div>;
          })}</div>}
      </div>

      {materiales.length > 0 && <div className="mb-6 glass-card rounded-2xl p-5">
        <h2 className="mb-3 text-lg font-semibold dark:text-slate-100">Registrar entrada o salida</h2>
        <form action={registrarMovimientoAction} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm dark:text-slate-200">Material
            <select name="material_id" required className="rounded-xl border border-black/10 bg-white/60 px-3 py-2 dark:bg-slate-800">{materiales.map((m) => <option key={m.id} value={m.id}>{m.nombre} · {m.bodega_nombre} ({m.cantidad.toLocaleString("es")})</option>)}</select>
          </label>
          <label className="flex flex-col gap-1 text-sm dark:text-slate-200">Movimiento
            <select name="tipo" className="rounded-xl border border-black/10 bg-white/60 px-3 py-2 dark:bg-slate-800"><option value="entrada">Entrada (+)</option><option value="salida">Salida (−)</option></select>
          </label>
          <label className="flex flex-col gap-1 text-sm dark:text-slate-200">Cantidad
            <input name="cantidad" type="number" min="0.000001" step="any" required className="w-32 rounded-xl border border-black/10 bg-white/60 px-3 py-2 dark:bg-white/5" />
          </label>
          <label className="flex flex-col gap-1 text-sm dark:text-slate-200">Nota
            <input name="descripcion" maxLength={250} placeholder="Opcional" className="rounded-xl border border-black/10 bg-white/60 px-3 py-2 dark:bg-white/5" />
          </label>
          <button className="glass-button-accent rounded-full px-4 py-2 text-sm text-white">Registrar</button>
        </form>
      </div>}

      {materiales.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-black/10 bg-black/[0.02] p-10 text-center text-sm text-gray-500 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-400">
          <Icon name="box" size={40} className="mx-auto mb-3 block opacity-25" />
          Aún no has añadido ningún material.
        </div>
      ) : (
        <div className="glass-card overflow-x-auto rounded-2xl">
          <table className="min-w-full divide-y divide-black/5 text-sm dark:divide-white/5">
            <thead className="bg-black/[0.02] dark:bg-white/[0.03]">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-slate-300">Material</th>
                <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-slate-300">Bodega</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 dark:text-slate-300">Cantidad</th>
                <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-slate-300">Precio</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 dark:text-slate-300">
                  Precio unitario
                </th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 dark:text-slate-300">Total</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600 dark:text-slate-300">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {materiales.map((m) => (
                <tr key={m.id} className="transition hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                  <td className="px-4 py-2 font-medium text-gray-800 dark:text-slate-100">{m.nombre}</td>
                  <td className="px-4 py-2 text-gray-700 dark:text-slate-300">{m.bodega_nombre}</td>
                  <td className="px-4 py-2 text-right text-gray-700 dark:text-slate-300">
                    {m.cantidad.toLocaleString("es")}
                  </td>
                  <td className="px-4 py-2 text-gray-600 dark:text-slate-400">
                    {m.precio_por_stack.toLocaleString("es", { style: "currency", currency: "USD" })} /{" "}
                    {TIPO_LABEL[m.tipo_precio]}
                    {m.tipo_precio === "stack_custom" ? ` (${m.stack_size})` : ""}
                  </td>
                  <td className="px-4 py-2 text-right text-gray-700 dark:text-slate-300">
                    {precioUnitario(m).toLocaleString("es", { style: "currency", currency: "USD" })}
                  </td>
                  <td className="px-4 py-2 text-right font-semibold text-gray-900 dark:text-slate-100">
                    {totalMaterial(m).toLocaleString("es", { style: "currency", currency: "USD" })}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <form action={eliminarMaterialAction.bind(null, m.id)} className="inline">
                      <button type="submit" className="text-red-600 hover:underline dark:text-red-400">
                        Eliminar
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {movimientos.length > 0 && <div className="mt-6 glass-card rounded-2xl p-5">
        <h2 className="mb-3 text-lg font-semibold dark:text-slate-100">Movimientos recientes</h2>
        <ul className="divide-y divide-black/5 text-sm dark:divide-white/5">{movimientos.map((m) => <li key={m.id} className="flex flex-wrap justify-between gap-2 py-2 dark:text-slate-200">
          <span>{m.material_nombre} · {m.bodega_nombre}{m.descripcion ? ` · ${m.descripcion}` : ""}</span>
          <span className={m.cantidad > 0 ? "text-green-600" : "text-red-600"}>{m.cantidad > 0 ? "+" : ""}{m.cantidad.toLocaleString("es")}</span>
        </li>)}</ul>
      </div>}
    </div>
  );
}
