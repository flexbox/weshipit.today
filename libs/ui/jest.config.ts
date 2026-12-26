/* eslint-disable */
export default {
  displayName: 'ui',
  preset: '../../jest.preset.js',
  globals: {},
  transform: {
    '^.+\\.[tj]sx?$': [
      'ts-jest',
      {
        // Transpile only (isolatedModules in tsconfig.spec.json): types
        // are checked by the typecheck target, and checking them again in
        // every suite tripled the run time.
        diagnostics: false,
        tsconfig: '<rootDir>/tsconfig.spec.json',
      },
    ],
  },
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx'],
};
