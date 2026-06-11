# Portugal Test ID Generator

A small static web app for generating fake but checksum-valid Portuguese identification numbers for development, QA, and validation testing.

## Supported Numbers

- NIF - Portuguese tax identification number
- NISS - Portuguese social security identification number
- Citizen Card document number format

## Usage

Open `index.html` in a browser.

The app runs fully client-side and does not require a server, build step, package manager, or network access.

## Features

- Generate one or many records
- Choose NIF and NISS prefixes
- Toggle formatted display
- Copy generated raw numbers
- Download generated values as CSV
- Validate pasted values against the supported checksum rules

## Important Limitation

Generated numbers are fake test data. They are designed to pass local format and checksum validation only.

This app does not query Portuguese government systems, tax systems, social security systems, or identity registries. A generated value may still coincide with a real assigned number by chance, so use these only in development and test environments.

## Files

- `index.html` - App markup
- `styles.css` - App styling
- `app.js` - Generation, formatting, CSV export, copy, and validation logic
