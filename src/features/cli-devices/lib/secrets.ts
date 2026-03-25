import { createHash, randomBytes } from "node:crypto";

import { cliDeviceAccessTokenPrefix } from "@/features/cli-devices/lib/constants";

const userCodeAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const hashCliDeviceSecret = (value: string) => {
  return createHash("sha256").update(value).digest("base64url");
};

export const createCliAccessToken = () => {
  return `${cliDeviceAccessTokenPrefix}_${randomBytes(24).toString("base64url")}`;
};

export const createCliDeviceCode = () => {
  return randomBytes(24).toString("base64url");
};

export const createCliUserCode = () => {
  const characters = Array.from({ length: 8 }, () => {
    const index = Math.floor(Math.random() * userCodeAlphabet.length);

    return userCodeAlphabet[index] ?? "A";
  });

  return `${characters.slice(0, 4).join("")}-${characters.slice(4).join("")}`;
};
