import { PrismaClient, Role, OrderChannel, OrderStatus, PaymentMethod, PaymentStatus, ExpenseCategory, PurchaseStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Folio & Spine Bookshop database...");

  // 1. Seed Users
  const adminHash = await bcrypt.hash("Admin@123", 12);
  const staffHash = await bcrypt.hash("Staff@123", 12);
  const customerHash = await bcrypt.hash("Customer@123", 12);

  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@folioandspine.com" },
    update: {},
    create: {
      name: "Tariqul Islam",
      email: "admin@folioandspine.com",
      passwordHash: adminHash,
      phone: "+880 1711-204501",
      address: "House 42, Road 11, Banani, Dhaka 1213",
      role: Role.SUPER_ADMIN,
      isActive: true,
    },
  });

  const staff = await prisma.user.upsert({
    where: { email: "staff@folioandspine.com" },
    update: {},
    create: {
      name: "Nadia Rahman",
      email: "staff@folioandspine.com",
      passwordHash: staffHash,
      phone: "+880 1712-889012",
      address: "Dhanmondi 27, Dhaka 1209",
      role: Role.STAFF,
      isActive: true,
    },
  });

  const customer1 = await prisma.user.upsert({
    where: { email: "customer@folioandspine.com" },
    update: {},
    create: {
      name: "Arif Chowdhury",
      email: "customer@folioandspine.com",
      passwordHash: customerHash,
      phone: "+880 1819-334455",
      address: "Apartment 4B, Road 71, Gulshan 2, Dhaka 1212",
      role: Role.CUSTOMER,
      isActive: true,
    },
  });

  const customer2 = await prisma.user.upsert({
    where: { email: "farhana.karim@example.com" },
    update: {},
    create: {
      name: "Farhana Karim",
      email: "farhana.karim@example.com",
      passwordHash: customerHash,
      phone: "+880 1911-667788",
      address: "Sector 7, Uttara, Dhaka 1230",
      role: Role.CUSTOMER,
      isActive: true,
    },
  });

  // 2. Seed Categories (Parent + Children)
  const fiction = await prisma.category.upsert({
    where: { slug: "literary-fiction" },
    update: {},
    create: {
      name: "Literary Fiction",
      slug: "literary-fiction",
      description: "Contemporary and classic works of enduring literary merit.",
    },
  });

  const translatedFiction = await prisma.category.upsert({
    where: { slug: "translated-fiction" },
    update: {},
    create: {
      name: "Translated Fiction",
      slug: "translated-fiction",
      description: "International novels rendered into luminous English prose.",
      parentId: fiction.id,
    },
  });

  const nonFiction = await prisma.category.upsert({
    where: { slug: "non-fiction" },
    update: {},
    create: {
      name: "Non-Fiction & Essays",
      slug: "non-fiction",
      description: "Essays, reportage, cultural criticism, and biography.",
    },
  });

  const history = await prisma.category.upsert({
    where: { slug: "history-politics" },
    update: {},
    create: {
      name: "History & Politics",
      slug: "history-politics",
      description: "South Asian history, global affairs, and archival scholarship.",
      parentId: nonFiction.id,
    },
  });

  const technology = await prisma.category.upsert({
    where: { slug: "technology-engineering" },
    update: {},
    create: {
      name: "Technology & Engineering",
      slug: "technology-engineering",
      description: "Software architecture, systems design, and computational craft.",
    },
  });

  const design = await prisma.category.upsert({
    where: { slug: "architecture-design" },
    update: {},
    create: {
      name: "Architecture & Design",
      slug: "architecture-design",
      description: "Typography, spatial design, and visual monographs.",
    },
  });

  const philosophy = await prisma.category.upsert({
    where: { slug: "philosophy" },
    update: {},
    create: {
      name: "Philosophy",
      slug: "philosophy",
      description: "Ethics, aesthetics, epistemology, and classical thought.",
    },
  });

  // 3. Seed 14 Realistic Books with Stock Batches
  const booksData = [
    {
      title: "The Shadow Lines",
      slug: "the-shadow-lines",
      isbn: "978-0-14-306656-9",
      author: "Amitav Ghosh",
      publisher: "Penguin India",
      categoryId: fiction.id,
      price: 680,
      discountPrice: 620,
      description:
        "Spanning Calcutta, Dhaka, and London across four decades, Amitav Ghosh's luminous novel traces how memory, borders, and private lives intersect with public history.",
      coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80",
      isFeatured: true,
      isBestseller: true,
      costPrice: 410,
      qty: 28,
    },
    {
      title: "Invisible Cities",
      slug: "invisible-cities",
      isbn: "978-0-15-645380-6",
      author: "Italo Calvino",
      publisher: "Harcourt",
      categoryId: translatedFiction.id,
      price: 890,
      discountPrice: null,
      description:
        "In a series of poetic dialogues between Marco Polo and Kublai Khan, Calvino invents fifty-five cities shaped by desire, memory, signs, and trade.",
      coverImage: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80",
      isFeatured: true,
      isBestseller: true,
      costPrice: 540,
      qty: 19,
    },
    {
      title: "Designing Data-Intensive Applications",
      slug: "designing-data-intensive-applications",
      isbn: "978-1-449-37332-0",
      author: "Martin Kleppmann",
      publisher: "O'Reilly Media",
      categoryId: technology.id,
      price: 3450,
      discountPrice: 3150,
      description:
        "The definitive architectural guide to reliability, scalability, and maintainability in modern distributed data systems.",
      coverImage: "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80",
      isFeatured: true,
      isBestseller: true,
      costPrice: 2200,
      qty: 14,
    },
    {
      title: "The Elements of Typographic Style",
      slug: "the-elements-of-typographic-style",
      isbn: "978-0-88179-212-6",
      author: "Robert Bringhurst",
      publisher: "Hartley & Marks",
      categoryId: design.id,
      price: 2650,
      discountPrice: null,
      description:
        "Widely regarded as the standard reference on typography, combining historical rigor with practical craft for print and digital editorial design.",
      coverImage: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80",
      isFeatured: true,
      isBestseller: false,
      costPrice: 1750,
      qty: 9,
    },
    {
      title: "A History of Bangladesh",
      slug: "a-history-of-bangladesh",
      isbn: "978-1-108-43619-9",
      author: "Willem van Schendel",
      publisher: "Cambridge University Press",
      categoryId: history.id,
      price: 1850,
      discountPrice: 1690,
      description:
        "A sweeping, deeply researched account of the Bengal delta from ancient riverine settlements to the birth and evolution of modern Bangladesh.",
      coverImage: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=600&q=80",
      isFeatured: true,
      isBestseller: true,
      costPrice: 1180,
      qty: 22,
    },
    {
      title: "The Rings of Saturn",
      slug: "the-rings-of-saturn",
      isbn: "978-0-8112-2618-9",
      author: "W. G. Sebald",
      publisher: "New Directions",
      categoryId: translatedFiction.id,
      price: 1120,
      discountPrice: null,
      description:
        "A meditative walking tour through coastal Suffolk that weaves together natural history, silk weaving, empire, and quiet decay.",
      coverImage: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=80",
      isFeatured: false,
      isBestseller: false,
      costPrice: 710,
      qty: 11,
    },
    {
      title: "In Praise of Shadows",
      slug: "in-praise-of-shadows",
      isbn: "978-0-918172-02-0",
      author: "Junichiro Tanizaki",
      publisher: "Leete's Island Books",
      categoryId: design.id,
      price: 740,
      discountPrice: 690,
      description:
        "An essential 1933 essay on Japanese aesthetics, paper, lacquerware, architecture, and the quiet beauty of dim interiors.",
      coverImage: "https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=600&q=80",
      isFeatured: true,
      isBestseller: false,
      costPrice: 440,
      qty: 16,
    },
    {
      title: "The Pragmatic Programmer",
      slug: "the-pragmatic-programmer",
      isbn: "978-0-13-595705-9",
      author: "David Thomas & Andrew Hunt",
      publisher: "Addison-Wesley",
      categoryId: technology.id,
      price: 2950,
      discountPrice: 2700,
      description:
        "Twentieth Anniversary Edition examining timeless habits of craftsmanship, orthogonality, tracer bullets, and pragmatic software delivery.",
      coverImage: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=600&q=80",
      isFeatured: false,
      isBestseller: true,
      costPrice: 1920,
      qty: 4, // Low stock alert trigger
    },
    {
      title: "Meditations (Gregory Hays Translation)",
      slug: "meditations-gregory-hays",
      isbn: "978-0-8129-6825-5",
      author: "Marcus Aurelius",
      publisher: "Modern Library",
      categoryId: philosophy.id,
      price: 920,
      discountPrice: 850,
      description:
        "Private notebooks of a Roman emperor practicing Stoic discipline, clarity of judgment, and composure amid uncertainty.",
      coverImage: "https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&w=600&q=80",
      isFeatured: false,
      isBestseller: true,
      costPrice: 550,
      qty: 25,
    },
    {
      title: "The Poetics of Space",
      slug: "the-poetics-of-space",
      isbn: "978-0-14-310752-1",
      author: "Gaston Bachelard",
      publisher: "Penguin Classics",
      categoryId: philosophy.id,
      price: 1180,
      discountPrice: null,
      description:
        "A philosophical inquiry into how domestic architecture—drawers, attics, thresholds, and corners—shapes human imagination.",
      coverImage: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=600&q=80",
      isFeatured: false,
      isBestseller: false,
      costPrice: 730,
      qty: 3, // Low stock alert trigger
    },
    {
      title: "The Remains of the Day",
      slug: "the-remains-of-the-day",
      isbn: "978-0-679-73172-6",
      author: "Kazuo Ishiguro",
      publisher: "Vintage International",
      categoryId: fiction.id,
      price: 840,
      discountPrice: 780,
      description:
        "A masterwork of restraint following an English butler's motoring trip across the West Country as he reckons with dignity, duty, and unspoken devotion.",
      coverImage: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=600&q=80",
      isFeatured: false,
      isBestseller: true,
      costPrice: 500,
      qty: 18,
    },
    {
      title: "A Philosophy of Software Design",
      slug: "a-philosophy-of-software-design",
      isbn: "978-1-7321022-1-7",
      author: "John Ousterhout",
      publisher: "Yaknyam Press",
      categoryId: technology.id,
      price: 2150,
      discountPrice: null,
      description:
        "A concise, rigorous treatise on decomposing complexity, designing deep modules, and writing maintainable abstractions.",
      coverImage: "https://images.unsplash.com/photo-1550399105-c4db5fb85c18?auto=format&fit=crop&w=600&q=80",
      isFeatured: false,
      isBestseller: false,
      costPrice: 1400,
      qty: 2, // Low stock alert trigger
    },
    {
      title: "The Warmth of Other Suns",
      slug: "the-warmth-of-other-suns",
      isbn: "978-0-679-76388-8",
      author: "Isabel Wilkerson",
      publisher: "Vintage",
      categoryId: history.id,
      price: 1480,
      discountPrice: 1350,
      description:
        "An epic narrative history of America's Great Migration told through the intimate journeys of three unforgettable families.",
      coverImage: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=600&q=80",
      isFeatured: false,
      isBestseller: false,
      costPrice: 920,
      qty: 12,
    },
    {
      title: "Slouching Towards Bethlehem",
      slug: "slouching-towards-bethlehem",
      isbn: "978-0-374-53138-6",
      author: "Joan Didion",
      publisher: "Farrar, Straus and Giroux",
      categoryId: nonFiction.id,
      price: 960,
      discountPrice: null,
      description:
        "Precision-crafted essays on 1960s California, self-respect, notebooks, and the quiet fractures of modern cultural life.",
      coverImage: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=600&q=80",
      isFeatured: false,
      isBestseller: false,
      costPrice: 590,
      qty: 15,
    },
  ];

  const createdBooks: Array<{ id: string; title: string; isbn: string; price: number; costPrice: number; batchId: string }> = [];

  for (let i = 0; i < booksData.length; i++) {
    const b = booksData[i];
    const book = await prisma.book.upsert({
      where: { slug: b.slug },
      update: {},
      create: {
        title: b.title,
        slug: b.slug,
        isbn: b.isbn,
        author: b.author,
        publisher: b.publisher,
        categoryId: b.categoryId,
        price: b.price,
        discountPrice: b.discountPrice,
        description: b.description,
        coverImage: b.coverImage,
        isFeatured: b.isFeatured,
        isBestseller: b.isBestseller,
      },
    });

    const batchNumber = `BTH-2026-${String(i + 1).padStart(3, "0")}`;
    const batch = await prisma.stockBatch.upsert({
      where: {
        bookId_batchNumber: {
          bookId: book.id,
          batchNumber,
        },
      },
      update: {},
      create: {
        bookId: book.id,
        batchNumber,
        costPrice: b.costPrice,
        sellingPrice: b.discountPrice ?? b.price,
        initialQty: b.qty + 5,
        remainingQty: b.qty,
        receivedDate: new Date(Date.now() - (20 - i) * 86400000),
        supplierName: i % 2 === 0 ? "Bengal Book Distributors" : "Global Academic Press Supply",
        notes: "Initial opening stock batch",
      },
    });

    createdBooks.push({
      id: book.id,
      title: book.title,
      isbn: book.isbn,
      price: b.discountPrice ?? b.price,
      costPrice: b.costPrice,
      batchId: batch.id,
    });
  }

  // 4. Store Settings
  await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "Folio & Spine Bookshop",
      tagline: "Curated Literary Editions & Independent Bookshop",
      email: "hello@folioandspine.com",
      phone: "+880 1711-204501",
      address: "House 42, Road 11, Banani, Dhaka 1213, Bangladesh",
      currency: "BDT",
      currencySymbol: "৳",
      taxRate: 5.0,
      shippingCharge: 80.0,
      freeShippingMin: 2000.0,
      sslStoreId: process.env.SSLCOMMERZ_STORE_ID || "testbox",
      sslStorePasswd: process.env.SSLCOMMERZ_STORE_PASSWD || "qwerty",
      sslIsLive: false,
      heroTitle: "Books chosen for permanence, read for clarity.",
      heroSubtitle:
        "An independent Dhaka bookshop curating literary fiction, history, essays, design monographs, and enduring translated editions.",
      featuredBookIds: createdBooks.slice(0, 4).map((b) => b.id),
    },
  });

  // 5. Seed Sample Purchase Order
  const existingPo = await prisma.purchaseOrder.findUnique({ where: { poNumber: "PO-2026-0001" } });
  if (!existingPo) {
    await prisma.purchaseOrder.create({
      data: {
        poNumber: "PO-2026-0001",
        supplierName: "Bengal Book Distributors",
        supplierContact: "+880 1711-998877",
        status: PurchaseStatus.RECEIVED,
        totalCost: 24550,
        notes: "Opening seasonal inventory order",
        receivedAt: new Date(Date.now() - 12 * 86400000),
        createdById: superAdmin.id,
        items: {
          create: [
            {
              bookId: createdBooks[0].id,
              batchNumber: "BTH-2026-001",
              quantity: 33,
              unitCost: 410,
              sellingPrice: 620,
            },
            {
              bookId: createdBooks[2].id,
              batchNumber: "BTH-2026-003",
              quantity: 5,
              unitCost: 2200,
              sellingPrice: 3150,
            },
          ],
        },
      },
    });
  }

  // 6. Seed Sample Orders (Online + POS across recent days for Dashboard charts)
  const sampleOrders = [
    {
      orderNumber: "ORD-2026-1001",
      channel: OrderChannel.ONLINE,
      status: OrderStatus.DELIVERED,
      paymentMethod: PaymentMethod.SSLCOMMERZ,
      paymentStatus: PaymentStatus.PAID,
      customerId: customer1.id,
      customerName: customer1.name,
      customerEmail: customer1.email,
      customerPhone: customer1.phone,
      shippingAddress: customer1.address,
      shippingCity: "Dhaka",
      daysAgo: 6,
      books: [
        { idx: 0, qty: 2 },
        { idx: 2, qty: 1 },
      ],
    },
    {
      orderNumber: "ORD-2026-1002",
      channel: OrderChannel.POS,
      status: OrderStatus.DELIVERED,
      paymentMethod: PaymentMethod.CASH,
      paymentStatus: PaymentStatus.PAID,
      customerId: null,
      customerName: "Walk-in Reader",
      customerEmail: null,
      customerPhone: "+880 1715-223344",
      shippingAddress: null,
      shippingCity: null,
      staffId: staff.id,
      daysAgo: 4,
      books: [
        { idx: 1, qty: 1 },
        { idx: 6, qty: 2 },
      ],
    },
    {
      orderNumber: "ORD-2026-1003",
      channel: OrderChannel.ONLINE,
      status: OrderStatus.PROCESSING,
      paymentMethod: PaymentMethod.COD,
      paymentStatus: PaymentStatus.PENDING,
      customerId: customer2.id,
      customerName: customer2.name,
      customerEmail: customer2.email,
      customerPhone: customer2.phone,
      shippingAddress: customer2.address,
      shippingCity: "Dhaka",
      daysAgo: 2,
      books: [
        { idx: 4, qty: 1 },
        { idx: 8, qty: 1 },
      ],
    },
    {
      orderNumber: "ORD-2026-1004",
      channel: OrderChannel.POS,
      status: OrderStatus.DELIVERED,
      paymentMethod: PaymentMethod.CARD,
      paymentStatus: PaymentStatus.PAID,
      customerId: customer1.id,
      customerName: customer1.name,
      customerEmail: customer1.email,
      customerPhone: customer1.phone,
      shippingAddress: null,
      shippingCity: null,
      staffId: superAdmin.id,
      daysAgo: 0,
      books: [
        { idx: 3, qty: 1 },
        { idx: 10, qty: 1 },
      ],
    },
    {
      orderNumber: "ORD-2026-1005",
      channel: OrderChannel.ONLINE,
      status: OrderStatus.PENDING,
      paymentMethod: PaymentMethod.COD,
      paymentStatus: PaymentStatus.PENDING,
      customerId: customer2.id,
      customerName: customer2.name,
      customerEmail: customer2.email,
      customerPhone: customer2.phone,
      shippingAddress: customer2.address,
      shippingCity: "Dhaka",
      daysAgo: 0,
      books: [{ idx: 7, qty: 1 }],
    },
  ];

  for (const ord of sampleOrders) {
    const exists = await prisma.order.findUnique({ where: { orderNumber: ord.orderNumber } });
    if (exists) continue;

    let subtotal = 0;
    const itemCreates = ord.books.map(({ idx, qty }) => {
      const b = createdBooks[idx];
      const lineTotal = b.price * qty;
      subtotal += lineTotal;
      return {
        bookId: b.id,
        batchId: b.batchId,
        titleSnapshot: b.title,
        isbnSnapshot: b.isbn,
        quantity: qty,
        unitPrice: b.price,
        unitCost: b.costPrice,
        totalPrice: lineTotal,
      };
    });

    const shippingCost = ord.channel === OrderChannel.ONLINE && subtotal < 2000 ? 80 : 0;
    const tax = Number((subtotal * 0.05).toFixed(2));
    const total = Number((subtotal + tax + shippingCost).toFixed(2));
    const createdAt = new Date(Date.now() - ord.daysAgo * 86400000);

    await prisma.order.create({
      data: {
        orderNumber: ord.orderNumber,
        channel: ord.channel,
        status: ord.status,
        paymentMethod: ord.paymentMethod,
        paymentStatus: ord.paymentStatus,
        subtotal,
        discount: 0,
        tax,
        shippingCost,
        total,
        customerId: ord.customerId,
        customerName: ord.customerName,
        customerEmail: ord.customerEmail,
        customerPhone: ord.customerPhone,
        shippingAddress: ord.shippingAddress,
        shippingCity: ord.shippingCity,
        staffId: ord.staffId ?? null,
        createdAt,
        items: { create: itemCreates },
      },
    });
  }

  // 7. Seed Operational Expenses
  const existingExpenses = await prisma.expense.count();
  if (existingExpenses === 0) {
    await prisma.expense.createMany({
      data: [
        {
          title: "Banani Flagship Store Rent",
          category: ExpenseCategory.RENT,
          amount: 45000,
          date: new Date(Date.now() - 10 * 86400000),
          vendor: "Banani Commercial Estates",
          reference: "RENT-2026-12",
          recordedById: superAdmin.id,
        },
        {
          title: "Electricity & Fiber Internet",
          category: ExpenseCategory.UTILITIES,
          amount: 8400,
          date: new Date(Date.now() - 7 * 86400000),
          vendor: "DESCO & Link3",
          reference: "UTIL-2026-12",
          recordedById: superAdmin.id,
        },
        {
          title: "Archival Kraft Wraps & Book Mailers",
          category: ExpenseCategory.PACKAGING,
          amount: 6200,
          date: new Date(Date.now() - 5 * 86400000),
          vendor: "Dhaka Paper Craft",
          reference: "PKG-2026-041",
          recordedById: staff.id,
        },
        {
          title: "Staff Monthly Payroll",
          category: ExpenseCategory.SALARIES,
          amount: 32000,
          date: new Date(Date.now() - 3 * 86400000),
          vendor: "Internal Payroll",
          reference: "PAY-2026-12",
          recordedById: superAdmin.id,
        },
        {
          title: "Literary Journal Print Feature",
          category: ExpenseCategory.MARKETING,
          amount: 5500,
          date: new Date(Date.now() - 1 * 86400000),
          vendor: "Dhaka Review Quarterly",
          reference: "MKT-2026-19",
          recordedById: superAdmin.id,
        },
      ],
    });
  }

  // 8. Seed Blog Posts
  const blogPosts = [
    {
      title: "On Building a Personal Library That Outlives Trends",
      slug: "building-a-personal-library",
      excerpt:
        "Why a deliberate shelf of fifty rereadable volumes offers more clarity than an endless feed of summaries.",
      content: `A personal library is never finished, nor is it meant to be an archive of everything you have already read. As Umberto Eco observed, the unread books on our shelves are the most valuable ones—they act as a quiet measure of what remains to be discovered.

When curating a home shelf, begin with editions whose typography and binding invite returning to the text years later. Keep a small notebook beside your reading chair rather than marking margins indiscriminately, and let subjects converse across categories: place a monograph on Japanese joinery beside an essay on software modularity, or a history of the Bengal delta beside translated European fiction.

At Folio & Spine, our buyers evaluate every title against a single question: will a reader still be glad to own this edition five years from now?`,
      coverImage: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80",
      authorName: "Tariqul Islam",
      category: "Essays",
      publishedAt: new Date(Date.now() - 9 * 86400000),
    },
    {
      title: "Notes on Paper Grain, Sewn Bindings, and Reading Comfort",
      slug: "paper-grain-and-sewn-bindings",
      excerpt:
        "A look inside the physical craft that separates a flat-lying edition from a stiff paperback.",
      content: `Most readers sense the difference between a well-made book and a hastily manufactured one before finishing the first chapter, even if they cannot name the cause. The secret almost always lies in paper grain direction and binding geometry.

When paper grain runs parallel to the spine, pages turn effortlessly and relax open on a desk without fighting your hands. Pair short-grain cream uncoated stock with Smyth-sewn signatures, and a 500-page volume becomes a pleasure to hold for hours.

We prioritize publishers who still invest in generous inner margins, readable serif typefaces, and glare-free paper.`,
      coverImage: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80",
      authorName: "Nadia Rahman",
      category: "Bookcraft",
      publishedAt: new Date(Date.now() - 4 * 86400000),
    },
    {
      title: "Winter Reading List: Six Essential Works of South Asian History",
      slug: "winter-reading-list-south-asian-history",
      excerpt:
        "From riverine trade networks to architectural modernism, six books that deepen our understanding of the region.",
      content: `Understanding contemporary South Asia requires looking beyond headlines toward long-form scholarship and archival storytelling. This season our staff selected six titles spanning environmental history, urban planning, and literary memoir.

Highlights include Willem van Schendel's landmark survey of Bangladesh alongside Amitav Ghosh's explorations of memory across borders. All six volumes are stocked in-store at our Banani reading room and available for nationwide courier delivery.`,
      coverImage: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1200&q=80",
      authorName: "Folio Editorial Desk",
      category: "Curated Lists",
      publishedAt: new Date(Date.now() - 1 * 86400000),
    },
  ];

  for (const post of blogPosts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {},
      create: post,
    });
  }

  // 9. Seed Initial Activity Log
  const logCount = await prisma.activityLog.count();
  if (logCount === 0) {
    await prisma.activityLog.create({
      data: {
        userId: superAdmin.id,
        action: "SYSTEM_SEED",
        entityType: "SYSTEM",
        description: "Initialized Folio & Spine Bookshop catalog, stock batches, and store settings.",
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
