const hasCompletedAllCourses = () => {
  const completedCourses = window.PLUGProgress.load().courses;
  return window.PLUGCourses.every((course) =>
    Boolean(completedCourses[course.id]),
  );
};
const activeLessonCount = () =>
  window.PLUGCourses.flatMap((course) => course.lessons).filter((lesson) =>
    window.PLUGProgress.isCompleted("lessons", lesson.id),
  ).length;
const activeTutorialCount = () =>
  window.PLUGTutorials.filter((tutorial) =>
    window.PLUGProgress.isCompleted("tutorials", tutorial.id),
  ).length;
const activeChallengeCount = () =>
  window.PLUGChallenges.filter((challenge) =>
    window.PLUGProgress.isCompleted("challenges", challenge.id),
  ).length;

window.PLUGAchievements = [
  {
    id: "first-steps",
    name: "First Steps",
    description: "Complete the first lesson",
    icon: "steps",
    unlock: () => activeLessonCount() >= 1,
  },
  {
    id: "getting-started",
    name: "Getting Started",
    description: "Complete the introductory course",
    icon: "launch",
    unlock: () => Boolean(window.PLUGProgress.load().courses.introduction),
  },
  {
    id: "curious-mind",
    name: "Curious Mind",
    description: "Complete the first tutorial",
    icon: "search",
    unlock: () => activeTutorialCount() >= 1,
  },
  {
    id: "explorer",
    name: "Explorer",
    description: "Complete five tutorials",
    icon: "compass",
    unlock: () => activeTutorialCount() >= 5,
  },
  {
    id: "tutorial-master",
    name: "Tutorial Master",
    description: "Complete all tutorials",
    icon: "book",
    unlock: () =>
      activeTutorialCount() >= window.PLUGTutorials.length,
  },
  {
    id: "python-programmer",
    name: "Python Programmer",
    description: "Complete five Python lessons",
    icon: "code",
    unlock: () =>
      [
        "python-1",
        "python-2",
        "python-3",
        "python-4",
        "python-5",
        "python-6",
        "python-7",
        "python-8",
        "python-9",
        "python-10",
      ].filter((id) => window.PLUGProgress.isCompleted("lessons", id)).length >=
      5,
  },
  {
    id: "python-graduate",
    name: "Python Graduate",
    description: "Complete the Python course",
    icon: "terminal",
    unlock: () =>
      Boolean(window.PLUGProgress.load().courses["robotics-python"]),
  },
  {
    id: "motor-master",
    name: "Motor Master",
    description: "Complete the Motors and LEDs course",
    icon: "motor",
    unlock: () => Boolean(window.PLUGProgress.load().courses["motors-leds"]),
  },
  {
    id: "robotics-engineer",
    name: "Robotics Engineer",
    description: "Complete Advanced Robotics",
    icon: "gear",
    unlock: () => Boolean(window.PLUGProgress.load().courses.advanced),
  },
  {
    id: "first-victory",
    name: "First Victory",
    description: "Complete the first challenge",
    icon: "flag",
    unlock: () => activeChallengeCount() >= 1,
  },
  {
    id: "problem-solver",
    name: "Problem Solver",
    description: "Complete five challenges",
    icon: "puzzle",
    unlock: () => activeChallengeCount() >= 5,
  },
  {
    id: "challenge-master",
    name: "Challenge Master",
    description: "Complete ten challenges",
    icon: "target",
    unlock: () => activeChallengeCount() >= 10,
  },
  {
    id: "robotics-champion",
    name: "Robotics Champion",
    description: "Complete all challenges",
    icon: "trophy",
    unlock: () => activeChallengeCount() >= window.PLUGChallenges.length,
  },
  {
    id: "dedicated-learner",
    name: "Dedicated Learner",
    description: "Complete ten lessons",
    icon: "calendar",
    unlock: () => activeLessonCount() >= 10,
  },
  {
    id: "knowledge-builder",
    name: "Knowledge Builder",
    description: "Complete twenty lessons",
    icon: "library",
    unlock: () => activeLessonCount() >= 20,
  },
  {
    id: "graduate",
    name: "Graduate",
    description: "Complete all courses",
    icon: "cap",
    unlock: hasCompletedAllCourses,
  },
  {
    id: "plug-champion",
    name: "PLUG Champion",
    description: "Complete all courses, tutorials and challenges",
    icon: "shield",
    unlock: () =>
      hasCompletedAllCourses() &&
      activeTutorialCount() >= window.PLUGTutorials.length &&
      activeChallengeCount() >= window.PLUGChallenges.length,
  },
];
