"use client"

export default function Home() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">License Admin Panel</h1>
        <p className="text-muted-foreground mb-8">
          Manage and track licenses for AI Form Assistant Chrome Extension
        </p>
        <a
          href="/dashboard"
          className="inline-flex items-center justify-center px-4 py-2 bg-slate-900 text-white rounded-md hover:bg-slate-900/90"
        >
          Go to Dashboard
        </a>
      </div>
    </div>
  )
}
