import type { Creator, CreatorWork } from '../components/CreatorProfile';
import type { Review } from '../components/ReviewSystem';

// Demo Creators
export const demoCreators: Creator[] = [
  {
    id: 'creator_1',
    username: 'alex_chen',
    displayName: 'Alex Chen',
    avatar: '🎨',
    bio: 'Award-winning graphic designer and digital artist with 8+ years of experience. Specializing in brand identity, UI/UX design, and creative illustrations.',
    joinDate: new Date('2022-03-15'),
    totalSales: 47,
    totalRevenue: 12450,
    averageRating: 4.8,
    totalReviews: 23,
    verified: true,
    specialties: ['Graphic Design', 'Brand Identity', 'UI/UX', 'Illustration'],
    socialLinks: {
      website: 'https://alexchen.design',
      twitter: 'https://twitter.com/alexchen_design',
      linkedin: 'https://linkedin.com/in/alexchen',
      github: 'https://github.com/alexchen'
    }
  },
  {
    id: 'creator_2',
    username: 'sarah_martinez',
    displayName: 'Sarah Martinez',
    avatar: '🎵',
    bio: 'Professional music producer and composer. Creating original music for films, games, and commercial projects. Grammy-nominated for Best Soundtrack.',
    joinDate: new Date('2021-11-08'),
    totalSales: 89,
    totalRevenue: 28750,
    averageRating: 4.9,
    totalReviews: 67,
    verified: true,
    specialties: ['Music Production', 'Film Scoring', 'Game Audio', 'Sound Design'],
    socialLinks: {
      website: 'https://sarahmartinez.com',
      twitter: 'https://twitter.com/sarah_music',
      linkedin: 'https://linkedin.com/in/sarahmartinez'
    }
  },
  {
    id: 'creator_3',
    username: 'mike_rodriguez',
    displayName: 'Mike Rodriguez',
    avatar: '💻',
    bio: 'Full-stack developer and software architect. Building scalable web applications and mobile apps. Open source contributor and tech mentor.',
    joinDate: new Date('2023-01-22'),
    totalSales: 34,
    totalRevenue: 15680,
    averageRating: 4.6,
    totalReviews: 28,
    verified: true,
    specialties: ['Web Development', 'Mobile Apps', 'API Design', 'DevOps'],
    socialLinks: {
      website: 'https://mikerodriguez.dev',
      twitter: 'https://twitter.com/mike_dev',
      github: 'https://github.com/mikerodriguez',
      linkedin: 'https://linkedin.com/in/mikerodriguez'
    }
  },
  {
    id: 'creator_4',
    username: 'emma_wilson',
    displayName: 'Emma Wilson',
    avatar: '📚',
    bio: 'Content creator and copywriter specializing in marketing, technical writing, and creative storytelling. Helping brands connect with their audience.',
    joinDate: new Date('2022-07-12'),
    totalSales: 56,
    totalRevenue: 8920,
    averageRating: 4.7,
    totalReviews: 41,
    verified: true,
    specialties: ['Content Writing', 'Copywriting', 'Technical Writing', 'Marketing'],
    socialLinks: {
      website: 'https://emmawilson.com',
      linkedin: 'https://linkedin.com/in/emmawilson',
      twitter: 'https://twitter.com/emma_writes'
    }
  },
  {
    id: 'creator_5',
    username: 'david_kim',
    displayName: 'David Kim',
    avatar: '🎬',
    bio: 'Video producer and filmmaker creating compelling visual content. From corporate videos to creative short films, specializing in storytelling through motion.',
    joinDate: new Date('2023-05-18'),
    totalSales: 23,
    totalRevenue: 6750,
    averageRating: 4.5,
    totalReviews: 19,
    verified: false,
    specialties: ['Video Production', 'Film Making', 'Motion Graphics', 'Storytelling'],
    socialLinks: {
      website: 'https://davidkimfilms.com',
      instagram: 'https://instagram.com/davidkimfilms',
      linkedin: 'https://linkedin.com/in/davidkim'
    }
  }
];

