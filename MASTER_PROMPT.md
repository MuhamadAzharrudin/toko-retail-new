MASTER PROJECT PROMPT

RETAILFLOW
POS & RETAIL MANAGEMENT SAAS

---

1. PROJECT OVERVIEW

Build a modern, production-oriented, multi-tenant SaaS Point of Sale (POS) and Retail Management System named RetailFlow.

RetailFlow is a web-based business management platform designed for different types of businesses, from small traditional shops, grocery stores, and local businesses to modern retail companies operating multiple stores, branches, warehouses, employees, and POS terminals.

The application must support two primary business types:

1. STORE
2. RETAIL

Both business types operate within the same application, codebase, authentication system, database architecture, and platform.

However, their dashboard, navigation, business configuration, available features, operational complexity, and user experience should adapt according to the business type selected during registration.

This is not merely a CRUD application.

Build it as a complete, modular, scalable, multi-tenant SaaS platform with real operational workflows, a professional UI, strict data isolation, role-based permissions, and a maintainable architecture.

---

2. CORE BUSINESS CONCEPT

RetailFlow is a single platform serving multiple business owners.

Each registered user can create or join a business workspace.

A business workspace has:

- Business profile
- Business type
- Business category
- Business settings
- Users and employees
- Roles and permissions
- Products
- Categories
- Inventory
- Suppliers
- Customers
- Transactions
- Sales
- Purchases
- Financial records
- Reports

Business Type:

STORE
RETAIL

The selected business type determines the initial configuration and recommended modules.

Do not create separate applications for Store and Retail.

Use a shared application architecture with modular features.

---

3. BUSINESS TYPE CONFIGURATION

A. STORE

Store mode is designed for:

- Grocery stores
- Traditional shops
- Small businesses
- Convenience stores
- Clothing stores
- Cosmetics stores
- General merchandise stores
- UMKM

Store mode should prioritize:

- Simplicity
- Fast transactions
- Easy product management
- Simple stock control
- Easy purchase recording
- Basic financial management
- Simple reports
- Minimal onboarding complexity

Store users should not be overwhelmed with advanced enterprise features.

Default modules:

- Dashboard
- POS
- Products
- Categories
- Inventory
- Purchases
- Suppliers
- Sales
- Customers
- Expenses
- Reports
- Settings

Default operational configuration:

- One business
- One primary store
- One primary warehouse
- Simple employee management
- Basic inventory management
- Basic sales reporting

Advanced features may be activated when needed.

---

B. RETAIL

Retail mode is designed for:

- Modern retail businesses
- Supermarkets
- Multi-branch stores
- Retail chains
- Franchise businesses
- Large fashion stores
- Electronics retailers
- Businesses with multiple warehouses

Retail mode should support:

- Multi-store management
- Multi-branch management
- Multi-warehouse inventory
- Stock transfers
- Advanced purchasing
- Purchase orders
- Receiving management
- Employee management
- Cashier management
- Shift management
- Role-based access control
- Customer loyalty
- Membership
- Promotions
- Discounts
- Advanced analytics
- Business performance monitoring
- Branch comparisons

Default modules:

- Dashboard
- POS
- Products
- Categories
- Product Variants
- Inventory
- Warehouses
- Stock Transfers
- Purchasing
- Purchase Orders
- Suppliers
- Receiving
- Sales
- Customers
- Loyalty
- Employees
- Roles & Permissions
- Stores & Branches
- Finance
- Expenses
- Reports & Analytics
- Promotions
- Settings

Retail mode should be designed for growth and operational complexity.

---

4. USER REGISTRATION AND BUSINESS ONBOARDING

Implement a complete registration and onboarding process.

Step 1
Landing Page

Create a professional SaaS landing page.

Sections:

- Hero section
- Product introduction
- Features
- Store solution
- Retail solution
- Benefits
- Pricing
- FAQ
- Footer

CTA buttons:

- Start Free
- Get Started
- Login

Design must be modern, premium, clean, and trustworthy.

---

Step 2
Registration

Registration fields:

- Full name
- Email
- Phone number
- Password
- Confirm password

