import PropTypes from 'prop-types';

function LoginForm({ email, setEmail, password, setPassword, onSubmit, setView }) {
  return (
    <>
      <h2 className="auth-heading">DALScooter Login</h2>
      <form className="auth-form" onSubmit={onSubmit}>
        <div className="input-group">
          <label htmlFor="email-address-login" className="sr-only">
            Email address
          </label>
          <input
            id="email-address-login"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="input-field"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="input-group">
          <label htmlFor="password-login" className="sr-only">
            Password
          </label>
          <input
            id="password-login"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="input-field"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div>
          <button type="submit" className="auth-button">
            Sign In
          </button>
        </div>
      </form>
      <p className="auth-toggle-text">
        Don’t have an account?{' '}
        <button
          onClick={() => setView('signup')}
          className="auth-toggle-button"
        >
          Sign Up
        </button>
      </p>
    </>
  );
}

LoginForm.propTypes = {
  email: PropTypes.string.isRequired,
  setEmail: PropTypes.func.isRequired,
  password: PropTypes.string.isRequired,
  setPassword: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  setView: PropTypes.func.isRequired
};

export default LoginForm;