// Demo Creator Works
export const demoCreatorWorks: CreatorWork[] = [
  // Alex Chen's Works
  {
    id: 'work_1',
    title: 'Modern Brand Identity Kit',
    type: 'Graphic Design',
    price: 299,
    rating: 4.9,
    totalReviews: 12,
    thumbnail: '🎨',
    description: 'Complete brand identity package including logo, color palette, typography, and brand guidelines.',
    tags: ['branding', 'logo', 'identity', 'corporate']
  },
  {
    id: 'work_2',
    title: 'UI Component Library',
    type: 'UI/UX Design',
    price: 199,
    rating: 4.7,
    totalReviews: 8,
    thumbnail: '🎯',
    description: 'Comprehensive UI component library with 50+ reusable components for web applications.',
    tags: ['ui', 'ux', 'components', 'design system']
  },
  {
    id: 'work_3',
    title: 'Creative Illustration Pack',
    type: 'Illustration',
    price: 149,
    rating: 4.8,
    totalReviews: 15,
    thumbnail: '✨',
    description: 'Collection of 30 hand-drawn illustrations perfect for websites, apps, and marketing materials.',
    tags: ['illustration', 'hand-drawn', 'creative', 'digital art']
  },

  // Sarah Martinez's Works
  {
    id: 'work_4',
    title: 'Epic Adventure Soundtrack',
    type: 'Music',
    price: 399,
    rating: 4.9,
    totalReviews: 23,
    thumbnail: '🎵',
    description: 'Full orchestral soundtrack perfect for games, films, and dramatic content. Includes 15 tracks.',
    tags: ['orchestral', 'epic', 'soundtrack', 'dramatic']
  },
  {
    id: 'work_5',
    title: 'Corporate Background Music',
    type: 'Music',
    price: 99,
    rating: 4.6,
    totalReviews: 18,
    thumbnail: '🎼',
    description: 'Professional background music collection for corporate videos, presentations, and marketing.',
    tags: ['corporate', 'background', 'professional', 'business']
  },
  {
    id: 'work_6',
    title: 'Sound Effect Library',
    type: 'Sound Design',
    price: 199,
    rating: 4.8,
    totalReviews: 26,
    thumbnail: '🔊',
    description: 'Comprehensive sound effect library with 200+ high-quality audio files for various projects.',
    tags: ['sound effects', 'audio', 'library', 'professional']
  },

  // Mike Rodriguez's Works
  {
    id: 'work_7',
    title: 'E-commerce Platform Template',
    type: 'Web Development',
    price: 599,
    rating: 4.7,
    totalReviews: 14,
    thumbnail: '🛒',
    description: 'Complete e-commerce platform built with React, Node.js, and MongoDB. Production-ready code.',
    tags: ['e-commerce', 'react', 'nodejs', 'mongodb']
  },
  {
    id: 'work_8',
    title: 'Mobile App Boilerplate',
    type: 'Mobile Development',
    price: 299,
    rating: 4.5,
    totalReviews: 9,
    thumbnail: '📱',
    description: 'React Native boilerplate with authentication, navigation, and common UI components.',
    tags: ['react native', 'mobile', 'boilerplate', 'authentication']
  },
  {
    id: 'work_9',
    title: 'API Development Guide',
    type: 'Documentation',
    price: 49,
    rating: 4.6,
    totalReviews: 12,
    thumbnail: '📖',
    description: 'Comprehensive guide to building RESTful APIs with best practices and examples.',
    tags: ['api', 'rest', 'documentation', 'guide']
  },

  // Emma Wilson's Works
  {
    id: 'work_10',
    title: 'Marketing Copy Templates',
    type: 'Copywriting',
    price: 79,
    rating: 4.7,
    totalReviews: 16,
    thumbnail: '✍️',
    description: 'Collection of 25 proven marketing copy templates for various industries and campaigns.',
    tags: ['copywriting', 'marketing', 'templates', 'sales']
  },
  {
    id: 'work_11',
    title: 'Technical Writing Guide',
    type: 'Technical Writing',
    price: 89,
    rating: 4.8,
    totalReviews: 11,
    thumbnail: '📝',
    description: 'Complete guide to technical writing with examples, templates, and best practices.',
    tags: ['technical writing', 'documentation', 'guide', 'professional']
  },
  {
    id: 'work_12',
    title: 'Content Calendar System',
    type: 'Content Strategy',
    price: 129,
    rating: 4.6,
    totalReviews: 8,
    thumbnail: '📅',
    description: 'Content planning and management system with templates and workflow automation.',
    tags: ['content strategy', 'planning', 'automation', 'workflow']
  },

  // David Kim's Works
  {
    id: 'work_13',
    title: 'Corporate Video Template',
    type: 'Video Production',
    price: 199,
    rating: 4.5,
    totalReviews: 7,
    thumbnail: '🎬',
    description: 'Professional corporate video template with customizable scenes and transitions.',
    tags: ['video', 'corporate', 'template', 'professional']
  },
  {
    id: 'work_14',
    title: 'Motion Graphics Pack',
    type: 'Motion Graphics',
    price: 149,
    rating: 4.4,
    totalReviews: 9,
    thumbnail: '🎭',
    description: 'Collection of 20 animated motion graphics for presentations and videos.',
    tags: ['motion graphics', 'animation', 'presentations', 'video']
  },
  {
    id: 'work_15',
    title: 'Storytelling Workshop',
    type: 'Education',
    price: 99,
    rating: 4.6,
    totalReviews: 12,
    thumbnail: '🎓',
    description: 'Online workshop teaching the fundamentals of visual storytelling and narrative structure.',
    tags: ['storytelling', 'workshop', 'education', 'narrative']
  }
];

