(() => {
  "use strict";

  const KEY = "plugcode.learn.progress.v1";
  const categories = ["lessons", "tutorials", "challenges", "achievements"];

  function defaults() {
    return {
      version: 2,
      lessons: {},
      courses: {},
      tutorials: {},
      challenges: {},
      achievements: {},
      quizzes: {},
      challengeAttempts: {},
      lastAccess: null,
      stats: {
        programsRun: 0,
        pythonRuns: 0,
        blocksRuns: 0,
        serialMessages: 0,
        motorActions: 0,
        ledActions: 0,
        controllerActions: 0,
      },
    };
  }

  function load() {
    const state = defaults();

    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (!saved || typeof saved !== "object") return state;

      for (const category of categories) {
        if (
          saved[category] &&
          typeof saved[category] === "object" &&
          !Array.isArray(saved[category])
        ) {
          state[category] = saved[category];
        }
      }

      for (const key of ["courses", "quizzes", "challengeAttempts"]) {
        if (
          saved[key] &&
          typeof saved[key] === "object" &&
          !Array.isArray(saved[key])
        ) {
          state[key] = saved[key];
        }
      }

      for (const key of Object.keys(state.stats)) {
        const value = saved.stats?.[key];
        if (Number.isSafeInteger(value) && value >= 0) {
          state.stats[key] = value;
        }
      }

      if (saved.lastAccess && typeof saved.lastAccess === "object") {
        state.lastAccess = saved.lastAccess;
      }

      if (Number(saved.version) === 1) {
        state.version = 2;
        save(state);
      }
    } catch (error) {
      console.warn("[PLUGCode Learn]", error);
    }

    return state;
  }

  function save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (error) {
      console.warn("[PLUGCode Learn] Progress could not be saved.", error);
    }

    window.dispatchEvent(
      new CustomEvent("plug:progress", {
        detail: state,
      }),
    );
  }

  function complete(category, id) {
    if (!categories.includes(category)) {
      throw new Error("Invalid progress category.");
    }

    if (typeof id !== "string" || !id.trim()) {
      throw new Error("Invalid progress ID.");
    }

    const state = load();

    if (Object.hasOwn(state[category], id)) return false;

    Object.defineProperty(state[category], id, {
      value: {
        completedAt: new Date().toISOString(),
      },
      enumerable: true,
      writable: true,
      configurable: true,
    });

    save(state);

    return true;
  }

  function completeCourse(id) {
    const state = load();
    if (!Object.hasOwn(state.courses, id)) {
      state.courses[id] = { completedAt: new Date().toISOString() };
      save(state);
      return true;
    }
    return false;
  }

  function setLastAccess(courseId, lessonId) {
    const state = load();
    state.lastAccess = {
      courseId,
      lessonId,
      accessedAt: new Date().toISOString(),
    };
    save(state);
  }

  function setQuizResult(lessonId, correct) {
    const state = load();
    state.quizzes[lessonId] = {
      correct: Boolean(correct),
      answeredAt: new Date().toISOString(),
    };
    save(state);
  }

  function recordChallengeAttempt(id, success) {
    const state = load();
    const previous = state.challengeAttempts[id] || {
      attempts: 0,
      successes: 0,
    };
    previous.attempts++;
    if (success) previous.successes++;
    state.challengeAttempts[id] = previous;
    save(state);
  }

  function isCompleted(category, id) {
    return Object.hasOwn(load()[category] || {}, id);
  }

  function count(category) {
    return Object.keys(load()[category] || {}).length;
  }

  function increment(stat) {
    const state = load();

    if (!Object.hasOwn(state.stats, stat)) return;

    state.stats[stat]++;
    save(state);
  }

  function courseProgress(lessonIds) {
    const state = load();

    const completed = lessonIds.filter((id) =>
      Object.hasOwn(state.lessons, id),
    ).length;

    return lessonIds.length
      ? Math.round((completed / lessonIds.length) * 100)
      : 0;
  }

  function reset() {
    save(defaults());
  }

  window.PLUGProgress = Object.freeze({
    load,
    complete,
    completeCourse,
    setLastAccess,
    setQuizResult,
    recordChallengeAttempt,
    isCompleted,
    count,
    increment,
    courseProgress,
    reset,
  });
})();
