import logo from './logo.svg';
import './App.css';
import Root from './routes/root';
import "./tailwind.css"
import { ToastProvider } from './components/globaltoast';

function App() {
  return (
   <>
      <ToastProvider>
 <Root/>

      </ToastProvider>
  
   </>
      
  );
}

export default App;
