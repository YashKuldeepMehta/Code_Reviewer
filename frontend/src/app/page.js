"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/common/HeroSection";
import FeaturesSection from "@/components/common/FeaturesSection";
import WorkflowSection from "@/components/common/WorkFlowSection";
import CTASection from "@/components/common/CTASection";
import Loader from "@/components/common/Loader";

import { useAuthStore } from "@/store/authStore";

export default function Home() {
  const router = useRouter();

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const loading = useAuthStore(
    (state) => state.loading
  );

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [
    loading,
    isAuthenticated,
    router,
  ]);

  if (loading) {
  return <Loader />;
}

if (isAuthenticated) {
  return <Loader />;
}

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <WorkflowSection />
      <CTASection />
    </main>
  );
}