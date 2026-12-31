import { NextRequest } from "next/server";
import { ADMIN_ROLES, staffRead } from "@/services/api-staff";
import {
  ANALYTICS_RANGES,
  getAnalyticsUsers,
  getSiteAnalytics,
  getVisitorPages,
  isGaReportingConfigured,
  parseAnalyticsRange,
} from "@/services/google-analytics";
import { apiError } from "@/utils/api-response";

/** Site analytics, as on /admin/analytics; `user` (a visitor key) adds the pages that visitor viewed. */
export async function GET(request: NextRequest) {
  return staffRead(request, ADMIN_ROLES, "api/v1/admin/analytics", async () => {
    const params = request.nextUrl.searchParams;
    const range = parseAnalyticsRange(params.get("range") ?? undefined);
    const userKey = params.get("user")?.trim() || null;
    const base = { range, ranges: ANALYTICS_RANGES };

    if (!isGaReportingConfigured()) return { ...base, configured: false, report: null, visitorPages: null };

    try {
      const [report, visitorPages] = await Promise.all([
        getSiteAnalytics(range),
        userKey && userKey !== "(not set)" ? getVisitorPages(range, userKey) : null,
      ]);
      const users = await getAnalyticsUsers(report.visitors.flatMap((v) => (v.userId ? [v.userId] : [])));
      const visitors = report.visitors.map((visitor) => {
        const user = visitor.userId ? users.get(visitor.userId) : undefined;
        return { ...visitor, name: user?.name ?? null, email: user?.email ?? null };
      });
      return { ...base, configured: true, report: { ...report, visitors }, visitorPages };
    } catch (error) {
      console.error("[api/v1/admin/analytics] failed to load GA4 reports:", error);
      return apiError("Could not load the Google Analytics reports. Please try again later.", 502);
    }
  });
}
