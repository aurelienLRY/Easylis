/**
 * Rôles back-office. La table `Role` porte les libellés ; `roleCode` sur User sert à l'autorisation.
 */
export const ROLE_CODES = ["GERANT", "SALARIE"] as const;

export type RoleCode = (typeof ROLE_CODES)[number];

export const ROLE_DEFINITIONS: Array<{
  code: RoleCode;
  label: string;
  description: string;
}> = [
  {
    code: "GERANT",
    label: "Gérant",
    description: "Paramètres, équipe, RGPD et exploitation.",
  },
  {
    code: "SALARIE",
    label: "Salarié",
    description: "Exploitation quotidienne, sans administration.",
  },
];

/** Routes réservées au gérant. */
export const MANAGER_PATH_PREFIXES = [
  "/dashboard/setting",
  "/dashboard/rgpd",
  "/dashboard/staff",
] as const;

/**
 * Indique si un chemin dashboard est réservé au gérant.
 */
export function isManagerPath(pathname: string): boolean {
  return MANAGER_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/**
 * Indique si le code de rôle correspond au gérant.
 */
export function isManagerRole(roleCode?: string | null): boolean {
  return roleCode === "GERANT";
}
