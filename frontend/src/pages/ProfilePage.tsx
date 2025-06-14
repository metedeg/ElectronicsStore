import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../hooks/useAuth';
import { addressService } from '../services/addressService';
import reviewService from '../services/reviewService';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { User, MapPin, Plus, Edit, Trash2, LogOut, Mail, Phone, Shield, MessageCircle, Star, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import StarRating from '../components/StarRating';
import { ReviewResponse, UserAddressResponse } from '../types';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Textarea } from '../ui/textarea';
const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, logout, isAuthenticated, isLoading: authLoading } = useAuth();
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<number | null>(null);
  const [newAddress, setNewAddress] = useState({
    title: '',
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    district: '',
    postalCode: '',
    detailedAddress: '',
    neighborhood: '',
    street: '',
  });
  const [addressToEdit, setAddressToEdit] = useState<UserAddressResponse | null>(null);
  const [editingReview, setEditingReview] = useState<ReviewResponse | null>(null);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: ''
  });
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    reviewId: number | null;
    reviewTitle: string;
  }>({
    isOpen: false,
    reviewId: null,
    reviewTitle: ''
  });
  const { data: addresses, isLoading: addressesLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: addressService.getUserAddresses,
    enabled: isAuthenticated,
  });
  const createAddressMutation = useMutation({
    mutationFn: addressService.createAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setShowAddressForm(false);
      resetAddressForm();
    },
  });
  const updateAddressMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      addressService.updateAddress(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setEditingAddress(null);
      resetAddressForm();
    },
  });
  const deleteAddressMutation = useMutation({
    mutationFn: addressService.deleteAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userAddresses'] });
      toast.success('Address deleted successfully');
    },
    onError: () => {
      toast.error('Failed to delete address');
    },
  });
  const resetAddressForm = () => {
    setNewAddress({
      title: '',
      fullName: '',
      phone: '',
      addressLine: '',
      city: '',
      district: '',
      postalCode: '',
      detailedAddress: '',
      neighborhood: '',
      street: '',
    });
  };
  const handleEditAddress = (address: any) => {
    setEditingAddress(address.id);
    setNewAddress({
      title: address.title,
      fullName: address.fullName,
      phone: address.phone,
      addressLine: address.addressLine,
      city: address.city,
      district: address.district,
      postalCode: address.postalCode,
      detailedAddress: address.detailedAddress,
      neighborhood: address.neighborhood,
      street: address.street,
    });
    setShowAddressForm(true);
  };
  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAddress) {
      updateAddressMutation.mutate({ id: editingAddress, data: newAddress });
    } else {
      createAddressMutation.mutate(newAddress);
    }
  };
  const handleLogout = () => {
    logout();
  };
  const { data: userReviews = [], isLoading: reviewsLoading } = useQuery({
    queryKey: ['userReviews'],
    queryFn: reviewService.getMyReviews,
    enabled: !!user,
  });
  const updateReviewMutation = useMutation({
    mutationFn: ({ reviewId, reviewData }: { reviewId: number; reviewData: { productId: number; rating: number; comment: string } }) =>
      reviewService.updateReview(reviewId, reviewData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userReviews'] });
      setEditingReview(null);
      setReviewForm({ rating: 5, comment: '' });
      toast.success('Review updated successfully!');
    },
    onError: () => {
      toast.error('Failed to update review');
    }
  });
  const deleteReviewMutation = useMutation({
    mutationFn: reviewService.deleteReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userReviews'] });
      toast.success('Review deleted successfully!');
    },
    onError: () => {
      toast.error('Failed to delete review');
    }
  });
  const handleEditReview = (review: ReviewResponse) => {
    setEditingReview(review);
    setReviewForm({
      rating: review.rating,
      comment: review.comment
    });
  };
  const handleDeleteReview = (review: ReviewResponse) => {
    setDeleteConfirmation({
      isOpen: true,
      reviewId: review.id,
      reviewTitle: review.productName
    });
  };
  const confirmDeleteReview = () => {
    if (deleteConfirmation.reviewId) {
      deleteReviewMutation.mutate(deleteConfirmation.reviewId);
      setDeleteConfirmation({ isOpen: false, reviewId: null, reviewTitle: '' });
    }
  };
  const handleSubmitReviewEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingReview) {
      updateReviewMutation.mutate({
        reviewId: editingReview.id,
        reviewData: {
          productId: editingReview.productId,
          rating: reviewForm.rating,
          comment: reviewForm.comment
        }
      });
    }
  };
  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    );
  }
  if (!isAuthenticated || !user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please log in to view your profile</h2>
          <Button onClick={() => navigate('/login')}>
            Go to Login
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">My Profile</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="h-5 w-5 mr-2" />
                Profile Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="font-medium">{user.firstName} {user.lastName}</div>
                <div className="text-sm text-gray-600 flex items-center mt-1">
                  <Mail className="h-4 w-4 mr-1" />
                  {user.email}
                  {user.enabled && (
                    <Badge variant="secondary" className="ml-2">
                      <Shield className="h-3 w-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 flex items-center">
                  <Phone className="h-4 w-4 mr-1" />
                  {user.phone}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600">
                  Role: {user.roleName}
                </div>
              </div>
              <div className="pt-4">
                <Button onClick={handleLogout} variant="outline" className="w-full">
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
        {}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2" />
                  My Addresses
                </div>
                <Button
                  onClick={() => {
                    setShowAddressForm(true);
                    setEditingAddress(null);
                    resetAddressForm();
                  }}
                  size="sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Address
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {addressesLoading ? (
                <div>Loading addresses...</div>
              ) : (
                <div className="space-y-4">
                  {addresses && addresses.length > 0 ? (
                    addresses.map((address) => (
                      <div key={address.id} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="font-medium">
                              {address.title} - {address.fullName}
                            </div>
                            <div className="text-sm text-gray-600 mt-1">
                              {address.addressLine}
                            </div>
                            <div className="text-sm text-gray-600">
                              {address.neighborhood}, {address.street}
                            </div>
                            <div className="text-sm text-gray-600">
                              {address.district}, {address.city} {address.postalCode}
                            </div>
                            <div className="text-sm text-gray-600">
                              {address.phone}
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditAddress(address)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => deleteAddressMutation.mutate(address.id)}
                              disabled={deleteAddressMutation.isPending}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      No addresses found. Add your first address to get started.
                    </div>
                  )}
                  {showAddressForm && (
                    <form onSubmit={handleAddressSubmit} className="space-y-4 p-4 border rounded-lg bg-gray-50">
                      <h3 className="font-medium">
                        {editingAddress ? 'Edit Address' : 'Add New Address'}
                      </h3>
                      <Input
                        placeholder="Address Title (e.g., Home, Work)"
                        value={newAddress.title}
                        onChange={(e) => setNewAddress({ ...newAddress, title: e.target.value })}
                        required
                      />
                      <Input
                        placeholder="Full Name"
                        value={newAddress.fullName}
                        onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                        required
                      />
                      <Input
                        placeholder="Phone Number"
                        value={newAddress.phone}
                        onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                        required
                      />
                      <Input
                        placeholder="Address Line"
                        value={newAddress.addressLine}
                        onChange={(e) => setNewAddress({ ...newAddress, addressLine: e.target.value })}
                        required
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <Input
                          placeholder="Neighborhood"
                          value={newAddress.neighborhood}
                          onChange={(e) => setNewAddress({ ...newAddress, neighborhood: e.target.value })}
                          required
                        />
                        <Input
                          placeholder="Street"
                          value={newAddress.street}
                          onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                          required
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <Input
                          placeholder="District"
                          value={newAddress.district}
                          onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })}
                          required
                        />
                        <Input
                          placeholder="City"
                          value={newAddress.city}
                          onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                          required
                        />
                        <Input
                          placeholder="Postal Code"
                          value={newAddress.postalCode}
                          onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                          required
                        />
                      </div>
                      <Input
                        placeholder="Detailed Address (Optional)"
                        value={newAddress.detailedAddress}
                        onChange={(e) => setNewAddress({ ...newAddress, detailedAddress: e.target.value })}
                      />
                      <div className="flex space-x-2">
                        <Button 
                          type="submit" 
                          disabled={createAddressMutation.isPending || updateAddressMutation.isPending}
                        >
                          {createAddressMutation.isPending || updateAddressMutation.isPending 
                            ? 'Saving...' 
                            : editingAddress 
                              ? 'Update Address' 
                              : 'Add Address'
                          }
                        </Button>
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={() => {
                            setShowAddressForm(false);
                            setEditingAddress(null);
                            resetAddressForm();
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      {}
      <div className="mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <MessageCircle className="h-5 w-5 mr-2" />
              My Reviews ({userReviews.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {reviewsLoading ? (
              <div className="text-center py-8">Loading your reviews...</div>
            ) : userReviews.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p>You haven't written any reviews yet.</p>
                <p className="text-sm mt-2">Purchase a product and share your experience!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {userReviews.map((review) => (
                  <div key={review.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-semibold text-blue-600 hover:text-blue-800">
                            {review.productName}
                          </h4>
                          <span className="text-gray-400">•</span>
                          <StarRating rating={review.rating} readonly size="sm" />
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <Calendar className="h-4 w-4 mr-1" />
                          {new Date(review.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditReview(review)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteReview(review)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-gray-700">{review.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      {}
      <Dialog open={editingReview !== null} onOpenChange={(open) => {
        if (!open) {
          setEditingReview(null);
          setReviewForm({ rating: 5, comment: '' });
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Review</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitReviewEdit} className="space-y-4">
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
                placeholder="Share your updated experience with this product..."
                rows={4}
                required
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingReview(null);
                  setReviewForm({ rating: 5, comment: '' });
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateReviewMutation.isPending}
              >
                Update Review
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      {}
      <Dialog open={deleteConfirmation.isOpen} onOpenChange={(open) => {
        if (!open) {
          setDeleteConfirmation({ isOpen: false, reviewId: null, reviewTitle: '' });
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Review</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-gray-600">
              Are you sure you want to delete your review for 
              <span className="font-semibold"> {deleteConfirmation.reviewTitle}</span>?
            </p>
            <p className="text-sm text-gray-500 mt-2">
              This action cannot be undone.
            </p>
          </div>
          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteConfirmation({ isOpen: false, reviewId: null, reviewTitle: '' })}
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
export default ProfilePage;
