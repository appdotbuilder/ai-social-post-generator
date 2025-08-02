
import { useState } from 'react';
import { trpc } from '@/utils/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Instagram, 
  Linkedin, 
  Image, 
  LayoutGrid, 
  Sparkles, 
  Download, 
  Edit3, 
  Trash2,
  Calendar,
  Eye
} from 'lucide-react';
import type { Post, Brand, GeneratePostContentInput } from '../../../server/src/schema';

interface PostHistoryProps {
  posts: Post[];
  brands: Brand[];
  onPostUpdated: (post: Post) => void;
}

export function PostHistory({ posts, brands, onPostUpdated }: PostHistoryProps) {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');

  const filteredPosts = posts.filter((post: Post) => {
    const statusMatch = statusFilter === 'all' || post.status === statusFilter;
    const platformMatch = platformFilter === 'all' || post.platform === platformFilter;
    return statusMatch && platformMatch;
  });

  const getBrandById = (brandId: number) => {
    return brands.find((b: Brand) => b.id === brandId);
  };

  const handleGenerateContent = async (post: Post) => {
    setIsGenerating(true);
    try {
      const input: GeneratePostContentInput = {
        post_id: post.id,
        ai_prompt: aiPrompt || undefined
      };
      
      const updatedPost = await trpc.generatePostContent.mutate(input);
      onPostUpdated(updatedPost);
      setAiPrompt('');
    } catch (error) {
      console.error('Failed to generate content:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async (post: Post) => {
    try {
      await trpc.downloadPostAssets.mutate({ postId: post.id });
      const updatedPost = { ...post, status: 'downloaded' as const };
      onPostUpdated(updatedPost);
    } catch (error) {
      console.error('Failed to download assets:', error);
    }
  };

  const handleDelete = async (post: Post) => {
    try {
      await trpc.deletePost.mutate({ postId: post.id });
      // In a real app, you'd refresh the posts list or remove from state
      window.location.reload();
    } catch (error) {
      console.error('Failed to delete post:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'generated': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'downloaded': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Post History</h2>
          <p className="text-gray-600">Manage all your social media posts</p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="draft">Drafts</SelectItem>
              <SelectItem value="generated">Generated</SelectItem>
              <SelectItem value="downloaded">Downloaded</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={platformFilter} onValueChange={setPlatformFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Platforms</SelectItem>
              <SelectItem value="instagram">Instagram</SelectItem>
              <SelectItem value="linkedin">LinkedIn</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <div className="bg-gray-100 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <LayoutGrid className="h-8 w-8 text-gray-600" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No posts found</h3>
            <p className="text-gray-600">
              {statusFilter === 'all' && platformFilter === 'all' 
                ? 'Create your first post to get started'
                : 'No posts match your current filters'
              }
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPosts.map((post: Post) => {
            const brand = getBrandById(post.brand_id);
            return (
              <Card key={post.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{post.title}</CardTitle>
                      <CardDescription className="flex items-center space-x-2 mt-1">
                        <Calendar className="h-3 w-3" />
                        <span>{post.created_at.toLocaleDateString()}</span>
                      </CardDescription>
                    </div>
                    <Badge className={getStatusColor(post.status)}>
                      {post.status}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2">
                      {post.platform === 'instagram' ? (
                        <Instagram className="h-4 w-4 text-pink-600" />
                      ) : (
                        <Linkedin className="h-4 w-4 text-blue-600" />
                      )}
                      <span className="capitalize">{post.platform}</span>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      {post.post_type === 'image' ? (
                        <Image className="h-4 w-4" />
                      ) : (
                        <LayoutGrid className="h-4 w-4" />
                      )}
                      <span className="capitalize">{post.post_type}</span>
                    </div>
                  </div>

                  {brand && (
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: brand.primary_color || '#6366f1' }}
                      />
                      <span className="text-sm text-gray-600">{brand.name}</span>
                    </div>
                  )}

                  <p className="text-sm text-gray-600 line-clamp-2">{post.context}</p>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center space-x-1">
                      {post.status === 'draft' && (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="outline">
                              <Sparkles className="h-3 w-3 mr-1" />
                              Generate
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Generate AI Content</DialogTitle>
                              <DialogDescription>
                                Generate creative content for "{post.title}"
                              </DialogDescription>
                            </DialogHeader>
                            
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <Label>Additional AI Prompt (Optional)</Label>
                                <Textarea
                                  placeholder="Any specific instructions for the AI? (e.g., tone, style, specific elements to include)"
                                  value={aiPrompt}
                                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setAiPrompt(e.target.value)}
                                  rows={3}
                                />
                              </div>
                              
                              <div className="flex justify-end space-x-2">
                                <Button variant="outline">
                                  Cancel
                                </Button>
                                <Button 
                                  onClick={() => handleGenerateContent(post)}
                                  disabled={isGenerating}
                                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                                >
                                  {isGenerating ? 'Generating...' : 'Generate Content'}
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                      
                      {post.status === 'generated' && (
                        <Button 
                          size="sm" 
                          onClick={() => handleDownload(post)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <Download className="h-3 w-3 mr-1" />
                          Download
                        </Button>
                      )}
                      
                      {post.status === 'downloaded' && (
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          <Download className="h-3 w-3 mr-1" />
                          Ready
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center space-x-1">
                      <Button size="sm" variant="ghost">
                        <Eye className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Edit3 className="h-3 w-3" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => handleDelete(post)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
