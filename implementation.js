'use strict';

var GetIntrinsic = require('get-intrinsic');

var ArrayCreate = require('es-abstract/2025/ArrayCreate');
var AsyncIteratorClose = require('es-abstract/2025/AsyncIteratorClose');
var Call = require('es-abstract/2025/Call');
var CreateAsyncFromSyncIterator = require('es-abstract/2025/CreateAsyncFromSyncIterator');
var CreateDataPropertyOrThrow = require('es-abstract/2025/CreateDataPropertyOrThrow');
var Get = require('es-abstract/2025/Get');
var GetIteratorFromMethod = require('es-abstract/2025/GetIteratorFromMethod');
var GetMethod = require('es-abstract/2025/GetMethod');
var IsCallable = require('es-abstract/2025/IsCallable');
var IsConstructor = require('es-abstract/2025/IsConstructor');
var IteratorComplete = require('es-abstract/2025/IteratorComplete');
var IteratorValue = require('es-abstract/2025/IteratorValue');
var LengthOfArrayLike = require('es-abstract/2025/LengthOfArrayLike');
var PromiseResolve = require('es-abstract/2025/PromiseResolve');
var Set = require('es-abstract/2025/Set');
var ThrowCompletion = require('es-abstract/2025/ThrowCompletion');
var ToObject = require('es-abstract/2025/ToObject');
var ToString = require('es-abstract/2025/ToString');

var isObject = require('es-abstract/helpers/isObject');

var $TypeError = require('es-errors/type');
var callBound = require('call-bound');
var setFunctionName = require('set-function-name');
var MAX_SAFE_INTEGER = require('math-intrinsics/constants/maxSafeInteger');

var $Array = GetIntrinsic('%Array%');
var $ArrayFrom = GetIntrinsic('%Array.from%', true);
var $ObjectCreate = GetIntrinsic('%Object.create%', true);
var $Promise = GetIntrinsic('%Promise%', true);
var $then = callBound('Promise.prototype.then', true);
var $asyncIterator = GetIntrinsic('%Symbol.asyncIterator%', true);
var $iterator = GetIntrinsic('%Symbol.iterator%', true);

function Await(value, onFulfilled, onRejected) {
	var promise;
	try {
		promise = PromiseResolve($Promise, value);
	} catch (e) {
		onRejected(e);
		return;
	}
	$then(promise, onFulfilled, onRejected);
}

function addResult(state, k, value) {
	var values = state.values;
	if (values) {
		values[k] = value;
	} else {
		CreateDataPropertyOrThrow(state.array, ToString(k), value);
	}
}

function finishResult(state, length) {
	var values = state.values;
	if (values) {
		values.length = length;
		return $ArrayFrom(values);
	}
	Set(state.array, 'length', length, true);
	return state.array;
}

function guard(reject, fn) {
	return function (value) {
		try {
			fn(value);
		} catch (e) {
			reject(e);
		}
	};
}

function fromIterator(state, iteratorRecord) {
	var resolve = state.resolve;
	var reject = state.reject;
	var k = 0;

	function closeIterator(error) {
		$then(AsyncIteratorClose(iteratorRecord, ThrowCompletion(error)), null, reject);
	}

	var nextStep;

	function addValue(mappedValue) {
		try {
			addResult(state, k, mappedValue);
		} catch (e) {
			closeIterator(e);
			return;
		}
		k += 1;
		nextStep();
	}

	var onNextResult = guard(reject, function (nextResult) {
		if (!isObject(nextResult)) {
			throw new $TypeError('iterator result must be an Object');
		}
		if (IteratorComplete(nextResult)) {
			resolve(finishResult(state, k));
			return;
		}
		var nextValue = IteratorValue(nextResult);
		if (state.mapping) {
			var mappedValue;
			try {
				mappedValue = Call(state.mapper, state.thisArg, [nextValue, k]);
			} catch (e) {
				closeIterator(e);
				return;
			}
			Await(mappedValue, guard(reject, addValue), closeIterator);
		} else {
			addValue(nextValue);
		}
	});

	nextStep = guard(reject, function () {
		if (k >= MAX_SAFE_INTEGER) {
			closeIterator(new $TypeError('`items` is too long'));
			return;
		}
		var nextResult = Call(iteratorRecord['[[NextMethod]]'], iteratorRecord['[[Iterator]]']);
		Await(nextResult, onNextResult, reject);
	});

	nextStep();
}

function fromArrayLike(state, arrayLike, length) {
	var resolve = state.resolve;
	var reject = state.reject;
	var k = 0;

	var nextElement;

	var addElement = guard(reject, function (mappedValue) {
		addResult(state, k, mappedValue);
		k += 1;
		nextElement();
	});

	var onElement = guard(reject, function (kValue) {
		if (state.mapping) {
			var mappedValue = Call(state.mapper, state.thisArg, [kValue, k]);
			Await(mappedValue, addElement, reject);
		} else {
			addElement(kValue);
		}
	});

	nextElement = guard(reject, function () {
		if (k < length) {
			var kValue = Get(arrayLike, ToString(k));
			Await(kValue, onElement, reject);
			return;
		}
		resolve(finishResult(state, length));
	});

	nextElement();
}

module.exports = setFunctionName(function fromAsync(items) {
	/* eslint no-invalid-this: 0 */

	var ctor = this;
	var mapper = arguments.length > 1 ? arguments[1] : void undefined;
	var thisArg = arguments.length > 2 ? arguments[2] : void undefined;

	return new $Promise(function (resolve, reject) {
		var mapping = false;
		if (typeof mapper !== 'undefined') {
			if (!IsCallable(mapper)) {
				throw new $TypeError('`mapper` must be a function');
			}
			mapping = true;
		}

		var iteratorRecord;
		var usingAsyncIterator = $asyncIterator ? GetMethod(items, $asyncIterator) : void undefined;
		if (typeof usingAsyncIterator === 'undefined') {
			var usingSyncIterator = $iterator ? GetMethod(items, $iterator) : void undefined;
			if (typeof usingSyncIterator !== 'undefined') {
				iteratorRecord = CreateAsyncFromSyncIterator(GetIteratorFromMethod(items, usingSyncIterator));
			}
		} else {
			iteratorRecord = GetIteratorFromMethod(items, usingAsyncIterator);
		}

		var isConstructor = IsConstructor(ctor);
		var state = {
			array: void undefined,
			mapper: mapper,
			mapping: mapping,
			reject: reject,
			resolve: resolve,
			thisArg: thisArg,
			values: void undefined
		};
		if ($ArrayFrom && $ObjectCreate && (ctor === $Array || !isConstructor)) {
			state.values = $ObjectCreate(null);
		}

		if (typeof iteratorRecord !== 'undefined') {
			state.array = isConstructor ? new ctor() : ArrayCreate(0);
			fromIterator(state, iteratorRecord);
			return;
		}

		var arrayLike = ToObject(items);
		var length = LengthOfArrayLike(arrayLike);
		state.array = isConstructor ? new ctor(length) : ArrayCreate(length);
		fromArrayLike(state, arrayLike, length);
	});
}, 'fromAsync', true);
