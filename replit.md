# BidHub - Online Auction Marketplace

## Project Overview
BidHub is a comprehensive online auction marketplace platform that enables users to create auctions, place bids in real-time, complete secure payments, manage shipping, and leave reviews. The platform provides a complete end-to-end auction experience with buyer protection and seller management tools.

## Architecture

### Frontend (React + TypeScript)
- **Framework**: React 18 with TypeScript, Vite build tool
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state
- **Forms**: React Hook Form with Zod validation
- **UI Components**: Shadcn UI components with Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens
- **Real-time**: WebSocket connection for live bid updates

### Backend (Node.js + Express)
- **Runtime**: Node.js with Express server
- **Database**: PostgreSQL with Drizzle ORM
- **Real-time**: WebSocket server for bid notifications
- **Payments**: Stripe integration for secure transactions
- **Validation**: Zod schemas for request validation

## Features Implemented

### MVP Features (Phase 1 - Frontend Complete)
✅ **Auction Browsing**
- Grid view of active auctions with images
- Search and filter by category
- Sort by ending soon, price, newly listed
- Real-time countdown timers with urgency indicators

✅ **Auction Details**
- High-quality product images
- Comprehensive item descriptions
- Live bid panel with bid history
- Quick bid buttons and custom bid input
- Seller information and reviews

✅ **Create Auction**
- Multi-step form with validation
- Category and condition selection
- Starting price and buy-now price options
- Duration selection (3, 5, 7, 10 days)
- Real-time preview of auction listing

✅ **Bidding System**
- Quick bid increments (+$5, +$10, +$25)
- Custom bid input with validation
- Real-time bid updates via WebSocket
- Bid history display
- Winning bid indicators

✅ **Dashboard**
- My Auctions tab (seller view)
- My Bids tab (active bids)
- Won Items tab (buyer view)
- Statistics overview (active auctions, bids, won items)

✅ **Payment Integration**
- Stripe Elements integration
- Secure checkout flow
- Order summary with item details
- Buyer protection guarantee
- Payment confirmation

✅ **Shipping Workflow**
- Seller marks items as shipped
- Tracking number and carrier information
- Buyer confirms delivery
- Payment release upon confirmation

✅ **Review System**
- 5-star rating system
- Written reviews from buyers and sellers
- Review display on auction pages

### Backend Implementation (✅ Complete)
✅ **PostgreSQL Database**
- Full schema with auctions, bids, payments, shipments, reviews
- Drizzle ORM with type-safe queries
- Neon serverless configuration with WebSocket support

✅ **API Endpoints**
- Auction CRUD (create, read, update status)
- Bid placement with validation and winner tracking
- Payment creation with Stripe integration
- Shipping workflow (mark shipped, confirm delivery)
- Review system

✅ **Real-time Features**
- WebSocket server for live bid updates
- Broadcast system for auction events
- Instant buy-now support

✅ **Business Logic**
- Minimum bid increment validation ($1.00)
- Buy-now instant purchase
- Auction status auto-update on expiration
- Winner existence validation
- Payment and shipment validation

### Features in Progress
🔨 **Integration & Testing** (Task 3)
- Connect frontend to backend
- End-to-end testing
- Error handling and loading states

## Database Schema

### Tables
- **auctions**: Auction listings with seller info, pricing, status, winner
- **bids**: Bid records with bidder, amount, timestamp
- **payments**: Payment transactions with Stripe integration
- **shipments**: Shipping information and tracking
- **reviews**: User reviews and ratings

## Tech Stack

### Dependencies
- **Frontend**: React, TypeScript, Wouter, TanStack Query, React Hook Form, Zod
- **UI**: Shadcn UI, Radix UI, Tailwind CSS, Lucide Icons
- **Backend**: Express, Drizzle ORM, PostgreSQL, WebSocket (ws)
- **Payments**: Stripe, @stripe/stripe-js, @stripe/react-stripe-js
- **Build**: Vite, TypeScript

## User Flow

1. **Buyer Journey**
   - Browse auctions → View auction details → Place bids → Win auction → Pay via Stripe → Confirm delivery → Leave review

2. **Seller Journey**
   - Create auction → Monitor bids → Auction ends → Ship item → Receive payment → Get reviewed

## Current Status

**Task 1: Schema & Frontend** ✅ COMPLETE
- All data models defined with PostgreSQL schemas
- All React components built with production-quality code
- All pages implemented (Home, Auction Detail, Create, Dashboard, Checkout)
- Design guidelines followed religiously
- SEO meta tags configured
- Responsive design across all breakpoints

**Task 2: Backend** ✅ COMPLETE
- PostgreSQL database set up with all tables
- All API endpoints implemented with validation
- WebSocket server configured for real-time updates
- Stripe payment integration complete
- Business logic: bid validation, buy-now, winner tracking
- Sample auction data loaded for testing

**Task 3: Integration & Testing** 🔨 IN PROGRESS
- Connect frontend to backend
- Test all user journeys
- Final polish and optimization

## Environment Variables Required

### Stripe (Required for payments)
- `VITE_STRIPE_PUBLIC_KEY`: Stripe publishable key (starts with pk_)
- `STRIPE_SECRET_KEY`: Stripe secret key (starts with sk_)

### Database (Auto-configured by Replit)
- `DATABASE_URL`: PostgreSQL connection string

## Development

The application runs on a single port (5000) with:
- Frontend: Vite dev server
- Backend: Express API server
- WebSocket: Real-time bid updates

All workflows auto-restart on file changes.
