import { describe, expect, it } from "vitest";
import { canTransition } from "@/lib/commission-status";

describe("canTransition", () => {
  it("allows forward moves and the same status", () => {
    expect(canTransition("pending", "quoted")).toBe(true);
    expect(canTransition("accepted", "in_progress")).toBe(true);
    expect(canTransition("ready", "shipped")).toBe(true);
    expect(canTransition("quoted", "quoted")).toBe(true);
  });

  it("blocks backwards moves", () => {
    expect(canTransition("completed", "pending")).toBe(false);
    expect(canTransition("shipped", "ready")).toBe(false);
  });

  it("allows declining before shipping and reopening a decline", () => {
    expect(canTransition("accepted", "declined")).toBe(true);
    expect(canTransition("shipped", "declined")).toBe(false);
    expect(canTransition("declined", "pending")).toBe(true);
    expect(canTransition("declined", "in_progress")).toBe(false);
  });
});
