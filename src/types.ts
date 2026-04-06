export interface Video {
  id: string;
  title: string;
  thumbnail: string;
  videoUrl: string;
  authorUid?: string;
  authorName?: string;
  authorAvatar?: string;
  author?: {
    id: string;
    name: string;
    avatar: string;
    subscribers: string;
  };
  views: number | string;
  createdAt: any;
  duration: string;
  description: string;
  category: string;
  trending?: boolean;
  visibility?: 'public' | 'unlisted' | 'private';
}

export const MOCK_VIDEOS: Video[] = [
  {
    id: '1',
    title: 'Building a Minimalist Workspace for 2024',
    thumbnail: 'https://picsum.photos/seed/workspace/1280/720',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    author: {
      id: 'u1',
      name: 'Alex Design',
      avatar: 'https://picsum.photos/seed/alex/100/100',
      subscribers: '1.2M'
    },
    views: '245K',
    createdAt: '2 days ago',
    duration: '12:45',
    description: 'In this video, I take you through my process of designing a minimalist workspace that boosts productivity and looks aesthetic.',
    category: 'Design',
    trending: true
  },
  {
    id: '2',
    title: 'The Future of AI in Creative Industries',
    thumbnail: 'https://picsum.photos/seed/ai/1280/720',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    author: {
      id: 'u2',
      name: 'Tech Insider',
      avatar: 'https://picsum.photos/seed/tech/100/100',
      subscribers: '850K'
    },
    views: '1.2M',
    createdAt: '5 hours ago',
    duration: '18:20',
    description: 'AI is changing everything. We explore how generative models are impacting designers, writers, and musicians.',
    category: 'Technology',
    trending: true
  },
  {
    id: '3',
    title: 'Top 10 Hidden Gems in Tokyo',
    thumbnail: 'https://picsum.photos/seed/tokyo/1280/720',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    author: {
      id: 'u3',
      name: 'Wanderlust',
      avatar: 'https://picsum.photos/seed/travel/100/100',
      subscribers: '340K'
    },
    views: '89K',
    createdAt: '1 week ago',
    duration: '15:10',
    description: 'Beyond Shibuya and Shinjuku, Tokyo has so many hidden spots. Here are my favorite 10 gems.',
    category: 'Travel'
  },
  {
    id: '4',
    title: 'How to Cook the Perfect Ramen at Home',
    thumbnail: 'https://picsum.photos/seed/ramen/1280/720',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    author: {
      id: 'u4',
      name: 'Chef Kenji',
      avatar: 'https://picsum.photos/seed/chef/100/100',
      subscribers: '2.1M'
    },
    views: '3.4M',
    createdAt: '3 days ago',
    duration: '22:05',
    description: 'Master the art of ramen. From the broth to the noodles, I show you every step for a restaurant-quality bowl.',
    category: 'Cooking',
    trending: true
  },
  {
    id: '5',
    title: 'Cyberpunk 2077: Phantom Liberty Review',
    thumbnail: 'https://picsum.photos/seed/gaming/1280/720',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    author: {
      id: 'u5',
      name: 'GameSpotlight',
      avatar: 'https://picsum.photos/seed/game/100/100',
      subscribers: '5.6M'
    },
    views: '12M',
    createdAt: '1 month ago',
    duration: '14:30',
    description: 'Is Phantom Liberty the redemption Cyberpunk needed? We dive deep into the expansion.',
    category: 'Gaming'
  },
  {
    id: '6',
    title: 'Morning Routine of a Software Engineer',
    thumbnail: 'https://picsum.photos/seed/code/1280/720',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    author: {
      id: 'u6',
      name: 'DevLife',
      avatar: 'https://picsum.photos/seed/dev/100/100',
      subscribers: '120K'
    },
    views: '45K',
    createdAt: '12 hours ago',
    duration: '08:15',
    description: 'A realistic look at how I start my day as a remote software engineer.',
    category: 'Lifestyle'
  },
  {
    id: '7',
    title: 'Lo-Fi Beats for Studying and Coding',
    thumbnail: 'https://picsum.photos/seed/lofi/1280/720',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    author: {
      id: 'u7',
      name: 'ChillVibes',
      avatar: 'https://picsum.photos/seed/music/100/100',
      subscribers: '4.5M'
    },
    views: '12M',
    createdAt: 'Live',
    duration: '24:00:00',
    description: 'Relaxing lo-fi beats to help you focus on your work or study.',
    category: 'Music',
    trending: true
  },
  {
    id: '8',
    title: 'The Art of Street Photography in NYC',
    thumbnail: 'https://picsum.photos/seed/nyc/1280/720',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    author: {
      id: 'u8',
      name: 'LensMaster',
      avatar: 'https://picsum.photos/seed/photo/100/100',
      subscribers: '210K'
    },
    views: '156K',
    createdAt: '4 days ago',
    duration: '11:40',
    description: 'Join me on the streets of New York as I capture the essence of the city through my lens.',
    category: 'Lifestyle'
  }
];

export interface Short {
  id: string;
  videoUrl: string;
  author: {
    id: string;
    name: string;
    avatar: string;
  };
  caption: string;
  music: string;
  likes: string;
  comments: string;
  shares: string;
}

