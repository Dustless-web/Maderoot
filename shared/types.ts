export type Role = 'customer' | 'artisan' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface OptionChoice {
  id: string;
  label: string;
  delta: number;
  swatch?: string;
}

export interface OptionGroup {
  id: string;
  label: string;
  type: 'choice' | 'text' | 'toggle';
  required?: boolean;
  help?: string;
  choices?: OptionChoice[];
  placeholder?: string;
  maxLength?: number;
  delta?: number;
}

export type SelectionInput = Record<string, string | boolean | undefined>;

export interface SelectionSnapshot {
  groupId: string;
  groupLabel: string;
  type: 'choice' | 'text' | 'toggle';
  label: string;
  value?: string;
  delta: number;
}

export interface ProductImage {
  id: number;
  url: string;
  alt: string;
  sortOrder: number;
}

export interface MakerSummary {
  id: number;
  slug: string;
  displayName: string;
  location: string;
  craftName: string;
  craftSlug: string;
  portraitUrl: string;
  yearsExperience: number;
}

export interface MakerDetail extends MakerSummary {
  shortBio: string;
  story: string;
  philosophy: string;
  quote: string;
  workshopUrl: string | null;
  productCount?: number;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  imageUrl: string;
  accent: string;
  productCount?: number;
}

export interface ProductSummary {
  id: number;
  slug: string;
  title: string;
  blurb: string;
  price: number;
  stock: number;
  category: { id: number; slug: string; name: string };
  maker: { id: number; slug: string; displayName: string; location: string };
  image: string;
  imageAlt: string;
  rating: number;
  reviewCount: number;
  featured: boolean;
  madeToOrder: boolean;
  leadTimeDays: number;
  customizable: boolean;
  createdAt: string;
}

export interface Review {
  id: number;
  rating: number;
  title: string;
  body: string;
  customerName: string;
  verified: boolean;
  createdAt: string;
  userId?: number | null;
}

export interface ReviewSummary {
  average: number;
  count: number;
  distribution: Record<string, number>;
}

export interface ProductDetail extends ProductSummary {
  story: string;
  technique: string;
  materials: string;
  dimensions: string;
  care: string;
  tags: string[];
  options: OptionGroup[];
  images: ProductImage[];
  makerDetail: MakerDetail;
  categoryDetail: Category;
  reviews: Review[];
  reviewSummary: ReviewSummary;
  related: ProductSummary[];
}

export interface CartLine {
  id: number | string;
  productId: number;
  slug: string;
  title: string;
  image: string;
  imageAlt: string;
  makerName: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  stock: number;
  lineTotal: number;
  selections: SelectionSnapshot[];
  needsChoice?: boolean;
}

export interface CartTotals {
  subtotal: number;
  itemCount: number;
  freeShippingThreshold: number;
  amountToFreeShipping: number;
}

export interface CartResponse {
  lines: CartLine[];
  totals: CartTotals;
  issues?: Array<{ productId: number; message: string }>;
}

export type OrderItemStatus = 'placed' | 'confirmed' | 'in_production' | 'shipped' | 'delivered' | 'cancelled';
export type OrderStatus = OrderItemStatus;

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  slug: string;
  title: string;
  image: string;
  makerName: string;
  artisanId: number;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  selections: SelectionSnapshot[];
  itemStatus: OrderItemStatus;
  trackingNote: string | null;
  updatedAt: string;
  reviewed?: boolean;
  customerName?: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  customerName: string;
  email: string;
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: 'demo_upi' | 'demo_card' | 'cod';
  paymentStatus: 'paid_demo' | 'pending';
  deliveryMethod: 'standard' | 'express';
  shippingName: string;
  shippingPhone: string;
  shippingLine1: string;
  shippingLine2: string | null;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  notes: string | null;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
}

export interface Address {
  id: number;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface ArtisanProfile {
  id: number;
  userId: number;
  slug: string;
  displayName: string;
  craftCategoryId: number;
  craftName: string;
  craftSlug: string;
  location: string;
  yearsExperience: number;
  shortBio: string;
  story: string;
  portraitUrl: string | null;
  workshopUrl: string | null;
  quote: string;
  philosophy: string;
}

export interface StoryBlock {
  type: 'paragraph' | 'heading' | 'quote' | 'image';
  text?: string;
  url?: string;
  caption?: string;
}

export interface StorySummary {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string;
  readTime: number;
  featured: boolean;
  published: boolean;
  categoryName: string | null;
  categorySlug: string | null;
  makerName: string | null;
  makerSlug: string | null;
  publishedAt: string | null;
}

export interface StoryDetail extends StorySummary {
  body: StoryBlock[];
  authorName: string;
}

export interface ArtisanApplication {
  id: number;
  userId: number;
  applicantName: string;
  applicantEmail: string;
  craftCategoryId: number;
  craftName: string;
  displayName: string;
  location: string;
  yearsExperience: number;
  story: string;
  whyMaderoot: string;
  portfolioUrl: string | null;
  status: 'pending' | 'approved' | 'rejected';
  adminNote: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

export interface Enquiry {
  id: number;
  userId: number | null;
  productId: number | null;
  productSlug: string | null;
  productTitle: string | null;
  artisanId: number | null;
  makerSlug: string | null;
  makerName: string | null;
  senderName: string;
  senderEmail: string;
  kind: 'enquiry' | 'custom_request';
  subject: string;
  message: string;
  customDetails: string | null;
  budget: string | null;
  status: 'open' | 'replied' | 'closed';
  makerReply: string | null;
  repliedAt: string | null;
  createdAt: string;
}

export interface CraftPassport {
  code: string;
  issuedAt: string;
  product: {
    id: number;
    slug: string;
    title: string;
    image: string;
    price: number;
    dimensions: string;
    materials: string;
    technique: string;
    care: string;
    blurb: string;
    story: string;
    madeToOrder: boolean;
    leadTimeDays: number;
    customizable: boolean;
    options: OptionGroup[];
  };
  craft: {
    slug: string;
    name: string;
    tagline: string;
    accent: string;
  };
  maker: MakerDetail;
  provenance: Array<{ stage: string; detail: string; location: string }>;
}

export interface ApiErrorShape {
  error: {
    message: string;
    fields?: Record<string, string>;
  };
}
