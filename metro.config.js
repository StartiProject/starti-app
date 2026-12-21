const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Force Babel to transform packages that use modern JS syntax (private class fields, etc.)
// that older Hermes versions in Expo Go may not support natively.
const FORCE_TRANSFORM_PACKAGES = [
  '@reduxjs/toolkit',
  'react-redux',
  'immer',
  'redux',
];

const FORCE_TRANSFORM_REGEX = new RegExp(
  `node_modules[\\\\/](${FORCE_TRANSFORM_PACKAGES.join('|')})[\\\\/]`
);

config.resolver.unstable_enablePackageExports = true;

const originalTransformIgnore = config.transformer?.transformIgnorePatterns ?? [
  'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)',
];

config.transformer = {
  ...config.transformer,
  transformIgnorePatterns: [
    `node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg|${FORCE_TRANSFORM_PACKAGES.join('|')})`,
  ],
};

module.exports = config;
