import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Demo from "./pages/Demo";
import Home from "./pages/Home";
import Method from "./pages/Method";
import DataResults from "./pages/DataResults";
import Research from "./pages/Research";

function MainApp() {
  const [currentPage, setCurrentPage] = useState("home");

  return (
    <div className="flex min-h-screen bg-[#121212]">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="flex-1 overflow-y-auto h-screen">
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
