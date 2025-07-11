import { useState, useEffect } from 'react';
import { Auth } from 'aws-amplify';
import { useNavigate } from 'react-router-dom';
import LoginForm from './LoginForm';
import SignUpForm from './SignUpForm';
import VerifyForm from './VerifyForm';
import QuestionForm from './QuestionForm';
import CaesarForm from './CaesarForm';
import Dashboard from '../dashboard/Dashboard';
import MessageBox from '../shared/MessageBox';
import PropTypes from 'prop-types';
import '../../aws-config';

function AuthHandler({ className }) {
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
  const [loggedInUserType, setLoggedInUserType] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setError('');
    setSuccess('');
    // Check if user is already authenticated
    Auth.currentAuthenticatedUser()
      .then(user => {
        const userType = user.attributes['custom:userType'] || 'Customer';
        setLoggedInUserType(userType);
        // Load user info from local storage or JWT
        localStorage.setItem('userInfo', JSON.stringify({
          userId: user.attributes.sub,
          email: user.attributes.email,
          name: user.attributes.name,
          userType: userType
        }));
        setView('dashboard');
        navigate('/dashboard');
      })
      .catch(() => {
        setView('login');
      });
  }, []);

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
      password: password.replace(/./g, '*'),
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
        // Fetch user attributes after successful login
        const user = await Auth.currentAuthenticatedUser();
        const userType = user.attributes['custom:userType'] || 'Customer';
        setLoggedInUserType(userType);
        // Store user info in local storage
        localStorage.setItem('userInfo', JSON.stringify({
          userId: user.attributes.sub,
          email: user.attributes.email,
          name: user.attributes.name,
          userType: userType
        }));
        setSuccess('Login successful!');
        setView('dashboard');
        navigate('/dashboard');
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
        // Fetch user attributes after successful challenge
        const user = await Auth.currentAuthenticatedUser();
        const userType = user.attributes['custom:userType'] || 'Customer';
        setLoggedInUserType(userType);
        // Store user info in local storage
        localStorage.setItem('userInfo', JSON.stringify({
          userId: user.attributes.sub,
          email: user.attributes.email,
          name: user.attributes.name,
          userType: userType
        }));
        setSuccess('Login successful!');
        setView('dashboard');
        navigate('/dashboard');
      }
    } catch (err) {
      console.error('Challenge error:', err);
      setError('Challenge response failed. Please try again.');
    }
  };

  const handleLogout = async () => {
    try {
      await Auth.signOut();
      localStorage.removeItem('userInfo');
      setLoggedInUserType(null);
      setView('login');
      navigate('/');
    } catch (err) {
      console.error('Logout error:', err);
      setError('Logout failed. Please try again.');
    }
  };

  const handleQuestionChange = (index, field, value) => {
    const updatedQuestions = [...questions];
    updatedQuestions[index][field] = value;
    setQuestions(updatedQuestions);
  };

  return (
    <div className={className}>
      <div className="auth-card">
        <MessageBox message={error} type="error" />
        <MessageBox message={success} type="success" />
        {view === 'login' && (
          <LoginForm
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            onSubmit={handleSignIn}
            setView={setView}
          />
        )}
        {view === 'signup' && (
          <SignUpForm
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            name={name}
            setName={setName}
            userType={userType}
            setUserType={setUserType}
            questions={questions}
            handleQuestionChange={handleQuestionChange}
            onSubmit={handleSignUp}
            setView={setView}
          />
        )}
        {view === 'verify' && (
          <VerifyForm
            verificationCode={verificationCode}
            setVerificationCode={setVerificationCode}
            onSubmit={handleVerify}
          />
        )}
        {view === 'question' && (
          <QuestionForm
            challengeQuestion={challengeQuestion}
            challengeAnswer={challengeAnswer}
            setChallengeAnswer={setChallengeAnswer}
            onSubmit={handleChallengeAnswer}
          />
        )}
        {view === 'caesar' && (
          <CaesarForm
            challengeClue={challengeClue}
            challengeShift={challengeShift}
            challengeAnswer={challengeAnswer}
            setChallengeAnswer={setChallengeAnswer}
            onSubmit={handleChallengeAnswer}
          />
        )}
        {view === 'dashboard' && (
          <Dashboard userType={loggedInUserType} onLogout={handleLogout} />
        )}
      </div>
    </div>
  );
}

AuthHandler.propTypes = {
  className: PropTypes.string
};

export default AuthHandler;