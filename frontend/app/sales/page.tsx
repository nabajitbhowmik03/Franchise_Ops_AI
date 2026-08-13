"use client";

import { useState } from "react";
import Layout from "@/components/Layout";
import SalesAgent from "@/components/SalesAgent";

export default function SalesPage() {
  const [dark, setDark] = useState(false);

  return (
    <Layout dark={dark} setDark={setDark}>
      <SalesAgent />
    </Layout>
  );
}