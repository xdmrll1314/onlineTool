import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Home from "./pages/Home";
import JsonToolPage from "./pages/JsonToolPage";
import EncodeToolPage from "./pages/EncodeToolPage";
import EncryptToolPage from "./pages/EncryptToolPage";
import ColorToolPage from "./pages/ColorToolPage";
import TimestampToolPage from "./pages/TimestampToolPage";
import UuidToolPage from "./pages/UuidToolPage";
import CalculatorToolPage from './pages/CalculatorToolPage';
import SvgaToolPage from './pages/SvgaToolPage';
import UserProfileToolPage from './pages/UserProfileToolPage';
import HistoryPage from "./pages/HistoryPage";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/json" element={<JsonToolPage />} />
          <Route path="/encode" element={<EncodeToolPage />} />
          <Route path="/encrypt" element={<EncryptToolPage />} />
          <Route path="/color" element={<ColorToolPage />} />
          <Route path="/timestamp" element={<TimestampToolPage />} />
          <Route path="/uuid" element={<UuidToolPage />} />
          <Route path="/calculator" element={<CalculatorToolPage />} />
          <Route path="/svga" element={<SvgaToolPage />} />
          <Route path="/user-profile" element={<UserProfileToolPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </div>
    </Router>
  );
}
