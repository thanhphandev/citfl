import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { checkPermission } from '@/lib/auth-helper';
import { DepartmentClient } from './_components/department-client';
import { DepartmentSkeleton } from './_components/department-skeleton';

/**
 * Server-side department management page with permission checking
 * Only users with department:read permission can access this page
 */
export default async function DepartmentsPage() {
  // Server-side permission check to prevent unauthorized access
  const permissionCheck = await checkPermission({ department: ["read"] });
  
  if (!permissionCheck.success) {
    // Redirect unauthorized users - no client-side UI is rendered for them
    redirect('/dashboard');
  }
  
  return (
    <Suspense fallback={<DepartmentSkeleton />}>
      <DepartmentClient />
    </Suspense>
  );
}