import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Public from './Public';
import Admin from './Admin';
import './style.css';
createRoot(document.getElementById('root')).render(
  <BrowserRouter><Routes><Route path="/admin/*" element={<Admin />} /><Route path="/projects/:id" element={<Public />} /><Route path="*" element={<Public />} /></Routes></BrowserRouter>);
