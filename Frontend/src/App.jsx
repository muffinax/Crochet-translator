import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/navbar/Navbar";
import Translator from "./pages/translator/Translator";
import Saved from "./pages/Saved";
import Register from "./pages/authorization/Register";
import LogIn from "./pages/authorization/LogIn";
import AdminPanel from "./pages/adminPanel/AdminPanel";
import { UserProfileProvider } from "./context/UserProfileContext";
import { PatternsProvider } from "./context/PatternsContext";

function App() {

  return (
    <BrowserRouter>
      <UserProfileProvider>
        <PatternsProvider>
          <Navbar />
          <div className="container">
            <Routes>
              <Route path="/" element={<Translator />} />
              <Route path="/saved" element={<Saved />} />
              <Route path="/register" element={<Register />} />
              <Route path="/log-in" element={<LogIn />} />
              <Route path="/admin-panel" element={<AdminPanel />} />
            </Routes>
          </div>
        </PatternsProvider>
      </UserProfileProvider>
    </BrowserRouter>
  );
}

export default App;
