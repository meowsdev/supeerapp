/**
 * What every test needs before it runs.
 *
 * Only the pieces a unit test cannot have: the native modules this app's code imports at the top of a file.
 * A test that needs more mocks its own; nothing global is added here for one test's convenience.
 */

// NativeWind's `className` is compiled by Babel; in a test it is simply an unknown prop, which React warns
// about once per prop name. The warning is noise, not a failure, so it is silenced rather than worked around.
jest.mock('react-native-css-interop', () => ({}), { virtual: true });
