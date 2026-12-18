'use strict';

var requirePromise = require('./requirePromise');

var implementation = require('./implementation');

module.exports = function getPolyfill() {
	requirePromise();
	return typeof Array.fromAsync === 'function' ? Array.fromAsync : implementation;
};