Implement:

- Email validation
- Password validation
- Password hashing
- Duplicate email prevention
- Secure authentication
- Registration error handling

---

Step 3
Business Type Selection

After registration, direct the user to the Business Setup Wizard.

Ask:

"What type of business are you managing?"

Display two large selection cards.

STORE

Subtitle:

"Simple and practical business management for everyday stores."

Features preview:

- Fast cashier
- Product management
- Inventory
- Sales tracking
- Basic reporting

CTA:

"Choose Store"

RETAIL

Subtitle:

"Complete management for growing retail businesses."

Features preview:

- Advanced POS
- Multi-branch
- Multi-warehouse
- Employee management
- Business analytics
- Stock transfer

CTA:

"Choose Retail"

The selected type should be stored in the business configuration.

---

Step 4
Business Profile

Ask for:

- Business name
- Business logo
- Business category
- Business description
- Phone number
- Email
- Address
- City
- Province
- Postal code
- Currency
- Timezone

Business categories should be configurable.

Examples:

- Grocery
- Fashion
- Electronics
- Cosmetics
- Food & Beverage
- Pharmacy
- General Retail
- Hardware
- Other

---

Step 5
Operational Setup

STORE

Configure:

- Store name
- Main warehouse
- Cashier
- Payment methods
- Tax settings
- Receipt settings
- Opening balance

RETAIL

Configure:

- Retail business name
- Main branch
- Branch structure
- Warehouse structure
- Employee setup
- POS terminals
- Payment methods
- Tax settings
- Receipt settings
- Inventory configuration

---

Step 6
Onboarding Completion

Display a progress checklist:

- Account created
- Business profile completed
- Store configured
- Product added
- Cashier configured
- Payment method configured

CTA:

"Go to Dashboard"

---

5. MULTI-TENANT ARCHITECTURE

The application must support multiple independent businesses.

Architecture:

USER
%%
BUSINESS MEMBERSHIP
%%
BUSINESS
%%
BRANCHES
%%
WAREHOUSES
%%
EMPLOYEES
%%
PRODUCTS
%%
CATEGORIES
%%
SUPPLIERS
%%
CUSTOMERS
%%
INVENTORY
%%
SALES
%%
PURCHASES
%%
EXPENSES
%%
REPORTS
%%
SETTINGS

Every business must have its own data.

Implement strict tenant isolation.

A user must never be able to access another business's:

- Products
- Customers
- Suppliers
- Transactions
- Employees
- Inventory
- Warehouses
- Reports
- Financial records

Every business-related database record must be associated with a businessId.

Use business membership to determine the user's access to a business.

Never rely solely on frontend filtering to protect tenant data.

Tenant authorization must be enforced on the server side.

---

6. TECHNOLOGY STACK

Use the following technology stack.

Frontend

- Next.js
- App Router
- TypeScript
- React
- Tailwind CSS
- shadcn/ui
- Lucide Icons

Backend

- Next.js Server Actions and/or API Routes
- Server-side business logic
- Zod validation

Database

- PostgreSQL

ORM

- Prisma ORM

Authentication

Use a secure authentication architecture.

Support:

- Email and password
- Secure session
- Logout
- Password reset
- Protected routes
- Business membership
- Role-based permissions

Use a mature authentication solution compatible with the current Next.js architecture.

Charts

Use:

- Recharts

Forms

Use:

- React Hook Form
- Zod

File Storage

Use an abstraction for storing:

- Product images
- Business logos
- Customer documents
- Transaction attachments

Storage should be replaceable between local storage and object storage.

Development

Use:

- pnpm
- ESLint
- Prettier
- Docker
- Docker Compose

---

7. UI/UX DESIGN SYSTEM

The application must look like a premium modern SaaS platform.

Do not create a generic admin template.

Design references:

- Linear
- Stripe Dashboard
- Shopify Admin
- Vercel Dashboard
- Modern ERP systems

Design Characteristics

- Clean
- Minimal
- Premium
- Professional
- Modern
- Consistent
- Responsive
- Highly readable

Color Palette

Primary:

Purple / Violet

Suggested:

