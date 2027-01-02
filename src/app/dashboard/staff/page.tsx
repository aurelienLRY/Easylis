"use client";

import { FormEvent, useEffect, useState } from "react";
import { PageIntro, SectionHelp } from "@/components/feedback/HelpNotice";

type StaffUser = {
  _id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  roleCode?: "GERANT" | "SALARIE";
};

/**
 * Gestion de l'équipe et des rôles.
 */
export default function StaffPage() {
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const load = async () => {
    const response = await fetch("/api/staff");
    const payload = await response.json();
    if (payload.success) {
      setUsers(payload.data);
    } else {
      setMessage(payload.error);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const onCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const response = await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password"),
        username: form.get("username"),
        lastName: form.get("lastName"),
        firstName: form.get("firstName"),
        roleCode: form.get("roleCode"),
      }),
    });
    const payload = await response.json();
    setMessage(payload.success ? "Compte créé" : payload.error);
    if (payload.success) {
      formElement.reset();
      await load();
    }
  };

  const onRole = async (id: string, roleCode: string) => {
    const response = await fetch(`/api/staff/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roleCode }),
    });
    const payload = await response.json();
    setMessage(payload.success ? "Rôle mis à jour" : payload.error);
    await load();
  };

  const fieldClass =
    "rounded border border-gray-300 bg-white px-3 py-2 text-gray-800";

  return (
    <section className="w-full max-w-4xl mx-auto px-4 py-6 text-gray-900 dark:text-white flex flex-col gap-6">
      <PageIntro title="À quoi sert l'équipe ?">
        <p>
          Cet écran sert à donner un accès au logiciel aux personnes qui
          travaillent avec vous. Vous y créez les comptes de connexion et
          attribuez les rôles.
        </p>
        <p>
          Un salarié gère le quotidien : sessions, réservations, clients. Un
          gérant peut en plus modifier les paramètres, l&apos;équipe et le suivi
          RGPD. Seul un gérant peut changer les rôles.
        </p>
      </PageIntro>

      <div className="bg-slate-800 text-white rounded-md p-4 flex flex-col gap-3">
        <h2 className="font-semibold">Comptes existants</h2>
        <SectionHelp
          summary="Chaque ligne est une personne qui peut se connecter. Le menu à droite change son rôle."
          details="Passez quelqu'un en gérant s'il doit administrer la société. Laissez-le en salarié s'il doit seulement gérer l'activité. Vous ne pouvez pas retirer votre propre rôle de gérant."
        />
        {users.map((user) => (
          <div key={user._id} className="border border-slate-600 rounded-md p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <p>
              {user.lastName} {user.firstName} — {user.username} — {user.email}
            </p>
            <select
              className="rounded border border-gray-300 bg-white px-2 py-1 text-gray-800"
              value={user.roleCode || "SALARIE"}
              onChange={(event) => onRole(user._id, event.target.value)}
            >
              <option value="GERANT">Gérant</option>
              <option value="SALARIE">Salarié</option>
            </select>
          </div>
        ))}
      </div>

      <form onSubmit={onCreate} className="bg-slate-800 text-white rounded-md p-4 grid md:grid-cols-2 gap-3">
        <h2 className="font-semibold md:col-span-2">Ajouter un compte</h2>
        <div className="md:col-span-2">
          <SectionHelp
            summary="Créez un identifiant et un mot de passe, puis transmettez-les à la personne."
            details="L'email sert à la connexion. Le mot de passe doit faire au moins 8 caractères. Choisissez salarié par défaut, sauf si la personne doit aussi gérer les paramètres."
          />
        </div>
        <input name="username" required placeholder="Identifiant" className={fieldClass} />
        <input name="email" type="email" required placeholder="Email" className={fieldClass} />
        <input name="lastName" required placeholder="Nom" className={fieldClass} />
        <input name="firstName" placeholder="Prénom" className={fieldClass} />
        <input name="password" type="password" required minLength={8} placeholder="Mot de passe" className={fieldClass} />
        <select name="roleCode" className={fieldClass} defaultValue="SALARIE">
          <option value="SALARIE">Salarié</option>
          <option value="GERANT">Gérant</option>
        </select>
        <button className="bg-orange-500 rounded px-4 py-2 w-fit">Créer le compte</button>
      </form>
      {message && <p>{message}</p>}
    </section>
  );
}
