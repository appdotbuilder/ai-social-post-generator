
import { useState, useEffect, useCallback } from 'react';
import { trpc } from '@/utils/trpc';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PlusCircle, Palette, Download } from 'lucide-react';
import { AuthForm } from '@/components/AuthForm';
import { BrandManager } from '@/components/BrandManager';
import { PostCreator } from '@/components/PostCreator';
import { PostHistory } from '@/components/PostHistory';
import type { User, Post, Brand } from '../../server/src/schema';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [activeTab, setActiveTab] = useState('create');

  const loadUserData = useCallback(async (userId: number) => {
    try {
      const [userPosts, userBrands] = await Promise.all([
        trpc.getUserPosts.query({ user_id: userId }),
        trpc.getUserBrands.query({ user_id: userId })
      ]);
      setPosts(userPosts);
      setBrands(userBrands);
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadUserData(user.id);
    }
  }, [user, loadUserData]);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    setUser(null);
    setPosts([]);
    setBrands([]);
    setActiveTab('create');
  };

  const handlePostCreated = (newPost: Post) => {
    setPosts((prev: Post[]) => [newPost, ...prev]);
    setActiveTab('history');
  };

  const handleBrandCreated = (newBrand: Brand) => {
    setBrands((prev: Brand[]) => [...prev, newBrand]);
  };

  const handlePostUpdated = (updatedPost: Post) => {
    setPosts((prev: Post[]) => prev.map((p: Post) => p.id === updatedPost.id ? updatedPost : p));
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-3 rounded-full">
                <Palette className="h-8 w-8 text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Social Studio
            </h1>
            <p className="text-gray-600 mt-2">Create stunning social media posts with AI</p>
          </div>
          <AuthForm onLogin={handleLogin} />
        </div>
      </div>
    );
  }

  const draftPosts = posts.filter((p: Post) => p.status === 'draft');
  const generatedPosts = posts.filter((p: Post) => p.status === 'generated');
  const completedPosts = posts.filter((p: Post) => p.status === 'downloaded');

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm shadow-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-2 rounded-lg">
                <Palette className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Social Studio
                </h1>
                <p className="text-sm text-gray-600">Welcome back, {user.full_name} 👋</p>
              </div>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              Sign Out
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="bg-yellow-100 p-2 rounded-lg">
                  <PlusCircle className="h-4 w-4 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Drafts</p>
                  <p className="text-xl font-bold">{draftPosts.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <Palette className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Generated</p>
                  <p className="text-xl font-bold">{generatedPosts.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="bg-green-100 p-2 rounded-lg">
                  <Download className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Downloaded</p>
                  <p className="text-xl font-bold">{completedPosts.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <div className="bg-purple-100 p-2 rounded-lg">
                  <Palette className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Brands</p>
                  <p className="text-xl font-bold">{brands.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Card className="bg-white/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="create" className="flex items-center space-x-2">
                  <PlusCircle className="h-4 w-4" />
                  <span>Create Post</span>
                </TabsTrigger>
                <TabsTrigger value="brands" className="flex items-center space-x-2">
                  <Palette className="h-4 w-4" />
                  <span>Manage Brands</span>
                </TabsTrigger>
                <TabsTrigger value="history" className="flex items-center space-x-2">
                  <Download className="h-4 w-4" />
                  <span>Post History</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="create">
                <PostCreator
                  user={user}
                  brands={brands}
                  onPostCreated={handlePostCreated}
                />
              </TabsContent>

              <TabsContent value="brands">
                <BrandManager
                  user={user}
                  brands={brands}
                  onBrandCreated={handleBrandCreated}
                />
              </TabsContent>

              <TabsContent value="history">
                <PostHistory
                  posts={posts}
                  brands={brands}
                  onPostUpdated={handlePostUpdated}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default App;
