"use client";

import Dashboard from "@/components/Dashboard";

export default function Home() {
  return (
    <div className="font-sans min-h-screen p-4 sm:p-8">
      <main className="flex flex-col items-center w-full">
        <div className="w-full max-w-7xl">
          <Dashboard />
        </div>
      </main>
    </div>
  );
}
