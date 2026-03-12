import { useEffect, useState } from 'react';
import { useForumStore } from './store';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import CategoryList from './components/CategoryList';
import ChannelView from './components/ChannelView';
import PostView from './components/PostView';
import ProfilePage from './components/ProfilePage';
import AdminPage from './components/AdminPage';
import PolicyPage from './components/PolicyPage';
import RulesPage from './components/RulesPage';
import AboutPage from './components/AboutPage';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const { loadData, updateOnline, isLoading, isAdmin } = useForumStore();

  useEffect(() => {
    loadData();
    
    // Update online status every 30 seconds
    updateOnline();
    const interval = setInterval(updateOnline, 30000);
    
    // Check Steam login callback
    const params = new URLSearchParams(window.location.search);
    const claimedId = params.get('openid.claimed_id');
    if (claimedId) {
      const match = claimedId.match(/(\d{17})$/);
      if (match) {
        const steamId64 = match[1];
        useForumStore.getState().loginWithSteam(
          steamId64,
          `Player_${steamId64.slice(-6)}`,
          `https://avatars.steamstatic.com/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_full.jpg`
        );
        window.history.replaceState({}, '', window.location.pathname);
      }
    }
    
    return () => clearInterval(interval);
  }, []);

  const navigate = (page: string, id?: string) => {
    setCurrentPage(page);
    if (page === 'channel' && id) setSelectedChannelId(id);
    if (page === 'post' && id) setSelectedPostId(id);
    window.scrollTo(0, 0);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
          <p className="text-white/60">Загрузка форума...</p>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'channel':
        return <ChannelView channelId={selectedChannelId!} onBack={() => navigate('home')} onOpenPost={(id: string) => navigate('post', id)} />;
      case 'post':
        return <PostView postId={selectedPostId!} onBack={() => selectedChannelId ? navigate('channel', selectedChannelId) : navigate('home')} />;
      case 'profile':
        return <ProfilePage />;
      case 'admin':
        return <AdminPage />;
      case 'policy':
        return <PolicyPage />;
      case 'rules':
        return <RulesPage />;
      case 'about':
        return <AboutPage />;
      default:
        return <CategoryList onOpenChannel={(id: string) => navigate('channel', id)} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px]"></div>
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-white/3 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10">
        <Header 
          onNavigate={navigate} 
          currentPage={currentPage}
          showAdmin={isAdmin()}
        />
        
        <main className="container mx-auto px-4 py-6">
          <div className="flex gap-6">
            <Sidebar onNavigate={navigate} currentPage={currentPage} />
            <div className="flex-1 min-w-0">
              {renderPage()}
            </div>
          </div>
        </main>

        <Footer onNavigate={navigate} />
      </div>
    </div>
  );
}