- Primary: #6D28D9
- Primary Dark: #4C1D95
- Primary Light: #EDE9FE
- Accent: #8B5CF6

Neutral:

- Background: #F8FAFC
- Surface: #FFFFFF
- Border: #E5E7EB
- Text: #111827
- Muted: #64748B

Success:

- Green

Warning:

- Amber

Error:

- Red

Use colors consistently.

Do not overuse gradients.

Gradients should only be used in limited accent areas.

---

8. APPLICATION LAYOUT

Create a consistent application layout.

Sidebar

Include:

- Business logo
- Business name
- Business type
- Business selector
- Navigation
- Subscription information
- User profile

Sidebar must support:

- Collapsed mode
- Expanded mode
- Responsive mobile navigation

Header

Include:

- Global search
- Command search
- Notification center
- Business selector
- User profile
- Help menu

Main Content

Include:

- Page title
- Breadcrumb
- Description
- Action buttons
- Filters
- Tables
- Cards
- Charts

Use consistent spacing.

Avoid overcrowded interfaces.

---

9. STORE DASHBOARD

The Store Dashboard must prioritize simple operations.

Business example:

Toko Anjani

Dashboard components:

KPI Cards

- Total Sales Today
- Total Transactions
- Products Sold
- Gross Profit
- Low Stock Products

Sales Chart

Display:

- Daily sales
- Transaction count
- Sales trend

Period filters:

- Today
- 7 Days
- 30 Days
- This Month
- Custom Range

Top Selling Products

Display:

- Product name
- Product image
- Quantity sold
- Revenue

Recent Transactions

Display:

- Transaction number
- Date
- Cashier
- Total
- Payment method
- Status

Quick Actions

- Open POS
- Add Product
- Receive Stock
- Add Expense
- View Reports

The Store dashboard must be simple and actionable.

---

10. RETAIL DASHBOARD

The Retail Dashboard must focus on business performance.

Business example:

Anjani Retail Group

KPI Cards

- Total Sales
- Total Transactions
- Gross Profit
- Total Inventory Value
- Active Branches
- Low Stock Products

Sales Analytics

Display:

- Sales trend
- Revenue trend
- Profit trend
- Transaction trend

Branch Performance

Display:

- Branch name
- Sales
- Transaction count
- Performance percentage
- Branch comparison

Product Analytics

Display:

- Best-selling products
- Slow-moving products
- Stock levels
- Product profitability

Inventory Analytics

Display:

- Inventory value
- Stock alerts
- Stock movement
- Overstock
- Out-of-stock

Recent Activity

Display:

- Sales
- Stock receiving
- Transfers
- Purchases
- Employee activities

Quick Actions

- Open POS
- Add Product
- Create Purchase Order
- Transfer Stock
- Add Branch
- View Analytics

---

11. POS MODULE

The POS is the most important operational module.

Design it for speed and efficiency.

POS Layout

Use a full-screen cashier interface.

Layout:

LEFT / CENTER:

- Search products
- Barcode input
- Category filter
- Product grid
- Product images
- Product names
- Prices
- Stock indicators

RIGHT:

- Shopping cart
- Selected products
- Quantity controls
- Discount
- Subtotal
- Tax
- Total
- Customer selection

Product Search

Support:

- Product name
- SKU
- Barcode

Search must be fast.

Implement keyboard shortcuts.

Examples:

- F2 Search
- F4 Customer
- F8 Discount
- F9 Hold Transaction
- F10 Payment

Shortcuts should be configurable.

Cart

Support:

- Add product
- Remove product
- Increase quantity
- Decrease quantity
- Edit quantity
- Product price override, if permission allows
- Discount per item
- Discount per transaction
- Notes
- Customer
- Hold transaction

Prevent sales beyond available stock unless the business allows negative inventory.

---

12. PAYMENT SYSTEM

Support multiple payment methods.

- Cash
- QRIS
- Bank Transfer
- Debit Card
- Credit Card
- E-wallet
- Other

Payment workflow:

