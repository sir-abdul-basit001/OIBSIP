import { Outlet } from "react-router-dom"
import Navbar from "./Navbar"

export default function Layout() {
  return (
    <div className="min-h-screen bg-[#0d1510] text-[#f5f5f4]">
      <Navbar />

      <main className="min-h-[calc(100vh-72px)] bg-[#0d1510]">
        <div className="mx-auto min-h-[calc(100vh-72px)] w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
