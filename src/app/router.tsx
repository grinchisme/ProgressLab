import { createBrowserRouter } from "react-router";
import { Layout } from "./layout";
import { TodayPage } from "../pages/today-page";
import { CalendarPage } from "../pages/calendar-page";
import { AnalyticsPage } from "../pages/analytics-page";
import { ProfilePage } from "../pages/profile-page";
import { SettingsPage } from "../pages/settings-page";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      {
        index: true,
        Component: TodayPage,
      },
      {
        path: "calendar",
        Component: CalendarPage,
      },
      {
        path: "analytics",
        Component: AnalyticsPage,
      },
      {
        path: "profile",
        Component: ProfilePage,
      },
      {
        path: "settings",
        Component: SettingsPage,
      },
    ],
  },
]);
