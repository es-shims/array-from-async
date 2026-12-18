# array.fromasync <sup>[![Version Badge][npm-version-svg]][package-url]</sup>

[![github actions][actions-image]][actions-url]
[![coverage][codecov-image]][codecov-url]
[![License][license-image]][license-url]
[![Downloads][downloads-image]][downloads-url]

[![npm badge][npm-badge-png]][package-url]

ES spec-compliant shim for `Array.fromAsync`. Invoke its "shim" method to shim `Array.fromAsync` if it is unavailable or noncompliant. **Note**: a global `Promise` must already exist: the [es6-shim](https://github.com/es-shims/es6-shim) is recommended.

This package implements the [es-shim API](https://github.com/es-shims/api) interface. It works in an ES3-supported environment that has `Promise` available globally, and complies with the [spec](https://tc39.es/ecma262/#sec-array.fromasync).

Most common usage:
```js
var assert = require('assert');
var fromAsync = require('array.fromasync');

fromAsync([1, Promise.resolve(2), 3]).then(function (result) {
	assert.deepEqual(result, [1, 2, 3]);
});

fromAsync({ length: 2, 0: 'a', 1: 'b' }, function (x) {
	return x.toUpperCase();
}).then(function (result) {
	assert.deepEqual(result, ['A', 'B']);
});

fromAsync.shim(); // will be a no-op if not needed

Array.fromAsync([1, 2]).then(function (result) {
	assert.deepEqual(result, [1, 2]);
});
```

## Tests
Simply clone the repo, `npm install`, and run `npm test`

[package-url]: https://npmjs.com/package/array.fromasync
[npm-version-svg]: http://versionbadg.es/es-shims/Array.fromAsync.svg
[deps-svg]: https://david-dm.org/es-shims/Array.fromAsync.svg
[deps-url]: https://david-dm.org/es-shims/Array.fromAsync
[dev-deps-svg]: https://david-dm.org/es-shims/Array.fromAsync/dev-status.svg
[dev-deps-url]: https://david-dm.org/es-shims/Array.fromAsync#info=devDependencies
[testling-svg]: https://ci.testling.com/es-shims/Array.fromAsync.png
[testling-url]: https://ci.testling.com/es-shims/Array.fromAsync
[npm-badge-png]: https://nodei.co/npm/array.fromasync.png?downloads=true&stars=true
[license-image]: http://img.shields.io/npm/l/array.fromasync.svg
[license-url]: LICENSE
[downloads-image]: http://img.shields.io/npm/dm/array.fromasync.svg
[downloads-url]: http://npm-stat.com/charts.html?package=array.fromasync
[codecov-image]: https://codecov.io/gh/es-shims/Array.fromAsync/branch/main/graphs/badge.svg
[codecov-url]: https://app.codecov.io/gh/es-shims/Array.fromAsync/
[actions-image]: https://img.shields.io/github/check-runs/es-shims/Array.fromAsync/main
[actions-url]: https://github.com/es-shims/Array.fromAsync/actions
