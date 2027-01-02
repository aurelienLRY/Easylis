import { describe, expect, it } from "vitest";
import { createZip } from "@/libs/backup/zip";
import { serializeMongoValue } from "@/libs/backup/serialize";

describe("archive de sauvegarde", () => {
  it("produit un ZIP lisible contenant les fichiers", () => {
    const zip = createZip([
      { name: "manifest.json", data: Buffer.from('{"ok":true}\n', "utf8") },
      { name: "files/branding/logo.webp", data: Buffer.from("logo") },
    ]);

    expect(zip.subarray(0, 2).toString()).toBe("PK");
    expect(zip.includes(Buffer.from("manifest.json"))).toBe(true);
    expect(zip.includes(Buffer.from("files/branding/logo.webp"))).toBe(true);
    expect(zip.includes(Buffer.from('{"ok":true}'))).toBe(true);
  });

  it("sérialise les dates et les buffers", () => {
    expect(
      serializeMongoValue({
        at: new Date("2027-01-02T00:00:00.000Z"),
        bin: Buffer.from("abc"),
      })
    ).toEqual({
      at: "2027-01-02T00:00:00.000Z",
      bin: { $binary: Buffer.from("abc").toString("base64") },
    });
  });
});
