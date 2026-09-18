"use client";

import { useState } from "react";
import Layout from "@/components/Layout";
import IntelligenceAgent from "@/components/IntelligenceAgent";

export default function IntelligencePage() {
  const [dark, setDark] = useState(false);

  return (
    <Layout dark={dark} setDark={setDark}>
      <IntelligenceAgent />
    </Layout>
  );
}