const CATEGORIES = [
  "All Product",
  "For Home",
  "For Music",
  "For Tech",
  "For Storage",
  "Appliances",
  "Audio & Video",
  "Automotive",
  "Baby Products",
  "Beauty & Care",
  "Books",
  "Cameras",
  "Clothing",
  "Computers",
  "Electronics",
  "Fitness",
  "Furniture",
  "Gaming",
  "Gardening",
  "Groceries",
  "Health",
  "Jewelry",
  "Kitchen",
  "Lighting",
  "Luggage",
  "Accessories",
  "Movies & TV",
  "Instruments",
  "Office Supplies",
  "Outdoors",
  "Pet Supplies",
  "Photography",
  "Shoes",
  "Smart Home",
  "Software",
  "Sports",
  "Stationery",
  "Tools",
  "Toys",
  "Travel",
  "Watches",
  "Wearables",
];

/** Sharper, consistently sized product photos from Unsplash */
export function optimizeImageUrl(url, size = 640) {
  if (!url || !url.includes("unsplash.com")) return url;
  const id = url.split("?")[0];
  return `${id}?w=${size}&h=${size}&fit=crop&auto=format&q=92&fm=webp&cs=tinysrgb`;
}

const IMAGE_SETS = {
  "For Home": [
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7",
    "https://images.unsplash.com/photo-1555041469-a586c61ea9bc",
    "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace",
  ],
  "For Music": [
    "https://images.unsplash.com/photo-1511379938547-c1f69419868d",
    "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f",
    "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4",
  ],
  "For Tech": [
    "https://images.unsplash.com/photo-1498049794561-7780e7231661",
    "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2",
    "https://images.unsplash.com/photo-1517336714731-489689fd1ca8",
  ],
  "Smart Home": [
    "https://images.unsplash.com/photo-1558002038-1055907df827",
    "https://images.unsplash.com/photo-1558618666-fcd25c85cd64",
    "https://images.unsplash.com/photo-1593784991095-a205069470b6",
  ],
  "Electronics":[
    "https://mns.com.pk/wp-content/uploads/2020/04/DW10500.jpg",
    "https://mns.com.pk/wp-content/uploads/2020/04/DW10500.jpg",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRBoCYuNVCuzuVRKreIWB4SoCKcmSDDpnHeaHeMzSCmtg&s",
  ],
  default: [
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30",
    "https://images.unsplash.com/photo-1560343090-f0409e92763a",
    "https://images.unsplash.com/photo-1572635196233-8f0f41b45173",
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff",
    "https://images.unsplash.com/photo-1434389677669-e08b4cac3105",
  ],
};

function randomPrice(min = 10, max = 310) {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function randomRating() {
  return Math.round((Math.random() * 2 + 3) * 10) / 10;
}

function randomReviews() {
  return Math.floor(Math.random() * 2900) + 50;
}

function getImage(category, index) {
  const set = IMAGE_SETS[category] || IMAGE_SETS.default;
  return optimizeImageUrl(set[index % set.length]);
}

function generateProducts() {
  const products = [];
  let id = 1;

  CATEGORIES.filter((c) => c !== "All Product").forEach((category) => {
    const count = category.startsWith("For ") ? 6 : 3;
    for (let i = 1; i <= count; i++) {
      const shortCat = category.replace("For ", "");
      products.push({
        id: `prod_${id++}`,
        name: `${shortCat} Item ${i}`,
        category,
        price: randomPrice(),
        rating: randomRating(),
        reviews: randomReviews(),
        image: getImage(category, i),
        description: `Premium quality ${shortCat.toLowerCase()} product designed for modern living. Features durable materials, sleek design, and excellent performance. Perfect for everyday use with outstanding customer satisfaction.`,
        stock: Math.floor(Math.random() * 50) + 10,
        featured: i <= 2 && ["For Home", "For Tech", "Smart Home", "Beauty & Care"].includes(category),
        sellerId: "demo_seller",
        createdAt: Date.now() - id * 10000,
      });
    }
  });

  return products;
}

export const SEED_PRODUCTS = generateProducts();
export const CATEGORIES_LIST = CATEGORIES;

export const RECOMMENDATIONS = [
  {
    id: "rec_1",
    name: "Ceramic Mug",
    category: "For Home",
    price: 24.9,
    rating: 4.8,
    reviews: 1100,
    image: optimizeImageUrl("https://images.unsplash.com/photo-1514228742587-6b1558fcca3d"),
    description: "Handcrafted ceramic coffee mug with elegant finish.",
  },
  {
    id: "rec_2",
    name: "Luxury Perfume",
    category: "Beauty & Care",
    price: 140.0,
    rating: 5.0,
    reviews: 950,
    image: optimizeImageUrl("https://images.unsplash.com/photo-1541643600914-78b084683601"),
    description: "Premium fragrance with long-lasting scent.",
  },
  {
    id: "rec_3",
    name: "Pro Laptop Desk",
    category: "For Tech",
    price: 1299.0,
    rating: 4.9,
    reviews: 1400,
    image: optimizeImageUrl("https://images.unsplash.com/photo-1527864550417-7fd91fc51a46"),
    description: "Ergonomic laptop workstation for professionals.",
  },
  {
    id: "rec_4",
    name: "Mechanical Keyboard",
    category: "For Tech",
    price: 85.0,
    rating: 4.5,
    reviews: 830,
    image: optimizeImageUrl("https://images.unsplash.com/photo-1587829741301-dc798b83add3"),
    description: "RGB mechanical keyboard with tactile switches.",
  },
];
