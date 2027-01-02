import { connectDBOnce } from "@/libs/database/setting.mongoose";
import { AppSettings, type IAppSettings } from "@/libs/database/models/AppSettings.model";
import { Role } from "@/libs/database/models/Role.model";
import { User } from "@/libs/database/models/User.model";
import { ROLE_DEFINITIONS } from "@/libs/roles/constants";
import { getNeutralSettings } from "@/libs/settings/defaults";

const SETTINGS_KEY = "app";

/**
 * Crée les rôles de référence s'ils n'existent pas encore.
 */
export async function ensureRoles(): Promise<void> {
  await connectDBOnce();
  for (const role of ROLE_DEFINITIONS) {
    await Role.updateOne(
      { code: role.code },
      { $setOnInsert: role },
      { upsert: true }
    );
  }
}

/**
 * Attribue le rôle gérant au premier compte, et salarié aux suivants, si aucun rôle n'est défini.
 */
export async function ensureUserRoles(): Promise<void> {
  await ensureRoles();
  const users = await User.find().sort({ createdAt: 1 });
  if (users.length === 0) {
    return;
  }

  const managerRole = await Role.findOne({ code: "GERANT" });
  const employeeRole = await Role.findOne({ code: "SALARIE" });
  const hasManager = users.some((user) => user.roleCode === "GERANT");

  for (const [index, user] of users.entries()) {
    const shouldBeManager = !hasManager && index === 0;
    const roleCode = shouldBeManager
      ? "GERANT"
      : user.roleCode === "GERANT"
        ? "GERANT"
        : "SALARIE";
    const role = roleCode === "GERANT" ? managerRole : employeeRole;
    if (user.roleCode === roleCode && user.role) {
      continue;
    }
    user.roleCode = roleCode;
    user.role = role?._id;
    await user.save();
  }
}

/**
 * Si des comptes existent déjà, marque l'application comme installée pour ne pas bloquer un déploiement en cours.
 */
async function bootstrapExistingDeployment(): Promise<IAppSettings | null> {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    return null;
  }

  await ensureUserRoles();
  const defaults = getNeutralSettings();
  const settings = await AppSettings.findOneAndUpdate(
    { key: SETTINGS_KEY },
    {
      $setOnInsert: {
        ...defaults,
        installed: true,
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  if (!settings.installed) {
    settings.installed = true;
    await settings.save();
  }

  return settings.toObject() as IAppSettings;
}

/**
 * Lit les paramètres d'installation, avec bootstrap des déploiements déjà en service.
 */
export async function getAppSettings(): Promise<IAppSettings> {
  await connectDBOnce();
  await ensureRoles();

  const existing = await AppSettings.findOne({ key: SETTINGS_KEY });
  if (existing) {
    if (!existing.installed) {
      const bootstrapped = await bootstrapExistingDeployment();
      if (bootstrapped) {
        return bootstrapped;
      }
    } else {
      await ensureUserRoles();
    }
    return existing.toObject() as IAppSettings;
  }

  const bootstrapped = await bootstrapExistingDeployment();
  if (bootstrapped) {
    return bootstrapped;
  }

  return getNeutralSettings();
}

/**
 * Indique si la première installation a été faite.
 */
export async function isAppInstalled(): Promise<boolean> {
  const settings = await getAppSettings();
  return Boolean(settings.installed);
}

export type AppSettingsInput = Partial<
  Pick<
    IAppSettings,
    | "brandName"
    | "companyName"
    | "email"
    | "phone"
    | "address"
    | "siret"
    | "dpoEmail"
    | "logoPath"
  >
>;

/**
 * Enregistre les paramètres d'exploitation.
 */
export async function saveAppSettings(
  input: AppSettingsInput,
  options?: { installed?: boolean }
): Promise<IAppSettings> {
  await connectDBOnce();
  const current = await getAppSettings();
  const next = await AppSettings.findOneAndUpdate(
    { key: SETTINGS_KEY },
    {
      $set: {
        brandName: input.brandName ?? current.brandName,
        companyName: input.companyName ?? current.companyName,
        email: input.email ?? current.email,
        phone: input.phone ?? current.phone,
        address: input.address ?? current.address,
        siret: input.siret ?? current.siret,
        dpoEmail: input.dpoEmail ?? current.dpoEmail,
        logoPath:
          input.logoPath === undefined ? current.logoPath : input.logoPath,
        installed: options?.installed ?? current.installed,
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  return next.toObject() as IAppSettings;
}

/**
 * Vue publique de la marque, sans données internes.
 */
export async function getPublicBranding() {
  const settings = await getAppSettings();
  return {
    installed: settings.installed,
    brandName: settings.brandName || "Easylis",
    companyName: settings.companyName || settings.brandName || "Easylis",
    email: settings.email,
    phone: settings.phone,
    logoUrl: settings.logoPath
      ? settings.logoPath.startsWith("/")
        ? settings.logoPath
        : `/api/media/${settings.logoPath}`
      : "/img/Easylis.png",
  };
}
