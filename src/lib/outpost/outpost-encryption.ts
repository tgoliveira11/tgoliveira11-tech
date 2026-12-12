import { ML_KEM_768_SUITE, type OutpostOptions } from "@tgoliveira/outpost";
import {
  assertMlKem768ActiveDecapsulation,
  LegacyAlgorithmOpenEncryptor,
  MlKem768OpenEncryptor,
  MlKem768SealEncryptor,
  NoopEncryptor,
} from "@tgoliveira/outpost/adapters";
import { readEnv, requireEnv } from "@/lib/env";

function readDerKey(name: string) {
  const encoded = requireEnv(name);
  const der = Buffer.from(encoded, "base64");
  if (der.length === 0 || der.toString("base64") !== encoded) {
    throw new Error(`${name} must be DER encoded as standard Base64`);
  }
  return der;
}

export function readOutpostMlKemKeys() {
  const activeKeyId = requireEnv("OUTPOST_ML_KEM_KEY_ID");
  const encapsulationKey = {
    der: readDerKey("OUTPOST_ML_KEM_PUBLIC_KEY"),
    encoding: "spki" as const,
  };
  const decapsulationKeys = [{
    keyId: activeKeyId,
    privateKey: { der: readDerKey("OUTPOST_ML_KEM_PRIVATE_KEY"), encoding: "pkcs8" as const },
  }];
  return { activeKeyId, encapsulationKey, decapsulationKeys };
}

export function readOutpostEncryption(): NonNullable<OutpostOptions["encryption"]> {
  const mode = readEnv("OUTPOST_ENCRYPTION_MODE") ?? "none";
  if (mode === "none") return { mode };

  if (mode !== "ml-kem-768" && mode !== "ml-kem-768-transition") {
    throw new Error("OUTPOST_ENCRYPTION_MODE is invalid");
  }
  const keys = readOutpostMlKemKeys();
  if (mode === "ml-kem-768") return { mode, ...keys };

  const { activeKeyId, encapsulationKey, decapsulationKeys } = keys;
  assertMlKem768ActiveDecapsulation(activeKeyId, encapsulationKey, decapsulationKeys);
  return {
    sealEncryptor: new MlKem768SealEncryptor(encapsulationKey, activeKeyId),
    openEncryptor: new LegacyAlgorithmOpenEncryptor({
      plain: new NoopEncryptor(),
      [ML_KEM_768_SUITE]: new MlKem768OpenEncryptor(decapsulationKeys),
    }),
  };
}
