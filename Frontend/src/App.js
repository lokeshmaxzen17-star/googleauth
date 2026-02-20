import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/LoginPage";     // or ./pages/Login
import Register from "./pages/RegisterPage"; // or ./pages/Register
import Home from "./pages/Home";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/home" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;