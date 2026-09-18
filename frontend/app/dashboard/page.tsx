"use client";

import { useState } from "react";
import Layout from "@/components/Layout";
import Dashboard from "@/components/Dashboard";

export default function DashboardPage() {
  const [dark, setDark] = useState(false);

  return (
    <Layout dark={dark} setDark={setDark}>
      <Dashboard />
    </Layout>
  );
}