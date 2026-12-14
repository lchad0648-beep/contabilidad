import { getCurrentEmpresa } from "@/lib/empresa-auth";
import { listBodegas } from "@/lib/empresa-materiales";

export async function GET() {
  const empresa = await getCurrentEmpresa();
  if (!empresa) return Response.json({ error: "No autorizado" }, { status: 401 });
  return Response.json(await listBodegas(empresa.id), { headers: { "Cache-Control": "no-store" } });
}
