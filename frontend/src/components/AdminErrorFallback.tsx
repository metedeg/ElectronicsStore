import React from 'react';
import { AlertTriangle, RefreshCw, ArrowLeft } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { useNavigate } from 'react-router-dom';
interface AdminErrorFallbackProps {
  title: string;
  message?: string;
  onRetry?: () => void;
  showBackButton?: boolean;
}
const AdminErrorFallback: React.FC<AdminErrorFallbackProps> = ({
  title,
  message = 'The backend admin endpoints are currently experiencing issues.',
  onRetry,
  showBackButton = true,
}) => {
  const navigate = useNavigate();
  return (
    <div className="min-h-[400px] flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="text-center">
            <AlertTriangle className="h-16 w-16 text-amber-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
            <p className="text-gray-600 mb-6">{message}</p>
            <div className="space-y-3">
              {onRetry && (
                <Button onClick={onRetry} className="w-full">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Try Again
                </Button>
              )}
              {showBackButton && (
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/admin/dashboard')}
                  className="w-full"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              )}
            </div>
            <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <p className="text-sm text-yellow-800">
                <strong>For Developers:</strong> Check that the Spring Boot backend is running 
                and the admin endpoints are properly configured with the correct permissions.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
export default AdminErrorFallback;
