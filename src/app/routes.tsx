import { createBrowserRouter } from 'react-router';
import { createElement } from 'react';
import { Layout } from './Layout';
import { TodayScreen } from './screens/TodayScreen';
import { CalendarScreen } from './screens/CalendarScreen';
import { AnalyticsScreen } from './screens/AnalyticsScreen';
import { ProfileScreen } from './screens/ProfileScreen';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { 
        index: true, 
        Component: TodayScreen 
      },
      { 
        path: 'calendar', 
        Component: CalendarScreen 
      },
      { 
        path: 'analytics', 
        Component: AnalyticsScreen 
      },
      { 
        path: 'profile', 
        Component: ProfileScreen 
      },
    ],
  },
]);