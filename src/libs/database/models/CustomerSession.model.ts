import mongoose from "mongoose";

/* utils */
import { crypto, capitalizeFirstLetter } from "@/utils";
import { decryptValue, encryptValue } from "@/utils/cryptoSafe";

/* types */
import { ICustomerSession } from "@/types";

const CustomerSessionSchema = new mongoose.Schema<ICustomerSession>({
  sessionId: { type: String, required: true },
  date: { type: Date, required: true },
  createdAt: { type: Date, required: true },
  validatedAt: { type: Date, required: false },
  canceledAt: { type: Date, required: false },
  status: { type: String, required: true },
  typeOfReservation: { type: String, required: false },
  number_of_people: { type: Number, required: true },
  last_name: { type: String, required: true },
  first_names: { type: String, required: true },
  email: {
    type: String,
    required: true,
    match: [/.+@.+\..+/, "Email invalide"],
  },
  phone: { type: String, required: true },
  people_list: [
    {
      size: { type: String, required: true },
      weight: { type: String, required: true },
      price_applicable: { type: Number, required: true },
      isReduced: { type: Boolean, required: true },
    },
  ],
  price_applicable: { type: Number, required: true },
  price_total: { type: Number, required: true },
  tarification: { type: String, required: true },
  privacyAcceptedAt: { type: Date, required: false, default: null },
  privacyPolicyVersion: { type: String, required: false, default: null },
  anonymizedAt: { type: Date, required: false, default: null },
  // Responsable actuel de la réservation, sans empêcher une autre intervention.
  handledByUserId: { type: String, default: null },
  handledBySource: { type: String, default: null },
});

/**
 * Chiffre taille et poids des participants, données pouvant révéler une condition physique.
 */
async function encryptPeopleList(doc: ICustomerSession) {
  if (!doc.people_list?.length) return;
  for (const person of doc.people_list) {
    if (person.size) person.size = (await encryptValue(String(person.size))) as string;
    if (person.weight) person.weight = (await encryptValue(String(person.weight))) as string;
  }
}

/**
 * Déchiffre taille et poids des participants.
 */
async function decryptPeopleList(doc: ICustomerSession | null) {
  if (!doc?.people_list?.length) return;
  for (const person of doc.people_list) {
    if (person.size) person.size = (await decryptValue(String(person.size))) as string;
    if (person.weight) person.weight = (await decryptValue(String(person.weight))) as string;
  }
}

CustomerSessionSchema.pre("save", async function () {
  if (this.isModified("last_name") || this.isModified("first_names")) {
    this.last_name = capitalizeFirstLetter(this.last_name);
    this.first_names = capitalizeFirstLetter(this.first_names);
    this.last_name = await crypto.encrypt(this.last_name);
    this.first_names = await crypto.encrypt(this.first_names);
  }
  if (this.isModified("email")) {
    this.email = this.email.toLowerCase();
    this.email = await crypto.encrypt(this.email);
  }
  if (this.isModified("phone")) {
    this.phone = await crypto.encrypt(this.phone);
  }
  if (this.isModified("people_list")) {
    await encryptPeopleList(this);
  }
});

CustomerSessionSchema.pre("findOneAndUpdate", async function () {
  const update: any = this.getUpdate();
  if (update.last_name) {
    update.last_name = await crypto.encrypt(update.last_name);
  }
  if (update.first_names) {
    update.first_names = await crypto.encrypt(update.first_names);
  }
  if (update.email) {
    update.email = await crypto.encrypt(update.email);
  }
  if (update.phone) {
    update.phone = await crypto.encrypt(update.phone);
  }
  if (update.people_list) {
    await encryptPeopleList(update as ICustomerSession);
  }
});

CustomerSessionSchema.post("find", async function (docs: ICustomerSession[]) {
  await Promise.all(
    docs.map(async (doc: ICustomerSession) => {
      doc.last_name = (await crypto.decrypt(doc.last_name)) as string;
      doc.first_names = (await crypto.decrypt(doc.first_names)) as string;
      doc.email = (await crypto.decrypt(doc.email)) as string;
      doc.phone = (await crypto.decrypt(doc.phone)) as string;
      await decryptPeopleList(doc);
    })
  );
});

CustomerSessionSchema.post("findOne", async function (doc: ICustomerSession) {
  if (!doc) return;
  if (doc.last_name !== null) {
    doc.last_name = (await crypto.decrypt(doc.last_name)) as string;
  }
  if (doc.first_names !== null) {
    doc.first_names = (await crypto.decrypt(doc.first_names)) as string;
  }
  if (doc.email !== null) {
    doc.email = (await crypto.decrypt(doc.email)) as string;
  }
  if (doc.phone !== null) {
    doc.phone = (await crypto.decrypt(doc.phone)) as string;
  }
  await decryptPeopleList(doc);
});

export const CustomerSession =
  mongoose.models.CustomerSession ||
  mongoose.model<ICustomerSession>("CustomerSession", CustomerSessionSchema);
