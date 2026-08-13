"use client";

import { useState } from "react";
import Layout from "@/components/Layout";
import OutletPerformanceAgent from "@/components/OutletPerformanceAgent";

export default function OutletPerformancePage() {
  const [dark, setDark] = useState(false);

  return (
    <Layout dark={dark} setDark={setDark}>
      <OutletPerformanceAgent
        embedded={true}
        dark={dark}
        setDark={setDark}
      />
    </Layout>
  );
}