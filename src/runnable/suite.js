"use strict";

import { arrayUtilities } from "necessary";

import Runnable from "../runnable";

const { push } = arrayUtilities;

export default class Suite extends Runnable {
  constructor(error, parentSuite, description, skipped, focused, suites, tests, afterHooks, beforeHooks, afterEachHooks, beforeEachHooks) {
    super(error, parentSuite);

    this.description = description;
    this.skipped = skipped;
    this.focused = focused;
    this.suites = suites;
    this.tests = tests;
    this.afterHooks = afterHooks;
    this.beforeHooks = beforeHooks;
    this.afterEachHooks = afterEachHooks;
    this.beforeEachHooks = beforeEachHooks;
  }

  getDescription() {
    return this.description;
  }

  isSkipped() {
    return this.skipped;
  }

  isFocused() {
    return this.focused;
  }

  getSuites() {
    return this.suites;
  }

  getTests(tests = [], recursive = false) {
    push(tests, this.tests);

    if (recursive) {
      this.suites.forEach((suite) => {
        suite.getTests(tests, recursive);
      });
    }

    return tests;
  }

  hasFocus() {
    let focus = false;

    if (this.focused) {
      focus = true;
    }

    if (!focus) {
      focus = this.tests.some((test) => {
        const testFocus = test.hasFocus();

        if (testFocus) {
          return true;
        }
      });
    }

    if (!focus) {
      focus = this.suites.some((suite) => {
        const suiteFocus = suite.hasFocus();

        if (suiteFocus) {
          return true;
        }
      });
    }

    return focus;
  }

  getAfterHooks() {
    return this.afterHooks;
  }

  getBeforeHooks() {
    return this.beforeHooks;
  }

  getAfterEachHooks(afterEachHooks = []) {
    push(afterEachHooks, this.afterEachHooks);

    const parentSuite = this.getParentSuite();

    if (parentSuite !== null) {
      parentSuite.getAfterEachHooks(afterEachHooks);
    }

    return afterEachHooks;
  }

  getBeforeEachHooks(beforeEachHooks = []) {
    const parentSuite = this.getParentSuite();

    if (parentSuite !== null) {
      parentSuite.getBeforeEachHooks(beforeEachHooks);
    }

    push(beforeEachHooks, this.beforeEachHooks);

    return beforeEachHooks;
  }

  addSuite(suite) {
    this.suites.push(suite);
  }

  addTest(test) {
    this.tests.push(test);
  }

  addAfterHook(afterHook) {
    this.afterHooks.push(afterHook);
  }

  addBeforeHook(beforeHook) {
    this.beforeHooks.push(beforeHook);
  }

  addAfterEachHook(afterEachHook) {
    this.afterEachHooks.push(afterEachHook);
  }

  addBeforeEachHook(beforeEachHook) {
    this.beforeEachHooks.push(beforeEachHook);
  }

  prune(focused = false) {
    focused = focused || this.focused;  ///

    this.tests = this.tests.filter((test) => {
      const testFocus = test.hasFocus();

      if (focused || testFocus) {
        return true;
      }
    });

    this.suites = this.suites.filter((suite) => {
      const suiteFocus = suite.hasFocus();

      if (focused || suiteFocus) {
        return true;
      }
    });

    this.suites.forEach((suite) => {
      suite.prune(focused);
    });
  }

  static fromNothing() {
    const error = null,
          parentSuite = null,
          description = null,
          skipped = false,
          focused = false,
          suites = [],
          tests = [],
          afterHooks = [],
          beforeHooks = [],
          afterEachHooks = [],
          beforeEachHooks = [],
          suite = new Suite(error, parentSuite, description, skipped, focused, suites, tests, afterHooks, beforeHooks, afterEachHooks, beforeEachHooks);

    return suite;
  }

  static fromParentSuiteAndDescription(parentSuite, description) {
    const error = null,
          skipped = false,
          focused = false,
          suites = [],
          tests = [],
          afterHooks = [],
          beforeHooks = [],
          afterEachHooks = [],
          beforeEachHooks = [],
          suite = new Suite(error, parentSuite, description, skipped, focused, suites, tests, afterHooks, beforeHooks, afterEachHooks, beforeEachHooks);

    return suite;
  }

  static fromParentSuitDescriptionAndSkipped(parentSuite, description, skipped) {
    const error = null,
          focused = false,
          suites = [],
          tests = [],
          afterHooks = [],
          beforeHooks = [],
          afterEachHooks = [],
          beforeEachHooks = [],
          suite = new Suite(error, parentSuite, description, skipped, focused, suites, tests, afterHooks, beforeHooks, afterEachHooks, beforeEachHooks);

    return suite;
  }

  static fromParentSuitDescriptionAndFocused(parentSuite, description, focused) {
    const error = null,
          skipped = false,
          suites = [],
          tests = [],
          afterHooks = [],
          beforeHooks = [],
          afterEachHooks = [],
          beforeEachHooks = [],
          suite = new Suite(error, parentSuite, description, skipped, focused, suites, tests, afterHooks, beforeHooks, afterEachHooks, beforeEachHooks);

    return suite;
  }
}
