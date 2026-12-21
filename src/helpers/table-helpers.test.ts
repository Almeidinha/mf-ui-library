import { describe, expect, it } from "vitest";

import { escapeCsvValue, rowsToCsv } from "./table-helpers";

describe("table helpers", () => {
  describe("escapeCsvValue", () => {
    it("returns an empty string for null and undefined", () => {
      expect(escapeCsvValue(null)).toBe("");
      expect(escapeCsvValue(undefined)).toBe("");
    });

    it("leaves simple values untouched", () => {
      expect(escapeCsvValue("Brasil")).toBe("Brasil");
      expect(escapeCsvValue(42)).toBe("42");
      expect(escapeCsvValue(false)).toBe("false");
    });

    it("quotes values containing commas, quotes or newlines", () => {
      expect(escapeCsvValue("Silva, Ana")).toBe('"Silva, Ana"');
      expect(escapeCsvValue('Say "hi"')).toBe('"Say ""hi"""');
      expect(escapeCsvValue("line 1\nline 2")).toBe('"line 1\nline 2"');
    });
  });

  describe("rowsToCsv", () => {
    const rows = [
      { name: "Ana", city: "São Paulo", age: 32 },
      { name: "Beto", city: "Rio, RJ", age: 28 },
    ];

    it("uses the column headers and field values", () => {
      const csv = rowsToCsv(rows, [
        { field: "name", header: "Name" },
        { field: "city", header: "City" },
      ]);

      expect(csv).toBe(
        ["Name,City", "Ana,São Paulo", 'Beto,"Rio, RJ"'].join("\n"),
      );
    });

    it("falls back to the field name as the header", () => {
      const csv = rowsToCsv(rows, [{ field: "age" }]);

      expect(csv.split("\n")[0]).toBe("age");
    });

    it("supports a custom value resolver", () => {
      const csv = rowsToCsv(rows, [
        { field: "age", header: "Age", value: (row) => row.age * 2 },
      ]);

      expect(csv).toBe(["Age", "64", "56"].join("\n"));
    });
  });
});
