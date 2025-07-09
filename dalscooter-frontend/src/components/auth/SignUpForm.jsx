import PropTypes from 'prop-types';

function SignUpForm({ email, setEmail, password, setPassword, name, setName, userType, setUserType, questions, handleQuestionChange, onSubmit, setView }) {
  return (
    <>
      <h2 className="auth-heading">DALScooter Sign Up</h2>
      <form className="auth-form" onSubmit={onSubmit}>
        <div className="input-group">
          <label htmlFor="email-address-signup" className="sr-only">
            Email address
          </label>
          <input
            id="email-address-signup"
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
          <label htmlFor="password-signup" className="sr-only">
            Password
          </label>
          <input
            id="password-signup"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            className="input-field"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="input-group">
          <label htmlFor="name-signup" className="sr-only">
            Name
          </label>
          <input
            id="name-signup"
            name="name"
            type="text"
            autoComplete="name"
            required
            className="input-field"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="input-group">
          <label htmlFor="user-type" className="sr-only">
            User Type
          </label>
          <select
            id="user-type"
            value={userType}
            onChange={(e) => setUserType(e.target.value)}
            className="select-field"
          >
            <option value="Customer">Customer</option>
            <option value="Franchise">Franchise</option>
          </select>
        </div>
        <div className="space-y-4 mt-4">
          {questions.map((q, index) => (
            <div key={index} className="question-group">
              <label htmlFor={`question-${index}`} className="question-label">
                Security Question {index + 1}
              </label>
              <input
                id={`question-${index}`}
                type="text"
                value={q.question}
                onChange={(e) => handleQuestionChange(index, 'question', e.target.value)}
                className="input-field"
                placeholder={`Enter question ${index + 1}`}
                required
              />
              <input
                type="text"
                value={q.answer}
                onChange={(e) => handleQuestionChange(index, 'answer', e.target.value)}
                className="input-field mt-2"
                placeholder={`Enter answer ${index + 1}`}
                required
              />
            </div>
          ))}
        </div>
        <div>
          <button type="submit" className="auth-button">
            Sign Up
          </button>
        </div>
      </form>
      <p className="auth-toggle-text">
        Already have an account?{' '}
        <button
          onClick={() => setView('login')}
          className="auth-toggle-button"
        >
          Sign In
        </button>
      </p>
    </>
  );
}

SignUpForm.propTypes = {
  email: PropTypes.string.isRequired,
  setEmail: PropTypes.func.isRequired,
  password: PropTypes.string.isRequired,
  setPassword: PropTypes.func.isRequired,
  name: PropTypes.string.isRequired,
  setName: PropTypes.func.isRequired,
  userType: PropTypes.string.isRequired,
  setUserType: PropTypes.func.isRequired,
  questions: PropTypes.array.isRequired,
  handleQuestionChange: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  setView: PropTypes.func.isRequired
};

export default SignUpForm;