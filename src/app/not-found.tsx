import React from "react";
import type { Metadata } from "next";
import { AfterbootShell } from "@/components/AfterbootShell";

export const metadata: Metadata = {
  title: "404 — Memory Not Found | AFTERBOOT",
  description:
    "The page you requested could not be found. Discover Dhruv's old computer in AFTERBOOT.",
};

export default function NotFoundPage() {
  return <AfterbootShell />;
}
