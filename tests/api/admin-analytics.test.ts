import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET as adminAnalytics } from "@/app/api/v1/admin/analytics/route";
import { createUser, resetDb, SKIP_WITHOUT_DB } from "../helpers/db";
import { apiRequest, jsonOf, signedInAdmin, signedInStudent, signedInTeacher } from "../helpers/api";

const { gaRequest } = vi.hoisted(() => ({ gaRequest: vi.fn() }));

vi.mock("google-auth-library", async (importOriginal) => ({
  ...(await importOriginal<typeof import("google-auth-library")>()),
  GoogleAuth: class {
    async getClient() {
      return { request: gaRequest };
    }
  },
}));

const row = (dimensions: string[], metrics: number[]) => ({
  dimensionValues: dimensions.map((value) => ({ value })),
  metricValues: metrics.map((value) => ({ value: String(value) })),
});

describe.skipIf(SKIP_WITHOUT_DB)("GET /api/v1/admin/analytics", () => {
  beforeEach(async () => {
    await resetDb();
    gaRequest.mockReset();
    vi.stubEnv("GA4_PROPERTY_ID", "123456");
    vi.stubEnv("GA_SERVICE_ACCOUNT_JSON", JSON.stringify({ client_email: "ga@example.test", private_key: "test-key" }));
  });

  const get = (headers: Record<string, string>, query = "") =>
    adminAnalytics(apiRequest(`/api/v1/admin/analytics${query}`, { headers }));

  it("refuses students, teachers and signed-out callers", async () => {
    expect((await get((await signedInStudent()).headers)).status).toBe(403);
    expect((await get((await signedInTeacher()).headers)).status).toBe(403);
    expect((await get({})).status).toBe(401);
    expect(gaRequest).not.toHaveBeenCalled();
  });

  it("says when Google Analytics is not connected", async () => {
    vi.stubEnv("GA4_PROPERTY_ID", "");
    const response = await get((await signedInAdmin()).headers);
    expect(response.status).toBe(200);
    expect(await jsonOf(response)).toEqual({
      success: true, configured: false, range: 28, ranges: [7, 28, 90], report: null, visitorPages: null,
    });
  });

  it("returns the report with the visitors' names, and one visitor's pages", async () => {
    const student = await createUser({ name: "Amina" });
    gaRequest.mockImplementation(async ({ data }: { data: { requests: unknown[] } }) => ({
      data: {
        reports:
          data.requests.length === 1
            ? [{ rows: [row([student.id, "/courses"], [3])] }]
            : [
                { rows: [row([], [12, 20, 44, 5])] },
                { rows: [row(["/courses"], [30, 9])] },
                { rows: [row([student.id], [4, 11]), row(["(not set)"], [16, 33]), row(["gone"], [1, 1])] },
                { rows: [row(["India", "mobile"], [18])] },
              ],
      },
    }));

    const body = await jsonOf(await get((await signedInAdmin()).headers, `?range=7&user=${student.id}`));
    expect(body).toMatchObject({
      success: true,
      configured: true,
      range: 7,
      report: {
        summary: { activeUsers: 12, sessions: 20, pageViews: 44, newUsers: 5 },
        pages: [{ path: "/courses", views: 30, users: 9 }],
        visitors: [
          { key: student.id, userId: student.id, name: "Amina", email: student.email, sessions: 4, pageViews: 11 },
          { key: "(not set)", userId: null, name: null, email: null },
          { key: "gone", userId: "gone", name: null, email: null },
        ],
        audience: [{ country: "India", device: "mobile", sessions: 18 }],
      },
      visitorPages: [{ path: "/courses", views: 3 }],
    });
  });

  it("answers 502 when Google Analytics fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    gaRequest.mockRejectedValue(new Error("denied"));
    const response = await get((await signedInAdmin()).headers);
    expect(response.status).toBe(502);
    expect(await jsonOf(response)).toEqual({ success: false, error: expect.any(String) });
  });
});
