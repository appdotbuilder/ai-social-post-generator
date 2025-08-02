
import { useState } from 'react';
import { trpc } from '@/utils/trpc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Badge } from '@/components/ui/badge';
import { Instagram, Linkedin, Image, LayoutGrid, Sparkles, PlusCircle } from 'lucide-react';
import type { User, Brand, Post, CreatePostInput } from '../../../server/src/schema';

interface PostCreatorProps {
  user: User;
  brands: Brand[];
  onPostCreated: (post: Post) => void;
}

export function PostCreator({ user, brands, onPostCreated }: PostCreatorProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<CreatePostInput>({
    user_id: user.id,
    brand_id: 0,
    title: '',
    context: '',
    platform: 'instagram',
    post_type: 'image'
  });

  const selectedBrand = brands.find((b: Brand) => b.id === formData.brand_id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.brand_id === 0) return;
    
    setIsCreating(true);
    try {
      const post = await trpc.createPost.mutate(formData);
      onPostCreated(post);
      setFormData({
        user_id: user.id,
        brand_id: 0,
        title: '',
        context: '',
        platform: 'instagram',
        post_type: 'image'
      });
    } catch (error) {
      console.error('Failed to create post:', error);
    } finally {
      setIsCreating(false);
    }
  };

  if (brands.length === 0) {
    return (
      <Card className="text-center py-12">
        <CardContent>
          <div className="bg-blue-100 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <PlusCircle className="h-8 w-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No brands available</h3>
          <p className="text-gray-600 mb-4">You need to create at least one brand before creating posts</p>
          <p className="text-sm text-gray-500">Go to the "Manage Brands" tab to create your first brand</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Create Social Media Post</h2>
        <p className="text-gray-600">Generate AI-powered content for Instagram and LinkedIn</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Post Details</CardTitle>
                <CardDescription>Basic information about your post</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="post-title">Post Title</Label>
                  <Input
                    id="post-title"
                    placeholder="Give your post a memorable title..."
                    value={formData.title}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setFormData((prev: CreatePostInput) => ({ ...prev, title: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="brand-select">Select Brand</Label>
                  <Select 
                    value={formData.brand_id === 0 ? '' : formData.brand_id.toString()} 
                    onValueChange={(value: string) =>
                      setFormData((prev: CreatePostInput) => ({ ...prev, brand_id: parseInt(value) }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a brand for this post" />
                    </SelectTrigger>
                    <SelectContent>
                      {brands.map((brand: Brand) => (
                        <SelectItem key={brand.id} value={brand.id.toString()}>
                          <div className="flex items-center space-x-2">
                            <div 
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: brand.primary_color || '#6366f1' }}
                            />
                            <span>{brand.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Platform</Label>
                  <RadioGroup 
                    value={formData.platform} 
                    onValueChange={(value: 'instagram' | 'linkedin') =>
                      setFormData((prev: CreatePostInput) => ({ ...prev, platform: value }))
                    }
                  >
                    <div className="flex items-center space-x-6">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="instagram" id="instagram" />
                        <Label htmlFor="instagram" className="flex items-center space-x-2 cursor-pointer">
                          <Instagram className="h-4 w-4 text-pink-600" />
                          <span>Instagram</span>
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="linkedin" id="linkedin" />
                        <Label htmlFor="linkedin" className="flex items-center space-x-2 cursor-pointer">
                          <Linkedin className="h-4 w-4 text-blue-600" />
                          <span>LinkedIn</span>
                        </Label>
                      </div>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label>Post Type</Label>
                  <RadioGroup 
                    value={formData.post_type} 
                    onValueChange={(value: 'image' | 'carousel') =>
                      setFormData((prev: CreatePostInput) => ({ ...prev, post_type: value }))
                    }
                  >
                    <div className="flex items-center space-x-6">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="image" id="single-image" />
                        <Label htmlFor="single-image" className="flex items-center space-x-2 cursor-pointer">
                          <Image className="h-4 w-4" />
                          <span>Single Image</span>
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="carousel" id="carousel" />
                        <Label htmlFor="carousel" className="flex items-center space-x-2 cursor-pointer">
                          <LayoutGrid className="h-4 w-4" />
                          <span>Carousel</span>
                        </Label>
                      </div>
                    </div>
                  </RadioGroup>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Content Context</CardTitle>
                <CardDescription>Describe what you want your post to be about</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Describe your post content, target audience, key message, or any specific requirements..."
                  value={formData.context}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                    setFormData((prev: CreatePostInput) => ({ ...prev, context: e.target.value }))
                  }
                  rows={6}
                  required
                />
                <p className="text-sm text-gray-500 mt-2">
                  💡 Tip: Be specific about your goals, audience, and desired tone for better AI results
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Preview */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Preview</CardTitle>
                <CardDescription>See how your post settings look</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedBrand ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Brand:</span>
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: selectedBrand.primary_color || '#6366f1' }}
                        />
                        <span className="font-medium">{selectedBrand.name}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Platform:</span>
                      <Badge variant="outline" className="flex items-center space-x-1">
                        {formData.platform === 'instagram' ? (
                          <Instagram className="h-3 w-3 text-pink-600" />
                        ) : (
                          <Linkedin className="h-3 w-3 text-blue-600" />
                        )}
                        <span className="capitalize">{formData.platform}</span>
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Type:</span>
                      <Badge variant="outline" className="flex items-center space-x-1">
                        {formData.post_type === 'image' ? (
                          <Image className="h-3 w-3" />
                        ) : (
                          <LayoutGrid className="h-3 w-3" />
                        )}
                        <span className="capitalize">{formData.post_type}</span>
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      <span className="text-sm text-gray-600">Brand Colors:</span>
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-8 h-8 rounded-lg border-2 border-white shadow-sm"
                          style={{ backgroundColor: selectedBrand.primary_color || '#6366f1' }}
                        />
                        <div 
                          className="w-8 h-8 rounded-lg border-2 border-white shadow-sm"
                          style={{ backgroundColor: selectedBrand.secondary_color || '#ec4899' }}
                        />
                        <div className="text-xs text-gray-500">
                          {selectedBrand.primary_color} • {selectedBrand.secondary_color}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">Select a brand to see preview</p>
                )}
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
              <CardHeader>
                <CardTitle className="text-lg flex items-center space-x-2">
                  <Sparkles className="h-5 w-5 text-purple-600" />
                  <span>AI Generation</span>
                </CardTitle>
                <CardDescription>
                  Your post will be created as a draft first, then you can generate AI content
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-gray-600 space-y-2">
                  <p>✨ AI will analyze your context and brand</p>
                  <p>🎨 Generate content matching your colors</p>
                  <p>📱 Optimize for {formData.platform}</p>
                  <p>🖼️ Create {formData.post_type === 'image' ? 'a single image' : 'carousel slides'}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="flex justify-end">
          <Button 
            type="submit" 
            disabled={isCreating || formData.brand_id === 0}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            {isCreating ? 'Creating Draft...' : 'Create Post Draft'}
          </Button>
        </div>
      </form>
    </div>
  );
}
