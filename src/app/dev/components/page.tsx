import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComponentShowcase } from "./component-showcase";

export const metadata: Metadata = {
  title: "Component Showcase",
  robots: { index: false, follow: false },
};

export default function ComponentShowcasePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <ComponentShowcase />;
}
