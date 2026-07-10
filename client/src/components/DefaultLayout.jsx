import { Outlet } from 'react-router';
import NavHeader from './NavHeader.jsx';
import backgroundImage from '../assets/background.jpeg';
import './DefaultLayout.css';

function DefaultLayout({ loggedIn, user, message, setMessage, handleLogout }) {
  return (
    <div className="default-layout">
      <NavHeader loggedIn={loggedIn} user={user} handleLogout={handleLogout} />
      {message && (
        <div className={`alert alert-${message.type} floating-alert`} role="alert">
          {message.msg}
          <button type="button" className="btn-close float-end" onClick={() => setMessage('')} />
        </div>
      )}
      <div className="background-wrapper" style={{ '--bg-image': `url(${backgroundImage})` }}>
        <Outlet />
      </div>
    </div>
  );
}

export default DefaultLayout;