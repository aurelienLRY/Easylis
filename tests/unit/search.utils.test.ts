import { describe, expect, it } from "vitest";
import { SearchInObject } from "@/utils/search.utils";

describe("search.utils", () => {
  it("trouve une valeur texte, y compris dans un objet imbriqué", () => {
    const data = [
      { name: "Canoë", spot: { city: "Millau" } },
      { name: "Randonnée", spot: { city: "Florac" } },
    ];

    expect(SearchInObject(data, "millau")).toHaveLength(1);
    expect(SearchInObject(data, "rando")).toHaveLength(1);
    expect(SearchInObject(data, "inconnu")).toHaveLength(0);
  });
});
