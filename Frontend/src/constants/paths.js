export const PATHS = {
  HOME: "/",
  LOGIN: "/log-in",
  REGISTER: "/register",
  SAVED: "/saved",
  SAVED_DETAILS: "/saved/:patternId",
  ADMIN_PANEL: "/admin-panel",
};

export const savedDetailsPath = (id) => `/saved/${id}`;