"use client";

import { useState } from "react";
import Layout from "@/components/Layout";
import MarketingAgent from "@/components/MarketingAgent";

export default function MarketingPage() {
  const [dark, setDark] = useState(false);

  return (
    <Layout dark={dark} setDark={setDark}>
      <MarketingAgent />
    </Layout>
  );
}