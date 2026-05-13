# 🛍️ Backend Shoe Store - Next.js + Prisma + JWT

Hệ thống backend cho cửa hàng bán giày online được xây dựng với Next.js 16, Prisma ORM, SQL Server, và JWT Authentication.

## ✨ Tính năng

### 🔐 Authentication & Authorization
- ✅ Đăng ký, đăng nhập với JWT
- ✅ Phân quyền USER/ADMIN
- ✅ Middleware bảo vệ routes

### 📦 Quản lý sản phẩm
- ✅ CRUD Categories
- ✅ CRUD Products với hình ảnh
- ✅ Quản lý Product Variants (size, color, price, stock)
- ✅ Tìm kiếm và phân trang

### 🛒 Giỏ hàng & Đơn hàng
- ✅ Thêm/Sửa/Xóa items trong giỏ hàng
- ✅ Kiểm tra tồn kho tự động
- ✅ Tạo đơn hàng từ giỏ hàng (transaction-safe)
- ✅ Quản lý trạng thái đơn hàng
- ✅ Quản lý trạng thái thanh toán

### 💬 Messaging
- ✅ Gửi/nhận tin nhắn giữa users
- ✅ Đánh dấu đã đọc
- ✅ Danh sách conversations

### 💳 Thanh toán
- ✅ Tích hợp VNPAY
- ✅ Xử lý callback tự động
- ✅ Cập nhật trạng thái thanh toán

### 🤖 AI Chatbot (NEW!)
- ✅ RAG-powered chatbot với Hugging Face
- ✅ Tư vấn sản phẩm thông minh
- ✅ Semantic search (hiểu ngữ cảnh tiếng Việt)
- ✅ Gợi ý sản phẩm dựa trên nhu cầu
- ✅ So sánh sản phẩm
- ✅ Phân tích ý định & sentiment
- ✅ Auto-escalate to admin khi cần

## 🛠️ Tech Stack

### Backend (Next.js)
- **Framework:** Next.js 16 (App Router)
- **Database:** SQL Server
- **ORM:** Prisma
- **Authentication:** JWT (jsonwebtoken)
- **Validation:** Zod
- **Password Hashing:** bcryptjs
- **Payment Gateway:** VNPAY

### AI Chatbot (Python)
- **Framework:** FastAPI
- **LLM:** Llama 3.2-3B-Instruct (Hugging Face API)
- **Embeddings:** Sentence Transformers (Multilingual)
- **Pattern:** RAG (Retrieval-Augmented Generation)
- **Database:** SQL Server (shared)

## 📋 Prerequisites

- Node.js 18+
- SQL Server
- pnpm (hoặc npm/yarn)
- Python 3.8+ (cho AI chatbot)
- Hugging Face account (để lấy API token)

## 🚀 Getting Started

### 1. Clone repository
```bash
git clone <your-repo-url>
cd ban-giay
```

### 2. Cài đặt dependencies
```bash
pnpm install
```

### 3. Cấu hình environment variables

Tạo file `.env` từ `.env.example`:
```bash
cp .env.example .env
```

Cập nhật các giá trị trong `.env`:
```env
# Database
DATABASE_URL="sqlserver://localhost:1433;database=bangiay;user=sa;password=YourStrong@Passw0rd;trustServerCertificate=true;encrypt=true"
DB_HOST="localhost"
DB_USER="sa"
DB_PASSWORD="YourStrong@Passw0rd"
DB_NAME="bangiay"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
JWT_EXPIRES_IN="7d"

# VNPAY (optional)
VNPAY_TMN_CODE="your_vnpay_tmn_code"
VNPAY_HASH_SECRET="your_vnpay_hash_secret"
VNPAY_URL="https://sandbox.vnpayment.vn/paymentv2/vpcpay.html"
VNPAY_RETURN_URL="http://localhost:3000/api/payment/vnpay/callback"
```

**⚠️ Lưu ý:** Nếu sử dụng AI Chatbot, cần tạo thêm `ai-chatbot/.env`:
```env
DB_HOST=localhost
DB_USER=sa
DB_PASSWORD=YourStrong@Passw0rd
DB_NAME=bangiay
HF_TOKEN=your_huggingface_token_here
```

