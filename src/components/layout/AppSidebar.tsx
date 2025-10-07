import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Store,
  Receipt,
  TrendingUp,
  Settings,
  Wallet,
  Factory,
  UserCheck,
  DollarSign,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/auth-context";

interface MenuItem {
  title: string;
  url: string;
  icon: any;
  disabled?: boolean;
  badge?: string;
}

const menuItems: MenuItem[] = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Vendas",
    url: "/vendas",
    icon: ShoppingCart,
  },
  {
    title: "Clientes",
    url: "/clientes",
    icon: UserCheck,
  },
  {
    title: "Produtos",
    url: "/produtos",
    icon: Package,
  },
  {
    title: "Estoque",
    url: "/estoque",
    icon: TrendingUp,
  },
  {
    title: "Produção",
    url: "/producao",
    icon: Factory,
  },
  {
    title: "Financeiro",
    url: "/financeiro",
    icon: DollarSign,
  },
  {
    title: "Caixa",
    url: "/caixa",
    icon: Wallet,
  },
  {
    title: "Notas Fiscais",
    url: "/notas-fiscais",
    icon: Receipt,
    disabled: true,
    badge: "(em breve)",
  },
];

const managementItems: MenuItem[] = [
  {
    title: "Usuários",
    url: "/usuarios",
    icon: Users,
  },
  {
    title: "Lojas",
    url: "/lojas",
    icon: Store,
  },
  {
    title: "Configurações",
    url: "/configuracoes",
    icon: Settings,
  },
];

export function AppSidebar() {
  const location = useLocation();
  const { user } = useAuth();

  // Filtrar itens baseado no role do usuário
  const filteredMenuItems = menuItems.filter(item => {
    if ((item.title === "Estoque" || item.title === "Produção") && user?.role !== 'admin') {
      return false;
    }
    return true;
  });

  const filteredManagementItems = user?.role === 'admin' ? managementItems : [];

  return (
    <Sidebar className="border-r-0 bg-gradient-to-b from-slate-50 to-slate-100">
      <SidebarContent>
        {/* Logo Section */}
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <ShoppingCart className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800 text-lg">PDV</h2>
              <p className="text-xs text-slate-500">Sistema de Vendas</p>
            </div>
          </div>
        </div>

        <SidebarGroup className="px-4 py-6">
          <SidebarGroupLabel className="text-slate-600 font-semibold mb-4">
            Menu Principal
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {filteredMenuItems.map((item) => {
                const isActive = location.pathname === item.url ||
                  (item.url === '/' && location.pathname === '/dashboard');

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild={!item.disabled}
                      isActive={isActive}
                      className={`
                        rounded-xl transition-all duration-200 hover:shadow-md
                        ${item.disabled
                          ? 'opacity-50 cursor-not-allowed hover:bg-transparent'
                          : isActive
                            ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg hover:from-pink-600 hover:to-purple-700'
                            : 'hover:bg-white hover:shadow-sm text-slate-700 hover:text-slate-900'
                        }
                      `}
                    >
                      {item.disabled ? (
                        <div className="flex items-center gap-3 justify-between w-full px-3 py-2">
                          <div className="flex items-center gap-3">
                            <item.icon className="h-5 w-5 text-slate-400" />
                            <span className="font-medium">{item.title}</span>
                          </div>
                          {item.badge && (
                            <span className="text-xs text-slate-400 bg-slate-200 px-2 py-1 rounded-full">
                              {item.badge}
                            </span>
                          )}
                        </div>
                      ) : (
                        <Link to={item.url} className="flex items-center gap-3 px-3 py-2">
                          <item.icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {filteredManagementItems.length > 0 && (
          <SidebarGroup className="px-4 py-2">
            <SidebarGroupLabel className="text-slate-600 font-semibold mb-4">
              Gestão
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="space-y-2">
                {filteredManagementItems.map((item) => {
                  const isActive = location.pathname === item.url;

                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        className={`
                          rounded-xl transition-all duration-200 hover:shadow-md
                          ${isActive
                            ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg hover:from-pink-600 hover:to-purple-700'
                            : 'hover:bg-white hover:shadow-sm text-slate-700 hover:text-slate-900'
                          }
                        `}
                      >
                        <Link to={item.url} className="flex items-center gap-3 px-3 py-2">
                          <item.icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* User Info Section */}
        <div className="mt-auto p-4 border-t border-slate-200">
          <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm">
            <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-semibold">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">
                {user?.name || 'Usuário'}
              </p>
              <p className="text-xs text-slate-500 capitalize">
                {user?.role === 'admin' ? 'Administrador' : 'Usuário'}
              </p>
            </div>
          </div>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}