// Demo Reviews
export const demoReviews: Review[] = [
  {
    id: 'review_1',
    userId: 'user_1',
    username: 'John Smith',
    rating: 5,
    comment: 'Absolutely fantastic! The brand identity kit exceeded my expectations. Alex delivered professional, high-quality work that perfectly captured our company vision. Highly recommended!',
    date: new Date('2024-12-20'),
    helpful: 8,
    verified: true
  },
  {
    id: 'review_2',
    userId: 'user_2',
    username: 'Maria Garcia',
    rating: 5,
    comment: 'Sarah\'s soundtrack is incredible! Used it for our indie game and it elevated the entire experience. The quality is professional and the emotional impact is perfect.',
    date: new Date('2024-12-18'),
    helpful: 12,
    verified: true
  },
  {
    id: 'review_3',
    userId: 'user_3',
    username: 'Robert Johnson',
    rating: 4,
    comment: 'Good e-commerce template, well-structured code. Could use more documentation, but overall solid foundation for building online stores.',
    date: new Date('2024-12-15'),
    helpful: 5,
    verified: true
  },
  {
    id: 'review_4',
    userId: 'user_4',
    username: 'Lisa Chen',
    rating: 5,
    comment: 'Emma\'s copy templates are a lifesaver! Saved me hours of work and the results were better than expected. Professional quality that converts.',
    date: new Date('2024-12-12'),
    helpful: 9,
    verified: true
  },
  {
    id: 'review_5',
    userId: 'user_5',
    username: 'Michael Brown',
    rating: 4,
    comment: 'Solid video template, easy to customize. The quality is good for the price. Would love to see more variety in future updates.',
    date: new Date('2024-12-10'),
    helpful: 3,
    verified: false
  },
  {
    id: 'review_6',
    userId: 'user_6',
    username: 'Amanda Wilson',
    rating: 5,
    comment: 'The UI component library is exactly what I needed! Clean, modern design that integrates perfectly with our existing system. Alex is a design genius!',
    date: new Date('2024-12-08'),
    helpful: 7,
    verified: true
  },
  {
    id: 'review_7',
    userId: 'user_7',
    username: 'David Lee',
    rating: 4,
    comment: 'Great sound effects library. High quality audio files that work well in various projects. Good value for the price.',
    date: new Date('2024-12-05'),
    helpful: 4,
    verified: true
  },
  {
    id: 'review_8',
    userId: 'user_8',
    username: 'Jennifer Davis',
    rating: 5,
    comment: 'Mike\'s API guide is comprehensive and well-written. Perfect for developers who want to build robust APIs. Examples are clear and practical.',
    date: new Date('2024-12-03'),
    helpful: 11,
    verified: true
  },
  {
    id: 'review_9',
    userId: 'user_9',
    username: 'Christopher Martinez',
    rating: 4,
    comment: 'Good content calendar system. Helps organize our marketing efforts effectively. Could use more automation features.',
    date: new Date('2024-12-01'),
    helpful: 6,
    verified: false
  },
  {
    id: 'review_10',
    userId: 'user_10',
    username: 'Sarah Thompson',
    rating: 5,
    comment: 'The illustration pack is beautiful! Each piece is unique and high quality. Perfect for our website redesign project.',
    date: new Date('2024-11-28'),
    helpful: 10,
    verified: true
  }
];

// Helper function to get works by creator
export const getWorksByCreator = (creatorId: string): CreatorWork[] => {
  return demoCreatorWorks.filter(work => {
    // Simple mapping - in real app this would come from database
    const creatorWorkMap: { [key: string]: string[] } = {
      'creator_1': ['work_1', 'work_2', 'work_3'],
      'creator_2': ['work_4', 'work_5', 'work_6'],
      'creator_3': ['work_7', 'work_8', 'work_9'],
      'creator_4': ['work_10', 'work_11', 'work_12'],
      'creator_5': ['work_13', 'work_14', 'work_15']
    };
    return creatorWorkMap[creatorId]?.includes(work.id) || false;
  });
};

// Helper function to get reviews by product
export const getReviewsByProduct = (productId: string): Review[] => {
  // Simple mapping - in real app this would come from database
  const productReviewMap: { [key: string]: string[] } = {
    'work_1': ['review_1', 'review_6'],
    'work_2': ['review_6'],
    'work_3': ['review_10'],
    'work_4': ['review_2'],
    'work_5': ['review_7'],
    'work_6': ['review_7'],
    'work_7': ['review_3'],
    'work_8': ['review_8'],
    'work_9': ['review_8'],
    'work_10': ['review_4'],
    'work_11': ['review_4'],
    'work_12': ['review_9'],
    'work_13': ['review_5'],
    'work_14': ['review_5'],
    'work_15': ['review_5']
  };
  
  const reviewIds = productReviewMap[productId] || [];
  return demoReviews.filter(review => reviewIds.includes(review.id));
};

// Helper function to get creator by work
export const getCreatorByWork = (workId: string): Creator | null => {
  const workCreatorMap: { [key: string]: string } = {
    'work_1': 'creator_1', 'work_2': 'creator_1', 'work_3': 'creator_1',
    'work_4': 'creator_2', 'work_5': 'creator_2', 'work_6': 'creator_2',
    'work_7': 'creator_3', 'work_8': 'creator_3', 'work_9': 'creator_3',
    'work_10': 'creator_4', 'work_11': 'creator_4', 'work_12': 'creator_4',
    'work_13': 'creator_5', 'work_14': 'creator_5', 'work_15': 'creator_5'
  };
  
  const creatorId = workCreatorMap[workId];
  return demoCreators.find(creator => creator.id === creatorId) || null;
};
