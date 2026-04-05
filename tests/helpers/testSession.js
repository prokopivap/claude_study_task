/**
 * Creates a mocked authenticated session by monkey-patching passport.
 * Used to bypass real OAuth in tests.
 */
const mockUser = { id: 1, name: 'Test User', email: 'test@example.com', provider: 'google' };

function injectMockSession(app) {
  // Inject middleware before routes that sets req.user and req.isAuthenticated
  app.use((req, _res, next) => {
    req.user = mockUser;
    req.isAuthenticated = () => true;
    next();
  });
}

module.exports = { mockUser, injectMockSession };
