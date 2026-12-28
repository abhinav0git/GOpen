# Changelog

All notable changes to GOpen are listed here. Versions follow [Semantic Versioning](https://semver.org/).

## [1.1.0] - Unreleased

The first public release.

### Added

- Installers for Macs with Apple silicon, Macs with Intel processors, and Windows.
- Sign in with Google right after installing, with no setup.
- A setup screen for people who build GOpen themselves and use their own Google credentials.
- A website with a [privacy policy](https://abhinav0git.github.io/GOpen/privacy.html).

### Changed

- Redesigned the app window. Recent files are easier to read and open.
- Messages no longer move the rest of the window, and most disappear after 5 seconds.
- The window opens on first launch, so you can sign in right away.
- Signing out now also removes GOpen's access to your Google account.

### Fixed

- The GOpen logo did not appear in the installed app.
- Signing in failed with Google credentials of the "Desktop app" type.
- The signed-out screen could appear briefly for people who were already signed in.

### Security

- Your saved Google sign-in is now encrypted when your system supports it.
- GOpen now checks that each sign-in response belongs to the sign-in you started.
- Other devices on your network can no longer reach the temporary sign-in page.
- Replaced the Google credentials used in earlier test versions.

## 1.0.0 - 2026-08-19

Private test version. It was not released publicly.

[1.1.0]: https://github.com/abhinav0git/GOpen/releases/tag/v1.1.0
