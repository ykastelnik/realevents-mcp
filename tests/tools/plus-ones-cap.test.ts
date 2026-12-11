import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { registerForEvent } from "../../src/tools/register.js";
import { registerUpdateEvent } from "../../src/tools/update-event.js";

// The API accepts up to 20 plus-ones per guest (Event::MAX_PLUS_ONES).
function schemaOf(register: (server: never) => void): z.ZodObject<z.ZodRawShape> {
  const server = { registerTool: vi.fn() };
  register(server as never);
  return z.object(server.registerTool.mock.calls[0][1].inputSchema);
}

describe("plus-ones cap matches the API (20)", () => {
  it("update_event accepts a plus_ones_limit of 20 and refuses 21", () => {
    const schema = schemaOf(registerUpdateEvent).pick({ plus_ones_limit: true });
    expect(schema.safeParse({ plus_ones_limit: 20 }).success).toBe(true);
    expect(schema.safeParse({ plus_ones_limit: 21 }).success).toBe(false);
  });

  it("register_for_event accepts a plus_ones_count of 20 and refuses 21", () => {
    const schema = schemaOf(registerForEvent).pick({ plus_ones_count: true });
    expect(schema.safeParse({ plus_ones_count: 20 }).success).toBe(true);
    expect(schema.safeParse({ plus_ones_count: 21 }).success).toBe(false);
  });
});
