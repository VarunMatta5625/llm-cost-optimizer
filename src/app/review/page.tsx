import type { Metadata } from "next";
import { Header } from "@/components/header";
import { ReviewClient } from "@/components/review-client";

export const metadata: Metadata = { title: "Check your workload lines | Tokenwise" };

export default function ReviewPage() {
  return (
    <>
      <Header step={2} />
      <ReviewClient />
    </>
  );
}
