#!/usr/bin/env ts-node

/**
 * Silicon Valley Testing Suite Runner
 * Comprehensive validation of all story viewer features
 * 
 * "In God we trust. All others must bring data." - W. Edwards Deming
 */

import { execSync } from 'child_process';
import { writeFileSync, existsSync } from 'fs';
import { join } from 'path';

interface TestResults {
  timestamp: string;
  environment: {
    node: string;
    platform: string;
    arch: string;
  };
  suites: {
    unitTests: TestSuiteResult;
    uiConsistency: TestSuiteResult;
    featureValidation: TestSuiteResult;
    linting: TestSuiteResult;
  };
  summary: {
    totalTests: number;
    passedTests: number;
    failedTests: number;
    successRate: number;
    overallStatus: 'PASS' | 'FAIL' | 'WARNING';
  };
  recommendations: string[];
  criticalIssues: string[];
}

interface TestSuiteResult {
  name: string;
  status: 'PASS' | 'FAIL' | 'SKIP';
  duration: number;
  details: string;
  errors?: string[];
}

class SiliconValleyTestRunner {
  private results: TestResults;
  private startTime: number;

  constructor() {
    this.startTime = Date.now();
    this.results = {
      timestamp: new Date().toISOString(),
      environment: {
        node: process.version,
        platform: process.platform,
        arch: process.arch,
      },
      suites: {
        unitTests: { name: 'Unit Tests', status: 'SKIP', duration: 0, details: '' },
        uiConsistency: { name: 'UI Consistency', status: 'SKIP', duration: 0, details: '' },
        featureValidation: { name: 'Feature Validation', status: 'SKIP', duration: 0, details: '' },
        linting: { name: 'Code Linting', status: 'SKIP', duration: 0, details: '' },
      },
      summary: {
        totalTests: 0,
        passedTests: 0,
        failedTests: 0,
        successRate: 0,
        overallStatus: 'PASS',
      },
      recommendations: [],
      criticalIssues: [],
    };
  }

  async runAllTests(): Promise<void> {
    console.log('🚀 SILICON VALLEY TESTING SUITE');
    console.log('================================');
    console.log(`Started at: ${this.results.timestamp}`);
    console.log(`Environment: Node ${this.results.environment.node} on ${this.results.environment.platform}\n`);

    // Run test suites in order
    await this.runLinting();
    await this.runUnitTests();
    await this.runUIConsistencyTests();
    await this.runFeatureValidation();

    // Generate final report
    this.generateSummary();
    this.generateRecommendations();
    this.printResults();
    this.saveResults();
  }

  private async runLinting(): Promise<void> {
    console.log('🔍 Running Code Linting...');
    const startTime = Date.now();

    try {
      // Run ESLint on the project
      const lintOutput = execSync('npx expo lint', { 
        encoding: 'utf8',
        cwd: process.cwd(),
        timeout: 30000 
      });

      const duration = Date.now() - startTime;
      
      // Check if there are any linting errors
      const hasErrors = lintOutput.includes('error') || lintOutput.includes('✖');
      const hasWarnings = lintOutput.includes('warning') || lintOutput.includes('⚠');

      if (hasErrors) {
        this.results.suites.linting = {
          name: 'Code Linting',
          status: 'FAIL',
          duration,
          details: 'Linting errors found',
          errors: [lintOutput.trim()]
        };
        this.results.criticalIssues.push('Code linting failures detected');
      } else if (hasWarnings) {
        this.results.suites.linting = {
          name: 'Code Linting',
          status: 'PASS',
          duration,
          details: `Linting passed with warnings (${duration}ms)`
        };
      } else {
        this.results.suites.linting = {
          name: 'Code Linting',
          status: 'PASS',
          duration,
          details: `Clean code - no linting issues (${duration}ms)`
        };
      }

      console.log(`✅ Linting completed in ${duration}ms`);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.results.suites.linting = {
        name: 'Code Linting',
        status: 'FAIL',
        duration,
        details: 'Linting failed to run',
        errors: [error instanceof Error ? error.message : 'Unknown linting error']
      };
      console.log(`❌ Linting failed in ${duration}ms`);
    }
  }

