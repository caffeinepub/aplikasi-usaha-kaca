import { Link, useLocation } from '@tanstack/react-router';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
    SidebarInset,
} from '@/components/ui/sidebar';
import { Layers, Scissors, Calculator, LayoutGrid, Heart } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

const navItems = [
    {
        label: 'Stok Kaca',
        path: '/stock-management',
        icon: Layers,
        description: 'Kelola bahan kaca',
    },
    {
        label: 'Kebutuhan Potong',
        path: '/cut-requirements',
        icon: Scissors,
        description: 'Atur kebutuhan potongan',
    },
    {
        label: 'Kalkulator Waste',
        path: '/waste-calculator',
        icon: Calculator,
        description: 'Hitung sisa kaca',
    },
    {
        label: 'Layout Pemotongan',
        path: '/cutting-layout',
        icon: LayoutGrid,
        description: 'Visualisasi pemotongan',
    },
];

interface LayoutProps {
    children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
    const location = useLocation();

    return (
        <SidebarProvider>
            <Sidebar className="border-r border-sidebar-border">
                <SidebarHeader className="px-4 py-5">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg overflow-hidden flex-shrink-0 bg-sidebar-accent flex items-center justify-center">
                            <img
                                src="/assets/generated/glass-logo.dim_128x128.png"
                                alt="Logo"
                                className="w-8 h-8 object-contain"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).style.display = 'none';
                                }}
                            />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-sidebar-foreground leading-tight">
                                GlassCut Pro
                            </p>
                            <p className="text-xs text-sidebar-foreground/50 leading-tight">
                                Manajemen Kaca
                            </p>
                        </div>
                    </div>
                </SidebarHeader>

                <Separator className="bg-sidebar-border" />

                <SidebarContent className="px-2 py-3">
                    <SidebarGroup>
                        <SidebarGroupLabel className="text-sidebar-foreground/40 text-xs uppercase tracking-widest px-2 mb-1">
                            Menu Utama
                        </SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {navItems.map((item) => {
                                    const isActive = location.pathname === item.path;
                                    return (
                                        <SidebarMenuItem key={item.path}>
                                            <SidebarMenuButton
                                                asChild
                                                isActive={isActive}
                                                className="h-10 gap-3"
                                            >
                                                <Link to={item.path}>
                                                    <item.icon className="w-4 h-4 flex-shrink-0" />
                                                    <span className="font-medium text-sm">{item.label}</span>
                                                </Link>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    );
                                })}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>

                <SidebarFooter className="px-4 py-4">
                    <Separator className="bg-sidebar-border mb-3" />
                    <p className="text-xs text-sidebar-foreground/30 text-center leading-relaxed">
                        Built with{' '}
                        <Heart className="inline w-3 h-3 text-red-400 fill-red-400" />{' '}
                        using{' '}
                        <a
                            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'glasscut-pro')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors underline underline-offset-2"
                        >
                            caffeine.ai
                        </a>
                    </p>
                    <p className="text-xs text-sidebar-foreground/20 text-center mt-1">
                        © {new Date().getFullYear()} GlassCut Pro
                    </p>
                </SidebarFooter>
            </Sidebar>

            <SidebarInset className="flex flex-col min-h-screen">
                <header className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
                    <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
                    <Separator orientation="vertical" className="h-5" />
                    <div>
                        {navItems.find(n => n.path === location.pathname) && (
                            <>
                                <h1 className="text-sm font-semibold text-foreground leading-tight">
                                    {navItems.find(n => n.path === location.pathname)?.label}
                                </h1>
                                <p className="text-xs text-muted-foreground leading-tight">
                                    {navItems.find(n => n.path === location.pathname)?.description}
                                </p>
                            </>
                        )}
                    </div>
                </header>
                <main className="flex-1 p-6 overflow-auto">
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
