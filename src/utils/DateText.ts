import { DateTime } from "luxon";

const DATE_FORMAT = "yyyy-MM-dd";
const DATE_TIME_FORMAT = "yyyy-MM-dd HH:mm:ss";
const DATE_ONLY_PATTERN = /^\d{4}-\d{1,2}-\d{1,2}$/;
const DATE_TIME_PATTERN =
  /^\d{4}-\d{1,2}-\d{1,2}[T ]\d{1,2}:\d{1,2}(?::\d{1,2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?$/i;
const DISPLAY_ZONE = "Asia/Tokyo";

export const toDateText = (value: unknown): string => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (DateTime.isDateTime(value)) return value.toISODate() || "";
  if (value instanceof Date) {
    const dateTime = DateTime.fromJSDate(value, { zone: DISPLAY_ZONE });
    return dateTime.isValid ? dateTime.toISODate() || "" : "";
  }
  return String(value);
};

export const formatDateLabel = (value: unknown, emptyValue = "-"): string => {
  if (!value) return emptyValue;

  if (DateTime.isDateTime(value)) {
    if (!value.isValid) return emptyValue;
    const hasTime =
      value.hour !== 0 || value.minute !== 0 || value.second !== 0 || value.millisecond !== 0;
    return hasTime
      ? value.setZone(DISPLAY_ZONE).toFormat(DATE_TIME_FORMAT)
      : value.toFormat(DATE_FORMAT);
  }

  if (value instanceof Date) {
    return DateTime.fromJSDate(value, { zone: DISPLAY_ZONE }).toFormat(DATE_TIME_FORMAT);
  }

  if (typeof value === "string") {
    if (DATE_ONLY_PATTERN.test(value)) {
      const date = DateTime.fromISO(value, { zone: DISPLAY_ZONE });
      return date.isValid ? date.toFormat(DATE_FORMAT) : value;
    }

    if (DATE_TIME_PATTERN.test(value)) {
      const dateTime = DateTime.fromISO(value.replace(" ", "T"), { zone: DISPLAY_ZONE });
      return dateTime.isValid ? dateTime.toFormat(DATE_TIME_FORMAT) : value;
    }
  }

  return String(value);
};
