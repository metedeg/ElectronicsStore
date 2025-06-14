import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { Star, Send, CheckCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { Textarea } from '../ui/textarea';
import StarRating from '../components/StarRating';
import surveyService from '../services/surveyService';
import { SurveyRequest } from '../types';
import { toast } from 'sonner';
const SurveyPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId = searchParams.get('orderId');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [surveyData, setSurveyData] = useState({
    overallRating: 5,
    productQuality: 5,
    deliverySpeed: 5,
    customerService: 5,
    comments: ''
  });
  const submitSurveyMutation = useMutation({
    mutationFn: (data: SurveyRequest) => surveyService.submitSurvey(Number(orderId), data),
    onSuccess: () => {
      setIsSubmitted(true);
      toast.success('Thank you for your feedback!');
    },
    onError: (error) => {
      toast.error('Failed to submit survey. Please try again.');
      console.error('Survey submission error:', error);
    }
  });
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId) {
      toast.error('Invalid survey link');
      return;
    }
    const surveyRequest: SurveyRequest = {
      overallRating: surveyData.overallRating,
      productQuality: surveyData.productQuality,
      deliverySpeed: surveyData.deliverySpeed,
      customerService: surveyData.customerService,
      comments: surveyData.comments
    };
    submitSurveyMutation.mutate(surveyRequest);
  };
  const handleRatingChange = (field: string, rating: number) => {
    setSurveyData(prev => ({
      ...prev,
      [field]: rating
    }));
  };
  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
        <div className="max-w-md w-full">
          <Card>
            <CardContent className="text-center py-12">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Thank You!</h2>
              <p className="text-gray-600 mb-6">
                Your feedback has been submitted successfully. We appreciate you taking the time to help us improve.
              </p>
              <Button onClick={() => navigate('/')} className="w-full">
                Return to Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
  if (!orderId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
        <div className="max-w-md w-full">
          <Card>
            <CardContent className="text-center py-12">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Invalid Survey Link</h2>
              <p className="text-gray-600 mb-6">
                This survey link is invalid or has expired.
              </p>
              <Button onClick={() => navigate('/')} variant="outline">
                Return to Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Customer Satisfaction Survey</h1>
          <p className="text-gray-600">
            Help us improve by sharing your experience with your recent order
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Star className="h-6 w-6 mr-2 text-yellow-500" />
              Your Feedback Matters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-8">
              {}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Overall Experience
                </label>
                <div className="flex items-center space-x-4">
                  <StarRating
                    rating={surveyData.overallRating}
                    onRatingChange={(rating) => handleRatingChange('overallRating', rating)}
                    size="lg"
                  />
                  <span className="text-sm text-gray-600">
                    ({surveyData.overallRating}/5)
                  </span>
                </div>
              </div>
              {}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Product Quality
                </label>
                <div className="flex items-center space-x-4">
                  <StarRating
                    rating={surveyData.productQuality}
                    onRatingChange={(rating) => handleRatingChange('productQuality', rating)}
                    size="lg"
                  />
                  <span className="text-sm text-gray-600">
                    ({surveyData.productQuality}/5)
                  </span>
                </div>
              </div>
              {}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Delivery Speed
                </label>
                <div className="flex items-center space-x-4">
                  <StarRating
                    rating={surveyData.deliverySpeed}
                    onRatingChange={(rating) => handleRatingChange('deliverySpeed', rating)}
                    size="lg"
                  />
                  <span className="text-sm text-gray-600">
                    ({surveyData.deliverySpeed}/5)
                  </span>
                </div>
              </div>
              {}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Customer Service
                </label>
                <div className="flex items-center space-x-4">
                  <StarRating
                    rating={surveyData.customerService}
                    onRatingChange={(rating) => handleRatingChange('customerService', rating)}
                    size="lg"
                  />
                  <span className="text-sm text-gray-600">
                    ({surveyData.customerService}/5)
                  </span>
                </div>
              </div>
              {}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Additional Comments (Optional)
                </label>
                <Textarea
                  value={surveyData.comments}
                  onChange={(e) => setSurveyData(prev => ({ ...prev, comments: e.target.value }))}
                  placeholder="Tell us more about your experience..."
                  rows={4}
                  className="w-full"
                />
              </div>
              {}
              <div className="flex justify-end space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/')}
                >
                  Skip Survey
                </Button>
                <Button
                  type="submit"
                  disabled={submitSurveyMutation.isPending}
                  className="min-w-[120px]"
                >
                  {submitSurveyMutation.isPending ? (
                    'Submitting...'
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Submit Survey
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
        {}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Your feedback helps us improve our products and services. 
            This survey takes less than 3 minutes to complete.
          </p>
        </div>
      </div>
    </div>
  );
};
export default SurveyPage;
