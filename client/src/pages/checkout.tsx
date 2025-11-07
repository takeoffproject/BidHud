import { useParams, useLocation } from 'wouter';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { formatPrice, getUserId } from '@/lib/utils';
import { CheckCircle, CreditCard, Shield } from 'lucide-react';
import type { Auction } from '@shared/schema';

const stripePublicKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
const stripePromise = stripePublicKey ? loadStripe(stripePublicKey) : null;

function CheckoutForm({ auction }: { auction: Auction }) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/dashboard`,
      },
      redirect: 'if_required',
    });

    if (error) {
      toast({
        title: 'Payment Failed',
        description: error.message,
        variant: 'destructive',
      });
      setIsProcessing(false);
    } else {
      toast({
        title: 'Payment Successful!',
        description: 'Thank you for your purchase. Payment is being processed.',
      });
      setTimeout(() => {
        setLocation('/dashboard');
      }, 1500);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" data-testid="form-payment">
      <PaymentElement />
      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={!stripe || !elements || isProcessing}
        data-testid="button-submit-payment"
      >
        {isProcessing ? 'Processing...' : `Pay ${formatPrice(auction.currentPrice)}`}
      </Button>
    </form>
  );
}

export default function Checkout() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const userId = getUserId();
  const [clientSecret, setClientSecret] = useState('');

  const { data: auction, isLoading } = useQuery<Auction>({
    queryKey: ['/api/auctions', id],
  });

  useEffect(() => {
    if (auction && auction.winnerId === userId) {
      apiRequest('POST', `/api/auctions/${id}/create-payment`, {})
        .then((res) => {
          if (!res.ok) {
            throw new Error('Failed to create payment');
          }
          return res.json();
        })
        .then((data) => {
          setClientSecret(data.clientSecret);
        })
        .catch((error) => {
          toast({
            title: 'Payment Setup Failed',
            description: error.message,
            variant: 'destructive',
          });
        });
    }
  }, [auction, id, userId, toast]);

  if (isLoading || !auction) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Skeleton className="h-8 w-48 mb-8" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (auction.winnerId !== userId) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-xl font-semibold mb-2">Unauthorized</p>
            <p className="text-muted-foreground">You are not the winner of this auction.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!stripePromise) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-xl font-semibold mb-2">Payment Not Available</p>
            <p className="text-muted-foreground">
              Stripe payment keys are not configured. Please contact support.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-muted-foreground">Setting up payment...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2" data-testid="heading-checkout">Secure Checkout</h1>
        <p className="text-muted-foreground">Complete your purchase</p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
            <CardDescription>Review your winning bid</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <img
                src={auction.imageUrl}
                alt={auction.title}
                className="w-20 h-20 object-cover rounded-md"
                data-testid="img-checkout-item"
              />
              <div className="flex-1">
                <h3 className="font-semibold mb-1" data-testid="text-item-title">{auction.title}</h3>
                <p className="text-sm text-muted-foreground">by {auction.sellerName}</p>
              </div>
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Winning Bid</span>
                <span className="font-semibold" data-testid="text-amount">{formatPrice(auction.currentPrice)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Processing Fee</span>
                <span className="font-semibold">$0.00</span>
              </div>
            </div>
            
            <Separator />
            
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-primary" data-testid="text-total">{formatPrice(auction.currentPrice)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary" />
              <CardTitle>Payment Information</CardTitle>
            </div>
            <CardDescription>All transactions are secure and encrypted</CardDescription>
          </CardHeader>
          <CardContent>
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm auction={auction} />
            </Elements>
          </CardContent>
        </Card>

        <Card className="bg-muted/50">
          <CardContent className="py-6">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-primary mt-0.5" />
              <div>
                <h3 className="font-semibold mb-1">Buyer Protection</h3>
                <p className="text-sm text-muted-foreground">
                  Your payment is held securely until you confirm delivery of the item.
                  If there are any issues, you're protected by our buyer guarantee.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
