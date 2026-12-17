import type { Metadata } from "next";
import { Header } from "@/components/header";
import { ResultsClient } from "@/components/results-client";

export const metadata: Metadata = { title: "Your estimate | Meterline" };

export default function ResultsPage() {
  return (
    <>
      <Header step={3} />
      <ResultsClient />
    </>
  );
}
