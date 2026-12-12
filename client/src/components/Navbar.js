import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div>
      <nav className="navbar md:navbar-expand bg-1">
        <div className="container-fluid">
          <Link className="navbar-brand" to="/">
            <img src="/campus_logo.png" height="40" alt="Campus logo" />
          </Link>
          <button className="btn-icon navbar-toggler" type="button" data-bs-toggle="drawer" data-bs-target="#navbarDrawer" aria-controls="navbarDrawer" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon" aria-hidden="true"></span>
          </button>
          <dialog className="drawer drawer-end" id="navbarDrawer" aria-labelledby="navbarDrawerLabel">
            <div className="drawer-header">
              <h5 className="drawer-title" id="navbarDrawerLabel">Menu</h5>
              <button type="button" className="btn-close" data-bs-dismiss="drawer" aria-label="Close"></button>
            </div>
            <div className="drawer-body mb-2 md:mb-0">
              <ul className="nav navbar-nav me-auto">
                <li className="nav-item">
                  <Link className="nav-link active" aria-current="page" to="/home">Home</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/about">About</Link>
                </li>
                {user && (
                  <li className="nav-item">
                    <Link className="nav-link" to="/dashboard">Dashboard</Link>
                  </li>
                )}
              </ul>
              <div className="d-flex">
                {user ? (
                  <>
                    <span className="mx-2 align-self-center">{user.name}</span>
                    <button type="button" className="btn-solid theme-accent mx-2" onClick={onLogout}>Logout</button>
                  </>
                ) : (
                  <>
                    <Link className="btn-solid theme-accent mx-2" to="/register" role="button">Register</Link>
                    <Link className="btn-solid theme-accent mx-2" to="/login" role="button">Login</Link>
                  </>
                )}
              </div>
            </div>
          </dialog>
        </div>
      </nav>
    </div>
  );
};

export default Navbar;