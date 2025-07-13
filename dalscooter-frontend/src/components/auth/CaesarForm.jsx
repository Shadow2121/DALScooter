import PropTypes from 'prop-types';

function CaesarForm({ challengeClue, challengeShift, challengeAnswer, setChallengeAnswer, onSubmit }) {
  return (
    <>
      <h2 className="auth-heading">Solve Caesar Cipher</h2>
      <form className="auth-form" onSubmit={onSubmit}>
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
          <button type="submit" className="auth-button">
            Submit Answer
          </button>
        </div>
      </form>
    </>
  );
}

CaesarForm.propTypes = {
  challengeClue: PropTypes.string.isRequired,
  challengeShift: PropTypes.string.isRequired,
  challengeAnswer: PropTypes.string.isRequired,
  setChallengeAnswer: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired
};

export default CaesarForm;