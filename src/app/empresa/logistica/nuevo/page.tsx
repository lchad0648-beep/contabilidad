import { getCurrentEmpresa } from "@/lib/empresa-auth";
import { listBodegas } from "@/lib/empresa-materiales";
import NuevoMaterialForm from "@/components/NuevoMaterialForm";

export default async function NuevoMaterialPage() {
  const empresa = await getCurrentEmpresa();
  if (!empresa) return null;
  const bodegas = await listBodegas(empresa.id);
  return <NuevoMaterialForm bodegas={bodegas} />;
}
