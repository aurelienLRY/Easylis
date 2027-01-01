

/**
 * Lit une valeur imbriquée à partir d'un chemin `a.b.c`.
 * @param obj - Objet source
 * @param path - Chemin séparé par des points
 */
export function getNestedValue(obj: any, path: string) {
    return path.split('.').reduce((acc, key) => acc && acc[key], obj);
  }