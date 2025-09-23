'use client';

import { user } from "@/lib/data";

export default function TeacherDashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold font-headline animate-gradient bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] bg-clip-text text-transparent">Welcome back, {user.name.split(' ')[0]}!</h1>
        <p className="text-muted-foreground mt-2">
          Here's an overview of your classes and students.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2">
          <h2 className="text-2xl font-semibold font-headline mb-4">My Classes</h2>
          {/* Placeholder for teacher's classes */}
          <p>You are not currently teaching any classes.</p>
        </section>

        <aside>
           <h2 className="text-2xl font-semibold font-headline mb-4">Recent Student Activity</h2>
           {/* Placeholder for recent student activity */}
            <div className="text-center py-8 text-muted-foreground">
            <p>No recent student activity.</p>
            </div>
        </aside>
      </div>
    </div>
  )
}
