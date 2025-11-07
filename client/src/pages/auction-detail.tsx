import { useParams, Link } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import { BidPanel } from '@/components/bid-panel';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Package, ShieldCheck, TrendingUp, Star } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import type { Auction, Bid, Shipment, Review } from '@shared/schema';

export default function AuctionDetail() {
  const { id } = useParams<{ id: string }>();

  const { data: auction, isLoading: auctionLoading } = useQuery<Auction>({
    queryKey: ['/api/auctions', id],
  });

  const { data: bids = [] } = useQuery<Bid[]>({
    queryKey: ['/api/auctions', id, 'bids'],
  });

  const { data: shipment } = useQuery<Shipment | null>({
    queryKey: ['/api/auctions', id, 'shipment'],
    enabled: auction?.status === 'completed' || auction?.status === 'ended',
  });

  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: ['/api/auctions', id, 'reviews'],
  });

  if (auctionLoading || !auction) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-8 w-32 mb-8" />
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <Skeleton className="h-64 w-full rounded-lg" />
          </div>
          <div>
            <Skeleton className="h-96 w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/">
        <Button variant="ghost" className="mb-6" data-testid="button-back">
          <ArrowLeft className="w-4 h-4" />
          Back to Auctions
        </Button>
      </Link>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="overflow-hidden">
            <div className="aspect-square bg-muted">
              <img
                src={auction.imageUrl}
                alt={auction.title}
                className="w-full h-full object-cover"
                data-testid="img-auction-main"
              />
            </div>
          </Card>

          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h1 className="text-3xl font-bold mb-2" data-testid="heading-title">
                    {auction.title}
                  </h1>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="secondary" data-testid="badge-category">
                      {auction.category}
                    </Badge>
                    <Badge variant="outline" data-testid="badge-item-condition">
                      {auction.condition}
                    </Badge>
                  </div>
                </div>
              </div>

              <Separator />

              <Tabs defaultValue="description" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="description" data-testid="tab-description">Description</TabsTrigger>
                  <TabsTrigger value="shipping" data-testid="tab-shipping">Shipping</TabsTrigger>
                  <TabsTrigger value="seller" data-testid="tab-seller">Seller</TabsTrigger>
                </TabsList>
                <TabsContent value="description" className="space-y-4 pt-4">
                  <div>
                    <h3 className="font-semibold mb-2">Item Description</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap" data-testid="text-description">
                      {auction.description}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Condition</h3>
                    <p className="text-muted-foreground">{auction.condition}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Starting Price</h3>
                    <p className="text-muted-foreground">{formatPrice(auction.startingPrice)}</p>
                  </div>
                  {auction.buyNowPrice && (
                    <div>
                      <h3 className="font-semibold mb-2">Buy Now Price</h3>
                      <p className="text-muted-foreground">{formatPrice(auction.buyNowPrice)}</p>
                    </div>
                  )}
                </TabsContent>
                <TabsContent value="shipping" className="space-y-4 pt-4">
                  <div className="flex items-start gap-3">
                    <Package className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <h3 className="font-semibold mb-1">Shipping Information</h3>
                      <p className="text-muted-foreground text-sm">
                        Item will be shipped within 3-5 business days after payment is confirmed.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <h3 className="font-semibold mb-1">Buyer Protection</h3>
                      <p className="text-muted-foreground text-sm">
                        All purchases are protected. Payment is held until delivery is confirmed.
                      </p>
                    </div>
                  </div>
                  {shipment && (
                    <div className="bg-muted p-4 rounded-md">
                      <h3 className="font-semibold mb-2">Tracking Information</h3>
                      <div className="space-y-1 text-sm">
                        <p><span className="font-medium">Status:</span> {shipment.status}</p>
                        {shipment.trackingNumber && (
                          <p><span className="font-medium">Tracking:</span> {shipment.trackingNumber}</p>
                        )}
                        {shipment.carrier && (
                          <p><span className="font-medium">Carrier:</span> {shipment.carrier}</p>
                        )}
                      </div>
                    </div>
                  )}
                </TabsContent>
                <TabsContent value="seller" className="space-y-4 pt-4">
                  <div className="flex items-center gap-4">
                    <Avatar className="w-16 h-16">
                      <AvatarFallback className="text-lg">
                        {auction.sellerName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-lg" data-testid="text-seller-name">
                        {auction.sellerName}
                      </h3>
                      <p className="text-sm text-muted-foreground">Trusted Seller</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      Member since {new Date(auction.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {reviews.length > 0 && (
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-4">Reviews</h2>
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="border-b pb-4 last:border-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback>
                              {review.reviewerName.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{review.reviewerName}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-muted'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{review.comment}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div>
          <BidPanel auction={auction} bids={bids} />
        </div>
      </div>
    </div>
  );
}
