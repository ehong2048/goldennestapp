// Fix SDK Expo Go 53 issue with ws depedency in Supabase :)
// Link to helpful thread to fix dependency issues related to Expo Go update:
// https://github.com/expo/expo/issues/36375#issuecomment-2845231862
// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

config.resolver.unstable_enablePackageExports = false;

module.exports = config;