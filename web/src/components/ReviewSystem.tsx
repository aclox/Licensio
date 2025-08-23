import React, { useState } from 'react';

export interface Review {
  id: string;
  userId: string;
  username: string;
  rating: number;
  comment: string;
  date: Date;
  helpful: number;
  verified: boolean;
}

export interface ProductRating {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

interface ReviewSystemProps {
  productId: string;
  productName: string;
  onReviewSubmit: (review: Omit<Review, 'id' | 'date' | 'helpful' | 'verified'>) => void;
  reviews: Review[];
  userRating?: number;
  canReview: boolean;
}

const ReviewSystem: React.FC<ReviewSystemProps> = ({
  productName,
  onReviewSubmit,
  reviews,
  userRating,
  canReview
}) => {
  const [rating, setRating] = useState(userRating || 0);
  const [comment, setComment] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'helpful' | 'rating'>('recent');

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      alert('Please select a rating');
      return;
    }
    
    onReviewSubmit({
      userId: 'current-user-id', // This would come from auth context
      username: 'Current User', // This would come from auth context
      rating,
      comment: comment.trim()
    });
    
    setRating(0);
    setComment('');
    setShowReviewForm(false);
  };

  const sortedReviews = [...reviews].sort((a, b) => {
    switch (sortBy) {
      case 'recent':
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      case 'helpful':
        return b.helpful - a.helpful;
      case 'rating':
        return b.rating - a.rating;
      default:
        return 0;
    }
  });

  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
    : 0;

  const ratingDistribution = reviews.reduce((acc, review) => {
    acc[review.rating as keyof typeof acc]++;
    return acc;
  }, { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });

  return (
    <div style={{
      background: 'rgba(255,255,255,0.05)',
      borderRadius: '2vh',
      padding: '3vh',
      marginTop: '2vh',
      border: '0.1vh solid rgba(139,92,246,0.3)'
    }}>
      {/* Rating Summary */}
      <div style={{ marginBottom: '3vh' }}>
        <h3 style={{ color: '#ffffff', marginBottom: '1vh', fontSize: 'min(4vw, 20px)' }}>
          Customer Reviews
        </h3>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '2vh', flexWrap: 'wrap' }}>
          {/* Average Rating */}
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 'min(6vw, 32px)', fontWeight: 'bold', color: '#00ff88' }}>
              {averageRating.toFixed(1)}
            </div>
            <div style={{ color: '#ccc', fontSize: 'min(2.5vw, 12px)' }}>
              out of 5
            </div>
          </div>
          
          {/* Star Rating */}
          <div style={{ display: 'flex', gap: '0.5vh' }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                style={{
                  fontSize: 'min(4vw, 20px)',
                  color: star <= averageRating ? '#00ff88' : '#666',
                  cursor: 'pointer'
                }}
              >
                ★
              </span>
            ))}
          </div>
          
          {/* Total Reviews */}
          <div style={{ color: '#ccc', fontSize: 'min(2.5vw, 12px)' }}>
            {totalReviews} review{totalReviews !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Rating Distribution */}
        <div style={{ marginTop: '2vh' }}>
          {[5, 4, 3, 2, 1].map((star) => (
            <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '1vh', marginBottom: '0.5vh' }}>
              <span style={{ color: '#ccc', fontSize: 'min(2.5vw, 12px)', minWidth: '3vh' }}>
                {star} ★
              </span>
              <div style={{
                flex: 1,
                height: '1vh',
                background: '#333',
                borderRadius: '0.5vh',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${totalReviews > 0 ? (ratingDistribution[star as keyof typeof ratingDistribution] / totalReviews) * 100 : 0}%`,
                  height: '100%',
                  background: '#00ff88',
                  borderRadius: '0.5vh'
                }} />
              </div>
              <span style={{ color: '#ccc', fontSize: 'min(2.5vw, 12px)', minWidth: '4vh' }}>
                {ratingDistribution[star as keyof typeof ratingDistribution]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Review Form */}
      {canReview && (
        <div style={{ marginBottom: '3vh' }}>
          {!showReviewForm ? (
            <button
              onClick={() => setShowReviewForm(true)}
              style={{
                padding: '1.5vh 3vh',
                background: 'linear-gradient(45deg, #00ff88, #8b5cf6)',
                border: 'none',
                borderRadius: '1vh',
                color: '#000',
                fontWeight: 'bold',
                cursor: 'pointer',
                fontSize: 'min(3vw, 14px)'
              }}
            >
              ✍️ Write a Review
            </button>
          ) : (
            <form onSubmit={handleSubmitReview} style={{
              background: 'rgba(0,0,0,0.3)',
              padding: '2vh',
              borderRadius: '1vh',
              border: '0.1vh solid rgba(139,92,246,0.5)'
            }}>
              <h4 style={{ color: '#ffffff', marginBottom: '1vh', fontSize: 'min(3vw, 16px)' }}>
                Review for {productName}
              </h4>
              
              {/* Star Rating Selection */}
              <div style={{ marginBottom: '2vh' }}>
                <label style={{ color: '#ccc', display: 'block', marginBottom: '0.5vh', fontSize: 'min(2.5vw, 12px)' }}>
                  Your Rating *
                </label>
                <div style={{ display: 'flex', gap: '1vh' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      style={{
                        fontSize: 'min(5vw, 24px)',
                        color: star <= rating ? '#00ff88' : '#666',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '0.5vh'
                      }}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Comment Input */}
              <div style={{ marginBottom: '2vh' }}>
                <label style={{ color: '#ccc', display: 'block', marginBottom: '0.5vh', fontSize: 'min(2.5vw, 12px)' }}>
                  Your Review
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with this product..."
                  rows={4}
                  style={{
                    width: '100%',
                    padding: '1vh',
                    borderRadius: '0.5vh',
                    border: '0.1vh solid #8b5cf6',
                    background: 'rgba(0,0,0,0.7)',
                    color: '#ffffff',
                    fontSize: 'min(2.5vw, 12px)',
                    resize: 'vertical',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              
              {/* Form Actions */}
              <div style={{ display: 'flex', gap: '1vh', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  style={{
                    padding: '1vh 2vh',
                    background: 'rgba(255,255,255,0.1)',
                    border: '0.1vh solid #666',
                    borderRadius: '0.5vh',
                    color: '#ccc',
                    cursor: 'pointer',
                    fontSize: 'min(2.5vw, 12px)'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '1vh 2vh',
                    background: 'linear-gradient(45deg, #00ff88, #8b5cf6)',
                    border: 'none',
                    borderRadius: '0.5vh',
                    color: '#000',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    fontSize: 'min(2.5vw, 12px)'
                }}>
                  Submit Review
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Review List */}
      <div>
        {/* Sort Options */}
        <div style={{ marginBottom: '2vh', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h4 style={{ color: '#ffffff', margin: 0, fontSize: 'min(3vw, 16px)' }}>
            All Reviews
          </h4>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'helpful' | 'rating')}
            style={{
              padding: '0.5vh 1vh',
              background: 'rgba(0,0,0,0.7)',
              border: '0.1vh solid #8b5cf6',
              borderRadius: '0.5vh',
              color: '#ffffff',
              fontSize: 'min(2.5vw, 12px)'
            }}
          >
            <option value="recent">Most Recent</option>
            <option value="helpful">Most Helpful</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>

        {/* Reviews */}
        {sortedReviews.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3vh', color: '#666' }}>
            No reviews yet. Be the first to review this product!
          </div>
        ) : (
          <div style={{ maxHeight: '60vh', overflowY: 'auto' }}>
            {sortedReviews.map((review) => (
              <div
                key={review.id}
                style={{
                  background: 'rgba(0,0,0,0.3)',
                  padding: '2vh',
                  borderRadius: '1vh',
                  marginBottom: '1vh',
                  border: '0.1vh solid rgba(139,92,246,0.2)'
                }}
              >
                {/* Review Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1vh' }}>
                  <div>
                    <div style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 'min(2.5vw, 12px)' }}>
                      {review.username}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1vh' }}>
                      <div style={{ display: 'flex', gap: '0.2vh' }}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span
                            key={star}
                            style={{
                              fontSize: 'min(2.5vw, 12px)',
                              color: star <= review.rating ? '#00ff88' : '#666'
                            }}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                      {review.verified && (
                        <span style={{ color: '#00ff88', fontSize: 'min(2vw, 10px)' }}>
                          ✓ Verified Purchase
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ color: '#666', fontSize: 'min(2vw, 10px)' }}>
                    {new Date(review.date).toLocaleDateString()}
                  </div>
                </div>
                
                {/* Review Content */}
                <div style={{ color: '#ccc', fontSize: 'min(2.5vw, 12px)', lineHeight: '1.4', marginBottom: '1vh' }}>
                  {review.comment}
                </div>
                
                {/* Review Actions */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#8b5cf6',
                      cursor: 'pointer',
                      fontSize: 'min(2vw, 10px)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5vh'
                    }}
                  >
                    👍 Helpful ({review.helpful})
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewSystem;
