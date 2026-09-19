/**
 * Jest 配置
 *
 * 说明：
 * - 算法层（static/js/*.js）是浏览器 IIFE + CommonJS 双出口，可直接被 jest require。
 * - 渲染层（js.js / main.js / notebook.js）依赖 DOM，不在本配置的默认测试范围内。
 */
module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/tests/**/*.test.js'],
  collectCoverageFrom: [
    'static/js/shanghanCore.js',
    'static/js/chayao.js'
  ],
  coverageDirectory: 'coverage',
  verbose: true
};
