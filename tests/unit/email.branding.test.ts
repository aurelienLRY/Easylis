import { describe, expect, it } from "vitest";
import { generateEmailTemplate } from "@/services/Mailer/clientSide/Template/base.template";
import { setEmailBranding } from "@/libs/settings/emailBranding";
import type { IUser } from "@/types";

describe("emails automatiques", () => {
  it("signe avec le nom et utilise l'email et le téléphone de la société", () => {
    setEmailBranding({
      companyName: "Client Demo",
      contactEmail: "contact@client-demo.test",
      phone: "0102030405",
    });

    const html = generateEmailTemplate({
      title: "Confirmation",
      content: "<p>Bonjour</p>",
      profile_from: {
        firstName: "Ada",
        lastName: "Lovelace",
        phone: "0699999999",
      } as IUser,
    });

    expect(html).toContain("Ada Lovelace");
    expect(html).toContain("contact@client-demo.test");
    expect(html).toContain("0102030405");
    expect(html).not.toContain("0699999999");
  });
});
