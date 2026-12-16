import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const registerSchema = z.object({
  name: z.string().min(2, "Full name must be at least 2 characters.").max(100),
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters.").max(100),
  phone: z.string().max(30).optional().or(z.literal("")),
  address: z.string().max(300).optional().or(z.literal("")),
});

export const categorySchema = z.object({
  name: z.string().min(2, "Category name is required.").max(80),
  slug: z.string().min(2).max(100).optional().or(z.literal("")),
  description: z.string().max(300).optional().or(z.literal("")),
  metaTitle: z.string().max(120).optional().or(z.literal("")),
  metaDescription: z.string().max(240).optional().or(z.literal("")),
  parentId: z.string().nullable().optional(),
});

export const bookCreateSchema = z.object({
  title: z.string().min(1, "Title is required.").max(200),
  slug: z.string().max(220).optional().or(z.literal("")),
  isbn: z.string().min(5, "ISBN is required.").max(40),
  author: z.string().min(1, "Author is required.").max(120),
  publisher: z.string().min(1, "Publisher is required.").max(120),
  categoryId: z.string().min(1, "Category is required."),
  price: z.coerce.number().positive("Price must be greater than zero."),
  discountPrice: z.union([z.coerce.number().positive(), z.literal(""), z.null()]).optional(),
  description: z.string().min(10, "Provide a meaningful description (at least 10 characters)."),
  coverImage: z.string().optional().or(z.literal("")),
  metaTitle: z.string().max(120).optional().or(z.literal("")),
  metaDescription: z.string().max(240).optional().or(z.literal("")),
  isFeatured: z.boolean().optional().default(false),
  isBestseller: z.boolean().optional().default(false),
  initialStock: z.coerce.number().int().min(0).optional().default(0),
  costPrice: z.coerce.number().min(0).optional().default(0),
  batchNumber: z.string().max(60).optional().or(z.literal("")),
  supplierName: z.string().max(120).optional().or(z.literal("")),
});

export const bookUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  slug: z.string().min(1).max(220).optional(),
  isbn: z.string().min(5).max(40).optional(),
  author: z.string().min(1).max(120).optional(),
  publisher: z.string().min(1).max(120).optional(),
  categoryId: z.string().min(1).optional(),
  price: z.coerce.number().positive().optional(),
  discountPrice: z.union([z.coerce.number().positive(), z.literal(""), z.null()]).optional(),
  description: z.string().min(10).optional(),
  coverImage: z.string().nullable().optional(),
  metaTitle: z.string().max(120).nullable().optional(),
  metaDescription: z.string().max(240).nullable().optional(),
  isFeatured: z.boolean().optional(),
  isBestseller: z.boolean().optional(),
  isArchived: z.boolean().optional(),
});

export const stockBatchCreateSchema = z.object({
  bookId: z.string().min(1, "Select a book."),
  batchNumber: z.string().min(2, "Batch number is required.").max(60),
  costPrice: z.coerce.number().min(0, "Cost price must be 0 or higher."),
  sellingPrice: z.coerce.number().positive("Selling price must be positive."),
  initialQty: z.coerce.number().int().positive("Quantity must be at least 1."),
  receivedDate: z.string().optional(),
  supplierName: z.string().max(120).optional().or(z.literal("")),
  notes: z.string().max(300).optional().or(z.literal("")),
});

export const stockAdjustSchema = z.object({
  batchId: z.string().min(1, "Batch is required."),
  quantityChange: z.coerce.number().int().refine((v) => v !== 0, "Adjustment cannot be zero."),
  reason: z.string().min(2, "Reason is required.").max(120),
  notes: z.string().max(300).optional().or(z.literal("")),
});

export const purchaseCreateSchema = z.object({
  supplierName: z.string().min(2, "Supplier name is required.").max(120),
  supplierContact: z.string().max(100).optional().or(z.literal("")),
  notes: z.string().max(400).optional().or(z.literal("")),
  items: z
    .array(
      z.object({
        bookId: z.string().min(1),
        batchNumber: z.string().min(2).max(60),
        quantity: z.coerce.number().int().positive(),
        unitCost: z.coerce.number().min(0),
        sellingPrice: z.coerce.number().positive(),
      })
    )
    .min(1, "Add at least one book to the purchase order."),
});

