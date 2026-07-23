import { NavLink, Outlet, useNavigate } from "react-router-dom";
import * as Icons from "lucide-react";
import { cn } from "@/lib/utils";
import { adminLogout } from "@/components/AdminGate";
import { getCurrentUser, isSuperAdmin } from "@/lib/auth";

export default function AdminLayout() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const superAdmin = isSuperAdmin();

  function logout() {
    adminLogout();
    navigate("/", { replace: true });
  }

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    cn(
      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium",
      isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:text-slate-800"
    );

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-1">
            <span className="mr-3 font-semibold text-slate-900">devzapp</span>
            <NavLink to="/admin/pages" className={linkCls}>
              <Icons.LayoutTemplate size={15} /> Páginas
            </NavLink>
            <NavLink to="/admin/leads" end className={linkCls}>
              <Icons.Users size={15} /> Leads
            </NavLink>
            {superAdmin && (
              <NavLink to="/admin/users" end className={linkCls}>
                <Icons.UserCog size={15} /> Usuários
              </NavLink>
            )}
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <span className="hidden items-center gap-1.5 text-xs text-slate-400 sm:inline-flex">
                <Icons.CircleUser size={14} />
                {user.email}
                <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                  {user.role === "super_admin" ? "Super admin" : "Editor"}
                </span>
              </span>
            )}
            <button onClick={logout} className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-700">
              <Icons.LogOut size={15} /> Sair
            </button>
          </div>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
