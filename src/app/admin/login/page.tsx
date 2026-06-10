import { Suspense } from "react";
import { AdminLoginForm } from "@/app/admin/login/_components/AdminLoginForm";

export default function AdminLoginPage() {
  return (
    <Suspense>
      <AdminLoginForm />
    </Suspense>
  );
}

