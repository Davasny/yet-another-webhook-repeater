import * as a from "@/features/auth/db";
import {
  cliDeviceAuthRequestTable,
  cliDeviceSessionTable,
  cliDeviceTable,
} from "@/features/cli-devices/db";
import { deliveryAttemptTable, deliveryTable } from "@/features/deliveries/db";
import { forwardingTargetTable } from "@/features/forwarding-targets/db";
import { projectTable } from "@/features/projects/db";
import { replayRunTable } from "@/features/replay/db";
import {
  webhookEventFavoriteTable,
  webhookEventTable,
} from "@/features/webhook-events/db";

export const schema = {
  ...a,
  cliDevice: cliDeviceTable,
  cliDeviceAuthRequest: cliDeviceAuthRequestTable,
  cliDeviceSession: cliDeviceSessionTable,
  project: projectTable,
  webhookEvent: webhookEventTable,
  webhookEventFavorite: webhookEventFavoriteTable,
  forwardingTarget: forwardingTargetTable,
  replayRun: replayRunTable,
  delivery: deliveryTable,
  deliveryAttempt: deliveryAttemptTable,
};
