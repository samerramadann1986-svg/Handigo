export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  chef: string;
  price: number;
  oldPrice?: number;
  rating: number;
  image: string;
  category: string;
  description: string;
  ingredients: string[];
  allergies: string;
  reviews?: Review[];
}

export interface CartItem extends Product {
  quantity: number;
  deliveryType?: 'ASAP' | 'Scheduled';
  deliveryDate?: string;
  deliveryTime?: string;
  deliveryAddress?: string;
}

export const CATEGORIES: Category[] = [
  { id: 'pastries', name: 'Pastries', icon: '🥐' },
  { id: 'casseroles', name: 'Casseroles', icon: '🥘' },
  { id: 'grilled', name: 'Grilled', icon: '🍢' },
  { id: 'desserts', name: 'Desserts', icon: '🍰' },
  { id: 'beverages', name: 'Beverages', icon: '🥤' },
];

export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Authentic Lamb Kabsa',
    chef: "Mama Sarah's Kitchen",
    price: 12.50,
    oldPrice: 15.00,
    rating: 4.8,
    image: 'https://picsum.photos/seed/kabsa/400/400',
    category: 'casseroles',
    description: 'Traditional Saudi rice dish with tender lamb, aromatic spices, and toasted nuts.',
    ingredients: ['Lamb', 'Basmati Rice', 'Kabsa Spices', 'Almonds', 'Raisins'],
    allergies: 'Contains nuts (almonds).',
    reviews: [
      { id: 'r1', userName: 'Khalid M.', rating: 5, comment: 'Best Kabsa I have ever had! Tastes like home.', date: '2024-02-15' },
      { id: 'r2', userName: 'Sara J.', rating: 4, comment: 'Very delicious, but a bit too much rice for one person.', date: '2024-02-10' }
    ]
  },
  {
    id: '2',
    name: 'Homemade Beef Lasagna',
    chef: "Sarah's Kitchen",
    price: 14.50,
    rating: 4.8,
    image: 'https://picsum.photos/seed/lasagna/400/400',
    category: 'pastries',
    description: 'Premium ground beef, fresh pasta sheets, homemade tomato sauce, mozzarella cheese, parmesan, garlic, onions, fresh basil, and a secret blend of herbs.',
    ingredients: ['Ground Beef', 'Pasta Sheets', 'Tomato Sauce', 'Mozzarella', 'Parmesan'],
    allergies: 'Contains dairy (mozzarella, parmesan, butter), gluten (wheat pasta), and celery. May contain traces of nuts.',
    reviews: [
      { id: 'r3', userName: 'John D.', rating: 5, comment: 'The layers are perfect. Very cheesy!', date: '2024-02-18' }
    ]
  },
  {
    id: '3',
    name: 'Sourdough Special',
    chef: "The Artisan Baker",
    price: 6.50,
    rating: 4.9,
    image: 'https://picsum.photos/seed/bread/400/400',
    category: 'pastries',
    description: 'Hand-kneaded with 24h fermentation. Limited daily batch.',
    ingredients: ['Flour', 'Water', 'Salt', 'Sourdough Starter'],
    allergies: 'Contains gluten.',
    reviews: [
      { id: 'r4', userName: 'Emily R.', rating: 5, comment: 'Crispy crust and soft inside. Amazing sourdough.', date: '2024-02-20' }
    ]
  },
  {
    id: '4',
    name: 'Greek Salad',
    chef: "Sarah's Kitchen",
    price: 8.00,
    rating: 4.7,
    image: 'https://picsum.photos/seed/salad/400/400',
    category: 'desserts',
    description: 'Fresh mediterranean salad with feta cheese and olives.',
    ingredients: ['Cucumber', 'Tomato', 'Feta', 'Olives', 'Onion'],
    allergies: 'Contains dairy.',
    reviews: [
      { id: 'r5', userName: 'Omar A.', rating: 4, comment: 'Very fresh ingredients. Great for a light lunch.', date: '2024-02-22' }
    ]
  }
];

