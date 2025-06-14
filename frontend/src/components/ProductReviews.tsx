import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageCircle, Edit, Trash2, Plus } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Textarea } from '../ui/textarea';
import StarRating from './StarRating';
import { useAuth } from '../contexts/AuthContext';
import reviewService from '../services/reviewService';
import { ReviewRequest, ReviewResponse } from '../types';
import { toast } from 'sonner';
interface ProductReviewsProps {
  productId: number;
}
const ProductReviews: React.FC<ProductReviewsProps> = ({ productId }) => {
  const { isAuthenticated, user, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [isAddReviewOpen, setIsAddReviewOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<ReviewResponse | null>(null);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: ''
  });
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    reviewId: number | null;
  }>({
    isOpen: false,
    reviewId: null
  });
  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['productReviews', productId],
    queryFn: () => reviewService.getProductReviews(productId)
  });
  const { data: averageRating = 0 } = useQuery({
    queryKey: ['averageRating', productId],
    queryFn: () => reviewService.getAverageRating(productId)
  });
  const { data: reviewCount = 0 } = useQuery({
    queryKey: ['reviewCount', productId],
    queryFn: () => reviewService.getReviewCount(productId)
  });
  const { data: hasReviewed = false } = useQuery({
    queryKey: ['hasReviewed', productId],
    queryFn: () => reviewService.hasUserReviewed(productId),
    enabled: isAuthenticated
  });
  const { data: hasPurchased = false } = useQuery({
    queryKey: ['hasPurchased', productId],
    queryFn: () => reviewService.hasUserPurchased(productId),
    enabled: isAuthenticated
  });
  const addReviewMutation = useMutation({
    mutationFn: (reviewData: ReviewRequest) => reviewService.addReview(reviewData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productReviews', productId] });
      queryClient.invalidateQueries({ queryKey: ['averageRating', productId] });
      queryClient.invalidateQueries({ queryKey: ['reviewCount', productId] });
      queryClient.invalidateQueries({ queryKey: ['hasReviewed', productId] });
      setIsAddReviewOpen(false);
      setReviewForm({ rating: 5, comment: '' });
      toast.success('Review added successfully!');
    },
    onError: () => {
      toast.error('Failed to add review');
    }
  });
  const updateReviewMutation = useMutation({
    mutationFn: ({ reviewId, reviewData }: { reviewId: number; reviewData: ReviewRequest }) =>
      reviewService.updateReview(reviewId, reviewData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productReviews', productId] });
      queryClient.invalidateQueries({ queryKey: ['averageRating', productId] });
      setEditingReview(null);
      setReviewForm({ rating: 5, comment: '' });
      toast.success('Review updated successfully!');
    },
    onError: () => {
      toast.error('Failed to update review');
    }
  });
  const deleteReviewMutation = useMutation({
    mutationFn: (reviewId: number) => {
      if (isAdmin) {
        return reviewService.deleteReviewAsAdmin(reviewId);
      } else {
        return reviewService.deleteReview(reviewId);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['productReviews', productId] });
      queryClient.invalidateQueries({ queryKey: ['averageRating', productId] });
      queryClient.invalidateQueries({ queryKey: ['reviewCount', productId] });
      queryClient.invalidateQueries({ queryKey: ['hasReviewed', productId] });
      toast.success('Review deleted successfully!');
    },
    onError: () => {
      toast.error('Failed to delete review');
    }
  });
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    const reviewData: ReviewRequest = {
      productId,
      rating: reviewForm.rating,
      comment: reviewForm.comment
    };
    if (editingReview) {
      updateReviewMutation.mutate({ reviewId: editingReview.id, reviewData });
    } else {
      addReviewMutation.mutate(reviewData);
    }
  };
  const handleEditReview = (review: ReviewResponse) => {
    setEditingReview(review);
    setReviewForm({
      rating: review.rating,
      comment: review.comment
    });
    setIsAddReviewOpen(true);
  };
  const handleDeleteReview = (reviewId: number) => {
    setDeleteConfirmation({
      isOpen: true,
      reviewId
    });
  };
  const confirmDeleteReview = () => {
    if (deleteConfirmation.reviewId) {
      deleteReviewMutation.mutate(deleteConfirmation.reviewId);
      setDeleteConfirmation({ isOpen: false, reviewId: null });
    }
  };
  if (isLoading) {
    return <div className="flex justify-center py-8">Loading reviews...</div>;
  }
  return (
    <div className="space-y-6">
      {}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Customer Reviews</span>
            <div className="flex flex-col items-end space-y-2">
              {isAuthenticated && !hasReviewed && hasPurchased && (
              <Dialog open={isAddReviewOpen} onOpenChange={setIsAddReviewOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Write Review
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>
                      {editingReview ? 'Edit Review' : 'Write a Review'}
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Rating</label>
                      <StarRating
                        rating={reviewForm.rating}
                        onRatingChange={(rating) => setReviewForm({ ...reviewForm, rating })}
                        size="lg"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Comment</label>
                      <Textarea
                        value={reviewForm.comment}
                        onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                        placeholder="Share your experience with this product..."
                        rows={4}
                        required
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsAddReviewOpen(false);
                          setEditingReview(null);
                          setReviewForm({ rating: 5, comment: '' });
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={addReviewMutation.isPending || updateReviewMutation.isPending}
                      >
                        {editingReview ? 'Update Review' : 'Submit Review'}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
              )}
              {isAuthenticated && !hasPurchased && (
                <p className="text-sm text-gray-500">
                  You must purchase and receive this product to write a review
                </p>
              )}
              {isAuthenticated && hasReviewed && (
                <p className="text-sm text-gray-500">
                  You have already reviewed this product
                </p>
              )}
              {!isAuthenticated && (
                <p className="text-sm text-gray-500">
                  Please log in to write a review
                </p>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-4">
            <div className="text-3xl font-bold">{averageRating.toFixed(1)}</div>
            <div>
              <StarRating rating={averageRating} readonly size="lg" />
              <p className="text-sm text-gray-600 mt-1">
                Based on {reviewCount} review{reviewCount !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      {}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No reviews yet. Be the first to review this product!</p>
            </CardContent>
          </Card>
        ) : (
          reviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-semibold">
                        {review.userName?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">
                          {review.userName || 'Unknown User'}
                        </p>
                        <div className="flex items-center space-x-2">
                          <StarRating rating={review.rating} readonly size="sm" />
                          <span className="text-sm text-gray-500">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-700 mt-2">{review.comment}</p>
                  </div>
                  {isAuthenticated && user && (review.userEmail === user.email || isAdmin) && (
                    <div className="flex space-x-2 ml-4">
                      {}
                      {review.userEmail === user.email && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditReview(review)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      )}
                      {}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteReview(review.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
      {}
      <Dialog open={deleteConfirmation.isOpen} onOpenChange={(open) => {
        if (!open) {
          setDeleteConfirmation({ isOpen: false, reviewId: null });
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Review</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-gray-600">
              Are you sure you want to delete this review?
            </p>
            <p className="text-sm text-gray-500 mt-2">
              This action cannot be undone.
            </p>
          </div>
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteConfirmation({ isOpen: false, reviewId: null })}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmDeleteReview}
              disabled={deleteReviewMutation.isPending}
            >
              Delete Review
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
export default ProductReviews;