### 4. Tạo database và chạy migrations
```bash
# Tạo và apply migrations
npx prisma migrate dev

# Generate Prisma Client
npx prisma generate
```

### 5. (Optional) Seed dữ liệu mẫu
```bash
npx prisma db seed
```

### 6. Chạy development server
```bash
pnpm dev
```

Server sẽ chạy tại: `http://localhost:3000`

---

## 🤖 AI Chatbot Setup

Hệ thống chatbot AI sử dụng RAG (Retrieval-Augmented Generation) để tư vấn khách hàng thông minh.

### Features:
- 💬 Chat tự nhiên bằng tiếng Việt
- 🔍 Semantic search (hiểu ngữ nghĩa, không chỉ keyword)
- 🛍️ Gợi ý sản phẩm dựa trên nhu cầu và ngân sách
- ⚖️ So sánh nhiều sản phẩm
- 🎯 Phân tích ý định và cảm xúc khách hàng
- 🚨 Tự động chuyển cho admin khi cần thiết

### Quick Setup:

```bash
# 1. Di chuyển vào thư mục AI
cd ai-chatbot

# 2. Tạo file .env từ template
cp .env.example .env

# 3. Cấu hình HF_TOKEN trong .env
# Lấy token tại: https://huggingface.co/settings/tokens
HF_TOKEN=your_huggingface_token_here

# 4. Chạy script setup (tự động tạo venv và cài packages)
./setup.sh

# 5. Chạy server AI (port 8000)
python main.py
```

### Test Chatbot:
1. Đảm bảo Next.js server đang chạy (port 3000)
2. Đảm bảo AI server đang chạy (port 8000)
3. Mở trình duyệt: `http://localhost:3000/test-chatbot`

### Documentation:
- 📘 [AI Chatbot README](./ai-chatbot/README.md) - Chi tiết kỹ thuật
- 📗 [Setup Guide](./ai-chatbot/SETUP_GUIDE.md) - Hướng dẫn chi tiết
- 📕 [Quick Start](./QUICK_START_CHATBOT.md) - Bắt đầu nhanh

### API Endpoints (Python/FastAPI):
- `POST /api/chat` - Chat với bot
- `POST /api/search` - Tìm kiếm semantic
- `POST /api/recommend` - Gợi ý sản phẩm
- `POST /api/compare` - So sánh sản phẩm
- `GET /api/health` - Kiểm tra server

---

## 📚 API Documentation

