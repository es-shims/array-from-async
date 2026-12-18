'use strict';

var test = require('tape');

var runTests = require('./builtin');

test('native', { skip: typeof Array.fromAsync !== 'function' }, function (t) {
	runTests(t);

	t.end();
});
