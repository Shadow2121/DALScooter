import PropTypes from 'prop-types';

function QuestionForm({ challengeQuestion, challengeAnswer, setChallengeAnswer, onSubmit }) {
  return (
    <>
      <h2 className="auth-heading">Answer Security Question</h2>
      <form className="auth-form" onSubmit={onSubmit}>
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
          <button type="submit" className="auth-button">
            Submit Answer
          </button>
        </div>
      </form>
    </>
  );
}

QuestionForm.propTypes = {
  challengeQuestion: PropTypes.string.isRequired,
  challengeAnswer: PropTypes.string.isRequired,
  setChallengeAnswer: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired
};

export default QuestionForm;