export interface Address {
  id: string;
  label: string;
  line1: string;
  line2?: string;
  line3?: string;
  isDefault: boolean;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  addresses: Address[];
}

export const MOCK_USER: UserProfile = {
  firstName: 'Ahmed',
  lastName: 'Ali',
  phone: '+966 50 123 4567',
  email: 'ahmed.ali@example.com',
  addresses: [
    {
      id: 'addr-1',
      label: 'Home',
      line1: 'Al Olaya District',
      line2: 'Building 42, Apt 5',
      line3: 'Riyadh, Saudi Arabia',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Office',
      line1: 'King Fahd Road',
      line2: 'Level 15, Tower B',
      line3: 'Riyadh, Saudi Arabia',
      isDefault: false,
    }
  ]
};

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: 'preparing' | 'delivering' | 'completed' | 'cancelled';
  date: string;
  estimatedArrival?: string;
  progress: number; // 0 to 100
}

export const MOCK_ORDERS: Order[] = [
  {
    id: '8842',
    items: [
      {
        id: '1',
        name: 'Authentic Lamb Kabsa',
        chef: "Mama Sarah's Kitchen",
        price: 12.50,
        oldPrice: 15.00,
        rating: 4.8,
        image: 'https://picsum.photos/seed/kabsa/400/400',
        category: 'casseroles',
        description: 'Traditional Saudi rice dish with tender lamb, aromatic spices, and toasted nuts.',
        ingredients: ['Lamb', 'Basmati Rice', 'Kabsa Spices', 'Almonds', 'Raisins'],
        allergies: 'Contains nuts (almonds).',
        quantity: 1
      }
    ],
    total: 12.50,
    status: 'preparing',
    date: '2024-02-24',
    estimatedArrival: '25-30 mins',
    progress: 65
  },
  {
    id: '8841',
    items: [
      {
        id: '2',
        name: 'Homemade Beef Lasagna',
        chef: "Sarah's Kitchen",
        price: 14.50,
        rating: 4.8,
        image: 'https://picsum.photos/seed/lasagna/400/400',
        category: 'pastries',
        description: 'Premium ground beef, fresh pasta sheets, homemade tomato sauce, mozzarella cheese, parmesan, garlic, onions, fresh basil, and a secret blend of herbs.',
        ingredients: ['Ground Beef', 'Pasta Sheets', 'Tomato Sauce', 'Mozzarella', 'Parmesan'],
        allergies: 'Contains dairy (mozzarella, parmesan, butter), gluten (wheat pasta), and celery. May contain traces of nuts.',
        quantity: 1
      },
      {
        id: '4',
        name: 'Greek Salad',
        chef: "Sarah's Kitchen",
        price: 8.00,
        rating: 4.7,
        image: 'https://picsum.photos/seed/salad/400/400',
        category: 'desserts',
        description: 'Fresh mediterranean salad with feta cheese and olives.',
        ingredients: ['Cucumber', 'Tomato', 'Feta', 'Olives', 'Onion'],
        allergies: 'Contains dairy.',
        quantity: 1
      }
    ],
    total: 22.50,
    status: 'completed',
    date: '2024-02-20',
    progress: 100
  }
];

export interface SearchHistoryItem {
  id: string;
  productId: string;
  timestamp: number;
}

export interface ScheduledOrder {
  id: string;
  date: string; // YYYY-MM-DD
  timeSlot: 'morning' | 'afternoon' | 'evening';
  items: CartItem[];
  recurring?: 'weekly' | 'monthly';
  status: 'scheduled' | 'preparing' | 'out-for-delivery' | 'delivered';
}

export const MOCK_SEARCH_HISTORY: SearchHistoryItem[] = [
  { id: 'sh-1', productId: '1', timestamp: Date.now() - 100000 },
  { id: 'sh-2', productId: '2', timestamp: Date.now() - 200000 },
  { id: 'sh-3', productId: '3', timestamp: Date.now() - 300000 },
];
