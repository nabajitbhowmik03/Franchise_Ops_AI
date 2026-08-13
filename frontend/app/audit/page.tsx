"use client";

import { useState } from "react";
import Layout from "@/components/Layout";
import AuditAgent from "@/components/AuditAgent";

export default function AuditPage() {
  const [dark, setDark] = useState(false);

  return (
    <Layout dark={dark} setDark={setDark}>
      <AuditAgent />
    </Layout>
  );
}