export const MOCK_SHORTS: Short[] = [
  {
    id: 's1',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    author: {
      id: 'u1',
      name: 'Alex Design',
      avatar: 'https://picsum.photos/seed/alex/100/100',
    },
    caption: 'Building the ultimate minimalist desk setup for 2024! 💻✨ #desksetup #minimalism',
    music: 'Original Audio - Alex Design',
    likes: '124K',
    comments: '1.2K',
    shares: '45K'
  },
  {
    id: 's2',
    videoUrl: 'https://www.w3schools.com/html/movie.mp4',
    author: {
      id: 'u2',
      name: 'Tech Insider',
      avatar: 'https://picsum.photos/seed/tech/100/100',
    },
    caption: 'This new AI tool is absolutely mind-blowing! 🤯 #ai #tech #future',
    music: 'Future Vibes - Tech Beats',
    likes: '89K',
    comments: '856',
    shares: '12K'
  },
  {
    id: 's3',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    author: {
      id: 'u3',
      name: 'Wanderlust',
      avatar: 'https://picsum.photos/seed/travel/100/100',
    },
    caption: 'POV: You found the most peaceful spot in Tokyo 🇯🇵⛩️ #tokyo #travel #japan',
    music: 'Zen Garden - Lofi Girl',
    likes: '256K',
    comments: '3.4K',
    shares: '89K'
  }
];

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'subscription' | 'upload';
  user: {
    name: string;
    avatar: string;
  };
  content: string;
  time: string;
  isRead: boolean;
  videoThumbnail?: string;
}

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    type: 'like',
    user: { name: 'Sarah Chen', avatar: 'https://picsum.photos/seed/sarah/100/100' },
    content: 'liked your video "Building a Minimalist Workspace"',
    time: '2 mins ago',
    isRead: false,
    videoThumbnail: 'https://picsum.photos/seed/workspace/120/68'
  },
  {
    id: 'n2',
    type: 'comment',
    user: { name: 'Marcus J.', avatar: 'https://picsum.photos/seed/marcus/100/100' },
    content: 'commented: "This setup is goals! Where did you get the desk?"',
    time: '1 hour ago',
    isRead: false,
    videoThumbnail: 'https://picsum.photos/seed/workspace/120/68'
  },
  {
    id: 'n3',
    type: 'subscription',
    user: { name: 'Elena Rodriguez', avatar: 'https://picsum.photos/seed/elena/100/100' },
    content: 'subscribed to your channel',
    time: '3 hours ago',
    isRead: true
  },
  {
    id: 'n4',
    type: 'upload',
    user: { name: 'Tech Insider', avatar: 'https://picsum.photos/seed/tech/100/100' },
    content: 'uploaded: "The Future of AI in Creative Industries"',
    time: '5 hours ago',
    isRead: true,
    videoThumbnail: 'https://picsum.photos/seed/ai/120/68'
  },
  {
    id: 'n5',
    type: 'like',
    user: { name: 'David Kim', avatar: 'https://picsum.photos/seed/david/100/100' },
    content: 'liked your comment on "Top 10 Hidden Gems in Tokyo"',
    time: 'Yesterday',
    isRead: true
  }
];

export interface CreatorStats {
  totalEarnings: {
    monthly: string;
    yearly: string;
    change: string;
  };
  adRevenue: {
    cpm: string;
    cpc: string;
    cpv: string;
  };
  eligibility: {
    subscribers: { current: number; target: number };
    watchHours: { current: number; target: number };
  };
  recentVideos: {
    id: string;
    title: string;
    revenue: string;
    views: string;
    thumbnail: string;
  }[];
  analyticsData: {
    name: string;
    views: number;
    revenue: number;
  }[];
}

export const MOCK_CREATOR_STATS: CreatorStats = {
  totalEarnings: {
    monthly: '$4,285.50',
    yearly: '$52,420.00',
    change: '+12.5%'
  },
  adRevenue: {
    cpm: '$8.20',
    cpc: '$0.45',
    cpv: '$0.02'
  },
  eligibility: {
    subscribers: { current: 850, target: 1000 },
    watchHours: { current: 3200, target: 4000 }
  },
  recentVideos: [
    {
      id: 'v1',
      title: '10 Minimalist Desk Setup Ideas',
      revenue: '$450.20',
      views: '125K',
      thumbnail: 'https://picsum.photos/seed/desk/120/68'
    },
    {
      id: 'v2',
      title: 'My Morning Routine in Tokyo',
      revenue: '$320.15',
      views: '89K',
      thumbnail: 'https://picsum.photos/seed/tokyo/120/68'
    },
    {
      id: 'v3',
      title: 'How I Built My First App',
      revenue: '$280.50',
      views: '76K',
      thumbnail: 'https://picsum.photos/seed/app/120/68'
    }
  ],
  analyticsData: [
    { name: 'Mon', views: 4000, revenue: 120 },
    { name: 'Tue', views: 3000, revenue: 90 },
    { name: 'Wed', views: 2000, revenue: 70 },
    { name: 'Thu', views: 2780, revenue: 85 },
    { name: 'Fri', views: 1890, revenue: 60 },
    { name: 'Sat', views: 2390, revenue: 75 },
    { name: 'Sun', views: 3490, revenue: 110 },
  ]
};
