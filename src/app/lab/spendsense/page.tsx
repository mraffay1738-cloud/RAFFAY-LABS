import type { Metadata } from "next";
import { LabShell } from "@/components/lab/LabShell";
import { SpendSenseApp } from "@/components/lab/spendsense/SpendSenseApp";
import { getProject } from "@/data/projects";

export const metadata: Metadata = {
  title: "SpendSense demo",
  description:
    "Interactive demo of SpendSense, a personal expense manager: record income and expenses in PKR, set monthly budgets and category limits, and read spending charts and plain-language insights. Runs on sample data and saves to your browser.",
};

export default function SpendSensePage() {
  return (
    <LabShell project={getProject("spendsense")!}>
      <SpendSenseApp />
    </LabShell>
  );
}
