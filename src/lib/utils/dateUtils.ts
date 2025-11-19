/**
 * Date Utilities
 * Consolidated date formatting and manipulation functions
 */

/**
 * Format date string to locale date string
 */
export function formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString();
}

/**
 * Format date to DD-MM-YYYY format
 */
export function formatDateToDDMMYYYY(dateStr: string): string {
    if (!dateStr) return "";
    if (/^\d{2}-\d{2}-\d{4}$/.test(dateStr)) return dateStr;
    const [y, m, d] = dateStr.split("-");
    if (y && m && d) return `${d}-${m}-${y}`;
    return dateStr;
}

/**
 * Convert UTC datetime string to device timezone
 */
export function convertUTCToDeviceTimezone(utcDateTimeString: string, mode?: "date" | "time"): string {
    try {
        if (!utcDateTimeString || typeof utcDateTimeString !== "string") {
            return utcDateTimeString;
        }

        const [date, time] = utcDateTimeString.split(" ");
        if (!date || !time) {
            return utcDateTimeString;
        }

        const [year, month, day] = date.split("-").map(Number);
        const [hour, minute, second] = (time || "00:00:00").split(":").map(Number);

        // Create Date object as UTC
        const utcTime = new Date(Date.UTC(year, month - 1, day, hour, minute, second));

        // Format to device timezone
        const deviceTime = utcTime
            .toLocaleString("sv-SE", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            })
            .replace("T", " ");

        // Split date & time
        const [localDate, localTime] = deviceTime.split(" ");

        if (mode === "date") return localDate;
        if (mode === "time") return localTime;
        return deviceTime;
    } catch (error) {
        console.warn("convertUTCToDeviceTimezone error:", error);
        return utcDateTimeString;
    }
}

/**
 * Get device timezone abbreviation
 */
export function getDeviceTimezone(): string {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const wibZones = [
        "Asia/Jakarta",
        "Asia/Pontianak",
        "Asia/Bangkok",
        "Asia/Ho_Chi_Minh",
        "Asia/Phnom_Penh",
        "Asia/Vientiane",
        "Asia/Saigon",
        "Asia/Hovd",
        "Asia/Novosibirsk",
        "Asia/Omsk",
    ];

    const witaZones = [
        "Asia/Makassar",
        "Asia/Ujung_Pandang",
        "Asia/Bali",
        "Asia/Shanghai",
        "Asia/Singapore",
        "Asia/Kuala_Lumpur",
        "Asia/Manila",
        "Asia/Hong_Kong",
        "Asia/Macau",
        "Asia/Ulaanbaatar",
    ];

    const witZones = ["Asia/Jayapura", "Asia/Manokwari", "Asia/Tokyo", "Asia/Seoul", "Asia/Pyongyang", "Pacific/Palau", "Asia/Irkutsk"];

    if (wibZones.includes(tz)) return "WIB";
    if (witaZones.includes(tz)) return "WITA";
    if (witZones.includes(tz)) return "WIT";
    return tz;
}

/**
 * Format datetime with timezone (long format)
 */
export function formatDateTimeLongWithTimezone(utcDateTimeString: string, multiLine: boolean = false): string {
    try {
        if (!utcDateTimeString || typeof utcDateTimeString !== "string") {
            return utcDateTimeString;
        }

        const [date, time] = utcDateTimeString.split(" ");
        const [year, month, day] = date.split("-").map(Number);
        const [hour, minute, second] = (time || "00:00:00").split(":").map(Number);

        const utcTime = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
        const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

        // Get English month names
        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

        const localDate = utcTime.toLocaleDateString("en-CA", {
            timeZone: deviceTz,
        });
        const localTime = utcTime.toLocaleTimeString("en-GB", {
            timeZone: deviceTz,
            hour12: false,
        });

        const [localYear, localMonth, localDay] = localDate.split("-");
        const monthName = monthNames[parseInt(localMonth) - 1];
        const timezone = getDeviceTimezone();

        const dateStr = `${localDay} ${monthName} ${localYear}`;
        const timeStr = `${localTime} ${timezone}`;

        return multiLine ? `${dateStr}\n${timeStr}` : `${dateStr}, ${timeStr}`;
    } catch (error) {
        console.warn("formatDateTimeLongWithTimezone error:", error);
        return utcDateTimeString;
    }
}

/**
 * Format datetime with separated components
 */
export function formatDateTimeLongSeparated(utcDateTimeString: string): {
    dateStr: string;
    timeStr: string;
    combined: string;
    multiLine: string;
} {
    try {
        if (!utcDateTimeString || typeof utcDateTimeString !== "string") {
            return {
                dateStr: utcDateTimeString,
                timeStr: "",
                combined: utcDateTimeString,
                multiLine: utcDateTimeString,
            };
        }

        const [date, time] = utcDateTimeString.split(" ");
        const [year, month, day] = date.split("-").map(Number);
        const [hour, minute, second] = (time || "00:00:00").split(":").map(Number);

        const utcTime = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
        const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

        const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

        const localDate = utcTime.toLocaleDateString("en-CA", {
            timeZone: deviceTz,
        });
        const localTime = utcTime.toLocaleTimeString("en-GB", {
            timeZone: deviceTz,
            hour12: false,
        });

        const [localYear, localMonth, localDay] = localDate.split("-");
        const monthName = monthNames[parseInt(localMonth) - 1];
        const timezone = getDeviceTimezone();

        const dateStr = `${localDay} ${monthName} ${localYear}`;
        const timeStr = `${localTime} ${timezone}`;

        return {
            dateStr,
            timeStr,
            combined: `${dateStr}, ${timeStr}`,
            multiLine: `${dateStr}\n${timeStr}`,
        };
    } catch (error) {
        console.warn("formatDateTimeLongSeparated error:", error);
        return {
            dateStr: utcDateTimeString,
            timeStr: "",
            combined: utcDateTimeString,
            multiLine: utcDateTimeString,
        };
    }
}
