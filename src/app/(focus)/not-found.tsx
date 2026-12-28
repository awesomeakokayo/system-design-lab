import type { Metadata } from "next";
import NotFoundPanel from "@/components/NotFoundPanel";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page isn't in the system. Head back to System Design Lab and keep learning.",
};

export default function FocusNotFound() {
  return <NotFoundPanel embedded />;
}
