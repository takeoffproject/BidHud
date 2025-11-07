# Design Guidelines: Online Auction Marketplace

## Design Approach
**Reference-Based Design** drawing from modern auction platforms like StockX, Grailed, and eBay's recent redesigns. Focus on trust-building, visual product showcase, and urgency-driven UI patterns.

## Typography System
- **Primary Font:** Inter or Work Sans from Google Fonts for clean, modern readability
- **Hierarchy:**
  - Hero Headlines: 4xl-6xl, bold (600-700)
  - Section Headers: 2xl-3xl, semibold (600)
  - Card Titles: lg-xl, medium (500)
  - Auction Prices: xl-2xl, bold (700) with tabular numbers
  - Body Text: base, regular (400)
  - Countdown Timers: lg, medium (500), monospace font for numbers
  - Bid History: sm, regular (400)

## Layout System
**Spacing:** Use Tailwind units of 2, 4, 6, 8, 12, and 16 consistently throughout
- Container max-width: max-w-7xl
- Section padding: py-12 md:py-16
- Card padding: p-4 md:p-6
- Grid gaps: gap-4 md:gap-6

## Page Structure

### Homepage
**Hero Section (70vh):**
- Split layout: Left side with headline "Find Your Next Treasure" + search bar + category quick links, Right side with featured auction carousel showing 3-4 high-value items
- Search bar: Large, prominent with category dropdown and keyword input
- Quick stats bar below hero: "X Active Auctions | Y Items Sold Today | Z Happy Bidders"

**Active Auctions Grid:**
- 4-column grid (lg:grid-cols-4 md:grid-cols-2)
- Each card: Square product image, item title, current bid (large, bold), time remaining badge (urgent red for <1hr, yellow for <24hr), "Place Bid" CTA
- Sidebar filters: Categories, Price Range sliders, Ending Soon toggle, New Listings toggle

**Trending Categories Section:**
- 6-column grid showcasing popular categories with representative images and item counts

**How It Works Section:**
- 3-column layout with icons: "List Your Item" → "Receive Bids" → "Complete Sale"

### Item Detail Page
**Gallery + Bid Panel Split (60/40):**
- Left: Large image gallery with thumbnail navigation below
- Right sticky panel: Item title, current highest bid (prominent), bid history collapsible, bid input field + increment buttons (+$5, +$10, +$25), countdown timer (large), seller info card

**Item Details Tabs:**
- Full-width tabbed interface: Description | Shipping & Returns | Seller Profile | Bid Activity
- Description includes condition, specifications, story

**Similar Auctions Carousel:**
- Horizontal scroll of 6-8 related items

### Create Listing Page
**Progressive Form Layout:**
- Single column, max-w-2xl centered
- Sections: Photo Upload (drag-drop zone supporting 5-10 images), Item Details (title, category, condition), Pricing (starting bid, reserve price, buy-now option), Duration (3/5/7/10 day presets), Shipping Options
- Right sidebar: Preview card showing how listing will appear
- Sticky footer with "Save Draft" and "Publish Auction" buttons

## Component Library

### Auction Card
- 1:1 aspect ratio image
- Absolute positioned time badge (top-right)
- Gradient overlay at bottom for text readability
- Title, current bid, bid count
- Hover state: Slight scale (scale-105), shadow increase

### Countdown Timer
- Modular component showing days:hours:minutes:seconds
- Visual urgency: normal state, warning state (<24h), critical state (<1h)
- Use monospace font for number alignment

### Bid Input Panel
- Large bid amount display
- Input field with increment/decrement buttons
- "Place Bid" button (large, prominent)
- Minimum bid increment display
- Bid history expandable below

### Category Pills
- Rounded-full badges
- Click to filter
- Active state indication

### Seller Trust Badge
- Avatar, username, rating stars
- "Verified Seller" badge if applicable
- Quick stats: items sold, response time

## Navigation
**Header:**
- Logo left, centered search bar, right side: "Sell Item" CTA button, notifications bell, account avatar
- Sticky on scroll with shadow
- Mobile: Hamburger menu with slide-out drawer

**Footer:**
- 4-column layout: About (links), Categories (quick nav), Support (help, safety), Legal (terms, privacy)
- Newsletter signup with email input
- Trust badges: Secure payments, buyer protection

## Interactive States
- Loading skeleton screens for auction grid
- Real-time bid updates with subtle animation
- Optimistic UI: Show bid immediately with pending state
- Toast notifications for outbid alerts
- Confetti animation on winning bid

## Images
**Hero Section:** Curated collage of premium items - watches, sneakers, electronics, collectibles - professional photography with clean backgrounds

**Auction Cards:** High-quality product photos, 1200x1200px minimum, clean white or lifestyle backgrounds

**Category Headers:** Lifestyle imagery representing each category

**Trust Section:** Icons/illustrations for secure payment, shipping protection, customer support

**Seller Profiles:** Avatar placeholders with verified badges

Images are critical for marketplace trust and engagement - every auction listing must have compelling photography prominently displayed.