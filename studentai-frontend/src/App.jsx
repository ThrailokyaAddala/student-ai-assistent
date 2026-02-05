import React from 'react'
import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router'
import HomePage from './components/HomePage'
import Register from './components/Register'
import Login from './components/Login'
import DashBoard from './components/DashBoard'
import ChatPage from './components/ChatPage'

function App() {
  return (
    <div>
      <BrowserRouter>
       <Routes>
         <Route path='/' element={<HomePage />} />
         <Route path='/register' element={<Register />}  />
         <Route path='/login' element={<Login />}/>
         <Route path='/dashboard' element={<DashBoard />} />
         <Route path='/chat' element={<ChatPage />} />
       </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App
