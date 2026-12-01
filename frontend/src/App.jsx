import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Sidebar from "./components/Sidebar";
import Demo from "./pages/Demo";
import Home from "./pages/Home";
import Method from "./pages/Method";
import DataResults from "./pages/DataResults";
import Research from "./pages/Research";

function MainApp() {
  const [currentPage, setCurrentPage] = useState("home");

  const lenisRef = useRef(null);

  // Lenis smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }
    const lenis = new Lenis({ autoRaf: false });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // New page: start at the top and re-measure scroll triggers
  useEffect(() => {
    if (lenisRef.current) lenisRef.current.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
    ScrollTrigger.refresh();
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