Xem chi tiết tại: [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

### Quick API Overview

**Authentication:**
- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/login` - Đăng nhập
- `GET /api/auth/profile` - Lấy profile

**Categories (Public):**
- `GET /api/categories` - Danh sách categories
- `GET /api/categories/{id}` - Chi tiết category

**Products (Public):**
- `GET /api/products` - Danh sách products (có pagination)
- `GET /api/products/{id}` - Chi tiết product

**Cart (User):**
- `GET /api/cart` - Lấy giỏ hàng
- `POST /api/cart/items` - Thêm vào giỏ
- `PUT /api/cart/items/{id}` - Cập nhật số lượng
- `DELETE /api/cart/items/{id}` - Xóa khỏi giỏ

**Orders (User):**
- `POST /api/orders` - Tạo đơn hàng
- `GET /api/orders` - Danh sách đơn hàng
- `GET /api/orders/{id}` - Chi tiết đơn hàng

**Admin:**
- `POST /api/admin/categories` - Tạo category
- `POST /api/admin/products` - Tạo product
- `POST /api/admin/variants` - Tạo variant
- `GET /api/admin/orders` - Quản lý đơn hàng
- Và nhiều APIs admin khác...

## 🗂️ Project Structure

```
ban-giay/
├── app/
│   ├── api/
│   │   ├── auth/           # Authentication APIs
│   │   ├── categories/     # Public category APIs
│   │   ├── products/       # Public product APIs
│   │   ├── cart/           # Cart APIs
│   │   ├── orders/         # Order APIs
│   │   ├── messages/       # Messaging APIs
│   │   ├── payment/        # Payment APIs (VNPAY)
│   │   └── admin/          # Admin APIs
│   │       ├── categories/
│   │       ├── products/
│   │       ├── variants/
│   │       └── orders/
│   ├── test-chatbot/       # AI Chatbot test page
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── prisma.ts           # Prisma client
│   ├── auth.ts             # Auth helpers
│   ├── jwt.ts              # JWT utilities
│   ├── response.ts         # API response helpers
│   ├── validations.ts      # Zod schemas
│   ├── vnpay.ts            # VNPAY integration
│   └── utils.ts
├── src/
│   ├── components/         # React components
│   ├── hooks/              # Custom hooks (useCart, useChatbot, etc.)
│   ├── providers/          # Context providers
│   └── services/           # API services
├── prisma/
│   ├── schema.prisma       # Database schema
│   ├── seed.ts             # Seed data
│   └── migrations/
├── ai-chatbot/             # AI Chatbot Backend (Python)
│   ├── main.py             # FastAPI server
│   ├── chatbot_service.py  # RAG orchestration
│   ├── llm_service.py      # Hugging Face LLM
│   ├── embeddings.py       # Sentence Transformers
│   ├── repository.py       # Database queries
│   ├── database.py         # SQLAlchemy connection
│   ├── requirements.txt    # Python dependencies
│   ├── .env.example        # Environment template
│   └── README.md           # AI documentation
├── .env.example            # Environment variables template
├── API_DOCUMENTATION.md    # API docs
├── QUICK_START_CHATBOT.md  # AI Quick start
└── README.md
```

## 🗄️ Database Schema

### Core Models:
- **User** - Người dùng (USER/ADMIN)
- **Category** - Danh mục sản phẩm
- **Product** - Sản phẩm
- **ProductVariant** - Biến thể (size, color, price, stock)
- **Cart** & **CartItem** - Giỏ hàng
- **Order** & **OrderItem** - Đơn hàng
- **Message** - Tin nhắn

## 🔒 Security Features

- ✅ Password hashing với bcryptjs
- ✅ JWT token authentication
- ✅ Role-based access control (RBAC)
- ✅ Input validation với Zod
- ✅ SQL injection protection (Prisma)
- ✅ Secure database connections

## 🤖 AI Chatbot Architecture

### Tech Stack:
| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Web Framework** | FastAPI | REST API server |
| **LLM** | Llama 3.2-3B-Instruct | Text generation |
| **Embeddings** | Sentence Transformers | Semantic search |
| **Model** | paraphrase-multilingual-MiniLM-L12-v2 | Multilingual embeddings |
| **Database** | SQL Server + SQLAlchemy | Product data |
| **Similarity** | Cosine Similarity (scikit-learn) | Vector search |
| **Pattern** | RAG | Retrieval-Augmented Generation |

### RAG Flow:
```
User Query 
    ↓
[Embedding Service] - Convert query to vector
    ↓
[Semantic Search] - Find similar products in vector space
    ↓
[Context Building] - Format product info for LLM
    ↓
[LLM Service] - Generate natural response with Llama 3.2
    ↓
Response to User
```

### Key Features:
1. **Semantic Search**: Hiểu ngữ nghĩa, không chỉ keyword (VD: "giày thoáng khí" tìm được "giày lưới thông hơi")
2. **Intent Analysis**: Phát hiện mục đích (tìm kiếm, so sánh, khiếu nại)
3. **Sentiment Detection**: Nhận biết cảm xúc khách hàng
4. **Auto-escalation**: Tự động báo admin khi cần thiết
5. **Conversational Memory**: Nhớ ngữ cảnh trong conversation

## 💡 Best Practices Implemented

1. **Code Organization:** Separation of concerns với clear folder structure
2. **Error Handling:** Centralized error responses
3. **Validation:** Input validation cho tất cả APIs
4. **Database:** Transaction-safe operations cho critical flows
5. **Security:** JWT + Role-based authorization
6. **Comments:** Code comments cho logic phức tạp

## 🧪 Testing

### Test Next.js APIs với cURL:

```bash
# Đăng ký
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456","name":"Test User"}'

# Đăng nhập
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456"}'
```

### Test AI Chatbot với cURL:

```bash
# Health check
curl http://localhost:8000/api/health

# Chat với bot
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Tôi muốn tìm giày thể thao giá dưới 2 triệu",
    "conversation_history": []
  }'

