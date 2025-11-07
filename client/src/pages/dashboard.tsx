import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUserId, formatPrice, getUserName } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { CountdownTimer } from '@/components/countdown-timer';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Link } from 'wouter';
import { Package, TrendingUp, Gavel, Star, DollarSign, Truck, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useState } from 'react';
import type { Auction, Bid, Payment, Shipment } from '@shared/schema';

export default function Dashboard() {
  const userId = getUserId();
  const userName = getUserName();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: auctions, isLoading: auctionsLoading } = useQuery<Auction[]>({
    queryKey: ['/api/auctions'],
  });

  const { data: allBids } = useQuery<Bid[]>({
    queryKey: ['/api/bids'],
  });

  const myAuctions = auctions?.filter(a => a.sellerId === userId) || [];
  const myBids = allBids?.filter(b => b.bidderId === userId) || [];
  const wonAuctions = auctions?.filter(a => a.winnerId === userId && a.status !== 'active') || [];

  const [trackingNumber, setTrackingNumber] = useState('');
  const [carrier, setCarrier] = useState('');
  const [selectedAuctionForShipping, setSelectedAuctionForShipping] = useState<string | null>(null);

  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [selectedAuctionForReview, setSelectedAuctionForReview] = useState<Auction | null>(null);

  const shipItemMutation = useMutation({
    mutationFn: async (data: { auctionId: string; trackingNumber: string; carrier: string }) => {
      const response = await apiRequest('POST', `/api/auctions/${data.auctionId}/ship`, {
        trackingNumber: data.trackingNumber,
        carrier: data.carrier,
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to mark as shipped');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auctions'] });
      toast({
        title: 'Item Shipped!',
        description: 'Buyer has been notified of shipment.',
      });
      setSelectedAuctionForShipping(null);
      setTrackingNumber('');
      setCarrier('');
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to Mark as Shipped',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const confirmDeliveryMutation = useMutation({
    mutationFn: async (auctionId: string) => {
      const response = await apiRequest('POST', `/api/auctions/${auctionId}/confirm-delivery`, {});
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to confirm delivery');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auctions'] });
      toast({
        title: 'Delivery Confirmed!',
        description: 'Payment has been released to the seller.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to Confirm Delivery',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const submitReviewMutation = useMutation({
    mutationFn: async (data: { auctionId: string; revieweeId: string; revieweeName: string; rating: number; comment: string }) => {
      const response = await apiRequest('POST', `/api/auctions/${data.auctionId}/reviews`, {
        reviewerId: userId,
        reviewerName: userName,
        revieweeId: data.revieweeId,
        revieweeName: data.revieweeName,
        rating: data.rating,
        comment: data.comment,
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to submit review');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auctions'] });
      toast({
        title: 'Review Submitted!',
        description: 'Thank you for your feedback.',
      });
      setSelectedAuctionForReview(null);
      setReviewComment('');
      setRating(5);
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to Submit Review',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2" data-testid="heading-dashboard">My Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {userName}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Auctions</CardTitle>
            <Package className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-my-auctions">
              {myAuctions.filter(a => a.status === 'active').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Bids</CardTitle>
            <Gavel className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-my-bids">
              {myBids.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Won Auctions</CardTitle>
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-won-auctions">
              {wonAuctions.length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="selling" className="space-y-6">
        <TabsList>
          <TabsTrigger value="selling" data-testid="tab-selling">My Auctions</TabsTrigger>
          <TabsTrigger value="bidding" data-testid="tab-bidding">My Bids</TabsTrigger>
          <TabsTrigger value="won" data-testid="tab-won">Won Items</TabsTrigger>
        </TabsList>

        <TabsContent value="selling" className="space-y-4">
          {auctionsLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32 w-full" />
              ))}
            </div>
          ) : myAuctions.length > 0 ? (
            <div className="space-y-4">
              {myAuctions.map((auction) => (
                <Card key={auction.id} className="hover-elevate" data-testid={`card-my-auction-${auction.id}`}>
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <img 
                        src={auction.imageUrl} 
                        alt={auction.title}
                        className="w-24 h-24 object-cover rounded-md"
                      />
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <Link href={`/auction/${auction.id}`}>
                            <h3 className="font-semibold text-lg hover:text-primary cursor-pointer">
                              {auction.title}
                            </h3>
                          </Link>
                          {auction.status === 'active' ? (
                            <CountdownTimer endTime={auction.endTime} />
                          ) : (
                            <Badge variant="secondary">{auction.status}</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                          <span>{formatPrice(auction.currentPrice)}</span>
                          <span>•</span>
                          <span>{auction.bidCount} bids</span>
                        </div>
                        {auction.status === 'ended' && auction.winnerName && (
                          <div className="bg-muted p-3 rounded-md mt-3">
                            <p className="text-sm mb-2">
                              <strong>Winner:</strong> {auction.winnerName} • {formatPrice(auction.currentPrice)}
                            </p>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  size="sm" 
                                  onClick={() => setSelectedAuctionForShipping(auction.id)}
                                  data-testid={`button-mark-shipped-${auction.id}`}
                                >
                                  <Truck className="w-4 h-4" />
                                  Mark as Shipped
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Ship Item</DialogTitle>
                                  <DialogDescription>
                                    Provide shipping details for {auction.title}
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                  <div>
                                    <label className="text-sm font-medium mb-2 block">Tracking Number</label>
                                    <Input
                                      value={trackingNumber}
                                      onChange={(e) => setTrackingNumber(e.target.value)}
                                      placeholder="e.g., 1Z999AA1234567890"
                                      data-testid="input-tracking"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-sm font-medium mb-2 block">Carrier</label>
                                    <Input
                                      value={carrier}
                                      onChange={(e) => setCarrier(e.target.value)}
                                      placeholder="e.g., UPS, FedEx, USPS"
                                      data-testid="input-carrier"
                                    />
                                  </div>
                                </div>
                                <DialogFooter>
                                  <Button
                                    onClick={() => {
                                      if (selectedAuctionForShipping) {
                                        shipItemMutation.mutate({
                                          auctionId: selectedAuctionForShipping,
                                          trackingNumber,
                                          carrier,
                                        });
                                      }
                                    }}
                                    disabled={!trackingNumber || !carrier || shipItemMutation.isPending}
                                    data-testid="button-confirm-shipping"
                                  >
                                    Confirm Shipment
                                  </Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Package className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium mb-2">No active auctions</p>
                <p className="text-muted-foreground mb-4">Start selling by creating your first auction</p>
                <Link href="/create">
                  <Button data-testid="button-create-first">Create Auction</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="bidding" className="space-y-4">
          {myBids.length > 0 ? (
            <div className="space-y-4">
              {Array.from(new Set(myBids.map(b => b.auctionId))).map((auctionId) => {
                const auction = auctions?.find(a => a.id === auctionId);
                if (!auction) return null;
                const userBids = myBids.filter(b => b.auctionId === auctionId);
                const highestBid = Math.max(...userBids.map(b => parseFloat(b.amount)));
                const isWinning = parseFloat(auction.currentPrice) === highestBid;

                return (
                  <Card key={auctionId} className="hover-elevate" data-testid={`card-my-bid-${auctionId}`}>
                    <CardContent className="p-6">
                      <div className="flex gap-4">
                        <img 
                          src={auction.imageUrl} 
                          alt={auction.title}
                          className="w-24 h-24 object-cover rounded-md"
                        />
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <Link href={`/auction/${auction.id}`}>
                              <h3 className="font-semibold text-lg hover:text-primary cursor-pointer">
                                {auction.title}
                              </h3>
                            </Link>
                            {auction.status === 'active' ? (
                              <CountdownTimer endTime={auction.endTime} />
                            ) : (
                              <Badge variant="secondary">{auction.status}</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm mb-2">
                            <span className="text-muted-foreground">Your bid:</span>
                            <span className="font-semibold">{formatPrice(highestBid)}</span>
                            {isWinning && auction.status === 'active' && (
                              <Badge variant="default">Winning</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Current price: {formatPrice(auction.currentPrice)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Gavel className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium mb-2">No active bids</p>
                <p className="text-muted-foreground mb-4">Browse auctions and place your first bid</p>
                <Link href="/">
                  <Button data-testid="button-browse-auctions">Browse Auctions</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="won" className="space-y-4">
          {wonAuctions.length > 0 ? (
            <div className="space-y-4">
              {wonAuctions.map((auction) => (
                <Card key={auction.id} className="hover-elevate" data-testid={`card-won-${auction.id}`}>
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <img 
                        src={auction.imageUrl} 
                        alt={auction.title}
                        className="w-24 h-24 object-cover rounded-md"
                      />
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <Link href={`/auction/${auction.id}`}>
                            <h3 className="font-semibold text-lg hover:text-primary cursor-pointer">
                              {auction.title}
                            </h3>
                          </Link>
                          <Badge variant="default">Won</Badge>
                        </div>
                        <p className="text-lg font-semibold text-primary mb-3">
                          {formatPrice(auction.currentPrice)}
                        </p>
                        <div className="flex gap-2">
                          <Link href={`/checkout/${auction.id}`}>
                            <Button size="sm" data-testid={`button-pay-${auction.id}`}>
                              <DollarSign className="w-4 h-4" />
                              Proceed to Payment
                            </Button>
                          </Link>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => setSelectedAuctionForReview(auction)}
                                data-testid={`button-review-${auction.id}`}
                              >
                                <Star className="w-4 h-4" />
                                Leave Review
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Review Seller</DialogTitle>
                                <DialogDescription>
                                  Share your experience with {auction.sellerName}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4 py-4">
                                <div>
                                  <label className="text-sm font-medium mb-2 block">Rating</label>
                                  <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <button
                                        key={star}
                                        type="button"
                                        onClick={() => setRating(star)}
                                        className="focus:outline-none"
                                      >
                                        <Star
                                          className={`w-8 h-8 ${
                                            star <= rating ? 'fill-amber-400 text-amber-400' : 'text-muted'
                                          }`}
                                        />
                                      </button>
                                    ))}
                                  </div>
                                </div>
                                <div>
                                  <label className="text-sm font-medium mb-2 block">Comment</label>
                                  <Textarea
                                    value={reviewComment}
                                    onChange={(e) => setReviewComment(e.target.value)}
                                    placeholder="Share your experience..."
                                    rows={4}
                                    data-testid="textarea-review"
                                  />
                                </div>
                              </div>
                              <DialogFooter>
                                <Button
                                  onClick={() => {
                                    if (selectedAuctionForReview) {
                                      submitReviewMutation.mutate({
                                        auctionId: selectedAuctionForReview.id,
                                        revieweeId: selectedAuctionForReview.sellerId,
                                        revieweeName: selectedAuctionForReview.sellerName,
                                        rating,
                                        comment: reviewComment,
                                      });
                                    }
                                  }}
                                  disabled={!reviewComment || submitReviewMutation.isPending}
                                  data-testid="button-submit-review"
                                >
                                  Submit Review
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <TrendingUp className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium mb-2">No won auctions yet</p>
                <p className="text-muted-foreground">Keep bidding to win amazing items!</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
