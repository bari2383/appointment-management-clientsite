import { serverFetch } from "@/lib/server-fetch";

export type DashboardDateRange =
    | "today"
    | "last7Days"
    | "last15Days"
    | "last1Month"
    | "last3Months"
    | "last6Months"
    | "last1Year"
    | "all";

export async function getDashboardMetaData(
    range: DashboardDateRange = "last1Month"
) {
    try {
        const response = await serverFetch.get(`/meta?range=${range}`);

        return await response.json();
    } catch (error: any) {
        console.error(error);

        return {
            success: false,
            message:
                process.env.NODE_ENV === "development"
                    ? error.message
                    : "Something went wrong",
        };
    }
}