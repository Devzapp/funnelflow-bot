// Gerenciamento de usuários do admin (só super admin — o servidor revalida).
import { admin } from "./api";
import { AdminRole } from "./auth";

export type AdminUserRow = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  active: boolean;
  createdAt: number;
};

export async function listUsers(): Promise<AdminUserRow[]> {
  const { users } = await admin({ action: "users.list" });
  return users as AdminUserRow[];
}

export async function createUser(input: {
  email: string;
  name?: string;
  password: string;
  role: AdminRole;
}): Promise<AdminUserRow> {
  const { user } = await admin({ action: "users.create", ...input });
  return user as AdminUserRow;
}

export async function updateUser(
  id: string,
  patch: { name?: string; role?: AdminRole; active?: boolean }
): Promise<AdminUserRow> {
  const { user } = await admin({ action: "users.update", id, ...patch });
  return user as AdminUserRow;
}

export async function setUserPassword(id: string, password: string): Promise<void> {
  await admin({ action: "users.setPassword", id, password });
}
