import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CountdownTimer } from '@/components/countdown-timer';
import { formatPrice, getUserId, getUserName } from '@/lib/utils';
import { Gavel, Plus, TrendingUp } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import type { Auction, Bid } from '@shared/schema';

interface BidPanelProps {
  auction: Auction;
  bids: Bid[];
}

export function BidPanel({ auction, bids }: BidPanelProps) {
  const [customBid, setCustomBid] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const currentUserId = getUserId();
  const currentUserName = getUserName();

  const minBidIncrement = 5;
  const currentPrice = parseFloat(auction.currentPrice);
  const quickBids = [
    currentPrice + minBidIncrement,
    currentPrice + minBidIncrement * 2,
    currentPrice + minBidIncrement * 5,
  ];

  const placeBidMutation = useMutation({
    mutationFn: async (amount: number) => {
      const response = await apiRequest('POST', `/api/auctions/${auction.id}/bids`, {
        bidderId: currentUserId,
        bidderName: currentUserName,
        amount: amount.toString(),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to place bid');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auctions', auction.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/auctions'] });
      setCustomBid('');
      toast({
        title: 'Bid Placed!',
        description: 'Your bid has been successfully placed.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Bid Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleQuickBid = (amount: number) => {
    placeBidMutation.mutate(amount);
  };

  const handleCustomBid = () => {
    const amount = parseFloat(customBid);
    if (isNaN(amount) || amount <= currentPrice) {
      toast({
        title: 'Invalid Bid',
        description: `Bid must be higher than ${formatPrice(currentPrice)}`,
        variant: 'destructive',
      });
      return;
    }
    placeBidMutation.mutate(amount);
  };

  const isEnded = auction.status === 'ended' || new Date(auction.endTime) < new Date();
  const sortedBids = [...bids].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <Card className="sticky top-4" data-testid="card-bid-panel">
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <CardTitle className="text-3xl font-bold" data-testid="text-current-bid">
            {formatPrice(auction.currentPrice)}
          </CardTitle>
          <CountdownTimer endTime={auction.endTime} size="md" />
        </div>
        <CardDescription data-testid="text-bid-count">
          {auction.bidCount} {parseInt(auction.bidCount.toString()) === 1 ? 'bid' : 'bids'}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {!isEnded ? (
          <>
            <div className="space-y-2">
              <p className="text-sm font-medium">Quick Bid</p>
              <div className="grid grid-cols-3 gap-2">
                {quickBids.map((amount, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    onClick={() => handleQuickBid(amount)}
                    disabled={placeBidMutation.isPending}
                    className="flex flex-col h-auto py-3"
                    data-testid={`button-quick-bid-${index}`}
                  >
                    <Plus className="w-4 h-4 mb-1" />
                    <span className="text-xs font-normal">
                      +${index === 0 ? minBidIncrement : index === 1 ? minBidIncrement * 2 : minBidIncrement * 5}
                    </span>
                    <span className="font-semibold text-sm">
                      {formatPrice(amount)}
                    </span>
                  </Button>
                ))}
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <p className="text-sm font-medium">Custom Bid</p>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder={`Min: ${formatPrice(currentPrice + minBidIncrement)}`}
                  value={customBid}
                  onChange={(e) => setCustomBid(e.target.value)}
                  disabled={placeBidMutation.isPending}
                  min={currentPrice + minBidIncrement}
                  step={minBidIncrement}
                  data-testid="input-custom-bid"
                />
                <Button
                  onClick={handleCustomBid}
                  disabled={placeBidMutation.isPending || !customBid}
                  data-testid="button-place-custom-bid"
                >
                  <Gavel className="w-4 h-4" />
                  Bid
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-4">
            <Badge variant="secondary" className="text-lg px-4 py-2" data-testid="badge-auction-ended">
              Auction Ended
            </Badge>
            {auction.winnerName && (
              <p className="mt-2 text-sm text-muted-foreground" data-testid="text-winner">
                Winner: {auction.winnerName}
              </p>
            )}
          </div>
        )}

        {sortedBids.length > 0 && (
          <>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                <p className="text-sm font-medium">Bid History</p>
              </div>
              <ScrollArea className="h-64">
                <div className="space-y-2 pr-4" data-testid="list-bid-history">
                  {sortedBids.map((bid, index) => (
                    <div
                      key={bid.id}
                      className={`p-3 rounded-md ${
                        index === 0 ? 'bg-primary/10 border border-primary/20' : 'bg-muted'
                      }`}
                      data-testid={`item-bid-${bid.id}`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold" data-testid={`text-bid-amount-${bid.id}`}>
                          {formatPrice(bid.amount)}
                        </span>
                        {index === 0 && (
                          <Badge variant="default" className="text-xs">Highest</Badge>
                        )}
                      </div>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{bid.bidderName}</span>
                        <span>{new Date(bid.createdAt).toLocaleTimeString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
