import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/navbar/Navbar";
import Translator from "./pages/translator/Translator";
import Saved from "./pages/saved/Saved";
import SavedDetails from "./pages/savedDetails/SavedDetails";
import Register from "./pages/authorization/Register";
import LogIn from "./pages/authorization/LogIn";
import AdminPanel from "./pages/adminPanel/AdminPanel";
import { UserProfileProvider } from "./context/UserProfileContext";
import { PatternsProvider } from "./context/PatternsContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";
import { PATHS } from "./constants/paths";

function App() {

  return (
    <BrowserRouter>
      <UserProfileProvider>
        <PatternsProvider>
          <Navbar />
          <div className="container">
            <Routes>
              {/* Public */}
              <Route element={<ProtectedRoute requireUser={false} />}>
                <Route path={PATHS.HOME} element={<Translator />} />
                <Route path={PATHS.REGISTER} element={<Register />} />
                <Route path={PATHS.LOGIN} element={<LogIn />} />
              </Route>

              {/* Obly LoggedIn */}
              <Route element={<ProtectedRoute />}>
                <Route path={PATHS.SAVED} element={<Saved />} />
                <Route path={PATHS.SAVED_DETAILS} element={<SavedDetails />} />
              </Route>

              {/* Only Admins */}
              <Route element={<AdminRoute />}>
                <Route path={PATHS.ADMIN_PANEL} element={<AdminPanel />} />
              </Route>
            </Routes>
          </div>
        </PatternsProvider>
      </UserProfileProvider>
    </BrowserRouter>
  );
}

export default App;
