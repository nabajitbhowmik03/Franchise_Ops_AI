"use client";

import { useState } from "react";
import Layout from "@/components/Layout";
import InventoryAgent from "@/components/InventoryAgent"

export default function InventoryPage() {
  const [dark, setDark] = useState(false);

  return (
    <Layout dark={dark} setDark={setDark}>
      <InventoryAgent />
    </Layout>
  );
}