"use client";

import { useState } from "react";
import Layout from "@/components/Layout";
import StaffAgent from "@/components/StaffAgent";

export default function StaffAgentPage() {
  const [dark, setDark] = useState(false);

  return (
    <Layout dark={dark} setDark={setDark}>
      <StaffAgent />
    </Layout>
  );
}