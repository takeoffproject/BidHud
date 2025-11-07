import { drizzle } from 'drizzle-orm/neon-serverless';
import { Pool, neonConfig } from '@neondatabase/serverless';
import { eq, and, desc } from 'drizzle-orm';
import WebSocket from 'ws';
import {
  auctions,
  bids,
  payments,
  shipments,
  reviews,
  type Auction,
  type Bid,
  type Payment,
  type Shipment,
  type Review,
  type InsertAuction,
  type InsertBid,
  type InsertPayment,
  type InsertShipment,
  type InsertReview,
} from '@shared/schema';

// Configure Neon to use ws WebSocket implementation
neonConfig.webSocketConstructor = WebSocket;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

export interface IStorage {
  // Auctions
  createAuction(auction: InsertAuction): Promise<Auction>;
  getAuction(id: string): Promise<Auction | undefined>;
  getAllAuctions(): Promise<Auction[]>;
  updateAuction(id: string, updates: Partial<Auction>): Promise<Auction | undefined>;
  
  // Bids
  createBid(bid: InsertBid): Promise<Bid>;
  getBidsByAuction(auctionId: string): Promise<Bid[]>;
  getAllBids(): Promise<Bid[]>;
  
  // Payments
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPaymentByAuction(auctionId: string): Promise<Payment | undefined>;
  updatePayment(id: string, updates: Partial<Payment>): Promise<Payment | undefined>;
  
  // Shipments
  createShipment(shipment: InsertShipment): Promise<Shipment>;
  getShipmentByAuction(auctionId: string): Promise<Shipment | undefined>;
  updateShipment(id: string, updates: Partial<Shipment>): Promise<Shipment | undefined>;
  
  // Reviews
  createReview(review: InsertReview): Promise<Review>;
  getReviewsByAuction(auctionId: string): Promise<Review[]>;
}

export class PostgresStorage implements IStorage {
  // Auctions
  async createAuction(auction: InsertAuction): Promise<Auction> {
    const [created] = await db.insert(auctions).values({
      ...auction,
      currentPrice: auction.startingPrice,
    }).returning();
    return created;
  }

  async getAuction(id: string): Promise<Auction | undefined> {
    const [auction] = await db.select().from(auctions).where(eq(auctions.id, id));
    return auction;
  }

  async getAllAuctions(): Promise<Auction[]> {
    return await db.select().from(auctions).orderBy(desc(auctions.createdAt));
  }

  async updateAuction(id: string, updates: Partial<Auction>): Promise<Auction | undefined> {
    const [updated] = await db.update(auctions)
      .set(updates)
      .where(eq(auctions.id, id))
      .returning();
    return updated;
  }

  // Bids
  async createBid(bid: InsertBid): Promise<Bid> {
    const [created] = await db.insert(bids).values(bid).returning();
    return created;
  }

  async getBidsByAuction(auctionId: string): Promise<Bid[]> {
    return await db.select().from(bids)
      .where(eq(bids.auctionId, auctionId))
      .orderBy(desc(bids.createdAt));
  }

  async getAllBids(): Promise<Bid[]> {
    return await db.select().from(bids).orderBy(desc(bids.createdAt));
  }

  // Payments
  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [created] = await db.insert(payments).values(payment).returning();
    return created;
  }

  async getPaymentByAuction(auctionId: string): Promise<Payment | undefined> {
    const [payment] = await db.select().from(payments)
      .where(eq(payments.auctionId, auctionId));
    return payment;
  }

  async updatePayment(id: string, updates: Partial<Payment>): Promise<Payment | undefined> {
    const [updated] = await db.update(payments)
      .set(updates)
      .where(eq(payments.id, id))
      .returning();
    return updated;
  }

  // Shipments
  async createShipment(shipment: InsertShipment): Promise<Shipment> {
    const [created] = await db.insert(shipments).values(shipment).returning();
    return created;
  }

  async getShipmentByAuction(auctionId: string): Promise<Shipment | undefined> {
    const [shipment] = await db.select().from(shipments)
      .where(eq(shipments.auctionId, auctionId));
    return shipment;
  }

  async updateShipment(id: string, updates: Partial<Shipment>): Promise<Shipment | undefined> {
    const [updated] = await db.update(shipments)
      .set(updates)
      .where(eq(shipments.id, id))
      .returning();
    return updated;
  }

  // Reviews
  async createReview(review: InsertReview): Promise<Review> {
    const [created] = await db.insert(reviews).values(review).returning();
    return created;
  }

  async getReviewsByAuction(auctionId: string): Promise<Review[]> {
    return await db.select().from(reviews)
      .where(eq(reviews.auctionId, auctionId))
      .orderBy(desc(reviews.createdAt));
  }
}

export const storage = new PostgresStorage();
