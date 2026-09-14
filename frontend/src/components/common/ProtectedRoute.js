"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuthStore }
from "../../store/authStore";

import Loader from "./Loader";

export default function ProtectedRoute({
  children,
}) {
  const router = useRouter();

 const isAuthenticated = useAuthStore(
  (state) => state.isAuthenticated
);

const loading = useAuthStore(
  (state) => state.loading
);
  useEffect(() => {
    if (
      !loading &&
      !isAuthenticated
    ) {
      router.replace("/");
    }
  }, [
    loading,
    isAuthenticated,
    router,
  ]);

  if (loading) {
    return <Loader />;
  }

  if (!isAuthenticated) {
    return null;
  }

  return children;
}