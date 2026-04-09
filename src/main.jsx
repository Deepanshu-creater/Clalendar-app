import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

const boot = ReactDOM.createRoot(document.getElementById('root'));
let routing= createBrowserRouter([
    {
      path: '/',
      element: <App/>,
    }
])
boot.render(
  <React.StrictMode>
    <RouterProvider router={routing}/>
  </React.StrictMode>
);


