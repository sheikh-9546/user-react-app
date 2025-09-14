import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import LogoutButton from './Auth/LogoutButton.jsx'
import './Header.css'

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { isAuthenticated, user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleAuthClick = () => {
    navigate('/auth/login')
    setIsMenuOpen(false)
  }

  const handleDashboardClick = () => {
    navigate('/dashboard')
    setIsMenuOpen(false)
  }

  const handleUsersClick = () => {
    navigate('/users')
    setIsMenuOpen(false)
  }

  const handleProfileClick = () => {
    navigate('/profile')
    setIsMenuOpen(false)
  }

  return (
    <header className="header">
      <div className="container">
        <div className="logo">
          <Link to="/">
            <h2>ReactApp</h2>
          </Link>
        </div>
        <nav className={`nav ${isMenuOpen ? 'nav-open' : ''}`}>
          <Link to="/" onClick={() => setIsMenuOpen(false)}>Home</Link>
          <Link to="/#features" onClick={() => setIsMenuOpen(false)}>Features</Link>
          <Link to="/#about" onClick={() => setIsMenuOpen(false)}>About</Link>
          <Link to="/#contact" onClick={() => setIsMenuOpen(false)}>Contact</Link>
          
          {isAuthenticated ? (
            <>
              <button 
                className="nav-button"
                onClick={handleDashboardClick}
              >
                Dashboard
              </button>
              <button 
                className="nav-button"
                onClick={handleProfileClick}
              >
                Profile
              </button>
              {isAdmin && (
                <button 
                  className="nav-button"
                  onClick={handleUsersClick}
                >
                  Users
                </button>
              )}
              <div className="user-menu">
                <span className="user-greeting">
                  Hello, {user?.firstName || 'User'}
                </span>
                <LogoutButton className="nav-button logout-button" />
              </div>
            </>
          ) : (
            <button 
              className="nav-button auth-button"
              onClick={handleAuthClick}
            >
              Sign In
            </button>
          )}
        </nav>
        <button 
          className="menu-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </header>
  )
}

export default Header