1. Open cart
2. Select customer
3. Review products
4. Apply discounts
5. Calculate taxes
6. Select payment method
7. Enter payment amount
8. Calculate change
9. Complete transaction
10. Update inventory
11. Generate receipt
12. Save transaction

For cash:

- Enter received amount
- Calculate change

For QRIS:

- Display QR payment reference
- Record payment status

Do not claim QRIS payment is verified without payment gateway integration.

---

13. TRANSACTION MANAGEMENT

Create complete sales transaction management.

Transaction statuses:

- Draft
- Pending
- Paid
- Partially Paid
- Cancelled
- Refunded

Transaction data:

- Transaction number
- Business
- Branch
- Warehouse
- Cashier
- Customer
- Items
- Subtotal
- Discount
- Tax
- Total
- Paid amount
- Change
- Payment method
- Status
- Date

Transaction number format:

TRX-YYYYMMDD-XXXXX

Example:

TRX-20261122-00001

Implement:

- Transaction detail
- Transaction history
- Receipt
- Print receipt
- Refund
- Return
- Transaction cancellation
- Audit history

Cancelled transactions must not silently erase financial records.

---

14. PRODUCT MANAGEMENT

Products must support flexible retail operations.

Product fields:

- Product name
- SKU
- Barcode
- Category
- Brand
- Description
- Image
- Purchase price
- Selling price
- Wholesale price
- Unit
- Stock
- Minimum stock
- Maximum stock
- Product status
- Tax configuration

Product types:

- Simple Product
- Product with Variants

Variants may include:

- Size
- Color
- Material
- Packaging

Examples:

Fashion:

- Shirt
- Size S, M, L, XL
- Colors: Black, White, Blue

Grocery:

- Rice
- 5 kg
- 10 kg
- 25 kg

Electronics:

- Phone
- Storage capacity
- Color

Implement:

- Product creation
- Product editing
- Product deletion with safeguards
- Product archive
- Bulk import
- Bulk export
- Barcode generation
- Barcode printing
- Product image upload
- Product duplication

---

15. CATEGORY MANAGEMENT

Features:

- Create category
- Edit category
- Delete category
- Parent category
- Subcategory
- Category image
- Category description

Example:

Food
%%
Rice
%%
Instant Noodles
%%
Snacks
%%
Cooking Ingredients

Beverages
%%
Water
%%
Coffee
%%
Tea
%%
Soft Drinks

---

16. INVENTORY MANAGEMENT

Inventory must be accurate.

Features:

- Stock overview
- Stock movement
- Stock adjustment
- Stock opname
- Stock alerts
- Stock history
- Inventory valuation
- Low-stock notifications
- Out-of-stock alerts

Stock movements:

- Purchase receiving
- Sales
- Returns
- Stock adjustment
- Transfer
- Damaged goods
- Expired goods

Every stock movement must create an inventory movement record.

Never update stock without recording the corresponding inventory movement.

---

17. WAREHOUSE MANAGEMENT

STORE:

Default:

- Main Warehouse

RETAIL:

Support:

- Multiple warehouses
- Warehouse locations
- Warehouse manager
- Branch warehouse
- Central warehouse

Warehouse features:

- Warehouse overview
- Inventory by warehouse
- Stock movement
- Stock receiving
- Stock adjustment
- Stock transfer

---

18. STOCK TRANSFER

Retail users can transfer inventory between warehouses.

Transfer workflow:

1. Select source warehouse
2. Select destination warehouse
3. Select products
4. Enter quantities
5. Submit transfer
6. Source warehouse approves
7. Stock is deducted
8. Transfer is shipped
9. Destination warehouse receives
10. Stock is added
11. Transfer is completed

Transfer statuses:

- Draft
- Pending Approval
- Approved
- In Transit
- Partially Received
- Received
- Cancelled

Maintain transfer audit logs.

---

19. PURCHASING

Create a complete purchasing system.

Modules:

- Supplier
- Purchase Order
- Purchase
- Receiving
- Purchase history

Purchase workflow:

1. Create purchase order
2. Select supplier
3. Select warehouse
4. Add products
5. Enter quantities
6. Enter prices
7. Calculate subtotal
8. Calculate tax
9. Submit
10. Receive goods
11. Update inventory
12. Record supplier payable

