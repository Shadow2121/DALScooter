import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Auth } from 'aws-amplify';
import '../../styles/App.css'; // Keep this if App.css has custom styles, otherwise remove.
import '../../index.css'; // Ensure global styles are loaded

const Navbar = () => {
  const { isAuthenticated, isAdmin, isCustomer, refreshAuthStatus } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await Auth.signOut();
      navigate('/', { replace: true });
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  return (
    <nav className="navbar"> {/* Use global CSS class */}
      <div className="container mx-auto flex justify-between items-center"> {/* Keep Tailwind for layout if not replacing everything */}
        <Link to="/" className="navbarBrand"> {/* Use global CSS class */}
          DALScooter
        </Link>
        <div className="navbarNav"> {/* Use global CSS class */}
          {/* Public Links */}
          <Link to="/" className="navLink"> {/* Use global CSS class */}
            Bikes
          </Link>

          {/* Authenticated Links */}
          {isAuthenticated ? (
            <>
              {isCustomer && (
                <>
                  <Link to="/dashboard" className="navLink"> {/* Use global CSS class */}
                    Dashboard
                  </Link>
                  <Link to="/customer/my-bookings" className="navLink"> {/* Use global CSS class */}
                    My Bookings
                  </Link>
                </>
              )}
              {isAdmin && (
                <>
                  <Link to="/dashboard" className="navLink"> {/* Use global CSS class */}
                    Admin Dashboard
                  </Link>
                  <Link to="/admin/bikes" className="navLink"> {/* Use global CSS class */}
                    Manage Bikes
                  </Link>
                  <Link to="/admin/bookings/all" className="navLink"> {/* Use global CSS class */}
                    All Bookings
                  </Link>
                </>
              )}
              <button
                onClick={handleLogout}
                className="navButton signOut" // Use global CSS class
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              {/* Guest Links */}
              <Link to="/login" className="navButton"> {/* Use global CSS class */}
                Sign In
              </Link>
              <Link to="/register" className="navButton register"> {/* Use global CSS class */}
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;