# Semantic search
curl -X POST http://localhost:8000/api/search \
  -H "Content-Type: application/json" \
  -d '{"query": "giày chạy bộ nhẹ thoáng khí", "top_k": 5}'
```

### Test với Web UI:
- Next.js: `http://localhost:3000`
- AI Chatbot Test: `http://localhost:3000/test-chatbot`
- FastAPI Docs: `http://localhost:8000/docs`

### Test với Postman:
Import collection từ API_DOCUMENTATION.md

## 📝 Development Notes

### Seed Data
Nếu bạn chạy seed, sẽ có:
- Admin user: `admin@bangiay.com` / `admin123`
- Test user: `user@test.com` / `user123`
- 3 categories với sample products

### VNPAY Integration
- Sử dụng VNPAY sandbox environment
- Cần đăng ký tài khoản VNPAY merchant để lấy `TMN_CODE` và `HASH_SECRET`
- Test card: Xem tại [VNPAY Sandbox](https://sandbox.vnpayment.vn/apis/docs/huong-dan-tich-hop/)

### Image Upload
Hiện tại images được lưu dưới dạng JSON array of URLs. Để implement file upload:
1. Sử dụng Next.js API route với `formidable` hoặc `multer`
2. Upload lên cloud storage (AWS S3, Cloudinary, etc.)
3. Lưu URL vào database

## 🚀 Deployment

### Development Ports:
- **Next.js**: http://localhost:3000
- **AI Chatbot**: http://localhost:8000
- **SQL Server**: localhost:1433

### Vercel (Next.js only)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

**⚠️ Note:** AI Chatbot (Python) cần deploy riêng trên platform hỗ trợ Python như Railway, Render, hoặc AWS.

### Docker
```bash
# Build Next.js image
docker build -t ban-giay-backend .

# Run container
docker run -p 3000:3000 ban-giay-backend

# Build AI Chatbot image (trong folder ai-chatbot)
cd ai-chatbot
docker build -t ban-giay-ai .
docker run -p 8000:8000 ban-giay-ai
```

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                            │
│                    Next.js 16 (Port 3000)                   │
│   ┌─────────────┐  ┌─────────────┐  ┌──────────────┐      │
│   │   Pages     │  │ Components  │  │    Hooks     │      │
│   │  (App Dir)  │  │   (React)   │  │ (React Query)│      │
│   └─────────────┘  └─────────────┘  └──────────────┘      │
└────────────┬─────────────────────────────────┬─────────────┘
             │                                  │
             │ REST API                         │ REST API
             │                                  │
    ┌────────▼──────────┐            ┌─────────▼───────────┐
    │   Next.js API     │            │   AI Chatbot API    │
    │   (App Router)    │            │  FastAPI (Port 8000)│
    │                   │            │                     │
    │  Authentication   │            │   RAG Service       │
    │  Products CRUD    │            │   LLM Integration   │
    │  Cart & Orders    │            │   Embeddings        │
    │  Admin Panel      │            │   Semantic Search   │
    │  VNPAY Payment    │            │                     │
    └────────┬──────────┘            └──────────┬──────────┘
             │                                   │
             │ Prisma ORM                        │ SQLAlchemy
             │                                   │
             └────────────┬──────────────────────┘
                          │
                   ┌──────▼──────┐
                   │ SQL Server  │
                   │ (Port 1433) │
                   │             │
                   │  Products   │
                   │  Users      │
                   │  Orders     │
                   │  Messages   │
                   └─────────────┘
```

## 📧 Support

Nếu có vấn đề, tạo issue trên GitHub repository.

## 📄 License

MIT License

---

**Built with ❤️ using Next.js, Prisma & TypeScript**
