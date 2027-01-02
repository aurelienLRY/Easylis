"use client";

type CompanyValues = {
  brandName: string;
  companyName: string;
  email: string;
  phone: string;
  address: string;
  siret: string;
  dpoEmail: string;
};

/**
 * Champs d'identité de l'exploitant, réutilisés à l'installation et dans les paramètres.
 */
export function CompanyFields({
  values,
  onChange,
}: {
  values: CompanyValues;
  onChange: (field: keyof CompanyValues, value: string) => void;
}) {
  const fieldClass =
    "rounded border border-gray-300 bg-white px-3 py-2 text-gray-800 w-full";

  return (
    <div className="grid md:grid-cols-2 gap-3 w-full">
      <label className="flex flex-col gap-1 text-sm md:col-span-2">
        Nom de la société
        <input
          className={fieldClass}
          required
          value={values.companyName}
          onChange={(event) => onChange("companyName", event.target.value)}
        />
        <span className="text-xs opacity-70">
          Affiché dans l&apos;en-tête. Le pied de page conserve Easylis, nom du logiciel.
        </span>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Email de la société
        <input
          className={fieldClass}
          type="email"
          required
          value={values.email}
          onChange={(event) => onChange("email", event.target.value)}
        />
        <span className="text-xs opacity-70">
          Toujours utilisé dans les emails automatiques, à la place de l&apos;email personnel.
        </span>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Contact public
        <input
          className={fieldClass}
          value={values.phone}
          onChange={(event) => onChange("phone", event.target.value)}
        />
        <span className="text-xs opacity-70">
          Téléphone de la société, repris dans le pied des emails.
        </span>
      </label>
      <label className="flex flex-col gap-1 text-sm md:col-span-2">
        Adresse
        <input
          className={fieldClass}
          required
          value={values.address}
          onChange={(event) => onChange("address", event.target.value)}
        />
        <span className="text-xs opacity-70">Obligatoire pour les mentions légales.</span>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        SIRET
        <input
          className={fieldClass}
          required
          value={values.siret}
          onChange={(event) => onChange("siret", event.target.value)}
        />
        <span className="text-xs opacity-70">Identifiant légal de la société, 14 chiffres.</span>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Email du référent données
        <input
          className={fieldClass}
          type="email"
          value={values.dpoEmail}
          onChange={(event) => onChange("dpoEmail", event.target.value)}
        />
        <span className="text-xs opacity-70">
          Adresse à contacter pour une question sur les données personnelles.
        </span>
      </label>
    </div>
  );
}

export type { CompanyValues };
