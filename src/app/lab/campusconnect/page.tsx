import type { Metadata } from "next";
import { LabShell } from "@/components/lab/LabShell";
import { CampusConnectApp } from "@/components/lab/campusconnect/CampusConnectApp";
import { getProject } from "@/data/projects";

export const metadata: Metadata = {
  title: "CampusConnect demo",
  description:
    "Interactive CampusConnect showcase: lost & found, campus announcements, study-partner discovery and resource sharing for a fictional campus, running in the browser on sample data.",
};

export default function CampusConnectPage() {
  return (
    <LabShell project={getProject("campusconnect")!}>
      <CampusConnectApp />
    </LabShell>
  );
}
