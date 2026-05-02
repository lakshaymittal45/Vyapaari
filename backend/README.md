# Vyapaari Backend (FastAPI + MongoDB)

## Architecture

- app/core: configuration, database, security
- app/dependencies: auth and RBAC dependencies
- app/routers: API route modules
- app/schemas: request/response schemas
- app/services: business logic and aggregations
- app/websocket: realtime connection manager

## Main Collections

- users
- shops
- products
- orders
- reviews
- offers
- notifications
- subscription_plans
- shop_subscriptions

## Realtime Flow (Implemented)

1. Consumer places order via POST /orders.
2. app/services/order_service.py emits:
   - notification:new and order:new to shopkeeper channel
   - platform:activity to admin channel
3. Shopkeeper updates order status via PATCH /orders/{order_id}/status.
4. Backend emits order:status and notification:new to consumer channel.
5. Frontend hook useRealtime listens on /ws/{role}/{user_id} and updates UI instantly.

## Key API Groups

- /auth: send-otp, verify-otp, seed-admin
- /users: profile
- /shops: create/list/get/update
- /products: CRUD
- /orders: place/list/status lifecycle
- /orders/payment/razorpay-config: fetch Razorpay public key + setup status
- /search/products: text + filters + pagination
- /recommendations/home: frequently bought + popular + personalized
- /analytics/shop, /analytics/platform
- /admin: shops approvals + performance
- /offers: discount engine primitives
- /reviews: shop ratings
- /subscriptions: plan/commission management
- /notifications: in-app feed
- /helpdesk: AI support chat + starter suggestions

## Run

1. cd backend
2. python -m venv .venv
3. .venv\Scripts\activate
4. pip install -r requirements.txt
5. copy .env.example .env
6. uvicorn app.main:app --reload --port 8000

## Notes

- OTP and UPI can run in mock mode or real mode.
- Razorpay setup for real UPI:
   1. Create API keys in Razorpay Dashboard (Key Id + Key Secret).
   2. Set ENABLE_REAL_UPI=true in backend .env.
   3. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend .env.
   4. Call GET /orders/payment/razorpay-config to verify backend sees the credentials.
- MongoDB text indexes are created on app startup.
- Add Redis/Celery for production notification fan-out and background jobs.
