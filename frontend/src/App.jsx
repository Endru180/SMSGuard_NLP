import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Demo from "./pages/Demo";
import Home from "./pages/Home";
import Method from "./pages/Method";
import DataResults from "./pages/DataResults";
import Research from "./pages/Research";
import { startSmoothScroll, stopSmoothScroll, scrollToTop } from "./lib/smooth";

function MainApp() {
  const [currentPage, setCurrentPage] = useState("home");

  // Lenis smooth scroll, wired to GSAP's ticker and ScrollTrigger
  useEffect(() => {
    startSmoothScroll();
    return () => stopSmoothScroll();
  }, []);

  // New page: start at the top and re-measure scroll triggers
  useEffect(() => {
    scrollToTop();
  }, [currentPage]);

  return (
    <div className="min-h-screen lg:flex">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="min-w-0 flex-1">
        {currentPage === "home" && <Home setCurrentPage={setCurrentPage} />}
        {currentPage === "demo" && <Demo />}
        {currentPage === "method" && <Method />}
        {currentPage === "data" && <DataResults />}
        {currentPage === "research" && <Research />}
      </main>
    </div>
  );
}

export default function App() {
  return <MainApp />;
}
