import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContextDatabase";
import { useNotifications } from "@/contexts/NotificationContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import NotificationCenter from "@/components/NotificationCenter";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Home,
  Users,
  Heart,
  Store,
  Settings,
  Bot,
  Coffee,
  Twitter,
  TrendingUp,
  HelpCircle,
  Crown,
  BarChart3,
  BookOpen,
  Shield,
  GraduationCap,
  LogOut,
  UserPlus,
  LogIn,
  Bell,
  ChevronDown,
  LucideIcon
} from "lucide-react";
import React, { useState } from "react";

interface LayoutProps {
  children: React.ReactNode;
}

function NewsletterBlock() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Error al suscribirse");
      setStatus("success");
      setMessage("¡Gracias por suscribirte!");
      setEmail("");
    } catch (err: any) {
      setStatus("error");
      setMessage(err.message || "Error al suscribirse");
    }
  };

  return (
    <div>
      <h4 className="text-sm font-semibold mb-2">Boletín</h4>
      <p className="text-sm text-muted-foreground mb-2">Recibe recursos y novedades</p>
      <form onSubmit={subscribe} className="flex gap-2">
        <Input
          type="email"
          placeholder="tu@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-9"
          required
        />
        <Button type="submit" size="sm" disabled={status === "loading"}>
          {status === "loading" ? "Enviando..." : "Suscribirme"}
        </Button>
      </form>
      {status !== "idle" && message && (
        <p className={`text-xs mt-2 ${status === "success" ? "text-green-600" : status === "error" ? "text-red-600" : "text-muted-foreground"}`}>{message}</p>
      )}
    </div>
  );
}

interface MenuItem {
  name: string;
  path: string;
  icon: LucideIcon;
  subItems?: MenuItem[];
}

