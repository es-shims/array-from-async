'use strict';

var forEach = require('for-each');
var inspect = require('object-inspect');
var hasSymbols = require('has-symbols')();

var hasAsyncIterator = hasSymbols && typeof Symbol.asyncIterator === 'symbol';

function makeIterable(values, onReturn) {
	var it = {};
	it[Symbol.iterator] = function () {
		var i = 0;
		return {
			next: function () {
				if (i >= values.length) {
					return { done: true, value: void undefined };
				}
				i += 1;
				return { done: false, value: values[i - 1] };
			},
			'return': function () {
				if (onReturn) { onReturn(); }
				return {};
			}
		};
	};
	return it;
}

module.exports = function (fromAsync, t) {
	if (typeof Promise !== 'function') {
		return t.skip('No global Promise detected');
	}

	t.test('array-like', function (st) {
		st.plan(2);

		fromAsync({ length: 3, 0: 'a', 1: Promise.resolve('b'), 2: 'c' }).then(function (result) {
			st.deepEqual(result, ['a', 'b', 'c'], 'awaits each element');
			st.equal(Array.isArray(result), true, 'returns an array');
		}, st.fail);
	});

	t.test('primitives', function (st) {
		st.plan(2);

		fromAsync(3).then(function (result) {
			st.deepEqual(result, [], 'a number is an empty array-like');
		}, st.fail);

		fromAsync('ab').then(function (result) {
			st.deepEqual(result, ['a', 'b'], 'a string is iterated');
		}, st.fail);
	});

	t.test('bad items', function (st) {
		var cases = [undefined, null];
		st.plan(cases.length);

		forEach(cases, function (x) {
			fromAsync(x).then(st.fail, function (e) {
				st.equal(e instanceof TypeError, true, inspect(x) + ' rejects with a TypeError');
			});
		});
	});

	t.test('non-callable mapper', function (st) {
		var cases = [null, true, 42, 'x', {}];
		st.plan(cases.length);

		forEach(cases, function (mapper) {
			fromAsync([1], mapper).then(st.fail, function (e) {
				st.equal(e instanceof TypeError, true, inspect(mapper) + ' rejects with a TypeError');
			});
		});
	});

	t.test('mapper', function (st) {
		st.plan(2);

		var receiver = { factor: 10 };
		fromAsync([1, 2], function (x, i) {
			return Promise.resolve((x * this.factor) + i);
		}, receiver).then(function (result) {
			st.deepEqual(result, [10, 21], 'awaits the mapper result and passes the index and thisArg');
		}, st.fail);

		fromAsync({ length: 1, 0: 2 }, function (x) { return x * 3; }).then(function (result) {
			st.deepEqual(result, [6], 'maps array-likes');
		}, st.fail);
	});

	t.test('rejections', function (st) {
		st.plan(2);

		var sentinel = {};
		fromAsync([Promise.reject(sentinel)]).then(st.fail, function (e) {
			st.equal(e, sentinel, 'a rejected element rejects the result');
		});

		fromAsync([1], function () { throw sentinel; }).then(st.fail, function (e) {
			st.equal(e, sentinel, 'a throwing mapper rejects the result');
		});
	});

	t.test('closes the iterator when the mapper throws', { skip: !hasSymbols }, function (st) {
		st.plan(2);

		var closed = 0;
		var sentinel = {};
		fromAsync(makeIterable([1, 2, 3], function () { closed += 1; }), function (x) {
			if (x === 2) { throw sentinel; }
			return x;
		}).then(st.fail, function (e) {
			st.equal(e, sentinel, 'rejects with the mapper error');
			st.equal(closed, 1, 'calls return once');
		});
	});

	t.test('async iterables', { skip: !hasAsyncIterator }, function (st) {
		st.plan(1);

		var it = {};
		it[Symbol.asyncIterator] = function () {
			var i = 0;
			return {
				next: function () {
					i += 1;
					return Promise.resolve(i < 3 ? { done: false, value: i } : { done: true, value: void undefined });
				}
			};
		};

		fromAsync(it).then(function (result) {
			st.deepEqual(result, [1, 2], 'collects an async iterable');
		}, st.fail);
	});

	t.test('this value', function (st) {
		st.plan(4);

		function C() { this.isC = true; }
		fromAsync.call(C, [1, 2]).then(function (result) {
			st.equal(result instanceof C, true, 'iterables construct the receiver');
			st.equal(result.length, 2, 'and set its length');
		}, st.fail);

		fromAsync.call(C, { length: 1, 0: 'x' }).then(function (result) {
			st.equal(result instanceof C, true, 'array-likes construct the receiver');
		}, st.fail);

		fromAsync.call({}, [1]).then(function (result) {
			st.equal(Array.isArray(result), true, 'a non-constructor receiver gives an array');
		}, st.fail);
	});

	return void undefined;
};
