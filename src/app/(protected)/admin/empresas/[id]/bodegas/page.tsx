import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { listBodegas, listMateriales, precioUnitario, totalMaterial } from "@/lib/empresa-materiales";
import LogisticaRefresh from "@/components/LogisticaRefresh";
import Icon from "@/components/Icon";

export default async function AdminBodegasPage({ params }: { params: Promise<{ id: string }> }) {
  const me = await getCurrentUser();
  if (!me || me.role !== "admin") redirect("/");
  const { id } = await params;
  const empresaId = Number(id);
  if (!Number.isSafeInteger(empresaId) || empresaId <= 0) notFound();
  const empresa = await getDb().prepare("SELECT id, nombre FROM empresas WHERE id = ?").get(empresaId) as { id: number; nombre: string } | undefined;
  if (!empresa) notFound();

  const [bodegas, materiales] = await Promise.all([listBodegas(empresaId), listMateriales(empresaId)]);
  const total = materiales.reduce((sum, m) => sum + totalMaterial(m), 0);

  return <div className="animate-fade-in-up">
    <LogisticaRefresh />
    <Link href="/admin/empresas" className="text-sm text-blue-600 hover:underline dark:text-blue-400">← Empresas</Link>
    <h1 className="mt-3 flex items-center gap-2 text-2xl font-semibold text-gray-900 dark:text-slate-100"><Icon name="building2" size={22} /> Bodegas de {empresa.nombre}</h1>
    <p className="mb-6 text-sm text-gray-500 dark:text-slate-400">Inventario de consulta · valor total {total.toLocaleString("es", { style: "currency", currency: "USD" })}</p>
    {bodegas.length === 0 ? <div className="glass-card rounded-2xl p-8 text-sm text-gray-500 dark:text-slate-400">Esta empresa todavía no ha creado bodegas.</div> :
      <div className="space-y-5">{bodegas.map((b) => {
        const items = materiales.filter((m) => m.bodega_id === b.id);
        const valor = items.reduce((sum, m) => sum + totalMaterial(m), 0);
        return <section key={b.id} className="glass-card overflow-x-auto rounded-2xl p-5">
          <h2 className="mb-1 text-lg font-semibold dark:text-slate-100">{b.nombre}</h2>
          <p className="mb-3 text-sm text-gray-500 dark:text-slate-400">{items.length} material(es) · {valor.toLocaleString("es", { style: "currency", currency: "USD" })}</p>
          {items.length === 0 ? <p className="text-sm text-gray-500 dark:text-slate-400">Sin materiales.</p> :
            <table className="min-w-full text-sm dark:text-slate-200"><thead><tr className="border-b border-black/10 text-left dark:border-white/10"><th className="py-2 pr-4">Material</th><th className="py-2 pr-4 text-right">Cantidad</th><th className="py-2 pr-4 text-right">Precio unitario</th><th className="py-2 text-right">Valor</th></tr></thead>
              <tbody>{items.map((m) => <tr key={m.id} className="border-b border-black/5 dark:border-white/5"><td className="py-2 pr-4">{m.nombre}</td><td className="py-2 pr-4 text-right">{m.cantidad.toLocaleString("es")}</td><td className="py-2 pr-4 text-right">{precioUnitario(m).toLocaleString("es", { style: "currency", currency: "USD" })}</td><td className="py-2 text-right">{totalMaterial(m).toLocaleString("es", { style: "currency", currency: "USD" })}</td></tr>)}</tbody>
            </table>}
        </section>;
      })}</div>}
  </div>;
}
