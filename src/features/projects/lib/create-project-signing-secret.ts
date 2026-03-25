import { uuidv7 } from "uuidv7";

export const createProjectSigningSecret = () => {
  return `whsec_${uuidv7().replaceAll("-", "")}`;
};
