import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet, redirect } from '@tanstack/react-router';
import { Layout } from './components/Layout';
import { StockManagement } from './pages/StockManagement';
import { CutRequirements } from './pages/CutRequirements';
import { WasteCalculator } from './pages/WasteCalculator';
import { CuttingLayout } from './pages/CuttingLayout';
import { Toaster } from '@/components/ui/sonner';

// Root route with layout
const rootRoute = createRootRoute({
    component: () => (
        <Layout>
            <Outlet />
        </Layout>
    ),
});

// Index redirect
const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    beforeLoad: () => {
        throw redirect({ to: '/stock-management' });
    },
});

const stockManagementRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/stock-management',
    component: StockManagement,
});

const cutRequirementsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/cut-requirements',
    component: CutRequirements,
});

const wasteCalculatorRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/waste-calculator',
    component: WasteCalculator,
});

const cuttingLayoutRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/cutting-layout',
    component: CuttingLayout,
});

const routeTree = rootRoute.addChildren([
    indexRoute,
    stockManagementRoute,
    cutRequirementsRoute,
    wasteCalculatorRoute,
    cuttingLayoutRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
    interface Register {
        router: typeof router;
    }
}

export default function App() {
    return (
        <>
            <RouterProvider router={router} />
            <Toaster richColors position="top-right" />
        </>
    );
}