Purchase statuses:

- Draft
- Ordered
- Partially Received
- Received
- Cancelled

---

20. SUPPLIER MANAGEMENT

Supplier fields:

- Supplier name
- Company name
- Phone
- Email
- Address
- Tax number
- Notes
- Status

Features:

- Supplier list
- Supplier detail
- Purchase history
- Outstanding balance
- Supplier payment

---

21. CUSTOMER MANAGEMENT

Customer fields:

- Customer name
- Phone
- Email
- Address
- Customer code
- Birthday
- Membership
- Loyalty points

Features:

- Customer history
- Customer transactions
- Total spending
- Loyalty points
- Customer segmentation

Retail mode may include:

- Loyalty program
- Rewards
- Membership tiers
- Customer discounts

---

22. EMPLOYEE MANAGEMENT

Employees:

- Employee profile
- Employee ID
- Name
- Email
- Phone
- Branch
- Position
- Role
- Status

Roles:

- Owner
- Business Administrator
- Store Manager
- Supervisor
- Cashier
- Warehouse Staff
- Purchasing Staff
- Finance Staff

Implement role-based access control.

Users must only access permitted resources.

---

23. CASHIER SHIFT MANAGEMENT

Retail mode should support cashier shifts.

Shift workflow:

1. Cashier opens shift
2. Enter opening cash
3. Record sales
4. Record cash expenses
5. Record cash withdrawals
6. Close shift
7. Count cash
8. Calculate expected cash
9. Calculate difference
10. Generate shift report

Shift statuses:

- Open
- Closed

---

24. FINANCIAL MANAGEMENT

Create a basic finance module.

Features:

- Income
- Expenses
- Cash management
- Cash flow
- Daily financial summary

Expense categories:

- Rent
- Utilities
- Salaries
- Transportation
- Supplies
- Marketing
- Other

Do not falsely equate revenue with profit.

Profit calculations must account for product cost and appropriate expenses.

---

25. REPORTS

STORE REPORTS:

- Daily sales
- Weekly sales
- Monthly sales
- Sales by product
- Sales by category
- Transactions
- Profit estimate
- Inventory
- Stock movement
- Low stock

RETAIL REPORTS:

All Store reports plus:

- Branch performance
- Warehouse performance
- Product margin
- Inventory valuation
- Purchasing
- Supplier performance
- Cashier performance
- Employee performance
- Customer analysis
- Sales trends
- Profit analytics
- Slow-moving inventory
- Fast-moving inventory

Allow:

- Date filters
- Branch filters
- Warehouse filters
- Product filters
- Category filters
- Export CSV
- Export Excel
- Print

---

26. PROMOTIONS AND DISCOUNTS

Support:

- Percentage discount
- Fixed discount
- Product discount
- Category discount
- Transaction discount
- Buy X Get Y
- Promotion period
- Minimum purchase
- Coupon codes

Discounts must have permissions and audit logs.

---

27. NOTIFICATIONS

Implement notifications for:

- Low stock
- Out of stock
- Purchase receiving
- Pending approval
- Stock transfer
- Sales activity
- Cashier shift
- Business updates

Notification center:

- Unread count
- Mark as read
- Mark all as read
- Notification detail

---

28. SETTINGS

Business settings:

- Business profile
- Logo
- Business type
- Business category
- Address
- Currency
- Timezone

POS settings:

- Receipt
- Tax
- Payment methods
- Barcode
- Shortcuts

Inventory settings:

- Stock alerts
- Negative stock
- Stock valuation

Users:

- User management
- Roles
- Permissions

Branches:

- Branch settings
- Warehouses

Subscription:

- Current plan
- Billing
- Upgrade
- Usage

---

29. SUBSCRIPTION SYSTEM

RetailFlow must be designed as a SaaS platform.

Prepare subscription architecture.

Plans:

FREE
STARTER
PRO
BUSINESS
ENTERPRISE

Potential restrictions:

- Number of products
- Number of users
- Number of branches
- Number of warehouses
- Reports
- Advanced analytics
- Loyalty program
- API access

