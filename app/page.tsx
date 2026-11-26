import "./globals.css";
import MainContent from "@/components/feed/MainContent";
import LeftSidebar from "@/components/layout/LeftSidebar";
import Navbar from "@/components/layout/Navbar";
import RightSidebar from "@/components/layout/RightSidebar";

export default function Home() {
  return (
    <>
    <Navbar />
      <div className="community-grid mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[220px_minmax(0,1fr)_300px] lg:px-6">
        <LeftSidebar />
        <MainContent />
        <RightSidebar />
      </div>
    </>
  );
}