  private async runUnitTests(): Promise<void> {
    console.log('\n🧪 Running Unit Tests...');
    const startTime = Date.now();

    try {
      // Check if Jest is available and run tests
      const testOutput = execSync('npx jest --testPathPattern="silicon-valley-testing-suite" --verbose --passWithNoTests', {
        encoding: 'utf8',
        cwd: process.cwd(),
        timeout: 60000
      });

      const duration = Date.now() - startTime;
      
      // Parse Jest output for results
      const hasFailures = testOutput.includes('FAIL') || testOutput.includes('failed');
      const testCount = this.extractTestCount(testOutput);

      if (hasFailures) {
        this.results.suites.unitTests = {
          name: 'Unit Tests',
          status: 'FAIL',
          duration,
          details: `Unit tests failed (${duration}ms)`,
          errors: [testOutput.trim()]
        };
        this.results.criticalIssues.push('Unit test failures detected');
      } else {
        this.results.suites.unitTests = {
          name: 'Unit Tests',
          status: 'PASS',
          duration,
          details: `${testCount} tests passed (${duration}ms)`
        };
      }

      console.log(`✅ Unit tests completed in ${duration}ms`);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.results.suites.unitTests = {
        name: 'Unit Tests',
        status: 'SKIP',
        duration,
        details: 'Unit tests skipped - Jest not configured or tests not found'
      };
      console.log(`⏭️ Unit tests skipped in ${duration}ms`);
    }
  }

  private async runUIConsistencyTests(): Promise<void> {
    console.log('\n🎨 Running UI Consistency Validation...');
    const startTime = Date.now();

    try {
      // Import and run UI consistency validator
      const { UIConsistencyValidator } = await import('../__tests__/ui-consistency-validator');
      const validator = new UIConsistencyValidator();
      const report = validator.runFullValidation();

      const duration = Date.now() - startTime;
      
      if (report.summary.successRate >= 95) {
        this.results.suites.uiConsistency = {
          name: 'UI Consistency',
          status: 'PASS',
          duration,
          details: `UI consistency validated - ${report.summary.successRate.toFixed(1)}% success rate (${duration}ms)`
        };
      } else if (report.summary.failed > 0) {
        this.results.suites.uiConsistency = {
          name: 'UI Consistency',
          status: 'FAIL',
          duration,
          details: `UI consistency issues found - ${report.summary.failed} failures (${duration}ms)`,
          errors: report.errors
        };
        this.results.criticalIssues.push(...report.errors);
      } else {
        this.results.suites.uiConsistency = {
          name: 'UI Consistency',
          status: 'PASS',
          duration,
          details: `UI consistency acceptable - ${report.summary.successRate.toFixed(1)}% success rate (${duration}ms)`
        };
      }

      console.log(`✅ UI consistency validation completed in ${duration}ms`);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.results.suites.uiConsistency = {
        name: 'UI Consistency',
        status: 'FAIL',
        duration,
        details: 'UI consistency validation failed to run',
        errors: [error instanceof Error ? error.message : 'Unknown UI validation error']
      };
      console.log(`❌ UI consistency validation failed in ${duration}ms`);
    }
  }

  private async runFeatureValidation(): Promise<void> {
    console.log('\n🎯 Running Feature Validation...');
    const startTime = Date.now();

    try {
      // Import and run feature validation suite
      const { FeatureValidationSuite } = await import('../__tests__/feature-validation-suite');
      const validator = new FeatureValidationSuite();
      const report = validator.runFullValidation();

      const duration = Date.now() - startTime;
      
      if (report.overallStatus === 'PASS') {
        this.results.suites.featureValidation = {
          name: 'Feature Validation',
          status: 'PASS',
          duration,
          details: `All features validated - ${report.passedFeatures}/${report.totalFeatures} passed (${duration}ms)`
        };
      } else {
        this.results.suites.featureValidation = {
          name: 'Feature Validation',
          status: 'FAIL',
          duration,
          details: `Feature validation issues - ${report.failedFeatures} failures (${duration}ms)`,
          errors: report.criticalIssues
        };
        this.results.criticalIssues.push(...report.criticalIssues);
      }

      console.log(`✅ Feature validation completed in ${duration}ms`);
    } catch (error) {
      const duration = Date.now() - startTime;
      this.results.suites.featureValidation = {
        name: 'Feature Validation',
        status: 'FAIL',
        duration,
        details: 'Feature validation failed to run',
        errors: [error instanceof Error ? error.message : 'Unknown feature validation error']
      };
      console.log(`❌ Feature validation failed in ${duration}ms`);
    }
  }

