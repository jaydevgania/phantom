import { PhantomMeshApp } from "@/components/phantom-mesh-app";

export default function DashboardPage() {
  return (
    <PhantomMeshApp
      initialView="dashboard"
      initialSurface="client"
      lockedSurface="client"
    />
  );
}
