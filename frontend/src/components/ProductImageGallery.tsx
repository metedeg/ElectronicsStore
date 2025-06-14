import React, { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Upload, 
  X, 
  Star, 
  StarOff, 
  GripVertical, 
  Plus,
  Image as ImageIcon,
  Link,
  Trash2,
  Eye
} from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { toast } from 'sonner';
import { adminService } from '../services/adminService';
import { ProductImageResponse } from '../types';
interface ProductImageGalleryProps {
  productId: number;
  productName: string;
  onPrimaryImageChange?: (imageUrl: string | null) => void;
}
const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({ 
  productId, 
  productName, 
  onPrimaryImageChange 
}) => {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isUrlModalOpen, setIsUrlModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<ProductImageResponse | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageName, setImageName] = useState('');
  const [draggedOver, setDraggedOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { data: images = [], isLoading } = useQuery<ProductImageResponse[]>({
    queryKey: ['product-images', productId],
    queryFn: () => adminService.getProductImages(productId),
    staleTime: 0,
  });
  const uploadImageMutation = useMutation({
    mutationFn: ({ file }: { file: File }) => adminService.uploadProductImage(productId, file),
    onSuccess: (newImage) => {
      queryClient.invalidateQueries({ queryKey: ['product-images', productId] });
      toast.success('Image uploaded successfully');
      setIsUploadModalOpen(false);
      if (images.length === 0 && onPrimaryImageChange) {
        onPrimaryImageChange(newImage.imageUrl);
      }
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || 'Failed to upload image';
      toast.error(errorMessage);
    },
  });
  const addImageByUrlMutation = useMutation({
    mutationFn: (imageData: { imageUrl: string; imageName: string }) =>
      adminService.addProductImageByUrl(productId, {
        imageUrl: imageData.imageUrl,
        imageName: imageData.imageName,
        isPrimary: images.length === 0, // First image is primary
        displayOrder: images.length,
      }),
    onSuccess: (newImage) => {
      queryClient.invalidateQueries({ queryKey: ['product-images', productId] });
      toast.success('Image added successfully');
      setIsUrlModalOpen(false);
      setImageUrl('');
      setImageName('');
      if (images.length === 0 && onPrimaryImageChange) {
        onPrimaryImageChange(newImage.imageUrl);
      }
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || 'Failed to add image';
      toast.error(errorMessage);
    },
  });
  const setPrimaryMutation = useMutation({
    mutationFn: adminService.setProductImageAsPrimary,
    onSuccess: (updatedImage) => {
      queryClient.invalidateQueries({ queryKey: ['product-images', productId] });
      toast.success('Primary image updated');
      if (onPrimaryImageChange) {
        onPrimaryImageChange(updatedImage.imageUrl);
      }
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || 'Failed to set primary image';
      toast.error(errorMessage);
    },
  });
  const deleteImageMutation = useMutation({
    mutationFn: adminService.deleteProductImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['product-images', productId] });
      toast.success('Image deleted successfully');
      const deletedImage = images.find(img => img.id === deleteImageMutation.variables);
      if (deletedImage?.isPrimary && onPrimaryImageChange) {
        const remainingImages = images.filter(img => img.id !== deletedImage.id);
        const newPrimaryImage = remainingImages.find(img => img.isPrimary) || remainingImages[0];
        onPrimaryImageChange(newPrimaryImage?.imageUrl || null);
      }
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || 'Failed to delete image';
      toast.error(errorMessage);
    },
  });
  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }
    uploadImageMutation.mutate({ file });
  };
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDraggedOver(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDraggedOver(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDraggedOver(false);
    handleFileSelect(e.dataTransfer.files);
  };
  const handleAddByUrl = () => {
    if (!imageUrl.trim()) {
      toast.error('Please enter an image URL');
      return;
    }
    if (!imageName.trim()) {
      toast.error('Please enter an image name');
      return;
    }
    addImageByUrlMutation.mutate({
      imageUrl: imageUrl.trim(),
      imageName: imageName.trim(),
    });
  };
  const handleSetPrimary = (imageId: number) => {
    setPrimaryMutation.mutate(imageId);
  };
  const handleDeleteImage = (imageId: number, imageName: string) => {
    if (window.confirm(`Are you sure you want to delete "${imageName}"? This action cannot be undone.`)) {
      deleteImageMutation.mutate(imageId);
    }
  };
  const handlePreviewImage = (image: ProductImageResponse) => {
    setPreviewImage(image);
    setIsPreviewModalOpen(true);
  };
  const primaryImage = images.find(img => img.isPrimary);
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Product Images</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="grid grid-cols-4 gap-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }
  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Product Images ({images.length})</CardTitle>
            <div className="flex space-x-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsUrlModalOpen(true)}
              >
                <Link className="h-4 w-4 mr-1" />
                Add URL
              </Button>
              <Button
                size="sm"
                onClick={() => setIsUploadModalOpen(true)}
              >
                <Plus className="h-4 w-4 mr-1" />
                Upload
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {}
          {primaryImage && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Primary Image</Label>
              <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden">
                <img
                  src={primaryImage.imageUrl}
                  alt={primaryImage.imageName}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = '/placeholder-product.jpg';
                  }}
                />
                <div className="absolute top-2 left-2">
                  <div className="bg-yellow-500 text-white px-2 py-1 rounded text-xs font-medium flex items-center">
                    <Star className="h-3 w-3 mr-1" />
                    Primary
                  </div>
                </div>
              </div>
            </div>
          )}
          {}
          {images.length > 0 ? (
            <div className="space-y-2">
              <Label className="text-sm font-medium">All Images</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {images
                  .sort((a, b) => a.displayOrder - b.displayOrder)
                  .map((image) => (
                    <div key={image.id} className="relative group">
                      <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                        <img
                          src={image.imageUrl}
                          alt={image.imageName}
                          className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform"
                          onClick={() => handlePreviewImage(image)}
                          onError={(e) => {
                            e.currentTarget.src = '/placeholder-product.jpg';
                          }}
                        />
                      </div>
                      {}
                      <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center space-x-1">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handlePreviewImage(image)}
                          className="h-8 w-8 p-0"
                        >
                          <Eye className="h-3 w-3" />
                        </Button>
                        {!image.isPrimary && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleSetPrimary(image.id)}
                            disabled={setPrimaryMutation.isPending}
                            className="h-8 w-8 p-0"
                          >
                            <StarOff className="h-3 w-3" />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteImage(image.id, image.imageName)}
                          disabled={deleteImageMutation.isPending}
                          className="h-8 w-8 p-0"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      {}
                      {image.isPrimary && (
                        <div className="absolute top-1 left-1">
                          <div className="bg-yellow-500 text-white px-1 py-0.5 rounded text-xs font-medium flex items-center">
                            <Star className="h-2 w-2 mr-0.5" />
                            Primary
                          </div>
                        </div>
                      )}
                      {}
                      <div className="absolute bottom-1 left-1 right-1">
                        <div className="bg-black bg-opacity-70 text-white px-1 py-0.5 rounded text-xs truncate">
                          {image.imageName}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
              <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">No images uploaded yet</p>
              <p className="text-sm text-gray-500">Add your first product image to get started</p>
            </div>
          )}
        </CardContent>
      </Card>
      {}
      <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Upload Product Image</DialogTitle>
            <DialogDescription>
              Upload a new image for {productName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {}
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                draggedOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">Drag & drop an image here, or click to select</p>
              <p className="text-sm text-gray-500 mb-4">Supports JPEG, PNG, WebP (max 5MB)</p>
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadImageMutation.isPending}
              >
                {uploadImageMutation.isPending ? 'Uploading...' : 'Choose File'}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files)}
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isUrlModalOpen} onOpenChange={setIsUrlModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Image by URL</DialogTitle>
            <DialogDescription>
              Add an image for {productName} using a URL
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="imageUrl">Image URL</Label>
              <Input
                id="imageUrl"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <div>
              <Label htmlFor="imageName">Image Name</Label>
              <Input
                id="imageName"
                value={imageName}
                onChange={(e) => setImageName(e.target.value)}
                placeholder="Product image"
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsUrlModalOpen(false);
                  setImageUrl('');
                  setImageName('');
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddByUrl}
                disabled={addImageByUrlMutation.isPending}
              >
                {addImageByUrlMutation.isPending ? 'Adding...' : 'Add Image'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      {}
      <Dialog open={isPreviewModalOpen} onOpenChange={setIsPreviewModalOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{previewImage?.imageName}</DialogTitle>
            <DialogDescription>
              {previewImage?.isPrimary ? 'Primary image' : `Display order: ${previewImage?.displayOrder}`}
            </DialogDescription>
          </DialogHeader>
          {previewImage && (
            <div className="space-y-4">
              <div className="w-full max-h-96 overflow-hidden rounded-lg">
                <img
                  src={previewImage.imageUrl}
                  alt={previewImage.imageName}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label>File Size</Label>
                  <p>{previewImage.fileSize ? `${(previewImage.fileSize / 1024).toFixed(1)} KB` : 'Unknown'}</p>
                </div>
                <div>
                  <Label>Type</Label>
                  <p>{previewImage.imageType || 'Unknown'}</p>
                </div>
                <div>
                  <Label>Uploaded</Label>
                  <p>{new Date(previewImage.uploadedAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <Label>Status</Label>
                  <p className={previewImage.isPrimary ? 'text-yellow-600 font-medium' : ''}>
                    {previewImage.isPrimary ? 'Primary Image' : 'Gallery Image'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
export default ProductImageGallery;
