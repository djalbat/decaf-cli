"use strict";

export default function pruneRunnablesOperation(proceed, abort, context) {
  const { rootSuite } = context;

  const focused = rootSuite.hasFocus();

  if (!focused) {
    proceed();

    return;
  }

  rootSuite.prune();

  proceed();
}

