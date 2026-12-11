import type { Metadata } from "next";
import { LabShell } from "@/components/lab/LabShell";
import { WattWiseApp } from "@/components/lab/wattwise/WattWiseApp";
import { getProject } from "@/data/projects";

export const metadata: Metadata = {
  title: "WattWise demo",
  description:
    "Interactive energy-monitoring dashboard on a simulated Lahore household: consumption charts, circuit breakdown, illustrative tariff and bill projection, trends and unusual-usage flags.",
};

export default function WattWisePage() {
  return (
    <LabShell project={getProject("wattwise")!}>
      <WattWiseApp />
    </LabShell>
  );
}
