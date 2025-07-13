import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { Auth } from 'aws-amplify';

function Dashboard({ userType, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await Auth.signOut();
      localStorage.removeItem('userInfo');
      navigate('/');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-card">
        <h2 className="dashboard-heading">Welcome to DALScooter Dashboard</h2>
        <p className="dashboard-text">
          Your role: <span className="font-semibold">{userType}</span>
        </p>
        <button className="auth-button mt-4" onClick={onLogout || handleLogout}>
          Log Out
        </button>
      </div>
    </div>
  );
}

Dashboard.propTypes = {
  userType: PropTypes.string.isRequired,
  onLogout: PropTypes.func
};

export default Dashboard;