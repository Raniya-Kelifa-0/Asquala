
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function TeacherDashboardRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/teacher');
  }, [router]);

  return (
    <div className="flex items-center justify-center h-screen">
        <p>Redirecting to your dashboard...</p>
    </div>
  );
}
