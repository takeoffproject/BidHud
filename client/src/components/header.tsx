import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Gavel, Plus, LayoutDashboard } from 'lucide-react';

export function Header() {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer hover-elevate px-3 py-2 rounded-md" data-testid="link-home">
            <Gavel className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold">BidHub</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-2">
          <Link href="/">
            <Button 
              variant={location === '/' ? 'secondary' : 'ghost'}
              data-testid="button-nav-auctions"
            >
              Browse Auctions
            </Button>
          </Link>
          <Link href="/create">
            <Button 
              variant={location === '/create' ? 'secondary' : 'ghost'}
              data-testid="button-nav-create"
            >
              <Plus className="w-4 h-4" />
              Create Auction
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button 
              variant={location === '/dashboard' ? 'secondary' : 'ghost'}
              data-testid="button-nav-dashboard"
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </Button>
          </Link>
        </nav>

        <div className="md:hidden flex items-center gap-2">
          <Link href="/create">
            <Button size="icon" variant="ghost" data-testid="button-mobile-create">
              <Plus className="w-5 h-5" />
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button size="icon" variant="ghost" data-testid="button-mobile-dashboard">
              <LayoutDashboard className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
