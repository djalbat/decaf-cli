"use strict";

import { asynchronousUtilities } from "necessary";

import { hideCursor, showCursor } from "../utilities/terminal";
import { executeCallback, failOrContinue } from "../utilities/callback";

const { sequence, forEach } = asynchronousUtilities;

export default function runOperation(proceed, abort, context) {
  const { rootSuite, Reporter } = context,
        suite = rootSuite,  ///
        success = true,
        reporter = Reporter.fromNothing();

  Object.assign(context, {
    success,
    reporter
  });

  hideCursor();

  runSuite(suite, () => {
    const { success } = context;

    reporter.summarise();

    delete context.success;
    delete context.reporter;

    showCursor();

    success ?
      proceed() :
        abort();
  }, context);
}

function runSuite(suite, next, done, context) {
  if (context === undefined) {
    context = done; ///

    done = next;  ///
  }

  const failedFast = failOrContinue(next, done, context);

  if (failedFast) {
    return;
  }

  const { reporter } = context,
        suiteSkipped = suite.isSkipped();

  if (suiteSkipped) {
    reporter.suiteSkipped(suite);

    next();

    return;
  }

  const operations = [
    (next, done, context) => { executeBeforeHooks(suite, next, done, context); },
    (next, done, context) => { runTests(suite, next, done, context); },
    (next, done, context) => { runSuites(suite, next, done, context); },
    (next, done, context) => { executeAfterHooks(suite, next, done, context); }
  ];

  reporter.suiteStarted(suite);

  sequence(operations, () => {
    reporter.suiteFinished(suite);

    next();
  }, context);
}

function runTests(suite, next, done, context) {
  const failedFast = failOrContinue(next, done, context);

  if (failedFast) {
    return;
  }

  let tests = suite.getTests();

  done = next;  ///

  forEach(tests, (test, next, done, context) => {
    runTest(suite, test, next, done, context);
  }, done, context);
}

function runTest(suite, test, next, done, context) {
  const failedFast = failOrContinue(next, done, context);

  if (failedFast) {
    return;
  }

  const { reporter } = context,
        testSkipped = test.isSkipped();

  if (testSkipped) {
    reporter.testSkipped(test);

    next();

    return;
  }

  const error = null;

  Object.assign(context, {
    error
  });

  const operations = [
    (next, done, context) => { executeBeforeEachHooks(suite, next, done, context); },
    (next, done, context) => { executeTest(test, next, done, context); },
    (next, done, context) => { executeAfterEachHooks(suite, next, done, context); }
  ];

  reporter.testStarted(test);

  sequence(operations, () => {
    const { error } = context;

    error ?
      reporter.testFailed(test, error) :
        reporter.testSuccessful(test);

    next();
  }, context);
}

function runSuites(suite, next, done, context) {
  const failedFast = failOrContinue(next, done, context);

  if (failedFast) {
    return;
  }

  const suites = suite.getSuites();

  done = next;  ///

  forEach(suites, (suite, next, done, context) => {
    runSuite(suite, next, done, context);
  }, done, context);
}

function executeAfterHooks(suite, next, done, context) {
  const afterHooks = suite.getAfterHooks();

  done = next;  ///

  forEach(afterHooks, executeHook, done, context);
}

function executeBeforeHooks(suite, next, done, context) {
  const failedFast = failOrContinue(next, done, context);

  if (failedFast) {
    return;
  }

  const beforeHooks = suite.getBeforeHooks();

  done = next;  ///

  forEach(beforeHooks, executeHook, done, context);
}

function executeAfterEachHooks(suite, next, done, context) {
  const afterEachHooks = suite.getAfterEachHooks();

  done = next;  ///

  forEach(afterEachHooks, executeHook, done, context);
}

function executeBeforeEachHooks(suite, next, done, context) {
  const failedFast = failOrContinue(next, done, context);

  if (failedFast) {
    return;
  }

  const beforeEachHooks = suite.getBeforeEachHooks();

  done = next;  ///

  forEach(beforeEachHooks, executeHook, done, context);
}

function executeHook(hook, next, done, context) {
  const callback = hook.getCallback();

  executeCallback(callback, next, done, context);
}

function executeTest(test, next, done, context) {
  const callback = test.getCallback();

  executeCallback(callback, next, done, context)
}

