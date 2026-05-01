import { PhantomMeshApp } from "@/components/phantom-mesh-app";

export default function DeveloperPage() {
  return (
    <PhantomMeshApp
      initialView="dashboard"
      initialSurface="developer"
      lockedSurface="developer"
    />
  );
}
