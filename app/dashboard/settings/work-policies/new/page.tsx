import { Suspense } from 'react';
import WorkPolicyForm from '@/components/WorkPolicyForm';

export default function NewWorkPolicyPage() {
  return (
    <Suspense fallback={<div className="surface-card p-10 text-center text-sm text-slate-500">در حال بارگذاری فرم سیاست کاری…</div>}>
      <WorkPolicyForm />
    </Suspense>
  );
}
