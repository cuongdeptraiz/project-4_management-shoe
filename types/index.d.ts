export interface DeliveryAddress {
    id: string;
    userId: string;
    fullName: string;
    phone: string;
    address: string;
    district: string;
    city: string;
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateAddressData {
    fullName: string;
    phone: string;
    address: string;
    district: string;
    city: string;
    isDefault?: boolean;
}

export interface UpdateAddressData {
    fullName?: string;
    phone?: string;
    address?: string;
    district?: string;
    city?: string;
    isDefault?: boolean;
}

export interface CartItem {
    id: string;
    cartId: string;
    variantId: string;
    quantity: number;
    variant: ProductVariant & {
        product: Pick<Product, 'id' | 'name' | 'images'>;
    };
}

export interface Cart {
    id: string;
    userId: string;
    items: CartItem[];
    totalAmount: number;
    totalItems: number;
}
export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    timestamp?: Date;
}

export interface ChatProduct {
    id: string;
    name: string;
    description?: string;
    images?: string[];
    category_name?: string;
    min_price?: number;
    max_price?: number;
    total_stock?: number;
    available_sizes?: string;
    available_colors?: string;
}

export interface ChatIntent {
    type: 'general' | 'product_search' | 'compare' | 'order' | 'support';
    sentiment: 'positive' | 'neutral' | 'negative';
    requires_human: boolean;
    keywords: string[];
}

export interface ChatResponse {
    response: string;
    products: ChatProduct[];
    intent: ChatIntent;
    requires_human: boolean;
}

export interface ChatRequest {
    message: string;
    conversation_history?: ChatMessage[];
    user_id?: string;
}

export interface ProductSearchRequest {
    query: string;
    top_k?: number;
}

export interface ProductRecommendationRequest {
    preferences: string;
    budget_min?: number;
    budget_max?: number;
    category?: string;
}

export interface CompareProductsRequest {
    product_ids: string[];
}

export interface Message {
    id: string;
    senderId: string;
    receiverId: string;
    content: string;
    isRead: boolean;
    isSent: boolean;
    readAt: string | null;
    createdAt: string;
    sender: {
        id: string;
        name: string;
        email: string;
    };
    receiver: {
        id: string;
        name: string;
        email: string;
    };
}

export interface Conversation {
    partner: {
        id: string;
        name: string;
        email: string;
        role: string;
    };
    lastMessage: Message;
    unreadCount: number;
}

export interface OrderItem {
    id: string;
    orderId: string;
    variantId: string;
    quantity: number;
    price: number;
    variant: CartItem['variant'];
}

export interface Order {
    id: string;
    userId: string;
    totalAmount: number;
    status: string; // PENDING, PROCESSING, SHIPPED, DELIVERED, CANCELLED
    paymentStatus: string; // PENDING, PAID, FAILED, REFUNDED
    address: string;
    items: OrderItem[];
    createdAt: string;
    updatedAt: string;
    _count?: {
        items: number;
    };
}


export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  _count?: {
    products: number;
  };
}

export interface ProductVariant {
  id: string;
  size: string;
  color: string;
  price: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  images: string[];
  categoryId: string;
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  variants: ProductVariant[];
}

export interface ProductsResponse {
  products: Product[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}


interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    image?: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, name: string) => Promise<void>;
    logout: () => void;
    isAuthenticated: boolean;
    isAdmin: boolean;
    isLoading: boolean;
}