Do not hardcode plan restrictions into frontend components.

Create a server-side subscription and feature entitlement system.

Subscription must be designed to support future billing integrations.

---

30. FEATURE FLAGS

Use feature-based configuration.

Examples:

- MULTI_BRANCH
- MULTI_WAREHOUSE
- LOYALTY
- ADVANCED_ANALYTICS
- STOCK_TRANSFER
- PURCHASE_ORDER
- EMPLOYEE_MANAGEMENT
- SHIFT_MANAGEMENT
- PROMOTION
- CUSTOMER_MEMBERSHIP

Business type determines default feature configuration.

Subscription determines feature availability.

Permissions determine user access.

The effective feature availability should consider:

Business configuration
+
Subscription entitlement
+
User permissions

---

31. DATABASE DESIGN

Create a properly normalized PostgreSQL schema using Prisma.

Core models:

- User
- Business
- BusinessMembership
- Role
- Permission
- BusinessSettings
- Subscription
- Plan
- Branch
- Warehouse
- Employee
- Product
- ProductVariant
- ProductCategory
- Inventory
- InventoryMovement
- StockTransfer
- StockTransferItem
- Supplier
- PurchaseOrder
- PurchaseOrderItem
- GoodsReceipt
- Customer
- CustomerMembership
- LoyaltyTransaction
- Sale
- SaleItem
- Payment
- Refund
- Expense
- CashRegister
- CashierShift
- Promotion
- Notification
- AuditLog

Requirements:

- UUID primary keys
- Foreign keys
- Appropriate indexes
- Unique constraints
- Created timestamps
- Updated timestamps
- Business isolation
- Soft deletion where appropriate
- Transactional consistency

Use database transactions for critical operations.

Critical operations include:

- Completing a sale
- Updating inventory
- Receiving purchases
- Stock transfers
- Refunds
- Payments
- Cashier shift closing

---

32. SECURITY

Implement:

- Password hashing
- Secure authentication
- Session protection
- Server-side authorization
- Tenant isolation
- RBAC
- Input validation
- Rate limiting
- Secure file upload
- Audit logging
- CSRF protection where applicable
- Secure error handling

Never expose:

- Password hashes
- Secrets
- Private API keys
- Internal database errors
- Sensitive business data

Never trust frontend input.

Validate all critical operations on the server.

---

33. AUDIT LOG

Record important activities.

Examples:

- User login
- Business creation
- Product creation
- Product update
- Product deletion
- Stock adjustment
- Purchase creation
- Sale completion
- Transaction cancellation
- Refund
- Transfer
- Permission changes
- Settings changes

Audit record:

- User
- Business
- Action
- Entity
- Entity ID
- Timestamp
- Previous data, where appropriate
- New data, where appropriate

---

34. RESPONSIVE DESIGN

Support:

- Desktop
- Laptop
- Tablet
- Mobile

POS should be optimized for:

- Desktop
- Touchscreen
- Tablet

Dashboard should adapt responsively.

Mobile layout must not simply shrink the desktop sidebar.

Use responsive navigation.

---

35. PERFORMANCE

Implement:

- Pagination
- Search
- Filtering
- Database indexes
- Server-side data fetching
- Optimized images
- Lazy loading
- Efficient queries

Avoid loading thousands of products into the browser at once.

POS product search must be optimized for speed.

---

36. INITIAL DEMO DATA

Seed a demo business.

Business:

Toko Anjani

Type:

STORE

Products:

- Beras Premium 5 Kg
- Minyak Goreng 1 Liter
- Gula Pasir 1 Kg
- Indomie Kari Ayam
- Teh Celup
- Kopi Sachet
- Sabun Mandi
- Detergen

Seed:

- Categories
- Products
- Suppliers
- Customers
- Transactions
- Inventory

Create another demo business:

Anjani Retail Group

Type:

RETAIL

Include:

- 3 Branches
- 2 Warehouses
- Multiple employees
- Multiple cashiers
- Products
- Inventory
- Stock transfers
- Sales transactions

Use realistic Indonesian Rupiah values.

