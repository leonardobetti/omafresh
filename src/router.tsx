import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
} from '@tanstack/react-router';
import { WallpaperViewer } from './components/WallpaperViewer';

const rootRoute = createRootRoute({
  component: () => <Outlet />,
  notFoundComponent: () => <WallpaperViewer />,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => <WallpaperViewer />,
});

const themeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/$themeId',
  component: function ThemeRouteComponent() {
    const { themeId } = themeRoute.useParams();
    return <WallpaperViewer themeId={themeId} />;
  },
});

const workRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/$themeId/$workId',
  component: function WorkRouteComponent() {
    const { themeId, workId } = workRoute.useParams();
    return <WallpaperViewer themeId={themeId} workId={workId} />;
  },
});

const routeTree = rootRoute.addChildren([indexRoute, themeRoute, workRoute]);

const hashHistory = createHashHistory();

export const router = createRouter({
  routeTree,
  history: hashHistory,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