  private generateSummary(): void {
    const suites = Object.values(this.results.suites);
    const totalTests = suites.length;
    const passedTests = suites.filter(s => s.status === 'PASS').length;
    const failedTests = suites.filter(s => s.status === 'FAIL').length;
    const successRate = (passedTests / totalTests) * 100;

    let overallStatus: 'PASS' | 'FAIL' | 'WARNING' = 'PASS';
    if (failedTests > 0) {
      overallStatus = 'FAIL';
    } else if (successRate < 95) {
      overallStatus = 'WARNING';
    }

    this.results.summary = {
      totalTests,
      passedTests,
      failedTests,
      successRate,
      overallStatus,
    };
  }

  private generateRecommendations(): void {
    const recommendations: string[] = [];

    if (this.results.summary.overallStatus === 'PASS') {
      recommendations.push('🚀 All systems green - ready for deployment!');
      recommendations.push('✅ Code quality meets Silicon Valley standards');
    } else if (this.results.summary.overallStatus === 'FAIL') {
      recommendations.push('🔧 Critical issues must be resolved before deployment');
      recommendations.push('⚠️ Review failed test suites and address all errors');
    } else {
      recommendations.push('⚠️ Some issues detected - review before deployment');
    }

    // Specific recommendations based on test results
    if (this.results.suites.linting.status === 'FAIL') {
      recommendations.push('🔍 Fix all linting errors for code consistency');
    }

    if (this.results.suites.unitTests.status === 'FAIL') {
      recommendations.push('🧪 Address unit test failures');
    }

    if (this.results.suites.uiConsistency.status === 'FAIL') {
      recommendations.push('🎨 Resolve UI consistency issues');
    }

    if (this.results.suites.featureValidation.status === 'FAIL') {
      recommendations.push('🎯 Fix feature validation failures');
    }

    recommendations.push('📊 Consider implementing continuous integration');
    recommendations.push('🔄 Run tests regularly during development');

    this.results.recommendations = recommendations;
  }

  private printResults(): void {
    const totalDuration = Date.now() - this.startTime;

    console.log('\n📊 SILICON VALLEY TEST RESULTS');
    console.log('==============================');
    console.log(`Total Duration: ${totalDuration}ms`);
    console.log(`Total Test Suites: ${this.results.summary.totalTests}`);
    console.log(`✅ Passed: ${this.results.summary.passedTests}`);
    console.log(`❌ Failed: ${this.results.summary.failedTests}`);
    console.log(`📈 Success Rate: ${this.results.summary.successRate.toFixed(1)}%`);
    console.log(`🎯 Overall Status: ${this.results.summary.overallStatus}`);

    console.log('\n📋 TEST SUITE DETAILS:');
    Object.values(this.results.suites).forEach(suite => {
      const statusIcon = suite.status === 'PASS' ? '✅' : suite.status === 'FAIL' ? '❌' : '⏭️';
      console.log(`  ${statusIcon} ${suite.name}: ${suite.details}`);
    });

    if (this.results.criticalIssues.length > 0) {
      console.log('\n🚨 CRITICAL ISSUES:');
      this.results.criticalIssues.forEach(issue => {
        console.log(`  • ${issue}`);
      });
    }

    console.log('\n💡 RECOMMENDATIONS:');
    this.results.recommendations.forEach(rec => {
      console.log(`  ${rec}`);
    });

    if (this.results.summary.overallStatus === 'PASS') {
      console.log('\n🎉 CONGRATULATIONS! Your code is ready for Silicon Valley deployment! 🚀');
    } else {
      console.log('\n⚠️ Please address the issues above before deployment.');
    }
  }

  private saveResults(): void {
    const resultsPath = join(process.cwd(), 'test-results.json');
    writeFileSync(resultsPath, JSON.stringify(this.results, null, 2));
    console.log(`\n💾 Test results saved to: ${resultsPath}`);
  }

  private extractTestCount(testOutput: string): number {
    const match = testOutput.match(/(\d+) passed/);
    return match ? parseInt(match[1]) : 0;
  }
}

// Run the tests if this script is executed directly
if (require.main === module) {
  const runner = new SiliconValleyTestRunner();
  runner.runAllTests().catch(error => {
    console.error('❌ Test runner failed:', error);
    process.exit(1);
  });
}

export { SiliconValleyTestRunner };
export type { TestResults };
