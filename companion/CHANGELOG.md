# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- An action selects the input on professional displays such as the PN-M and PN-B series.
- The status shows when the display doesn't accept the ID or password.
- The connection's log shows when the display refuses a command.
- Hostnames can be used as the address.

### Changed

- Moved to the current Companion module API.
- The password is stored as a secret.
- Channels, volume and other options can use variables and expressions.
- The module waits for the display to answer a command before it sends the next one, as Sharp's manual asks.
- A button pressed while the display is connecting or logging in is sent once it is ready.

### Fixed

- Logging in works on displays that send the login prompt in a slightly different form.
- Volume and channel numbers are padded to four characters, as the protocol needs.
- The volume can be set to 0.
- The ready-made Mute and Surround buttons work.

## [1.0.2]

- Last release for Companion 2.
