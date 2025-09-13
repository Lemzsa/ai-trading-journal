import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const Navigation = () => {
  const location = useLocation(); // This hook tells us the current URL path

  // A helper function to check if a link is active
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link to="/" className="text-xl font-bold">Trading Journal</Link>
          <ul className="flex space-x-6">
            <li>
              <Link
                to="/"
                className={`hover:text-blue-200 ${isActive('/') ? 'font-bold underline' : ''}`}
              >
                Dashboard
              </Link>
            </li>
            <li>
              <Link
                to="/trade-entry"
                className={`hover:text-blue-200 ${isActive('/trade-entry') ? 'font-bold underline' : ''}`}
              >
                New Trade
              </Link>
            </li>
            <li>
              <Link
                to="/trades"
                className={`hover:text-blue-200 ${isActive('/trades') ? 'font-bold underline' : ''}`}
              >
                Trades
              </Link>
            </li>
            <li>
              <Link
                to="/analysis"
                className={`hover:text-blue-200 ${isActive('/analysis') ? 'font-bold underline' : ''}`}
              >
                Analysis
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  )
}

export default Navigation