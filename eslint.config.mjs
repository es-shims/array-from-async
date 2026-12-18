import ljharb from '@ljharb/eslint-config/flat';

export default [
	...ljharb,
	{
		rules: {
			'func-name-matching': 'warn',
			'func-style': ['error', 'declaration'],
			'id-length': 'off',
			'max-lines-per-function': 'off',
			'max-statements': 'off',
			'new-cap': [
				'error', {
					capIsNewExceptions: [
						'ArrayCreate',
						'AsyncIteratorClose',
						'Await',
						'Call',
						'CreateAsyncFromSyncIterator',
						'CreateDataPropertyOrThrow',
						'Get',
						'GetIntrinsic',
						'GetIteratorFromMethod',
						'GetMethod',
						'IsCallable',
						'IsConstructor',
						'IteratorComplete',
						'IteratorValue',
						'LengthOfArrayLike',
						'PromiseResolve',
						'Set',
						'ThrowCompletion',
						'ToObject',
						'ToString',
					],
					newIsCapExceptions: ['ctor'],
				},
			],
			'no-magic-numbers': 'off',
		},
	},
	{
		files: ['test/**'],
		rules: {
			'max-lines-per-function': 'off',
			'no-invalid-this': 'warn',
			'prefer-promise-reject-errors': 'off',
		},
	},
];