---

37. IMPLEMENTATION STRATEGY

Do not attempt to implement every module simultaneously.

Develop the application in stages.

PHASE 1
FOUNDATION

Implement:

- Project setup
- Database
- Prisma
- Authentication
- Registration
- Login
- Business creation
- Business type selection
- Business onboarding
- Multi-tenant architecture
- Protected dashboard

Deliverable:

A working authentication and onboarding system.

---

PHASE 2
CORE STORE

Implement:

- Store dashboard
- Products
- Categories
- Inventory
- POS
- Sales
- Payment
- Receipts
- Transactions

Deliverable:

A working Store POS.

---

PHASE 3
INVENTORY & PURCHASING

Implement:

- Supplier
- Purchase
- Purchase Order
- Goods receiving
- Stock movement
- Stock adjustment
- Stock opname

Deliverable:

Complete inventory management.

---

PHASE 4
RETAIL FEATURES

Implement:

- Branches
- Warehouses
- Multi-branch inventory
- Stock transfer
- Employees
- Roles
- Permissions
- Cashier shifts

Deliverable:

Complete Retail operational architecture.

---

PHASE 5
BUSINESS MANAGEMENT

Implement:

- Finance
- Expenses
- Customers
- Membership
- Loyalty
- Promotions

Deliverable:

Business management features.

---

PHASE 6
ANALYTICS

Implement:

- Store reports
- Retail analytics
- Branch comparisons
- Product analytics
- Inventory analytics
- Profit analytics

Deliverable:

Advanced reporting system.

---

PHASE 7
SAAS

Implement:

- Subscription
- Pricing
- Plan management
- Feature entitlements
- Usage limits
- Upgrade flow

Deliverable:

SaaS-ready platform.

---

38. DEVELOPMENT RULES

Follow these rules strictly.

1. Do not build a fake frontend with non-functional buttons.
2. Every important UI action must have a defined workflow.
3. Do not hardcode dashboard metrics.
4. Dashboard data must come from the database.
5. Use realistic loading states.
6. Use skeleton loaders.
7. Use empty states.
8. Implement error handling.
9. Validate forms.
10. Use server-side authorization.
11. Maintain strict business data isolation.
12. Do not create unnecessary components.
13. Reuse components appropriately.
14. Maintain clean code architecture.
15. Avoid giant components.
16. Use consistent naming.
17. Use TypeScript properly.
18. Use database transactions for critical operations.
19. Maintain audit logs.
20. Do not remove existing working functionality during development.

---

39. UI COMPONENTS

Create reusable components:

- Sidebar
- Header
- BusinessSwitcher
- DashboardCard
- StatCard
- SalesChart
- ProductTable
- ProductCard
- CategoryFilter
- DataTable
- SearchInput
- BarcodeInput
- DateFilter
- StatusBadge
- Modal
- Drawer
- FormDialog
- ConfirmationDialog
- Toast
- NotificationCenter
- EmptyState
- LoadingState
- ErrorState
- Pagination
- Receipt
- POSCart
- PaymentModal
- BranchSelector
- WarehouseSelector

---

40. FINAL EXPECTATION

The final application must be a professional, functional POS and Retail SaaS platform.

It must have two distinct user experiences:

STORE EXPERIENCE

Simple
Fast
Easy to use
Operationally focused
Suitable for UMKM

RETAIL EXPERIENCE

Advanced
Analytical
Multi-branch
Multi-warehouse
Scalable
Suitable for growing businesses

The two experiences must share the same platform while adapting their features and configuration based on business type.

Prioritize building a functional system over creating a visually impressive but non-functional mockup.

Before implementing any new phase:

1. Analyze the existing project.
2. Identify existing functionality.
3. Avoid breaking existing modules.
4. Plan the implementation.
5. Implement the feature.
6. Test it.
7. Fix errors.
8. Document the result.

Start with PHASE 1.

First, inspect the project structure and existing dependencies.

Then propose the implementation plan for Phase 1.

Do not generate the entire application in a single response.

Build the application incrementally, maintain the project state, and ensure each phase is functional before moving to the next.
Ad