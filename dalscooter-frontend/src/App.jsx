// src/App.jsx
import { useState, useEffect } from 'react';
import { Auth } from 'aws-amplify';
import './aws-config';
import './App.css'; // Import the new CSS file

function App() {
  const [view, setView] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [userType, setUserType] = useState('Customer');
  const [questions, setQuestions] = useState([
    { question: '', answer: '' },
    { question: '', answer: '' },
    { question: '', answer: '' }
  ]);
  const [verificationCode, setVerificationCode] = useState('');
  const [challengeSession, setChallengeSession] = useState(null);
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [challengeType, setChallengeType] = useState('');
  const [challengeQuestion, setChallengeQuestion] = useState('');
  const [challengeClue, setChallengeClue] = useState('');
  const [challengeShift, setChallengeShift] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setError('');
    setSuccess('');
    console.log('Amplify Auth Config:', Auth.configure()); // Debug Amplify config
  }, [view]);

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (questions.some(q => !q.question || !q.answer)) {
      setError('All questions and answers are required.');
      return;
    }
    try {
      await Auth.signUp({
        username: email,
        password,
        attributes: {
          email,
          name,
          'custom:userType': userType,
          'custom:questions': JSON.stringify(questions)
        }
      });
      setSuccess('Registration successful! Please check your email for the verification code.');
      setView('verify');
    } catch (err) {
      console.error('SignUp error:', err);
      setError(err.message || 'Registration failed. Please try again.');
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      await Auth.confirmSignUp(email, verificationCode);
      setSuccess('Email verified! Please log in.');
      setView('login');
    } catch (err) {
      console.error('Verify error:', err);
      setError(err.message || 'Verification failed. Please check the code.');
    }
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    console.log('Initiating Auth.signIn with:', {
      username: email,
      password: password.replace(/./g, '*'), // Mask password for logging
      authFlowType: 'CUSTOM_AUTH'
    });
    try {
      const session = await Auth.signIn({
        username: email,
        password: password,
        authFlowType: 'CUSTOM_AUTH'
      });
      console.log('SignIn response:', session);
      if (session.challengeName === 'CUSTOM_CHALLENGE') {
        setChallengeSession(session);
        setChallengeType(session.challengeParam.challengeName);
        if (session.challengeParam.hasOwnProperty('question')) {
          setChallengeQuestion(session.challengeParam.question);
          setView('question');
        } else {
          setChallengeClue(session.challengeParam.publicChallengeParameters.clue);
          setView('caesar');
        }
      } else {
        setSuccess('Login successful!');
        setView('login');
      }
    } catch (err) {
      console.error('SignIn error:', err);
      setError(err.message || 'Login failed. Please check your credentials.');
    }
  };

  const handleChallengeAnswer = async (e) => {
    e.preventDefault();
    if (!challengeAnswer) {
      setError('Please provide an answer.');
      return;
    }
    try {
      console.log('challenge session', challengeSession);
      console.log('challenge answer', challengeAnswer);
      const response = await Auth.sendCustomChallengeAnswer(challengeSession, challengeAnswer);
      console.log('Challenge response:', response);
      if (response.challengeName === 'CUSTOM_CHALLENGE') {
        setChallengeSession(response);
        setChallengeType(response.challengeParam.challengeMetadata);
        console.log('Response ::::::::', response);
        if (response.challengeParam.challengeMetadata === 'QUESTION_CHALLENGE') {
          setChallengeQuestion(response.challengeParam.publicChallengeParameters.question);
          setView('question');
        } else {
          console.log('challengeParam ::::::::', response.challengeParam);
          setChallengeClue(response.challengeParam.clue);
          setChallengeShift(response.challengeParam.shift);
          setView('caesar');
        }
        setChallengeAnswer('');
      } else {
        setSuccess('Login successful!');
        //setView('login'); // This line was commented out in original, keeping it that way
      }
    } catch (err) {
      //setView('login');
      console.error('Challenge error:', err);
      setError('Challenge response failed. Please try again.');
    }
  };

  const handleQuestionChange = (index, field, value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[index][field] = value;
    setQuestions(updatedQuestions);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        {error && (
          <p className="message-box error-message">
            {error}
          </p>
        )}
        {success && (
          <p className="message-box success-message">
            {success}
          </p>
        )}

        {view === 'login' && (
          <>
            <h2 className="auth-heading">DALScooter Login</h2>
            <form className="auth-form" onSubmit={handleSignIn}>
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
                <button
                  type="submit"
                  className="auth-button"
                >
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
        )}

        {view === 'signup' && (
          <>
            <h2 className="auth-heading">DALScooter Sign Up</h2>
            <form className="auth-form" onSubmit={handleSignUp}>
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

              <div className="space-y-4 mt-4"> {/* Added a wrapper for questions with spacing */}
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
                <button
                  type="submit"
                  className="auth-button"
                >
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
        )}

        {view === 'verify' && (
          <>
            <h2 className="auth-heading">Verify Email</h2>
            <form className="auth-form" onSubmit={handleVerify}>
              <div className="input-group">
                <label htmlFor="verification-code" className="sr-only">
                  Verification Code
                </label>
                <input
                  id="verification-code"
                  name="verification-code"
                  type="text"
                  required
                  className="input-field"
                  placeholder="Verification Code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                />
              </div>

              <div>
                <button
                  type="submit"
                  className="auth-button"
                >
                  Verify
                </button>
              </div>
            </form>
          </>
        )}

        {view === 'question' && (
          <>
            <h2 className="auth-heading">Answer Security Question</h2>
            <form className="auth-form" onSubmit={handleChallengeAnswer}>
              <div className="input-group">
                <label className="block text-base font-medium text-gray-800 mb-2">
                  {challengeQuestion}
                </label>
                <input
                  type="text"
                  value={challengeAnswer}
                  onChange={(e) => setChallengeAnswer(e.target.value)}
                  className="input-field"
                  placeholder="Your answer"
                  required
                />
              </div>
              <div>
                <button
                  type="submit"
                  className="auth-button"
                >
                  Submit Answer
                </button>
              </div>
            </form>
          </>
        )}

        {view === 'caesar' && (
          <>
            <h2 className="auth-heading">Solve Caesar Cipher</h2>
            <form className="auth-form" onSubmit={handleChallengeAnswer}>
              <div className="input-group">
                <label className="block text-base font-medium text-gray-800 mb-1">
                  Clue: <span className="font-semibold text-gray-900">{challengeClue}</span>
                </label>
                <label className="block text-base font-medium text-gray-800 mb-2">
                  Shift: <span className="font-semibold text-gray-900">{challengeShift}</span>
                </label>
                <input
                  type="text"
                  value={challengeAnswer}
                  onChange={(e) => setChallengeAnswer(e.target.value)}
                  className="input-field mt-3"
                  placeholder="Enter decrypted text"
                  required
                />
              </div>
              <div>
                <button
                  type="submit"
                  className="auth-button"
                >
                  Submit Answer
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default App;