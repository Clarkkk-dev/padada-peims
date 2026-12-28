
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

import {
  UserCircle,
  LogOut,
} from "lucide-react";

export default function Header() {
  const navigate = useNavigate();
  const { profile, signOut } = useAuth();

  const [philippineTime, setPhilippineTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setPhilippineTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(philippineTime);

  const formattedTime = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(philippineTime);

  async function handleSignOut() {
    try {
      await signOut();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Sign out failed:", error);
    }
  }

  return (
    <header className="sticky top-0 z-40 flex h-24 w-full items-center justify-between border-b border-white/15 bg-[#042352] px-8 shadow-sm">

      {/* SYSTEM BRANDING AND PHILIPPINE TIME */}
      <div className="flex items-center gap-6">
        <span className="text-5xl font-extrabold tracking-wide text-yellow-400">
          PEIMS
        </span>

        {/* PHILIPPINE STANDARD TIME */}
        <div className="border-l border-white/20 pl-6">
          <p className="mb-1 text-xs font-bold tracking-wide text-white">
            Philippine Standard Time
          </p>

          <p className="text-xs font-medium text-blue-200">
            {formattedDate}
          </p>

          <p className="text-sm font-semibold tabular-nums text-yellow-400">
            {formattedTime}
          </p>
        </div>
      </div>

      {/* ADMINISTRATOR ACCOUNT */}
      <div className="flex items-center gap-5">

        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-white">
            {profile?.full_name || "Administrator"}
          </p>

          <p className="mt-1 text-xs text-blue-200">
            System Administrator
          </p>
        </div>

        {/* PROFILE ICON */}
        <div className="flex h-10 w-10 items-center justify-center text-yellow-400">
          <UserCircle size={40} strokeWidth={1.8} />
        </div>

        {/* SIGN OUT */}
        <button
          type="button"
          onClick={handleSignOut}
          className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-500/15 hover:text-red-200"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>

      </div>
    </header>
  );
}
