import { BrowserRouter, Routes, Route } from "react-router-dom";
import MatchList from "./pages/MatchList";
import MatchNew from "./pages/MatchNew";
import MatchEdit from "./pages/MatchEdit";
import Navbar from "./components/Navbar";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/new" element={<MatchNew />} />
        <Route path="/" element={<MatchList />} />
        <Route path="/edit/:id" element={<MatchEdit />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App