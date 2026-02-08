import React from 'react';
import Sidebar from './sidebar';
import Header from './header';

const Layout = ({ children }) => {
  // State-ஐ இங்கேயே வைத்து Sidebar-க்கு pass செய்கிறோம்
  const [isSidebarExpanded, setIsSidebarExpanded] = React.useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <aside className="fixed left-0 top-0 h-screen z-20">
        <Sidebar
          isExpanded={isSidebarExpanded}
          setIsExpanded={setIsSidebarExpanded}  // <-- இது முக்கியம்
          sidebarWidth={isSidebarExpanded ? 256 : 56}
        />
      </aside>

      <div
        className={`flex-1 flex flex-col transition-all duration-300 ease-in-out ${
          isSidebarExpanded ? 'ml-64' : 'ml-14'
        }`}
      >
        {/* <header className="sticky top-0 z-10 bg-white border-b border-gray-200">
          <Header />
        </header> */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;