export const expenseCreateSchema = z.object({
  title: z.string().min(2, "Title is required.").max(140),
  category: z.enum([
    "RENT",
    "UTILITIES",
    "PACKAGING",
    "MARKETING",
    "SALARIES",
    "MAINTENANCE",
    "OTHER",
  ]),
  amount: z.coerce.number().positive("Amount must be greater than zero."),
  date: z.string().min(1, "Date is required."),
  vendor: z.string().max(120).optional().or(z.literal("")),
  reference: z.string().max(80).optional().or(z.literal("")),
  notes: z.string().max(400).optional().or(z.literal("")),
});

export const posSaleSchema = z.object({
  customerId: z.string().nullable().optional(),
  customerName: z.string().min(1).max(120).default("Walk-in Customer"),
  customerPhone: z.string().max(30).optional().or(z.literal("")),
  customerEmail: z.string().email().optional().or(z.literal("")),
  paymentMethod: z.enum(["CASH", "CARD", "MOBILE_BANKING"]),
  discount: z.coerce.number().min(0).default(0),
  applyTax: z.boolean().default(true),
  notes: z.string().max(300).optional().or(z.literal("")),
  items: z
    .array(
      z.object({
        bookId: z.string().min(1),
        quantity: z.coerce.number().int().positive(),
      })
    )
    .min(1, "Add at least one book to the bill."),
});

export const checkoutOrderSchema = z.object({
  customerName: z.string().min(2, "Full name is required.").max(120),
  customerEmail: z.string().email("Valid email is required."),
  customerPhone: z.string().min(6, "Phone number is required.").max(30),
  shippingAddress: z.string().min(5, "Shipping address is required.").max(300),
  shippingCity: z.string().min(2, "City is required.").max(80),
  paymentMethod: z.enum(["COD", "SSLCOMMERZ"]),
  notes: z.string().max(300).optional().or(z.literal("")),
  items: z
    .array(
      z.object({
        bookId: z.string().min(1),
        quantity: z.coerce.number().int().positive(),
      })
    )
    .min(1, "Your cart is empty."),
});

export const orderUpdateSchema = z.object({
  status: z.enum(["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]).optional(),
  paymentStatus: z.enum(["PENDING", "PAID", "FAILED", "REFUNDED", "CANCELLED"]).optional(),
  notes: z.string().max(400).optional(),
});

export const staffCreateSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  phone: z.string().max(30).optional().or(z.literal("")),
  role: z.enum(["SUPER_ADMIN", "STAFF"]),
});

export const staffUpdateSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().max(30).optional().or(z.literal("")),
  role: z.enum(["SUPER_ADMIN", "STAFF"]).optional(),
  isActive: z.boolean().optional(),
});

export const settingsUpdateSchema = z.object({
  storeName: z.string().min(2).max(120),
  tagline: z.string().max(200),
  email: z.string().email(),
  phone: z.string().max(40),
  address: z.string().max(300),
  currency: z.string().min(3).max(5),
  currencySymbol: z.string().min(1).max(5),
  taxRate: z.coerce.number().min(0).max(50),
  shippingCharge: z.coerce.number().min(0),
  freeShippingMin: z.coerce.number().min(0),
  sslStoreId: z.string().max(120),
  sslStorePasswd: z.string().max(120),
  sslIsLive: z.boolean(),
});

export const storefrontUpdateSchema = z.object({
  heroTitle: z.string().min(5).max(180),
  heroSubtitle: z.string().min(10).max(400),
  featuredBookIds: z.array(z.string()),
});

export const profileUpdateSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().max(30).optional().or(z.literal("")),
  address: z.string().max(300).optional().or(z.literal("")),
});

export const passwordUpdateSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  newPassword: z.string().min(6, "New password must be at least 6 characters.").max(100),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Name is required.").max(100),
  email: z.string().email("Valid email is required."),
  subject: z.string().min(3, "Subject is required.").max(150),
  message: z.string().min(10, "Message must be at least 10 characters.").max(2000),
});
