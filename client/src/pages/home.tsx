import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AuctionCard } from '@/components/auction-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, SlidersHorizontal } from 'lucide-react';
import type { Auction } from '@shared/schema';

const categories = ['All Categories', 'Electronics', 'Fashion', 'Collectibles', 'Jewelry', 'Art', 'Sports'];
const sortOptions = [
  { value: 'ending-soon', label: 'Ending Soon' },
  { value: 'newly-listed', label: 'Newly Listed' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
];

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [sortBy, setSortBy] = useState('ending-soon');

  const { data: auctions, isLoading } = useQuery<Auction[]>({
    queryKey: ['/api/auctions'],
  });

  const filteredAuctions = auctions?.filter((auction) => {
    const matchesSearch = auction.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         auction.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All Categories' || auction.category === selectedCategory;
    const isActive = auction.status === 'active' && new Date(auction.endTime) > new Date();
    return matchesSearch && matchesCategory && isActive;
  });

  const sortedAuctions = filteredAuctions?.sort((a, b) => {
    switch (sortBy) {
      case 'ending-soon':
        return new Date(a.endTime).getTime() - new Date(b.endTime).getTime();
      case 'newly-listed':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'price-low':
        return parseFloat(a.currentPrice) - parseFloat(b.currentPrice);
      case 'price-high':
        return parseFloat(b.currentPrice) - parseFloat(a.currentPrice);
      default:
        return 0;
    }
  });

  const activeAuctionCount = auctions?.filter(a => a.status === 'active').length || 0;
  const totalBids = auctions?.reduce((sum, a) => sum + parseInt(a.bidCount.toString()), 0) || 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-gradient-to-br from-primary/10 via-background to-background border-b">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold" data-testid="heading-hero">
              Find Your Next Treasure
            </h1>
            <p className="text-xl text-muted-foreground">
              Bid on exclusive items from trusted sellers worldwide
            </p>
            
            <div className="flex gap-4 justify-center pt-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary" data-testid="stat-active-auctions">{activeAuctionCount}</div>
                <div className="text-sm text-muted-foreground">Active Auctions</div>
              </div>
              <div className="w-px bg-border" />
              <div className="text-center">
                <div className="text-3xl font-bold text-primary" data-testid="stat-total-bids">{totalBids}</div>
                <div className="text-sm text-muted-foreground">Total Bids</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search auctions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search"
            />
          </div>
          
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full md:w-48" data-testid="select-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-full md:w-48" data-testid="select-sort">
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {categories.slice(1).map((category) => (
            <Badge
              key={category}
              variant={selectedCategory === category ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setSelectedCategory(category)}
              data-testid={`badge-category-${category.toLowerCase()}`}
            >
              {category}
            </Badge>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-square rounded-lg" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : sortedAuctions && sortedAuctions.length > 0 ? (
          <>
            <div className="mb-4 text-sm text-muted-foreground">
              Showing {sortedAuctions.length} {sortedAuctions.length === 1 ? 'auction' : 'auctions'}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" data-testid="grid-auctions">
              {sortedAuctions.map((auction) => (
                <AuctionCard key={auction.id} auction={auction} />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <p className="text-xl text-muted-foreground mb-4" data-testid="text-no-results">
              No auctions found matching your criteria
            </p>
            <Button variant="outline" onClick={() => {
              setSearchTerm('');
              setSelectedCategory('All Categories');
            }} data-testid="button-clear-filters">
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
