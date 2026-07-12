import React from "react";
import { Store, FileText, Check } from "lucide-react";
import { User, UserRole } from "../../types";

interface SellerRegistrationProps {
  activeUser: User;
  regStoreName: string;
  setRegStoreName: (name: string) => void;
  regStoreDesc: string;
  setRegStoreDesc: (desc: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const SellerRegistration: React.FC<SellerRegistrationProps> = ({
  activeUser,
  regStoreName,
  setRegStoreName,
  regStoreDesc,
  setRegStoreDesc,
  onSubmit,
}) => {
  return (
    <div className="max-w-xl mx-auto bg-white border border-neutral-150 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center gap-3 border-b border-neutral-100 pb-4 mb-6">
        <div className="bg-amber-100 text-amber-800 p-2.5 rounded-xl">
          <Store className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-bold text-lg text-neutral-950 font-sans">Store Registration Queue</h3>
          <p className="text-xs text-neutral-400 font-sans">Request store clearance to begin managing stock listings.</p>
        </div>
      </div>

      {activeUser.role === UserRole.VENDOR ? (
        <div className="bg-emerald-50 border border-emerald-250 p-4 rounded-xl text-emerald-900 text-center space-y-2">
          <Check className="w-8 h-8 text-emerald-600 mx-auto" />
          <h4 className="font-bold text-sm font-sans">You are already registered as a Vendor Store!</h4>
          <p className="text-xs max-w-sm mx-auto font-sans">
            Simply use the <b>Persona Switcher</b> in the top demo bar to select your Vendor mode (e.g., Alex - Tech Galaxy Store) and access active vendor catalog controls!
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1.5 font-mono">
              Store / Shop Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Customer Vintage Gears"
              value={regStoreName}
              onChange={(e) => setRegStoreName(e.target.value)}
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:border-blue-500 transition-all text-neutral-850 font-sans"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-600 uppercase tracking-widest mb-1.5 font-mono">
              Store Catalog Description & Niche
            </label>
            <textarea
              required
              rows={4}
              placeholder="Provide a detailed overview of your store niche, targeted categories, stock profiles, and experience..."
              value={regStoreDesc}
              onChange={(e) => setRegStoreDesc(e.target.value)}
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl py-2 px-3.5 text-sm focus:outline-none focus:border-blue-500 transition-all text-neutral-850 font-sans"
            />
          </div>

          <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-100 flex items-start gap-2.5 text-xs text-neutral-500">
            <FileText className="w-4 h-4 text-neutral-600 shrink-0 mt-0.5" />
            <span className="font-sans">
              Upon submitting, administrators will receive a database notification. You can swap to Admin persona at any time in the live header to approve this request!
            </span>
          </div>

          <button
            type="submit"
            className="cursor-pointer w-full bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs uppercase tracking-wider py-2.5 rounded-xl shadow transition-transform hover:scale-102 flex items-center justify-center gap-1.5"
          >
            <Store className="w-4 h-4" />
            Submit Shop Authorization Request
          </button>
        </form>
      )}
    </div>
  );
};
