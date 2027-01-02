/**
 * Convertit un document Mongo en JSON stable (ObjectId, Date, Buffer).
 */
export function serializeMongoValue(value: unknown): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Buffer.isBuffer(value)) {
    return { $binary: value.toString("base64") };
  }

  if (Array.isArray(value)) {
    return value.map((item) => serializeMongoValue(item));
  }

  if (typeof value === "object") {
    const record = value as Record<string, unknown> & {
      _bsontype?: string;
      toHexString?: () => string;
    };

    if (record._bsontype === "ObjectId" && typeof record.toHexString === "function") {
      return record.toHexString();
    }

    if (record._bsontype === "Decimal128") {
      return String(value);
    }

    const output: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(record)) {
      output[key] = serializeMongoValue(nested);
    }
    return output;
  }

  return value;
}

/**
 * JSON indenté d'une valeur déjà sérialisable.
 */
export function toJsonBuffer(value: unknown): Buffer {
  return Buffer.from(`${JSON.stringify(serializeMongoValue(value), null, 2)}\n`, "utf8");
}
