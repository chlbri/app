import { createContract } from '@bemedev/app-contract';

export const diffContract = createContract({
  initial: 'onboarding',
  actors: {
    engine: {
      on: {
        RUN_STARTED: { actions: 'onEngineRunStarted' },
        RUN_PROGRESS: { actions: 'onEngineRunProgress' },
        RUN_FINISHED: { actions: 'onEngineRunFinished' },
        RUN_STOPPED: { actions: 'onEngineRunStopped' },
      },
      contexts: { '.': 'engine' },
    },
  },
  on: {
    TOGGLE_WATCH: { actions: ['toggleWatch', 'syncWatch'] },
    RUN_PROGRESS: { actions: ['updateRunProgress'] },
    SELECT_TEST: { actions: ['selectTest'] },
    SET_PROJECT_FILTER: { actions: ['setProjectFilter'] },
    SELECT_VIEW: { actions: ['selectView'] },
    SELECT_COVERAGE_FILE: { actions: ['selectCoverageFile'] },
    SELECT_COVERAGE_LINE: { actions: ['selectCoverageLine'] },
    TOGGLE_FILE: { actions: ['toggleFile'] },
    SET_QUERY: { actions: ['setQuery'] },
    SET_FILTER: { actions: ['setFilter'] },
    CLEAR_FILTERS: { actions: ['clearFilters'] },
    SET_DIFF_MODE: { actions: ['setDiffMode'] },
    OPEN_PALETTE: { actions: ['openPalette'] },
    TOGGLE_HISTORY: { actions: ['toggleHistory'] },
    TOGGLE_SHORTCUTS: { actions: ['toggleShortcuts'] },
    CLOSE_OVERLAYS: { actions: ['closeOverlays'] },
    SELECT_RUN: { actions: ['selectRun'] },
    TOGGLE_LEFT_PANEL: { actions: ['toggleLeftPanel'] },
    TOGGLE_RIGHT_PANEL: { actions: ['toggleRightPanel'] },
    SET_LEFT_PANEL_WIDTH: { actions: ['setLeftPanelWidth'] },
    SET_RIGHT_PANEL_WIDTH: { actions: ['setRightPanelWidth'] },
  },
  states: {
    onboarding: {
      tags: ['onboarding'],
      on: {
        SELECT_PACKAGE: { actions: 'selectPackage' },
        COMPLETE_ONBOARDING: {
          guards: 'hasSelectedPackage',
          target: '/watching',
          actions: [
            'notifyPackageSwitch',
            'syncProjectAgents',
            'applySelectedPackage',
          ],
        },
        CANCEL_PACKAGE_SWITCH: {
          guards: 'hasActivePackage',
          target: '/watching',
          actions: 'cancelPackageSwitch',
        },
      },
    },
    watching: {
      tags: ['idle'],
      on: {
        RERUN_FAILED: {
          guards: 'hasFailures',
          target: '/running',
          actions: ['beginFailedRun', 'runFailed'],
        },
        RERUN_ALL: { target: '/running', actions: ['beginAllRun', 'runAll'] },
        RERUN_TEST: {
          guards: 'hasTestRunTarget',
          target: '/running',
          actions: ['beginTestRun', 'runTest'],
        },
        RERUN_TARGET: {
          guards: 'hasRerunTarget',
          target: '/running',
          actions: ['beginTargetRun', 'runTarget'],
        },
        WATCH_RUN_STARTED: { target: '/running', actions: 'beginWatchRun' },
        RESET_DEMO: { actions: ['syncProjectAgents', 'resetDemo'] },
        OPEN_PACKAGE_SWITCHER: {
          target: '/onboarding',
          actions: 'beginPackageSwitch',
        },
      },
    },
    running: {
      tags: ['busy'],
      on: {
        RUN_FINISHED: { target: '/watching', actions: 'finishRun' },
        RUN_STOPPED: {
          target: '/watching',
          actions: ['cancelRun', 'stopEngineRun'],
        },
        RESET_DEMO: {
          actions: ['syncProjectAgents', 'resetDemo'],
          target: '/watching',
        },
        OPEN_PACKAGE_SWITCHER: {
          target: '/onboarding',
          actions: 'beginPackageSwitch',
        },
      },
    },
  },
});
