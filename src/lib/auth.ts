// Estado do usuário logado no admin (guardado no localStorage junto com o token
// de sessão em api.ts). O papel (role) define o que aparece na interface — mas a
// segurança de verdade é no servidor (a Edge Function "admin" revalida tudo).

export type AdminRole = "super_admin" | "editor";
export type AdminUser = { email: string; name?: string; role: AdminRole };

const USER_KEY = "devzapp:admin-user";

export function getCurrentUser(): AdminUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AdminUser) : null;
  } catch {
    return null;
  }
}

export function setCurrentUser(u: AdminUser) {
  localStorage.setItem(USER_KEY, JSON.stringify(u));
}

export function clearCurrentUser() {
  localStorage.removeItem(USER_KEY);
}

export function isSuperAdmin(): boolean {
  return getCurrentUser()?.role === "super_admin";
}
