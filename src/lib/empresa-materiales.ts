import { getDb, withTransaction } from "./db";

export interface BodegaRow { id: number; empresa_id: number; nombre: string }
export interface MovimientoRow { id: number; material_id: number; cantidad: number; descripcion: string | null; created_at: string; material_nombre: string; bodega_nombre: string }

export interface MaterialRow {
  id: number;
  empresa_id: number;
  bodega_id: number;
  bodega_nombre: string;
  nombre: string;
  cantidad: number;
  tipo_precio: "unidad" | "stack64" | "stack_custom";
  stack_size: number;
  precio_por_stack: number;
  created_at: string;
}

export function precioUnitario(m: MaterialRow): number {
  return m.stack_size > 0 ? m.precio_por_stack / m.stack_size : 0;
}

export function totalMaterial(m: MaterialRow): number {
  return m.cantidad * precioUnitario(m);
}

export async function listMateriales(empresaId: number): Promise<MaterialRow[]> {
  const db = getDb();
  return (await db
    .prepare(`SELECT m.*, b.nombre AS bodega_nombre FROM empresa_materiales m
      JOIN empresa_bodegas b ON b.id = m.bodega_id
      WHERE m.empresa_id = ? ORDER BY b.nombre, m.nombre`)
    .all(empresaId)) as MaterialRow[];
}

export async function listBodegas(empresaId: number): Promise<BodegaRow[]> {
  return getDb().prepare(`SELECT * FROM empresa_bodegas WHERE empresa_id = ? ORDER BY nombre`).all(empresaId) as Promise<BodegaRow[]>;
}

export async function crearBodega(empresaId: number, nombre: string) {
  await getDb().prepare(`INSERT INTO empresa_bodegas (empresa_id, nombre) VALUES (?, ?)`).run(empresaId, nombre);
}

export async function eliminarBodega(empresaId: number, bodegaId: number): Promise<boolean> {
  const result = await getDb().prepare(`DELETE FROM empresa_bodegas b
    WHERE b.id = ? AND b.empresa_id = ?
      AND NOT EXISTS (SELECT 1 FROM empresa_materiales m WHERE m.bodega_id = b.id)`).run(bodegaId, empresaId);
  return result.changes > 0;
}

export async function listMovimientos(empresaId: number): Promise<MovimientoRow[]> {
  return getDb().prepare(`SELECT mm.*, m.nombre AS material_nombre, b.nombre AS bodega_nombre
    FROM empresa_movimientos_material mm JOIN empresa_materiales m ON m.id = mm.material_id
    JOIN empresa_bodegas b ON b.id = mm.bodega_id
    WHERE mm.empresa_id = ? ORDER BY mm.created_at DESC, mm.id DESC LIMIT 50`).all(empresaId) as Promise<MovimientoRow[]>;
}

export async function crearMaterial(
  empresaId: number,
  bodegaId: number,
  nombre: string,
  cantidad: number,
  tipoPrecio: "unidad" | "stack64" | "stack_custom",
  stackSizeInput: number | null,
  precioPorStack: number
): Promise<void> {
  const stackSize = tipoPrecio === "unidad" ? 1 : tipoPrecio === "stack64" ? 64 : Math.max(1, stackSizeInput || 1);
  await withTransaction(async (db) => {
    const bodega = await db.prepare(`SELECT id FROM empresa_bodegas WHERE id = ? AND empresa_id = ?`).get(bodegaId, empresaId);
    if (!bodega) throw new Error("La bodega no pertenece a esta empresa.");
    const created = await db.prepare(`INSERT INTO empresa_materiales
      (empresa_id, bodega_id, nombre, cantidad, tipo_precio, stack_size, precio_por_stack)
      VALUES (?, ?, ?, ?, ?, ?, ?)`).run(empresaId, bodegaId, nombre, cantidad, tipoPrecio, stackSize, precioPorStack);
    if (cantidad > 0) await db.prepare(`INSERT INTO empresa_movimientos_material
      (empresa_id, material_id, bodega_id, cantidad, descripcion) VALUES (?, ?, ?, ?, 'Saldo inicial')`)
      .run(empresaId, created.lastInsertRowid, bodegaId, cantidad);
  });
}

export async function registrarMovimiento(empresaId: number, materialId: number, cantidad: number, descripcion: string) {
  await withTransaction(async (db) => {
    const material = await db.prepare(`UPDATE empresa_materiales SET cantidad = cantidad + ?
      WHERE id = ? AND empresa_id = ? AND cantidad + ? >= 0
      RETURNING bodega_id`).get(cantidad, materialId, empresaId, cantidad);
    if (!material) throw new Error("Material inexistente o cantidad insuficiente.");
    await db.prepare(`INSERT INTO empresa_movimientos_material
      (empresa_id, material_id, bodega_id, cantidad, descripcion) VALUES (?, ?, ?, ?, ?)`)
      .run(empresaId, materialId, material.bodega_id, cantidad, descripcion || null);
  });
}

export async function eliminarMaterial(empresaId: number, id: number): Promise<void> {
  const db = getDb();
  await db.prepare(`DELETE FROM empresa_materiales WHERE id = ? AND empresa_id = ?`).run(id, empresaId);
}
