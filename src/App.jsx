import LeftBar from "./components/LeftBar/LeftBar";
import OutLiner from "./components/OutLiner/OutLiner";
import "./App.css";

function App() {
  return (
    <div className="App">
      <LeftBar />
      <div className="content">
        <OutLiner />
      </div>
    </div>
  );
}

export default App;
