
import './App.css';
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Link
} from "react-router-dom";
import Navbar from './components/Navbar';
import Homepage from './components/Homepage';
import About from './components/About';

function App() {
  return (
    <>
      <Router>
        <Navbar/>
        <Homepage />
        <Routes>
          <Route path="/" element={<Homepage />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </Router>
    </>
  );
}

export default App;
