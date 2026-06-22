import Cookies from "js-cookie";

const COOKIE_KEY = "appointment_filters";

export const saveFiltersToCookie = (filters: any) => {
  Cookies.set(COOKIE_KEY, JSON.stringify(filters), {
    expires: 7, // days
  });
};

export const getFiltersFromCookie = () => {
  const cookie = Cookies.get(COOKIE_KEY);
  return cookie ? JSON.parse(cookie) : null;
};

export const clearFiltersCookie = () => {
  Cookies.remove(COOKIE_KEY);
};
