
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  Building2,
  Tags,
  Users,
  FileBarChart,
  LogOut,
} from "lucide-react";

const menuGroups = [
  {
    title: "MAIN MENU",
    items: [
      {
        name: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
      },
      {
        name: "Inventory",
        path: "/inventory",
        icon: Package,
      },
    ],
  },
  {
    title: "REPORTS",
    items: [
      {
        name: "Report Generation",
        path: "/reports",
        icon: FileBarChart,
      },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      {
        name: "Offices",
        path: "/settings/offices",
        icon: Building2,
      },
      {
        name: "Categories",
        path: "/settings/categories",
        icon: Tags,
      },
      {
        name: "Signatories",
        path: "/settings/signatories",
        icon: Users,
      },
    ],
  },
];

export default function Sidebar({ onSignOut }) {
  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-[250px] flex-col overflow-hidden bg-[#042352] text-white">

      {/* BRANDING */}
      <div className="flex shrink-0 flex-col items-center border-b border-white/15 px-4 py-3">

        <img
          src="/LOWER-KATIPUNAN-LOGO.webp"
          alt="Lower Katipunan Barangay Logo"
          className="mb-2 h-[150px] w-[150px] object-contain"
        />

        <h1 className="text-center text-xl font-extrabold tracking-wide text-white">
          BRGY. LOWER KATIPUNAN
        </h1>

        <span className="text-sm font-normal tracking-wide text-white">
          Padada, Davao del Sur
        </span>

      </div>

      {/* NAVIGATION */}
      <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-4">

        {menuGroups.map((group) => (
          <div key={group.title} className="mb-5">

            <h2 className="mb-2 px-3 text-[13px] font-bold tracking-wider text-yellow-400">
              {group.title}
            </h2>

            <div className="space-y-0.5">

              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-[13px] font-bold transition-colors duration-200 ${
                        isActive
                          ? "bg-[#164B91] text-white"
                          : "text-blue-100 hover:bg-white/10 hover:text-white"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute left-0 top-0 h-full w-1 rounded-r bg-yellow-400" />
                        )}

                        <Icon
                          size={17}
                          strokeWidth={2}
                          className={
                            isActive
                              ? "text-yellow-400"
                              : "text-blue-100"
                          }
                        />

                        <span>{item.name}</span>
                      </>
                    )}
                  </NavLink>
                );
              })}

            </div>

          </div>
        ))}

      </nav>

      {/* ACCOUNT SECTION */}
      <div className="shrink-0 border-t border-white/15 px-3 py-3">

        <h2 className="mb-2 px-3 text-[13px] font-bold tracking-wider text-yellow-400">
          ACCOUNT
        </h2>

        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-[13px] font-bold text-blue-100 transition-colors hover:bg-red-500/15 hover:text-red-300"
        >
          <LogOut size={17} />
          <span>Sign Out</span>
        </button>

      </div>

    </aside>
  );
}
