'use strict';

var test = require('tape');
var callBind = require('call-bind');

var implementation = require('../implementation');
var runTests = require('./tests');

var bound = callBind.apply(implementation);

var rebindable = function fromAsync(items) { // eslint-disable-line no-unused-vars, func-style
	return bound(typeof this === 'undefined' ? Array : this, arguments);
};

test('as a function', function (t) {
	runTests(rebindable, t);

	t.end();
});
