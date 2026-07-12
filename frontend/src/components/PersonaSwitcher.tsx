import React from "react";
import { User, UserRole } from "../types";
import { UserCheck, ShieldAlert, ShoppingBag, Store, HelpCircle } from "lucide-react";

interface PersonaSwitcherProps {
  activeUser: User | null;
  onSelectPersona: (userId: string) => void;
  availableUsers: User[];
}

export const PersonaSwitcher: React.FC<PersonaSwitcherProps> = ({
  activeUser,
  onSelectPersona,
  availableUsers
}) => {
  return (
    <div id="persona-switcher-container" className="bg-neutral-900 text-white py-2 px-4 shadow-md sticky top-0 z-50 flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800">
      <div className="flex items-center gap-2">
        <div className="bg-amber-500 text-black px-2 py-0.5 rounded text-xs font-mono font-bold tracking-wider">
          LIVE DEMO
        </div>
        <span className="text-xs text-neutral-300 font-mono hidden md:inline">
          Interact with all roles simultaneously. Choose a persona:
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {availableUsers.map((u) => {
          const isActive = activeUser?.id === u.id;
          let roleIcon = <ShoppingBag className="w-3.5 h-3.5" />;
          let roleName = "Customer";
          let badgeClass = "bg-neutral-850 hover:bg-neutral-800 text-neutral-300";

          if (u.role === UserRole.ADMIN) {
            roleIcon = <ShieldAlert className="w-3.5 h-3.5" />;
            roleName = "Admin";
            badgeClass = isActive 
              ? "bg-red-600 text-white ring-2 ring-red-400" 
              : "bg-neutral-800 text-red-400 hover:bg-neutral-750";
          } else if (u.role === UserRole.VENDOR) {
            roleIcon = <Store className="w-3.5 h-3.5" />;
            roleName = "Vendor";
            badgeClass = isActive 
              ? "bg-amber-500 text-black font-semibold ring-2 ring-amber-300"
              : "bg-neutral-800 text-amber-400 hover:bg-neutral-750";
          } else {
            badgeClass = isActive 
              ? "bg-blue-600 text-white ring-2 ring-blue-400"
              : "bg-neutral-800 text-blue-400 hover:bg-neutral-750";
          }

          return (
            <button
              key={u.id}
              id={`persona-btn-${u.id}`}
              onClick={() => onSelectPersona(u.id)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider transition-all cursor-pointer ${badgeClass}`}
            >
              {roleIcon}
              <span>{u.name.split(" ")[0]} ({roleName})</span>
              {isActive && <UserCheck className="w-3.5 h-3.5 ml-0.5 text-current animate-pulse" />}
            </button>
          );
        })}
      </div>

      <div className="text-[10px] text-neutral-400 font-mono hidden lg:flex items-center gap-1">
        <HelpCircle className="w-3 h-3 text-amber-500" />
        <span>Try registration as a custom Vendor to test the approval queue!</span>
      </div>
    </div>
  );
};
