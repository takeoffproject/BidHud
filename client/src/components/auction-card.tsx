import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CountdownTimer } from '@/components/countdown-timer';
import { formatPrice } from '@/lib/utils';
import { Link } from 'wouter';
import type { Auction } from '@shared/schema';

interface AuctionCardProps {
  auction: Auction;
}

export function AuctionCard({ auction }: AuctionCardProps) {
  const isEnded = auction.status === 'ended' || new Date(auction.endTime) < new Date();

  return (
    <Link href={`/auction/${auction.id}`}>
      <Card className="hover-elevate cursor-pointer overflow-hidden h-full flex flex-col" data-testid={`card-auction-${auction.id}`}>
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img
            src={auction.imageUrl}
            alt={auction.title}
            className="object-cover w-full h-full"
            data-testid={`img-auction-${auction.id}`}
          />
          <div className="absolute top-2 right-2">
            {isEnded ? (
              <Badge variant="secondary" data-testid="badge-ended">Ended</Badge>
            ) : (
              <CountdownTimer endTime={auction.endTime} size="sm" />
            )}
          </div>
          {auction.condition && (
            <div className="absolute top-2 left-2">
              <Badge variant="outline" className="bg-background/80 backdrop-blur-sm" data-testid="badge-condition">
                {auction.condition}
              </Badge>
            </div>
          )}
        </div>
        
        <CardContent className="flex-1 p-4">
          <h3 className="font-semibold text-lg mb-1 line-clamp-2" data-testid={`text-title-${auction.id}`}>
            {auction.title}
          </h3>
          <p className="text-sm text-muted-foreground mb-3 line-clamp-1" data-testid={`text-category-${auction.id}`}>
            {auction.category}
          </p>
          
          <div className="space-y-1">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted-foreground">Current Bid</span>
              <span className="text-2xl font-bold text-primary" data-testid={`text-price-${auction.id}`}>
                {formatPrice(auction.currentPrice)}
              </span>
            </div>
            {parseInt(auction.bidCount.toString()) > 0 && (
              <p className="text-xs text-muted-foreground" data-testid={`text-bidcount-${auction.id}`}>
                {auction.bidCount} {parseInt(auction.bidCount.toString()) === 1 ? 'bid' : 'bids'}
              </p>
            )}
          </div>
        </CardContent>

        <CardFooter className="p-4 pt-0">
          <div className="w-full text-sm text-muted-foreground">
            by {auction.sellerName}
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
