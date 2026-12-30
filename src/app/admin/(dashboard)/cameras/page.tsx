import { getCameras } from "@/lib/data-service";
import { CamerasManager } from "@/components/admin/CamerasManager";

export const dynamic = "force-dynamic";

export default async function AdminCamerasPage() {
  const cameras = await getCameras({ includeHidden: true });
  return <CamerasManager initialCameras={cameras} />;
}
