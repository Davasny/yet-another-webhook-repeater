import {
  account,
  deviceCode,
  invitation,
  member,
  organization,
  session,
  user,
  verification,
} from "@/features/auth/db";

export {
  account as accountTable,
  deviceCode as deviceCodeTable,
  invitation as invitationTable,
  member as memberTable,
  organization as organizationTable,
  session as sessionTable,
  user as userTable,
  verification as verificationTable,
};

export const authSchema = {
  user,
  session,
  account,
  deviceCode,
  verification,
  organization,
  member,
  invitation,
} as const;