function NavButton({
  item,
  isActive,
  index,
  onNavigate
}: {
  item: MenuItem;
  isActive: boolean;
  index: number;
  onNavigate?: (path: string) => void;
}) {
  const hasSubItems = item.subItems && item.subItems.length > 0;
  const Icon = item.icon;

  if (hasSubItems) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className={`relative flex items-center space-x-1.5 px-2.5 py-1.5 h-9 transition-all duration-300 group hover:scale-105 ${
              isActive
                ? "bg-gradient-to-r from-primary to-primary/80 text-white shadow-lg shadow-primary/25 hover:shadow-primary/40"
                : "text-foreground hover:text-primary hover:bg-warm-100/80"
            }`}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <Icon className={`h-3.5 w-3.5 transition-transform duration-300 ${isActive ? 'text-white' : 'group-hover:scale-110'}`} />
            <span className="text-xs font-medium transition-all duration-300">{item.name}</span>
            <ChevronDown className="h-3 w-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          {item.subItems?.map((subItem) => (
            <DropdownMenuItem key={subItem.path} asChild>
              <Link to={subItem.path}>{subItem.name}</Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <Link to={item.path}>
      <Button
        variant="ghost"
        size="sm"
        className={`relative flex items-center space-x-1.5 px-2.5 py-1.5 h-9 transition-all duration-300 group hover:scale-105 ${
          isActive
            ? "bg-gradient-to-r from-primary to-primary/80 text-white shadow-lg shadow-primary/25 hover:shadow-primary/40"
            : "text-foreground hover:text-primary hover:bg-warm-100/80"
        }`}
        style={{ animationDelay: `${index * 50}ms` }}
      >
        <Icon className={`h-3.5 w-3.5 transition-transform duration-300 ${isActive ? 'text-white' : 'group-hover:scale-110'}`} />
        <span className="text-xs font-medium transition-all duration-300">{item.name}</span>
        {isActive && (
          <div className="absolute -bottom-0.5 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-white rounded-full animate-pulse" />
        )}
      </Button>
    </Link>
  );
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, isAuthenticated, logout, isLoading } = useAuth();
  const { unreadCount } = useNotifications();

  const isActive = (path: string) => location.pathname === path;

  // Dynamic menu based on authentication status
  const menuItems: MenuItem[] = isAuthenticated ? [
    { name: t('nav.home'), path: "/", icon: Home },
    {
      name: t('nav.about'),
      path: "/nosotros",
      icon: Users,
      subItems: [
        { name: t('nav.about'), path: "/nosotros", icon: Users },
        { name: t('nav.trajectory'), path: "/historia", icon: TrendingUp },
        { name: "Allan RR", path: "/allan-rr", icon: Users },
      ]
    },
    { name: t('nav.stories'), path: "/desahogos", icon: Heart },
    { name: t('nav.resources'), path: "/recursos", icon: BookOpen },
    { name: t('nav.professionals'), path: "/profesionales", icon: GraduationCap },
    { name: t('nav.chatbot'), path: "/chatbot", icon: Bot },
    { name: t('nav.dashboard'), path: "/dashboard", icon: BarChart3 },
    { name: t('nav.store'), path: "/tienda", icon: Store },
    { name: t('nav.coffee'), path: "/coffee", icon: Coffee },
  ] : [
    { name: t('nav.home'), path: "/", icon: Home },
    {
      name: t('nav.about'),
      path: "/nosotros",
      icon: Users,
      subItems: [
        { name: t('nav.about'), path: "/nosotros", icon: Users },
        { name: t('nav.trajectory'), path: "/historia", icon: TrendingUp },
        { name: "Allan RR", path: "/allan-rr", icon: Users },
      ]
    },
    { name: t('nav.stories'), path: "/desahogos", icon: Heart },
    { name: t('nav.resources'), path: "/recursos", icon: BookOpen },
    { name: t('nav.chatbot'), path: "/chatbot", icon: Bot },
    { name: t('nav.register'), path: "/auth", icon: UserPlus },
    { name: t('nav.store'), path: "/tienda", icon: Store },
    { name: t('nav.coffee'), path: "/coffee", icon: Coffee },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-warm-50/30 to-therapeutic-50/20">
      {/* Unified Header - Same on all devices */}
      <header className="bg-white/90 backdrop-blur-xl border-b border-warm-200/60 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-3 lg:px-4">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-1.5 group">
              <Crown className="h-6 w-6 text-primary fill-primary/20 group-hover:fill-primary/50 transition-all duration-300 group-hover:scale-110" />
              <span className="text-lg font-bold text-primary group-hover:text-primary/80 transition-colors">TIOSKAP</span>
            </Link>

            {/* Unified Navigation - Same layout on all devices */}
            <nav className="hidden sm:flex items-center space-x-0.5 flex-1 justify-center px-4">
              {menuItems.map((item, index) => {
                const Icon = item.icon;
                const isActiveItem = isActive(item.path);
                const isAbout = item.path === '/nosotros';
                if (isAbout) {
                  return (
                    <DropdownMenu key={item.path}>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className={`relative flex items-center space-x-1.5 px-2.5 py-1.5 h-9 transition-all duration-300 group hover:scale-105 ${
                            isActiveItem
                              ? "bg-gradient-to-r from-primary to-primary/80 text-white shadow-lg shadow-primary/25 hover:shadow-primary/40"
                              : "text-foreground hover:text-primary hover:bg-warm-100/80"
                          }`}
                          style={{ animationDelay: `${index * 50}ms` }}
                        >
                          <Icon className={`h-3.5 w-3.5 transition-transform duration-300 ${isActiveItem ? 'text-white' : 'group-hover:scale-110'}`} />
                          <span className="text-xs font-medium transition-all duration-300">{item.name}</span>
                          <ChevronDown className="h-3 w-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-56">
                        <DropdownMenuItem asChild>
                          <Link to="/nosotros">{t('nav.about')}</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to="/historia">{t('nav.trajectory')}</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to="/allan-rr">Allan RR</Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  );
                }
                return (
                  <Link key={item.path} to={item.path}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`relative flex items-center space-x-1.5 px-2.5 py-1.5 h-9 transition-all duration-300 group hover:scale-105 ${
                        isActiveItem
                          ? "bg-gradient-to-r from-primary to-primary/80 text-white shadow-lg shadow-primary/25 hover:shadow-primary/40"
                          : "text-foreground hover:text-primary hover:bg-warm-100/80"
                      }`}
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <Icon className={`h-3.5 w-3.5 transition-transform duration-300 ${isActiveItem ? 'text-white' : 'group-hover:scale-110'}`} />
                      <span className="text-xs font-medium transition-all duration-300">{item.name}</span>
                      {isActiveItem && (
                        <div className="absolute -bottom-0.5 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-white rounded-full animate-pulse" />
                      )}
                    </Button>
                  </Link>
                );
              })}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5">
              {/* Search - Hidden on small screens */}
              <div className="hidden md:block">
                <Input
                  placeholder="Buscar..."
                  aria-label="Buscar"
                  className="h-8 w-48 bg-warm-50/60 border-warm-200 focus-visible:ring-primary text-sm"
                  onKeyDown={(e) => {
                    const value = (e.target as HTMLInputElement).value.trim();
                    if (e.key === 'Enter' && value) navigate(`/recursos?query=${encodeURIComponent(value)}`);
                  }}
                />
              </div>

              {/* Language Switcher */}
              <div className="scale-90">
                <LanguageSwitcher />
              </div>

              {/* Notifications */}
              {isAuthenticated && (
                <div className="flex items-center gap-1">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="relative h-8 w-8 p-0 text-muted-foreground hover:text-primary hover:bg-warm-100/80 transition-all duration-300 hover:scale-110"
                        aria-label="Notificaciones"
                      >
                        <Bell className="h-3.5 w-3.5" />
                        {unreadCount > 0 && (
                          <Badge className="absolute -top-1 -right-1 h-4 w-4 rounded-full p-0 text-xs bg-gradient-to-r from-red-500 to-red-600 shadow-lg animate-bounce">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </Badge>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 p-0" align="end">
                      <NotificationCenter />
                    </PopoverContent>
                  </Popover>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-muted-foreground hover:text-primary hover:bg-warm-100/80 text-xs"
                    onClick={async () => {
                      const { subscribePush } = await import("@/utils/pushClient");
                      const ok = await subscribePush();
                      if (!ok) alert('Activa permisos o configura la clave VAPID para notificaciones push');
                    }}
                  >
                    Push
                  </Button>
                </div>
              )}

              {/* User Authentication */}
              {isLoading ? (
                <div className="w-7 h-7 rounded-full bg-gradient-to-r from-primary/20 to-primary/40 animate-pulse"></div>
              ) : isAuthenticated && user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 flex items-center gap-1.5 px-2 hover:bg-warm-100/80 transition-all duration-300 hover:scale-105 group">
                      <Avatar className="h-6 w-6 ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all duration-300">
                        <AvatarFallback
                          style={{ backgroundColor: user.avatar_color }}
                          className="text-white text-xs font-bold"
                        >
                          {user.display_name?.slice(0, 2).toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="hidden md:flex flex-col items-start">
                        <span className="text-xs font-medium text-foreground leading-tight">
                          {user.display_name?.slice(0, 12)}{user.display_name?.length > 12 ? '...' : ''}
                        </span>
                        <div className="flex items-center gap-1">
                          <Badge
                            variant={user.is_anonymous ? "secondary" : "default"}
                            className="text-xs h-3 px-1"
                          >
                            {user.is_anonymous ? "Anón" : user.role}
                          </Badge>
                          {user.subscription_type !== 'free' && (
                            <Crown className="h-2.5 w-2.5 text-amber-500" />
                          )}
                        </div>
                      </div>
                      <ChevronDown className="h-3 w-3 text-muted-foreground hidden md:block" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52 shadow-xl border-warm-200/50">
                    <DropdownMenuLabel>
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium">{user.display_name}</p>
                        <p className="text-xs text-muted-foreground">
                          {user.email || "Usuario anónimo"}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild className="group">
                      <Link to="/dashboard" className="flex items-center gap-2">
                        <BarChart3 className="h-3.5 w-3.5 group-hover:scale-110 transition-transform" />
                        <span className="text-sm">Dashboard</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="group">
                      <Link to="/seguridad" className="flex items-center gap-2">
                        <Settings className="h-3.5 w-3.5 group-hover:scale-110 transition-transform" />
                        <span className="text-sm">Configuración</span>
                      </Link>
                    </DropdownMenuItem>
                    {user.role === 'admin' && (
                      <DropdownMenuItem asChild className="group">
                        <Link to="/admin" className="flex items-center gap-2">
                          <Shield className="h-3.5 w-3.5 group-hover:scale-110 transition-transform" />
                          <span className="text-sm">Panel Admin</span>
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={logout}
                      className="text-red-600 focus:text-red-600 focus:bg-red-50 group"
                    >
                      <LogOut className="h-3.5 w-3.5 mr-2 group-hover:scale-110 transition-transform" />
                      <span className="text-sm">Cerrar Sesión</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-1">
                  <Link to="/auth">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2 text-muted-foreground hover:text-primary hover:bg-warm-100/80 transition-all duration-300 hover:scale-105 text-xs"
                    >
                      <LogIn className="h-3.5 w-3.5 mr-1" />
                      <span className="hidden sm:inline">Ingresar</span>
                    </Button>
                  </Link>
                  <Link to="/auth">
                    <Button size="sm" className="h-8 px-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white shadow-lg hover:shadow-primary/25 transition-all duration-300 hover:scale-105 text-xs">
                      <UserPlus className="h-3.5 w-3.5 mr-1" />
                      <span className="hidden sm:inline">Registro</span>
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation - Only on small screens */}
      <nav className="sm:hidden bg-white/95 backdrop-blur-xl border-b border-warm-200/60 px-2 py-2 shadow-sm">
        <div className="grid grid-cols-4 gap-1">
          {menuItems.slice(0, 3).map((item, index) => {
            const Icon = item.icon;
            const isActiveItem = isActive(item.path);
            return (
              <Link key={item.path} to={item.path}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`w-full flex flex-col items-center space-y-1 h-auto py-2 transition-all duration-300 group ${
                    isActiveItem
                      ? "bg-gradient-to-b from-primary to-primary/80 text-white shadow-lg"
                      : "text-foreground hover:text-primary hover:bg-warm-100/80"
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 transition-transform duration-300 ${
                    isActiveItem ? 'text-white' : 'group-hover:scale-110'
                  }`} />
                  <span className="text-xs font-medium leading-tight">{item.name.split(' ')[0]}</span>
                </Button>
              </Link>
            );
          })}
          {isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full flex flex-col items-center space-y-1 h-auto py-2 text-foreground hover:text-primary hover:bg-warm-100/80 transition-all duration-300 group"
                >
                  <Avatar className="h-3.5 w-3.5 ring-1 ring-primary/30 group-hover:ring-primary/50 transition-all">
                    <AvatarFallback
                      style={{ backgroundColor: user.avatar_color }}
                      className="text-white text-xs font-bold"
                    >
                      {user.display_name?.slice(0, 1).toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs font-medium">Más</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44 shadow-xl border-warm-200/50">
                <DropdownMenuLabel className="text-xs">
                  {user.display_name?.slice(0, 20)}{user.display_name?.length > 20 ? '...' : ''}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="group">
                  <Link to="/dashboard" className="text-sm">
                    <BarChart3 className="h-3.5 w-3.5 mr-2 group-hover:scale-110 transition-transform" />
                    Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="group">
                  <Link to="/seguridad" className="text-sm">
                    <Settings className="h-3.5 w-3.5 mr-2 group-hover:scale-110 transition-transform" />
                    Configuración
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={logout}
                  className="text-red-600 text-sm group"
                >
                  <LogOut className="h-3.5 w-3.5 mr-2 group-hover:scale-110 transition-transform" />
                  Cerrar Sesión
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link to="/auth" className="w-full">
              <Button size="sm" className="w-full h-auto py-2 bg-gradient-to-r from-primary to-primary/80 text-white text-xs">
                <UserPlus className="h-3 w-3 mr-1" />
                Registro
              </Button>
            </Link>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white/90 dark:bg-sidebar-background/90 backdrop-blur-md border-t border-warm-200/50 dark:border-border mt-auto">
        <div className="container mx-auto px-4 py-8">
          <div className="grid sm:grid-cols-4 gap-6 items-start">
            <div>
              <h4 className="text-sm font-semibold mb-2">Nosotros</h4>
              <div className="flex flex-col gap-1">
                <Link to="/nosotros" className="text-sm text-muted-foreground hover:text-primary">Sobre TIOSKAP</Link>
                <Link to="/historia" className="text-sm text-muted-foreground hover:text-primary">Trayectoria</Link>
                <Link to="/allan-rr" className="text-sm text-muted-foreground hover:text-primary">Allan RR</Link>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-2">Comunidad</h4>
              <div className="flex flex-col gap-1">
                <Link to="/desahogos" className="text-sm text-muted-foreground hover:text-primary">Desahogos</Link>
                <Link to="/chatbot" className="text-sm text-muted-foreground hover:text-primary">KAPI</Link>
                <Link to="/recursos" className="text-sm text-muted-foreground hover:text-primary">Recursos</Link>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-semibold mb-2">Acciones</h4>
              <div className="flex flex-col gap-1">
                <Link to="/tienda" className="text-sm text-muted-foreground hover:text-primary">Tienda</Link>
                <Link to="/caminar" className="text-sm text-muted-foreground hover:text-primary">Salir a caminar</Link>
                <Link to="/coffee" className="text-sm text-muted-foreground hover:text-primary">Invítanos un café</Link>
              </div>
            </div>
            <NewsletterBlock />
          </div>

          <div className="flex items-center justify-between flex-col sm:flex-row gap-3 mt-6 pt-6 border-t border-warm-200/50">
            <p className="text-sm text-muted-foreground">© 2024 TIOSKAP - Espacio seguro para el bienestar mental</p>
            <div className="flex items-center gap-3 text-muted-foreground">
              <a href="/siguenos" className="hover:text-primary">Twitter</a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-primary">Instagram</a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="hover:text-primary">YouTube</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
