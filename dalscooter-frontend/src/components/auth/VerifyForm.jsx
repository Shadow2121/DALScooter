import PropTypes from 'prop-types';

function VerifyForm({ verificationCode, setVerificationCode, onSubmit }) {
  return (
    <>
      <h2 className="auth-heading">Verify Email</h2>
      <form className="auth-form" onSubmit={onSubmit}>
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
          <button type="submit" className="auth-button">
            Verify
          </button>
        </div>
      </form>
    </>
  );
}

VerifyForm.propTypes = {
  verificationCode: PropTypes.string.isRequired,
  setVerificationCode: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired
};

export default VerifyForm;