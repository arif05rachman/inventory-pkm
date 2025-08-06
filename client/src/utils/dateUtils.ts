import dayjs from "dayjs";
import "dayjs/locale/id";
import localizedFormat from "dayjs/plugin/localizedFormat";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

// Configure dayjs
dayjs.extend(localizedFormat);
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.locale("id");

export const formatDate = (
  date: string | Date,
  format: string = "DD/MM/YYYY"
): string => {
  return dayjs(date).format(format);
};

export const formatDateTime = (
  date: string | Date,
  format: string = "DD/MM/YYYY HH:mm"
): string => {
  return dayjs(date).format(format);
};

export const formatTime = (
  date: string | Date,
  format: string = "HH:mm"
): string => {
  return dayjs(date).format(format);
};

export const formatDateForInput = (date: string | Date): string => {
  return dayjs(date).format("YYYY-MM-DD");
};

export const formatDateTimeForInput = (date: string | Date): string => {
  return dayjs(date).format("YYYY-MM-DDTHH:mm");
};

export const getAge = (birthDate: string | Date): number => {
  return dayjs().diff(dayjs(birthDate), "year");
};

export const isExpired = (date: string | Date): boolean => {
  return dayjs(date).isBefore(dayjs());
};

export const isExpiringSoon = (
  date: string | Date,
  days: number = 30
): boolean => {
  const expiryDate = dayjs(date);
  const warningDate = dayjs().add(days, "day");
  return expiryDate.isBefore(warningDate) && !isExpired(date);
};

export const getRelativeTime = (date: string | Date): string => {
  return dayjs(date).fromNow();
};

export const startOfDay = (date: string | Date): Date => {
  return dayjs(date).startOf("day").toDate();
};

export const endOfDay = (date: string | Date): Date => {
  return dayjs(date).endOf("day").toDate();
};

export const addDays = (date: string | Date, days: number): Date => {
  return dayjs(date).add(days, "day").toDate();
};

export const subtractDays = (date: string | Date, days: number): Date => {
  return dayjs(date).subtract(days, "day").toDate();
};
