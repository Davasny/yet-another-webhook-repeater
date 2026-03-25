import { uuidv7 } from "uuidv7";

export const createProjectKey = () => {
  return `proj_${uuidv7().replaceAll("-", "")}`;
};
