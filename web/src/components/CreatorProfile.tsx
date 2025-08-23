import React, { useState } from 'react';

export interface Creator {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  joinDate: Date;
  totalSales: number;
  totalRevenue: number;
  averageRating: number;
  totalReviews: number;
  verified: boolean;
  specialties: string[];
  socialLinks: {
    website?: string;
    twitter?: string;
    linkedin?: string;
    github?: string;
    instagram?: string;
  };
}

export interface CreatorWork {
  id: string;
  title: string;
  type: string;
  price: number;
  rating: number;
  totalReviews: number;
  thumbnail: string;
  description: string;
  tags: string[];
}

interface CreatorProfileProps {
  creator: Creator;
  works: CreatorWork[];
  onWorkClick: (workId: string) => void;
  onContactCreator: (creatorId: string) => void;
}

const CreatorProfile: React.FC<CreatorProfileProps> = ({
  creator,
  works,
  onWorkClick,
  onContactCreator
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'works' | 'reviews'>('overview');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long'
    }).format(date);
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return '#00ff88';
    if (rating >= 4.0) return '#8b5cf6';
    if (rating >= 3.5) return '#fbbf24';
    if (rating >= 3.0) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div style={{
      background: 'rgba(255,255,255,0.05)',
      borderRadius: '2vh',
      padding: '3vh',
      marginBottom: '2vh',
      border: '0.1vh solid rgba(139,92,246,0.3)'
    }}>
      {/* Creator Header */}
      <div style={{ display: 'flex', gap: '3vh', marginBottom: '3vh', flexWrap: 'wrap' }}>
        {/* Avatar */}
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '12vh',
            height: '12vh',
            borderRadius: '50%',
            background: `linear-gradient(45deg, #00ff88, #8b5cf6)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 'min(6vw, 32px)',
            fontWeight: 'bold',
            color: '#000',
            marginBottom: '1vh'
          }}>
            {creator.avatar || creator.displayName.charAt(0).toUpperCase()}
          </div>
          {creator.verified && (
            <div style={{ color: '#00ff88', fontSize: 'min(2vw, 10px)' }}>
              ✓ Verified Creator
            </div>
          )}
        </div>

        {/* Creator Info */}
        <div style={{ flex: 1, minWidth: '30vh' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1vh', marginBottom: '1vh' }}>
            <h2 style={{ color: '#ffffff', margin: 0, fontSize: 'min(5vw, 24px)' }}>
              {creator.displayName}
            </h2>
            <span style={{ color: '#666', fontSize: 'min(2.5vw, 12px)' }}>
              @{creator.username}
            </span>
          </div>
          
          <p style={{ color: '#ccc', marginBottom: '1vh', fontSize: 'min(2.5vw, 12px)', lineHeight: '1.4' }}>
            {creator.bio}
          </p>
          
          <div style={{ display: 'flex', gap: '2vh', flexWrap: 'wrap', marginBottom: '1vh' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#00ff88', fontSize: 'min(3vw, 16px)', fontWeight: 'bold' }}>
                {creator.totalSales}
              </div>
              <div style={{ color: '#666', fontSize: 'min(2vw, 10px)' }}>
                Sales
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: '#8b5cf6', fontSize: 'min(3vw, 16px)', fontWeight: 'bold' }}>
                {formatCurrency(creator.totalRevenue)}
              </div>
              <div style={{ color: '#666', fontSize: 'min(2vw, 10px)' }}>
                Revenue
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ color: getRatingColor(creator.averageRating), fontSize: 'min(3vw, 16px)', fontWeight: 'bold' }}>
                {creator.averageRating.toFixed(1)}
              </div>
              <div style={{ color: '#666', fontSize: 'min(2vw, 10px)' }}>
                Rating
              </div>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '1vh', flexWrap: 'wrap' }}>
            {creator.specialties.map((specialty, index) => (
              <span
                key={index}
                style={{
                  background: 'rgba(139,92,246,0.2)',
                  color: '#8b5cf6',
                  padding: '0.5vh 1vh',
                  borderRadius: '1vh',
                  fontSize: 'min(2vw, 10px)',
                  border: '0.1vh solid rgba(139,92,246,0.3)'
                }}
              >
                {specialty}
              </span>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1vh', minWidth: '15vh' }}>
          <button
            onClick={() => onContactCreator(creator.id)}
            style={{
              padding: '1.5vh 2vh',
              background: 'linear-gradient(45deg, #00ff88, #8b5cf6)',
              border: 'none',
              borderRadius: '1vh',
              color: '#000',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: 'min(2.5vw, 12px)'
            }}
          >
            📧 Contact
          </button>
          <button
            style={{
              padding: '1.5vh 2vh',
              background: 'rgba(139,92,246,0.2)',
              border: '0.1vh solid rgba(139,92,246,0.5)',
              borderRadius: '1vh',
              color: '#8b5cf6',
              cursor: 'pointer',
              fontSize: 'min(2.5vw, 12px)'
            }}
          >
            👁️ Follow
          </button>
        </div>
      </div>

      {/* Social Links */}
      {Object.values(creator.socialLinks).some(link => link) && (
        <div style={{ marginBottom: '3vh', display: 'flex', gap: '1vh', flexWrap: 'wrap' }}>
          {creator.socialLinks.website && (
            <a
              href={creator.socialLinks.website}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '0.8vh 1.5vh',
                background: 'rgba(0,0,0,0.3)',
                border: '0.1vh solid #666',
                borderRadius: '0.8vh',
                color: '#ccc',
                textDecoration: 'none',
                fontSize: 'min(2vw, 10px)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5vh'
              }}
            >
              🌐 Website
            </a>
          )}
          {creator.socialLinks.twitter && (
            <a
              href={creator.socialLinks.twitter}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '0.8vh 1.5vh',
                background: 'rgba(29,161,242,0.2)',
                border: '0.1vh solid rgba(29,161,242,0.5)',
                borderRadius: '0.8vh',
                color: '#1da1f2',
                textDecoration: 'none',
                fontSize: 'min(2vw, 10px)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5vh'
              }}
            >
              🐦 Twitter
            </a>
          )}
          {creator.socialLinks.linkedin && (
            <a
              href={creator.socialLinks.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '0.8vh 1.5vh',
                background: 'rgba(0,119,181,0.2)',
                border: '0.1vh solid rgba(0,119,181,0.5)',
                borderRadius: '0.8vh',
                color: '#0077b5',
                textDecoration: 'none',
                fontSize: 'min(2vw, 10px)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5vh'
              }}
            >
              💼 LinkedIn
            </a>
          )}
          {creator.socialLinks.github && (
            <a
              href={creator.socialLinks.github}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '0.8vh 1.5vh',
                background: 'rgba(36,41,46,0.2)',
                border: '0.1vh solid rgba(36,41,46,0.5)',
                borderRadius: '0.8vh',
                color: '#24292e',
                textDecoration: 'none',
                fontSize: 'min(2vw, 10px)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5vh'
              }}
            >
              🐙 GitHub
            </a>
          )}
        </div>
      )}

      {/* Tabs */}
      <div style={{ marginBottom: '3vh' }}>
        <div style={{ display: 'flex', gap: '0.5vh', borderBottom: '0.1vh solid #333' }}>
          {[
            { key: 'overview', label: 'Overview', icon: '📊' },
            { key: 'works', label: `Works (${works.length})`, icon: '🎨' },
            { key: 'reviews', label: `Reviews (${creator.totalReviews})`, icon: '⭐' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
              style={{
                padding: '1vh 2vh',
                background: activeTab === tab.key ? 'rgba(139,92,246,0.2)' : 'transparent',
                border: 'none',
                borderBottom: activeTab === tab.key ? '0.2vh solid #8b5cf6' : 'none',
                color: activeTab === tab.key ? '#8b5cf6' : '#ccc',
                cursor: 'pointer',
                fontSize: 'min(2.5vw, 12px)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5vh'
              }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'overview' && (
          <div>
            <div style={{ marginBottom: '2vh' }}>
              <h4 style={{ color: '#ffffff', marginBottom: '1vh', fontSize: 'min(3vw, 16px)' }}>
                Creator Stats
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(20vh, 1fr))', gap: '2vh' }}>
                <div style={{ textAlign: 'center', padding: '2vh', background: 'rgba(0,0,0,0.3)', borderRadius: '1vh' }}>
                  <div style={{ color: '#00ff88', fontSize: 'min(4vw, 20px)', fontWeight: 'bold' }}>
                    {creator.totalSales}
                  </div>
                  <div style={{ color: '#666', fontSize: 'min(2vw, 10px)' }}>
                    Total Sales
                  </div>
                </div>
                <div style={{ textAlign: 'center', padding: '2vh', background: 'rgba(0,0,0,0.3)', borderRadius: '1vh' }}>
                  <div style={{ color: '#8b5cf6', fontSize: 'min(4vw, 20px)', fontWeight: 'bold' }}>
                    {formatCurrency(creator.totalRevenue)}
                  </div>
                  <div style={{ color: '#666', fontSize: 'min(2vw, 10px)' }}>
                    Total Revenue
                  </div>
                </div>
                <div style={{ textAlign: 'center', padding: '2vh', background: 'rgba(0,0,0,0.3)', borderRadius: '1vh' }}>
                  <div style={{ color: getRatingColor(creator.averageRating), fontSize: 'min(4vw, 20px)', fontWeight: 'bold' }}>
                    {creator.averageRating.toFixed(1)}
                  </div>
                  <div style={{ color: '#666', fontSize: 'min(2vw, 10px)' }}>
                    Average Rating
                  </div>
                </div>
                <div style={{ textAlign: 'center', padding: '2vh', background: 'rgba(0,0,0,0.3)', borderRadius: '1vh' }}>
                  <div style={{ color: '#fbbf24', fontSize: 'min(4vw, 20px)', fontWeight: 'bold' }}>
                    {formatDate(creator.joinDate)}
                  </div>
                  <div style={{ color: '#666', fontSize: 'min(2vw, 10px)' }}>
                    Member Since
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'works' && (
          <div>
            <h4 style={{ color: '#ffffff', marginBottom: '2vh', fontSize: 'min(3vw, 16px)' }}>
              Creator's Works
            </h4>
            {works.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3vh', color: '#666' }}>
                No works published yet.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(25vh, 1fr))', gap: '2vh' }}>
                {works.map((work) => (
                  <div
                    key={work.id}
                    onClick={() => onWorkClick(work.id)}
                    style={{
                      background: 'rgba(0,0,0,0.3)',
                      borderRadius: '1vh',
                      padding: '2vh',
                      cursor: 'pointer',
                      border: '0.1vh solid rgba(139,92,246,0.2)',
                      transition: 'all 0.2s ease',
                      // Hover effects would be handled with CSS in a real app
                    }}
                  >
                    <div style={{ marginBottom: '1vh' }}>
                      <div style={{
                        width: '100%',
                        height: '15vh',
                        background: `linear-gradient(45deg, #00ff88, #8b5cf6)`,
                        borderRadius: '0.8vh',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 'min(4vw, 20px)',
                        color: '#000',
                        fontWeight: 'bold'
                      }}>
                        {work.thumbnail || work.title.charAt(0)}
                      </div>
                    </div>
                    <h5 style={{ color: '#ffffff', margin: '0 0 0.5vh 0', fontSize: 'min(2.5vw, 12px)' }}>
                      {work.title}
                    </h5>
                    <div style={{ color: '#8b5cf6', fontSize: 'min(2vw, 10px)', marginBottom: '0.5vh' }}>
                      {work.type}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ color: '#00ff88', fontSize: 'min(2.5vw, 12px)', fontWeight: 'bold' }}>
                        {formatCurrency(work.price)}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3vh' }}>
                        <span style={{ color: getRatingColor(work.rating), fontSize: 'min(2vw, 10px)' }}>★</span>
                        <span style={{ color: '#ccc', fontSize: 'min(2vw, 10px)' }}>
                          {work.rating.toFixed(1)} ({work.totalReviews})
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div>
            <h4 style={{ color: '#ffffff', marginBottom: '2vh', fontSize: 'min(3vw, 16px)' }}>
              Creator Reviews
            </h4>
            <div style={{ textAlign: 'center', padding: '3vh', color: '#666' }}>
              Review system coming soon! Users will be able to rate and review creators based on their experience.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreatorProfile;
