import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import Stripe from "stripe";
import { storage } from "./storage";
import { insertAuctionSchema, insertBidSchema, insertReviewSchema } from "@shared/schema";

// Initialize Stripe if keys are available
const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2024-12-18.acacia" })
  : null;

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server for real-time bid updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // Broadcast to all connected clients
  const broadcast = (data: any) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  };

  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');
    
    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  // ===== AUCTION ROUTES =====

  // Get all auctions
  app.get('/api/auctions', async (req, res) => {
    try {
      const auctions = await storage.getAllAuctions();
      
      // Update status for ended auctions
      const now = new Date();
      for (const auction of auctions) {
        if (auction.status === 'active' && new Date(auction.endTime) < now) {
          await storage.updateAuction(auction.id, { status: 'ended' });
        }
      }
      
      const updatedAuctions = await storage.getAllAuctions();
      res.json(updatedAuctions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get single auction
  app.get('/api/auctions/:id', async (req, res) => {
    try {
      const auction = await storage.getAuction(req.params.id);
      if (!auction) {
        return res.status(404).json({ message: 'Auction not found' });
      }

      // Update status if ended
      const now = new Date();
      if (auction.status === 'active' && new Date(auction.endTime) < now) {
        const updated = await storage.updateAuction(auction.id, { status: 'ended' });
        return res.json(updated);
      }

      res.json(auction);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create auction
  app.post('/api/auctions', async (req, res) => {
    try {
      const validatedData = insertAuctionSchema.parse(req.body);
      const auction = await storage.createAuction(validatedData);
      broadcast({ type: 'auction_created', auction });
      res.json(auction);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Get bids for an auction
  app.get('/api/auctions/:id/bids', async (req, res) => {
    try {
      const bids = await storage.getBidsByAuction(req.params.id);
      res.json(bids);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Place a bid
  app.post('/api/auctions/:id/bids', async (req, res) => {
    try {
      const auction = await storage.getAuction(req.params.id);
      if (!auction) {
        return res.status(404).json({ message: 'Auction not found' });
      }

      // Check if auction is active
      if (auction.status !== 'active' || new Date(auction.endTime) < new Date()) {
        return res.status(400).json({ message: 'Auction has ended' });
      }

      // Validate required fields
      if (!req.body.bidderId || !req.body.bidderName || !req.body.amount) {
        return res.status(400).json({ message: 'Missing required fields: bidderId, bidderName, amount' });
      }

      const bidAmount = parseFloat(req.body.amount);
      const currentPrice = parseFloat(auction.currentPrice);
      const minIncrement = 1.00; // Minimum bid increment

      // Validate bid amount - must be at least $1 higher than current price
      if (isNaN(bidAmount)) {
        return res.status(400).json({ message: 'Invalid bid amount' });
      }
      
      if (bidAmount < currentPrice + minIncrement) {
        return res.status(400).json({ 
          message: `Bid must be at least $${(currentPrice + minIncrement).toFixed(2)} (current price + $${minIncrement.toFixed(2)} minimum increment)` 
        });
      }

      // Check if buy now price is set and bid meets it
      if (auction.buyNowPrice && bidAmount >= parseFloat(auction.buyNowPrice)) {
        // Instant purchase - end auction immediately
        const validatedBid = insertBidSchema.parse({
          auctionId: req.params.id,
          bidderId: req.body.bidderId,
          bidderName: req.body.bidderName,
          amount: auction.buyNowPrice,
        });
        const bid = await storage.createBid(validatedBid);

        const updatedAuction = await storage.updateAuction(req.params.id, {
          currentPrice: auction.buyNowPrice,
          bidCount: parseInt(auction.bidCount.toString()) + 1,
          winnerId: req.body.bidderId,
          winnerName: req.body.bidderName,
          status: 'ended',
        });

        broadcast({
          type: 'auction_ended',
          auctionId: req.params.id,
          bid,
          auction: updatedAuction,
          buyNow: true,
        });

        return res.json({ bid, buyNow: true, auction: updatedAuction });
      }

      // Create regular bid
      const validatedBid = insertBidSchema.parse({
        auctionId: req.params.id,
        bidderId: req.body.bidderId,
        bidderName: req.body.bidderName,
        amount: req.body.amount,
      });
      const bid = await storage.createBid(validatedBid);

      // Update auction with new current price and bid count
      const updatedAuction = await storage.updateAuction(req.params.id, {
        currentPrice: req.body.amount,
        bidCount: parseInt(auction.bidCount.toString()) + 1,
        winnerId: req.body.bidderId,
        winnerName: req.body.bidderName,
      });

      // Broadcast bid update to all connected clients
      broadcast({
        type: 'new_bid',
        auctionId: req.params.id,
        bid,
        auction: updatedAuction,
      });

      res.json(bid);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Get all bids (for dashboard)
  app.get('/api/bids', async (req, res) => {
    try {
      const bids = await storage.getAllBids();
      res.json(bids);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== PAYMENT ROUTES =====

  // Create payment intent
  app.post('/api/auctions/:id/create-payment', async (req, res) => {
    try {
      const auction = await storage.getAuction(req.params.id);
      if (!auction) {
        return res.status(404).json({ message: 'Auction not found' });
      }

      // TODO: Add authentication - verify req.user.id === auction.winnerId
      // Without auth, this is a security vulnerability allowing anyone to create payment intents

      // Verify auction has ended
      if (auction.status !== 'ended') {
        return res.status(400).json({ message: 'Auction must be ended before payment can be processed' });
      }

      // Verify winner exists
      if (!auction.winnerId || !auction.winnerName) {
        return res.status(400).json({ message: 'No winner found for this auction. Bids may not have been placed.' });
      }

      if (!stripe) {
        return res.status(500).json({ message: 'Stripe not configured. Please contact support.' });
      }

      // Check if payment already exists
      const existingPayment = await storage.getPaymentByAuction(req.params.id);
      if (existingPayment && existingPayment.stripeClientSecret) {
        return res.json({ clientSecret: existingPayment.stripeClientSecret });
      }

      // Validate payment amount against latest bid to prevent manipulation
      const bids = await storage.getBidsByAuction(req.params.id);
      if (bids.length === 0) {
        return res.status(400).json({ message: 'No bids found for this auction' });
      }
      
      const highestBid = bids[0]; // Bids are sorted by createdAt DESC, so first is latest
      const expectedAmount = parseFloat(highestBid.amount);
      const auctionAmount = parseFloat(auction.currentPrice);
      
      // Verify amounts match (allow 0.01 difference for floating point)
      if (Math.abs(expectedAmount - auctionAmount) > 0.01) {
        console.error(`Payment amount mismatch: auction=${auctionAmount}, bid=${expectedAmount}`);
        return res.status(400).json({ message: 'Payment amount verification failed. Please contact support.' });
      }

      // Create Stripe payment intent
      const amount = Math.round(expectedAmount * 100); // Convert to cents
      
      if (amount <= 0) {
        return res.status(400).json({ message: 'Invalid payment amount' });
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: 'usd',
        automatic_payment_methods: { enabled: true },
        metadata: {
          auctionId: auction.id,
          auctionTitle: auction.title,
          winnerId: auction.winnerId,
          winnerName: auction.winnerName,
        },
      });

      // Store payment record
      const payment = await storage.createPayment({
        auctionId: auction.id,
        buyerId: auction.winnerId,
        sellerId: auction.sellerId,
        amount: auction.currentPrice,
        status: 'pending',
        stripePaymentIntentId: paymentIntent.id,
        stripeClientSecret: paymentIntent.client_secret!,
      });

      res.json({ clientSecret: payment.stripeClientSecret });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== SHIPPING ROUTES =====

  // Get shipment for auction
  app.get('/api/auctions/:id/shipment', async (req, res) => {
    try {
      const shipment = await storage.getShipmentByAuction(req.params.id);
      res.json(shipment || null);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Mark item as shipped
  app.post('/api/auctions/:id/ship', async (req, res) => {
    try {
      const auction = await storage.getAuction(req.params.id);
      if (!auction) {
        return res.status(404).json({ message: 'Auction not found' });
      }

      // TODO: Add authentication - verify req.user.id === auction.sellerId
      // Without auth, this is a security vulnerability allowing anyone to ship any auction

      // Validate required fields
      if (!req.body.trackingNumber || !req.body.carrier) {
        return res.status(400).json({ message: 'Missing required fields: trackingNumber, carrier' });
      }

      // Validate tracking number format (alphanumeric, 8-50 chars)
      const trackingNumber = req.body.trackingNumber.trim();
      if (!/^[A-Za-z0-9]{8,50}$/.test(trackingNumber)) {
        return res.status(400).json({ message: 'Invalid tracking number format. Must be 8-50 alphanumeric characters.' });
      }

      // Validate carrier
      const validCarriers = ['UPS', 'USPS', 'FedEx', 'DHL', 'Other'];
      const carrier = req.body.carrier;
      if (!validCarriers.includes(carrier)) {
        return res.status(400).json({ message: `Invalid carrier. Must be one of: ${validCarriers.join(', ')}` });
      }

      // If "Other" carrier, require custom carrier name
      let carrierName = carrier;
      if (carrier === 'Other') {
        if (!req.body.customCarrier || req.body.customCarrier.trim().length < 2) {
          return res.status(400).json({ message: 'Custom carrier name required when selecting "Other"' });
        }
        carrierName = req.body.customCarrier.trim();
      }

      // Verify winner exists
      if (!auction.winnerId) {
        return res.status(400).json({ message: 'No winner found for this auction' });
      }

      const existingShipment = await storage.getShipmentByAuction(req.params.id);
      
      if (existingShipment) {
        const updated = await storage.updateShipment(existingShipment.id, {
          trackingNumber,
          carrier: carrierName,
          status: 'shipped',
          shippedAt: new Date(),
        });
        broadcast({ type: 'item_shipped', auctionId: req.params.id, shipment: updated });
        return res.json(updated);
      }

      const shipment = await storage.createShipment({
        auctionId: req.params.id,
        sellerId: auction.sellerId,
        buyerId: auction.winnerId,
        trackingNumber,
        carrier: carrierName,
        status: 'shipped',
      });

      await storage.updateShipment(shipment.id, {
        shippedAt: new Date(),
      });

      const updated = await storage.getShipmentByAuction(req.params.id);
      broadcast({ type: 'item_shipped', auctionId: req.params.id, shipment: updated });
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Confirm delivery
  app.post('/api/auctions/:id/confirm-delivery', async (req, res) => {
    try {
      const auction = await storage.getAuction(req.params.id);
      if (!auction) {
        return res.status(404).json({ message: 'Auction not found' });
      }

      // TODO: Add authentication - verify req.user.id === auction.winnerId
      // Without auth, this is a security vulnerability allowing anyone to confirm delivery

      const shipment = await storage.getShipmentByAuction(req.params.id);
      if (!shipment) {
        return res.status(404).json({ message: 'Shipment not found' });
      }

      // Verify shipment has been marked as shipped
      if (shipment.status !== 'shipped') {
        return res.status(400).json({ message: 'Item must be shipped before delivery can be confirmed' });
      }

      const updated = await storage.updateShipment(shipment.id, {
        status: 'confirmed',
        confirmedAt: new Date(),
      });

      // Update auction status to completed
      await storage.updateAuction(req.params.id, { status: 'completed' });

      // Update payment status
      const payment = await storage.getPaymentByAuction(req.params.id);
      if (payment) {
        await storage.updatePayment(payment.id, {
          status: 'completed',
          completedAt: new Date(),
        });
      }

      broadcast({ type: 'delivery_confirmed', auctionId: req.params.id });
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ===== REVIEW ROUTES =====

  // Get reviews for auction
  app.get('/api/auctions/:id/reviews', async (req, res) => {
    try {
      const reviews = await storage.getReviewsByAuction(req.params.id);
      res.json(reviews);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create review
  app.post('/api/auctions/:id/reviews', async (req, res) => {
    try {
      const validatedReview = insertReviewSchema.parse({
        auctionId: req.params.id,
        reviewerId: req.body.reviewerId,
        reviewerName: req.body.reviewerName,
        revieweeId: req.body.revieweeId,
        revieweeName: req.body.revieweeName,
        rating: req.body.rating,
        comment: req.body.comment,
      });

      const review = await storage.createReview(validatedReview);
      broadcast({ type: 'review_created', auctionId: req.params.id, review });
      res.json(review);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  return httpServer;
}
