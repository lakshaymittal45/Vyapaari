# Vyapaari - Hyperlocal Marketplace

Vyapaari is a full-stack hyperlocal commerce platform that connects nearby consumers with local shops.
It includes three role-specific experiences:

- Consumer app
- Shopkeeper dashboard
- Admin panel

The platform supports discovery, ordering, real-time updates, UPI payments, analytics, offers, reviews, and settlement tracking.

## Tech Stack

- Frontend: React + Vite + Material UI
- Backend: FastAPI (REST + WebSockets)
- Database: MongoDB (Atlas-ready)
- Auth: OTP login (Twilio Verify + mock fallback)
- Payments: Razorpay UPI flow + COD + pickup

## Key Features

### Consumer
- OTP login
- Nearby shop discovery with location support
- Product search and filters (category, price, distance, availability)
- Cart and checkout
- AI Help Desk chat for instant support on orders, payments, OTP, and delays
- Multiple UPI app options:
  - Google Pay
  - PhonePe
  - Paytm
  - BHIM
  - Generic UPI
- Optional UPI ID input
- Live order tracking
- Dynamic ETA + delay updates
- GST-inclusive billing summary before payment
- Itemized invoice download
- Recommendations:
  - Frequently Bought Together
  - Popular Near You
  - Recommended for You

### Shopkeeper
- Shop profile management
- Product CRUD + image upload
- Delivery toggle and base delivery timing control
- Real-time order intake and status updates
- Dashboard analytics and order insights

### Admin
- Approve/reject shops
- Feature/unfeature shops
- Platform performance monitoring
- Live activity feed (WebSocket events)
- Subscription and commission management
- Settlement visibility (commission/shopkeeper/delivery payout calculations)

## Commerce and Billing Logic

- Discounts/offers applied before tax
- GST applied on taxable amount
- Delivery fee is dynamic based on active order load (crowd surge)
- Delivery ETA logic:
  - Uses shop base delivery time and crowd impact
  - Nearby deliveries are capped to 45 minutes
  - If delayed, ETA auto-adjusts and delay reason is surfaced
- Settlement records are generated for delivered orders:
  - Platform commission
  - Shopkeeper payout
  - Delivery payout (if delivery partner exists)

## Project Structure

```text
backend/
  app/
    core/
    dependencies/
    routers/
    schemas/
    services/
    websocket/
  requirements.txt

frontend/
  src/
    api/
    components/
    context/
    hooks/
    pages/
    theme/
```

## Quick Start

### 1. Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

### 2. Frontend

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

## Environment Configuration

Configure these in `backend/.env`.

### Core
- `APP_NAME`
- `MONGODB_URI`
- `MONGODB_DB`
- `JWT_SECRET_KEY`
- `CORS_ORIGINS`

### AI Help Desk
- `AI_HELPDESK_ENABLED=true` to enable helpdesk intelligence
- `AI_HELPDESK_PROVIDER=local` for built-in free FAQ AI fallback
- `AI_HELPDESK_PROVIDER=ollama` for free local LLM mode (recommended)
- `AI_HELPDESK_PROVIDER=free` also maps to free local LLM mode
- `AI_HELPDESK_PROVIDER=openai` to use external paid model responses
- `AI_HELPDESK_API_KEY` required when provider is `openai`
- `AI_HELPDESK_MODEL` default: `gpt-4o-mini`
- `AI_HELPDESK_OLLAMA_URL` default: `http://localhost:11434`
- `AI_HELPDESK_OLLAMA_MODEL` default: `llama3.2:3b`

Free mode quick setup (no paid API):
- Install Ollama and run `ollama pull llama3.2:3b`
- Set `AI_HELPDESK_PROVIDER=ollama`
- Keep `AI_HELPDESK_API_KEY` empty

### OTP (Twilio)
- `MOCK_OTP=true` for development without SMS
- `MOCK_OTP=false` to enable real SMS OTP
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_VERIFY_SERVICE_SID`

### Payments (Razorpay)
- `ENABLE_REAL_UPI=false` for non-payment/dev mode
- `ENABLE_REAL_UPI=true` for real UPI flow
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`

To connect Razorpay in this project:
1. Generate Key Id and Key Secret from Razorpay Dashboard.
2. Put both values in backend `.env`.
3. Set `ENABLE_REAL_UPI=true`.
4. Verify config using `GET /orders/payment/razorpay-config` (returns `enabled`, `configured`, and public `key_id`; it never returns secret).

### Pricing and Settlement Tuning
- `GST_PERCENT`
- `PLATFORM_COMMISSION_PERCENT`
- `DELIVERY_INCENTIVE_PERCENT`
- `BASE_DELIVERY_FEE`
- `CROWD_SURGE_STEP`

## Realtime Event Flow

- Consumer places order
- Shopkeeper receives instant `order:new`
- Shopkeeper updates order status
- Consumer receives instant `order:status`
- Admin receives `platform:activity`

## Current Scope vs Future Scope

Implemented now:
- Twilio OTP integration
- Razorpay UPI integration
- Multi-UPI app checkout options
- GST/delivery/ETA billing flow
- Settlement calculation records

Recommended next production upgrades:
- Refresh + rotating auth tokens
- Payment webhooks and reconciliation
- Actual payout execution rails (bank disbursement)
- Background workers for heavy analytics and delayed jobs
- Automated testing + CI/CD pipeline
