import { describe, expect, it } from "vitest";

import {
  getStatusAfterConnectionTimeout,
  getStatusAfterReadyStateCheck,
  getStatusAfterRealtimeMessage,
} from "./project-realtime-status";

describe("useProjectRealtimeStream status transitions", () => {
  it("moves from connecting to reconnecting on connection timeout", () => {
    expect(getStatusAfterConnectionTimeout("connecting")).toBe("reconnecting");
  });

  it("does not change non-connecting states on connection timeout", () => {
    expect(getStatusAfterConnectionTimeout("open")).toBe("open");
    expect(getStatusAfterConnectionTimeout("reconnecting")).toBe(
      "reconnecting",
    );
    expect(getStatusAfterConnectionTimeout("closed")).toBe("closed");
  });

  it("marks stream open after receiving a valid realtime message", () => {
    expect(getStatusAfterRealtimeMessage("connecting")).toBe("open");
    expect(getStatusAfterRealtimeMessage("reconnecting")).toBe("open");
  });

  it("keeps open/closed states stable after valid realtime message", () => {
    expect(getStatusAfterRealtimeMessage("open")).toBe("open");
    expect(getStatusAfterRealtimeMessage("closed")).toBe("closed");
  });

  it("marks stream open when readiness check sees an open EventSource", () => {
    expect(getStatusAfterReadyStateCheck("connecting", true)).toBe("open");
    expect(getStatusAfterReadyStateCheck("reconnecting", true)).toBe("open");
  });

  it("does not change state when readiness check does not see open", () => {
    expect(getStatusAfterReadyStateCheck("connecting", false)).toBe(
      "connecting",
    );
    expect(getStatusAfterReadyStateCheck("reconnecting", false)).toBe(
      "reconnecting",
    );
  });

  it("keeps open/closed stable when readiness check sees open", () => {
    expect(getStatusAfterReadyStateCheck("open", true)).toBe("open");
    expect(getStatusAfterReadyStateCheck("closed", true)).toBe("closed");
  });
});
