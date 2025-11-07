import { useState } from 'react';
import { useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { insertAuctionSchema, type InsertAuction } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { getUserId, getUserName } from '@/lib/utils';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, ImagePlus } from 'lucide-react';
import { format } from 'date-fns';
import watchImage from '@assets/generated_images/luxury_vintage_wristwatch_ca024260.png';
import sneakersImage from '@assets/generated_images/premium_white_sneakers_2bd60be3.png';
import headphonesImage from '@assets/generated_images/wireless_black_headphones_3e053bcd.png';
import cameraImage from '@assets/generated_images/vintage_film_camera_9b864003.png';
import laptopImage from '@assets/generated_images/gaming_laptop_cb1dc5d6.png';
import handbagImage from '@assets/generated_images/designer_leather_handbag_b1f58b5a.png';

const categories = ['Electronics', 'Fashion', 'Collectibles', 'Jewelry', 'Art', 'Sports'];
const conditions = ['New', 'Like New', 'Very Good', 'Good', 'Fair'];
const durations = [
  { label: '3 Days', days: 3 },
  { label: '5 Days', days: 5 },
  { label: '7 Days', days: 7 },
  { label: '10 Days', days: 10 },
];

const sampleImages = [
  { url: watchImage, name: 'Luxury Watch' },
  { url: sneakersImage, name: 'Sneakers' },
  { url: headphonesImage, name: 'Headphones' },
  { url: cameraImage, name: 'Camera' },
  { url: laptopImage, name: 'Laptop' },
  { url: handbagImage, name: 'Handbag' },
];

export default function CreateAuction() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selectedImage, setSelectedImage] = useState(sampleImages[0].url);
  const [durationDays, setDurationDays] = useState(7);

  const form = useForm<InsertAuction>({
    resolver: zodResolver(insertAuctionSchema),
    defaultValues: {
      sellerId: getUserId(),
      sellerName: getUserName(),
      title: '',
      description: '',
      category: categories[0],
      condition: conditions[0],
      imageUrl: sampleImages[0].url,
      startingPrice: '10',
      buyNowPrice: '',
      endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  const createAuctionMutation = useMutation({
    mutationFn: async (data: InsertAuction) => {
      const response = await apiRequest('POST', '/api/auctions', data);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create auction');
      }
      return response.json();
    },
    onSuccess: (auction) => {
      toast({
        title: 'Auction Created!',
        description: 'Your auction is now live and accepting bids.',
      });
      setLocation(`/auction/${auction.id}`);
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to Create Auction',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: InsertAuction) => {
    const endTime = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);
    createAuctionMutation.mutate({ ...data, imageUrl: selectedImage, endTime });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2" data-testid="heading-create">Create Auction</h1>
        <p className="text-muted-foreground">List your item and start receiving bids</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Item Details</CardTitle>
                  <CardDescription>Provide information about your item</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Vintage Rolex Watch" {...field} data-testid="input-title" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe your item in detail..."
                            rows={5}
                            {...field}
                            data-testid="textarea-description"
                          />
                        </FormControl>
                        <FormDescription>
                          Include condition, features, and any defects
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-category">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {categories.map((cat) => (
                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="condition"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Condition</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-condition">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {conditions.map((cond) => (
                                <SelectItem key={cond} value={cond}>{cond}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div>
                    <FormLabel>Select Image</FormLabel>
                    <div className="grid grid-cols-3 gap-3 mt-2">
                      {sampleImages.map((img, index) => (
                        <div
                          key={index}
                          className={`cursor-pointer rounded-md overflow-hidden border-2 hover-elevate ${
                            selectedImage === img.url ? 'border-primary' : 'border-transparent'
                          }`}
                          onClick={() => {
                            setSelectedImage(img.url);
                            form.setValue('imageUrl', img.url);
                          }}
                          data-testid={`image-option-${index}`}
                        >
                          <img src={img.url} alt={img.name} className="w-full aspect-square object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pricing & Duration</CardTitle>
                  <CardDescription>Set your starting price and auction length</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="startingPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Starting Price</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                              <Input 
                                type="number"
                                step="0.01"
                                min="0.01"
                                placeholder="10.00"
                                className="pl-7"
                                {...field}
                                data-testid="input-starting-price"
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="buyNowPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Buy Now Price (Optional)</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                              <Input 
                                type="number"
                                step="0.01"
                                min="0.01"
                                placeholder="50.00"
                                className="pl-7"
                                {...field}
                                data-testid="input-buynow-price"
                              />
                            </div>
                          </FormControl>
                          <FormDescription>
                            Allow instant purchase at this price
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div>
                    <FormLabel>Auction Duration</FormLabel>
                    <div className="grid grid-cols-4 gap-2 mt-2">
                      {durations.map((duration) => (
                        <Button
                          key={duration.days}
                          type="button"
                          variant={durationDays === duration.days ? 'default' : 'outline'}
                          onClick={() => setDurationDays(duration.days)}
                          data-testid={`button-duration-${duration.days}`}
                        >
                          {duration.label}
                        </Button>
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      Auction will end in {durationDays} days
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Button 
                type="submit" 
                size="lg" 
                className="w-full"
                disabled={createAuctionMutation.isPending}
                data-testid="button-submit"
              >
                {createAuctionMutation.isPending ? 'Creating...' : 'Create Auction'}
              </Button>
            </form>
          </Form>
        </div>

        <div className="lg:sticky lg:top-24 h-fit">
          <Card>
            <CardHeader>
              <CardTitle>Preview</CardTitle>
              <CardDescription>How your auction will appear</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="aspect-square bg-muted rounded-md overflow-hidden">
                <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" />
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-1">
                  {form.watch('title') || 'Your Item Title'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {form.watch('category')} • {form.watch('condition')}
                </p>
              </div>
              <div className="pt-2 border-t">
                <p className="text-sm text-muted-foreground">Starting at</p>
                <p className="text-2xl font-bold text-primary">
                  ${form.watch('startingPrice') || '0.00'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
