import { Suspense } from "react";
import ResetPasswordForm from "./_components/reset-password-form";
import Loading from "@/app/loading";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
