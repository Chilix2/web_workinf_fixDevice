const { getDefaultConfig } = require('expo/metro-config');
module.exports = getDefaultConfig(__dirname);
// NO NativeWind wrapper, NO custom transformers
