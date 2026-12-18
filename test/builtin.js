'use strict';

var defineProperties = require('define-properties');
var isEnumerable = Object.prototype.propertyIsEnumerable;
var functionsHaveNames = require('functions-have-names')();
var callBind = require('call-bind');

var runTests = require('./tests');

module.exports = function (t) {
	t.equal(Array.fromAsync.length, 1, 'Array.fromAsync has a length of 1');
	t.test('Function name', { skip: !functionsHaveNames }, function (st) {
		st.equal(Array.fromAsync.name, 'fromAsync', 'Array.fromAsync has name "fromAsync"');

		st.end();
	});

	t.test('enumerability', { skip: !defineProperties.supportsDescriptors }, function (et) {
		et.equal(false, isEnumerable.call(Array, 'fromAsync'), 'Array.fromAsync is not enumerable');

		et.end();
	});

	var bound = callBind.apply(Array.fromAsync);
	var rebindable = function fromAsync(items) { // eslint-disable-line no-unused-vars, func-style
		return bound(typeof this === 'undefined' ? Array : this, arguments);
	};

	runTests(rebindable, t);
};
