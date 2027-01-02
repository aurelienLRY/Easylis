import mongoose, { Schema, model } from "mongoose";

/* Types */
import { IUser } from "@/types";

/* Utils */
import { capitalizeFirstLetter, crypto } from "@/utils";

const UserSchema = new Schema<IUser>(
  {
    firstName: { type: String, required: true, default: "first-name ?" },
    lastName: { type: String, required: true, default: "last-name ?" },
    email: {
      type: String,
      unique: true,
      required: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email invalide"],
    },
    phone: { type: String, default: null },
    avatar: { type: String, default: "/img/default-avatar.webp" },
    password: { type: String, required: true },
    username: { type: String, required: true, default: "username ?" },
    calendar: { type: Boolean, default: false },
    tokenCalendar: { type: String, default: null },
    tokenRefreshCalendar: { type: String, default: null },
    role: { type: Schema.Types.ObjectId, ref: "Role", default: null },
    roleCode: {
      type: String,
      enum: ["GERANT", "SALARIE"],
      default: "SALARIE",
    },
    // Identifiants des tutos déjà vus, pour ne pas les relancer tout seuls.
    completedTutorials: { type: [String], default: [] },
  },
  { timestamps: true }
);

UserSchema.pre("save", async function () {
  try {
    if (this.firstName) {
      this.firstName = capitalizeFirstLetter(this.firstName);
      this.firstName = await crypto.encrypt(this.firstName);
    }
    if (this.lastName) {
      this.lastName = capitalizeFirstLetter(this.lastName);
      this.lastName = await crypto.encrypt(this.lastName);
    }
    if (this.phone) {
      this.phone = await crypto.encrypt(this.phone);
    }
    if (this.tokenCalendar) {
      this.tokenCalendar = await crypto.encrypt(this.tokenCalendar);
    }
    if (this.tokenRefreshCalendar) {
      this.tokenRefreshCalendar = await crypto.encrypt(this.tokenRefreshCalendar);
    }
  } catch (error) {
    console.error("Error encrypting user data:", error);
  }
});

UserSchema.pre("findOneAndUpdate", async function () {
  const update: any = this.getUpdate();
  if (update.firstName) {
    update.firstName = await crypto.encrypt(update.firstName);
  }
  if (update.lastName) {
    update.lastName = await crypto.encrypt(update.lastName);
  }
  if (update.phone) {
    update.phone = await crypto.encrypt(update.phone);
  }
  if (update.tokenCalendar) {
    update.tokenCalendar = await crypto.encrypt(update.tokenCalendar);
  }
  if (update.tokenRefreshCalendar) {
    update.tokenRefreshCalendar = await crypto.encrypt(update.tokenRefreshCalendar);
  }
});

UserSchema.post("findOneAndUpdate", async function (doc) {
  if (doc.firstName !== null) {
    doc.firstName = await crypto.decrypt(doc.firstName);
  }
  if (doc.lastName !== null) {
    doc.lastName = await crypto.decrypt(doc.lastName);
  }
  if (doc.phone !== null) {
    doc.phone = await crypto.decrypt(doc.phone);
  }
  if (doc.tokenCalendar) {
    try {
      doc.tokenCalendar = await crypto.decrypt(doc.tokenCalendar);
    } catch {
      /* jeton historique encore en clair */
    }
  }
  if (doc.tokenRefreshCalendar) {
    try {
      doc.tokenRefreshCalendar = await crypto.decrypt(doc.tokenRefreshCalendar);
    } catch {
      /* jeton historique encore en clair */
    }
  }
  if (doc?.password) {
    delete doc.password;
  }
});

UserSchema.post("find", async function (docs) {
  for (const doc of docs) {
    if (doc.firstName !== null) {
      doc.firstName = await crypto.decrypt(doc.firstName);
    }
    if (doc.lastName !== null) {
      doc.lastName = await crypto.decrypt(doc.lastName);
    }
    if (doc.phone !== null) {
      doc.phone = await crypto.decrypt(doc.phone);
    }
    if (doc.tokenCalendar) {
      try {
        doc.tokenCalendar = await crypto.decrypt(doc.tokenCalendar);
      } catch {
        /* jeton historique encore en clair */
      }
    }
    if (doc.tokenRefreshCalendar) {
      try {
        doc.tokenRefreshCalendar = await crypto.decrypt(doc.tokenRefreshCalendar);
      } catch {
        /* jeton historique encore en clair */
      }
    }
  }
});

UserSchema.post("findOne", async function (doc) {
  try {
    if (doc.firstName !== null) {
      doc.firstName = await crypto.decrypt(doc.firstName);
    }
    if (doc.lastName !== null) {
      doc.lastName = await crypto.decrypt(doc.lastName);
    }
    if (doc.phone !== null) {
      doc.phone = await crypto.decrypt(doc.phone);
    }
    if (doc.tokenCalendar) {
      try {
        doc.tokenCalendar = await crypto.decrypt(doc.tokenCalendar);
      } catch {
        /* jeton historique encore en clair */
      }
    }
    if (doc.tokenRefreshCalendar) {
      try {
        doc.tokenRefreshCalendar = await crypto.decrypt(doc.tokenRefreshCalendar);
      } catch {
        /* jeton historique encore en clair */
      }
    }
  } catch (error) {
    console.error("Error decrypting user data:", error);
  }
});

export const User = mongoose.models?.User || model<IUser>("User", UserSchema);
