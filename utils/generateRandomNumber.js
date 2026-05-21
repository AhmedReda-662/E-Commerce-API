import { randomInt, createHash } from "crypto";

function genHashResetCode() {
  const resetCode = randomInt(100000, 1000000).toString();
  const hashedResetCode = createHash("sha256").update(resetCode).digest("hex");
  return { resetCode, hashedResetCode };
}

function hashResetCode(resetCode) {
  return createHash("sha256").update(resetCode).digest("hex");
}

export { genHashResetCode, hashResetCode };
