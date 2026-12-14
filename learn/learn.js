(() => {
  "use strict";

  const page = document.getElementById("page");
  const navButtons = document.querySelectorAll("[data-page]");
  const P = window.PLUGProgress;
  const courses = window.PLUGCourses || [];
  const tutorials = window.PLUGTutorials || [];
  const challenges = window.PLUGChallenges || [];
  const achievements = window.PLUGAchievements || [];
  let currentPage = "overview";
  let route = null;

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;",
    })[char]);
  }

  function totalLessons() {
    return courses.reduce((sum, course) => sum + course.lessons.length, 0);
  }

  function findLesson(id) {
    for (const course of courses) {
      const lesson = course.lessons.find((item) => item.id === id);
      if (lesson) return { course, lesson };
    }
    return null;
  }

  function setNav(name) {
    navButtons.forEach((button) => {
      const active = button.dataset.page === name;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
  }

  function evaluateAchievements() {
    const state = P.load();
    for (const achievement of achievements) {
      if (Object.hasOwn(state.achievements, achievement.id)) continue;
      if (!achievement.unlock()) continue;
      P.complete("achievements", achievement.id);
      showAchievement(achievement);
    }
  }

  function showAchievement(achievement) {
    const state = P.load();
    const record = state.achievements[achievement.id];
    if (!record || !record.completedAt) return;
    let toast = document.querySelector(".achievement-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "achievement-toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<strong>Achievement unlocked</strong><span>${escapeHTML(achievement.name)}</span>`;
    toast.classList.add("visible");
    clearTimeout(showAchievement.timer);
    showAchievement.timer = setTimeout(() => toast.classList.remove("visible"), 4500);
  }

  function iconSVG(name) {
    const paths = {
      steps:"<path d='M5 19h14M7 16l2-8 3 3 3-7 2 12'/>",
      launch:"<path d='M12 3l7 7-7 7-7-7 7-7z'/><path d='M12 17v4'/>",
      search:"<circle cx='11' cy='11' r='6'/><path d='M16 16l5 5'/>",
      compass:"<circle cx='12' cy='12' r='9'/><path d='M15 9l-2 4-4 2 2-4 4-2z'/>",
      book:"<path d='M4 5h6a3 3 0 012 1 3 3 0 012-1h6v14h-6a3 3 0 00-2 1 3 3 0 00-2-1H4V5z'/>",
      blocks:"<rect x='4' y='4' width='7' height='7'/><rect x='13' y='13' width='7' height='7'/><path d='M13 7h4v6M7 13v4h6'/>",
      graduate:"<path d='M3 9l9-5 9 5-9 5-9-5z'/><path d='M7 12v5c3 2 7 2 10 0v-5'/>",
      code:"<path d='M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16'/>",
      terminal:"<rect x='3' y='5' width='18' height='14' rx='2'/><path d='M7 10l3 3-3 3M12 16h5'/>",
      motor:"<circle cx='12' cy='12' r='7'/><path d='M12 5v14M5 12h14'/>",
      controller:"<rect x='3' y='7' width='18' height='11' rx='5'/><path d='M8 10v5M5.5 12.5h5M16 11h.01M18 14h.01'/>",
      gear:"<circle cx='12' cy='12' r='3'/><path d='M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1'/>",
      flag:"<path d='M5 21V4M5 5h11l-2 4 2 4H5'/>",
      puzzle:"<path d='M4 12h4a3 3 0 106-0 3 3 0 106 0h-4v8H4v-8z'/>",
      target:"<circle cx='12' cy='12' r='9'/><circle cx='12' cy='12' r='5'/><circle cx='12' cy='12' r='1'/>",
      trophy:"<path d='M8 4h8v5a4 4 0 01-8 0V4zM12 13v4M8 21h8M9 17h6M5 6H3v2a5 5 0 005 5M19 6h2v2a5 5 0 01-5 5'/>",
      calendar:"<rect x='3' y='5' width='18' height='16' rx='2'/><path d='M7 3v4M17 3v4M3 10h18M8 14h3M13 14h3M8 17h3'/>",
      library:"<path d='M4 4h4v16H4zM10 4h4v16h-4zM16 4l4 1-4 15-4-1z'/>",
      cap:"<path d='M3 9l9-5 9 5-9 5-9-5zM7 12v5c3 2 7 2 10 0v-5M21 9v6'/>",
      shield:"<path d='M12 3l8 3v6c0 5-3 8-8 10-5-2-8-5-8-10V6l8-3z'/><path d='M8 12l3 3 5-6'/>",
    };
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.shield}</svg>`;
  }

  function progressBar(value, label) {
    value = Math.max(0, Math.min(100, value));
    return `<div class="progress-track" role="progressbar" aria-label="${escapeHTML(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}"><div class="progress-fill" style="width:${value}%"></div></div>`;
  }

  function renderOverview() {
    const state = P.load();
    const lessonCount = P.count("lessons");
    const overall = totalLessons() ? Math.round(lessonCount / totalLessons() * 100) : 0;
    const completedCourses = courses.filter((course) => course.lessons.every((lesson) => P.isCompleted("lessons", lesson.id))).length;
    let recent = state.lastAccess?.lessonId ? findLesson(state.lastAccess.lessonId) : null;
    if (!recent) {
      const lessonId = courses.flatMap((course) => course.lessons).find((lesson) => !P.isCompleted("lessons", lesson.id))?.id;
      recent = lessonId ? findLesson(lessonId) : null;
    }
    const next = recent?.lesson;
    const recentCourses = courses.map((course) => ({course, percent:P.courseProgress(course.lessons.map((item) => item.id))}))
      .filter((item) => item.percent > 0).sort((a,b) => b.percent-a.percent).slice(0,3);
    const earned = achievements.filter((item) => P.isCompleted("achievements", item.id)).slice(-3).reverse();

    page.innerHTML = `
      <section class="welcome">
        <div><span class="eyebrow">PLUGCODE LEARN</span><h1>Build your robotics skills.</h1><p>Continue your curriculum, complete tutorials, and test what you know with real robot challenges.</p></div>
        ${next ? `<button class="button primary" data-open-lesson="${escapeHTML(next.id)}">Continue learning</button>` : `<button class="button primary" data-open="courses">Review courses</button>`}
      </section>
      ${next ? `<section class="recommended"><div><span class="section-label">Recommended next lesson</span><h2>${escapeHTML(next.title)}</h2><p>${escapeHTML(recent.course.title)} · ${escapeHTML(next.duration)} · ${escapeHTML(next.mode === "blocks" ? "Blockly" : "Python")}</p></div><button class="button secondary" data-open-lesson="${escapeHTML(next.id)}">Open lesson</button></section>` : ""}
      <section class="overview-grid">
        <article class="panel progress-panel"><div class="panel-heading"><h2>Overall progress</h2><strong>${overall}%</strong></div>${progressBar(overall,"Overall learning progress")}
          <div class="metric-grid">
            <div><strong>${lessonCount}/${totalLessons()}</strong><span>Lessons</span></div>
            <div><strong>${completedCourses}</strong><span>Courses</span></div>
            <div><strong>${P.count("tutorials")}</strong><span>Tutorials</span></div>
            <div><strong>${P.count("challenges")}</strong><span>Challenges</span></div>
          </div>
        </article>
        <article class="panel"><div class="panel-heading"><h2>Recent achievements</h2><button class="text-button" data-open="achievements">View all</button></div>
          ${earned.length ? `<div class="achievement-list">${earned.map((item)=>achievementTile(item,true)).join("")}</div>` : `<p>No achievements unlocked yet. Complete your first lesson to begin.</p>`}
        </article>
      </section>
      <section><div class="section-heading"><h2>Course progress</h2><button class="text-button" data-open="courses">View courses</button></div>
        <div class="course-grid">${courses.map((course)=>courseCard(course)).join("")}</div>
      </section>
      ${recentCourses.length ? `<section><h2>Recently accessed courses</h2><div class="recent-list">${recentCourses.map((item)=>`<button class="recent-row" data-course="${item.course.id}"><span><strong>${escapeHTML(item.course.title)}</strong><small>${item.percent}% complete</small></span>${progressBar(item.percent,item.course.title)}</button>`).join("")}</div></section>` : ""}
    `;
  }

  function courseCard(course) {
    const ids = course.lessons.map((lesson) => lesson.id);
    const percentage = P.courseProgress(ids);
    return `<article class="course-card"><div class="course-mark ${course.id}">${escapeHTML(course.category.slice(0,2).toUpperCase())}</div><span class="course-category">${escapeHTML(course.category)}</span><h3>${escapeHTML(course.title)}</h3><p>${escapeHTML(course.description)}</p>${progressBar(percentage,course.title)}<div class="course-meta"><span>${course.lessons.length} lessons</span><span>${percentage}%</span></div><button class="button secondary" data-course="${course.id}">${percentage ? "Continue course" : "Explore course"}</button></article>`;
  }

  function renderCourses() {
    page.innerHTML = `<div class="page-heading"><div><span class="eyebrow">CURRICULUM</span><h1>Courses</h1><p>Build your skills from first commands to complete robotics projects.</p></div></div><div class="course-grid">${courses.map(courseCard).join("")}</div>`;
  }

  function renderCourse(course) {
    route = {type:"course",course};
    const completed = course.lessons.filter((lesson) => P.isCompleted("lessons",lesson.id)).length;
    const percentage = course.lessons.length ? Math.round(completed/course.lessons.length*100) : 0;
    page.innerHTML = `<button class="back-button" data-open="courses">Back to courses</button><header class="course-header"><div><span class="eyebrow">${escapeHTML(course.category)} · ${escapeHTML(course.difficulty)}</span><h1>${escapeHTML(course.title)}</h1><p>${escapeHTML(course.description)}</p></div><div class="course-summary"><strong>${percentage}%</strong><span>${completed} of ${course.lessons.length} complete</span>${progressBar(percentage,course.title)}</div></header><div class="lesson-list">${course.lessons.map((lesson,index)=>`<button class="lesson-row" data-open-lesson="${lesson.id}"><span class="lesson-number">${P.isCompleted("lessons",lesson.id)?"✓":String(index+1).padStart(2,"0")}</span><span class="lesson-copy"><strong>${escapeHTML(lesson.title)}</strong><small>${escapeHTML(lesson.duration)} · ${lesson.mode==="blocks"?"Blockly":"Python"}</small></span><span class="lesson-status">${P.isCompleted("lessons",lesson.id)?"Completed":"Open"}</span></button>`).join("")}</div>`;
  }

  function codeBlock(code, language) {
    return `<div class="code-block"><div class="code-toolbar"><span>${escapeHTML(language)}</span><button class="copy-button" data-copy="${encodeURIComponent(code)}">Copy code</button></div><pre><code>${escapeHTML(code)}</code></pre></div>`;
  }

  function renderLesson(course, lesson) {
    route = {type:"lesson",course,lesson};
    P.setLastAccess(course.id,lesson.id);
    const index = course.lessons.findIndex((item)=>item.id===lesson.id);
    const completed = P.isCompleted("lessons",lesson.id);
    const coursePercentage = P.courseProgress(course.lessons.map((item)=>item.id));
    const previous = course.lessons[index-1];
    const next = course.lessons[index+1];
    page.innerHTML = `<div class="lesson-layout"><aside class="lesson-sidebar"><button class="back-button" data-course="${course.id}">Back to course</button><strong>${escapeHTML(course.title)}</strong>${progressBar(coursePercentage,course.title)}<nav aria-label="Course lessons">${course.lessons.map((item,i)=>`<button class="${item.id===lesson.id?"active":""}" data-open-lesson="${item.id}"><span>${P.isCompleted("lessons",item.id)?"✓":i+1}</span>${escapeHTML(item.title)}</button>`).join("")}</nav></aside><article class="lesson-content"><header><span class="eyebrow">LESSON ${index+1} OF ${course.lessons.length} · ${escapeHTML(lesson.duration)}</span><h1>${escapeHTML(lesson.title)}</h1></header>
      <section><h2>Introduction</h2><p>${escapeHTML(lesson.introduction)}</p></section>
      <section><h2>Learning objectives</h2><ul>${lesson.objectives.map((item)=>`<li>${escapeHTML(item)}</li>`).join("")}</ul></section>
      <section><h2>Key concepts</h2>${lesson.concepts.map((item)=>`<p>${escapeHTML(item)}</p>`).join("")}</section>
      <section><h2>Working example</h2>${lesson.mode==="blocks"?`<div class="block-example"><strong>Blockly sequence</strong><div class="block-flow">${escapeHTML(lesson.example).replace(/\n/g,"<br>")}</div></div>`:codeBlock(lesson.example,"Python")}</section>
      <section><h2>Step by step</h2><ol>${lesson.steps.map((item)=>`<li>${escapeHTML(item)}</li>`).join("")}</ol></section>
      <section><h2>Try it</h2><p>${escapeHTML(lesson.exercise)}</p><button class="button" data-transfer-mode="${lesson.mode}" data-transfer-code="${encodeURIComponent(lesson.example)}">${lesson.mode==="blocks"?"Open in Blocks Editor":"Open in Python Editor"}</button></section>
      <section><h2>Common mistakes</h2><ul>${lesson.mistakes.map((item)=>`<li>${escapeHTML(item)}</li>`).join("")}</ul></section>
      <section class="knowledge-check"><h2>Knowledge check</h2><p>${escapeHTML(lesson.quiz.question)}</p><div class="quiz-options">${lesson.quiz.options.map((option)=>`<button data-quiz-option="${encodeURIComponent(option)}" data-quiz-answer="${encodeURIComponent(lesson.quiz.answer)}">${escapeHTML(option)}</button>`).join("")}</div><p class="quiz-feedback" aria-live="polite"></p></section>
      <section><h2>Summary</h2><p>${escapeHTML(lesson.summary)}</p></section>
      <footer class="lesson-footer"><div>${previous?`<button class="button secondary" data-open-lesson="${previous.id}">Previous lesson</button>`:""}</div><button class="button" id="completeLesson">${completed?"Completed":"Mark as complete"}</button><div>${next?`<button class="button" data-open-lesson="${next.id}">Next lesson</button>`:""}</div></footer></article></div>`;
  }

  function renderTutorials() {
    page.innerHTML = `<div class="page-heading"><div><span class="eyebrow">TASK GUIDES</span><h1>Tutorials</h1><p>Short, focused instructions for common robotics tasks.</p></div><div class="search-box"><label for="tutorialSearch">Search tutorials</label><input id="tutorialSearch" type="search" placeholder="Search tutorials"></div></div><div class="filter-row" id="tutorialFilters"><button class="active" data-tutorial-filter="All">All</button>${[...new Set(tutorials.map((item)=>item.category))].map((category)=>`<button data-tutorial-filter="${escapeHTML(category)}">${escapeHTML(category)}</button>`).join("")}</div><div class="library-grid" id="tutorialList">${tutorials.map(tutorialCard).join("")}</div>`;
  }

  function tutorialCard(tutorial) {
    const complete=P.isCompleted("tutorials",tutorial.id);
    return `<article class="library-card" data-tutorial-category="${escapeHTML(tutorial.category)}"><span class="library-status ${complete?"complete":""}">${complete?"Completed":"Tutorial"}</span><h3>${escapeHTML(tutorial.title)}</h3><p>${escapeHTML(tutorial.description)}</p><button class="button secondary" data-tutorial="${tutorial.id}">Open tutorial</button></article>`;
  }

  function renderTutorial(id) {
    const tutorial=tutorials.find((item)=>item.id===id);
    if(!tutorial) return renderTutorials();
    route={type:"tutorial",tutorial};
    const complete=P.isCompleted("tutorials",id);
    page.innerHTML=`<button class="back-button" data-open="tutorials">Back to tutorials</button><article class="detail-page"><span class="eyebrow">${escapeHTML(tutorial.category)} · ${escapeHTML(tutorial.mode==="both"?"Python / Blocks":tutorial.mode)}</span><h1>${escapeHTML(tutorial.title)}</h1><p>${escapeHTML(tutorial.description)}</p><h2>Steps</h2><ol>${tutorial.steps.map((step)=>`<li>${escapeHTML(step)}</li>`).join("")}</ol><h2>Example</h2>${tutorial.mode==="blocks"?`<div class="block-example"><div class="block-flow">${escapeHTML(tutorial.example)}</div></div>`:codeBlock(tutorial.example,tutorial.mode==="both"?"Example":"Python")}<h2>Expected result</h2><p>${escapeHTML(tutorial.expected)}</p><h2>Troubleshooting</h2><ul>${tutorial.troubleshoot.map((item)=>`<li>${escapeHTML(item)}</li>`).join("")}</ul><div class="detail-actions"><button class="button" data-transfer-mode="${tutorial.mode==="blocks"?"blocks":"python"}" data-transfer-code="${encodeURIComponent(tutorial.example)}">Open in Editor</button><button class="button ${complete?"secondary":"primary"}" id="completeTutorial">${complete?"Completed":"Mark tutorial complete"}</button></div></article>`;
  }

  function challengeCard(challenge) {
    const complete=P.isCompleted("challenges",challenge.id);
    return `<article class="challenge-card"><div class="challenge-top"><span class="difficulty ${challenge.difficulty.toLowerCase()}">${escapeHTML(challenge.difficulty)}</span><span class="challenge-status ${complete?"complete":""}">${complete?"Completed":"Ready"}</span></div><h3>${escapeHTML(challenge.title)}</h3><p>${escapeHTML(challenge.description)}</p><button class="button secondary" data-challenge="${challenge.id}">Open challenge</button></article>`;
  }

  function renderChallenges() {
    page.innerHTML=`<div class="page-heading"><div><span class="eyebrow">PROGRAMMING LAB</span><h1>Challenges</h1><p>Write a program, run it, and let the simulator validate the result.</p></div></div><div class="challenge-grid">${challenges.map(challengeCard).join("")}</div>`;
  }

  function renderChallenge(id) {
    const challenge=challenges.find((item)=>item.id===id);
    if(!challenge) return renderChallenges();
    route={type:"challenge",challenge};
    const complete=P.isCompleted("challenges",id);
    const attempts=P.load().challengeAttempts[id]?.attempts||0;
    page.innerHTML=`<button class="back-button" data-open="challenges">Back to challenges</button><article class="detail-page challenge-detail"><div class="challenge-top"><span class="difficulty ${challenge.difficulty.toLowerCase()}">${escapeHTML(challenge.difficulty)}</span><span class="challenge-status ${complete?"complete":""}">${complete?"Completed":"Unfinished"}</span></div><h1>${escapeHTML(challenge.title)}</h1><p>${escapeHTML(challenge.description)}</p><h2>Learning objectives</h2><ul>${challenge.objectives.map((item)=>`<li>${escapeHTML(item)}</li>`).join("")}</ul><h2>Task requirements</h2><ul>${challenge.requirements.map((item)=>`<li>${escapeHTML(item)}</li>`).join("")}</ul><h2>Supported modes</h2><p>${challenge.modes.map((mode)=>mode==="blocks"?"Blockly":"Python").join(" or ")}</p><h2>Starter program</h2>${codeBlock(challenge.starter,challenge.modes.includes("blocks")?"Python / generated from Blockly":"Python")}<h2>Hints</h2><ul>${challenge.hints.map((item)=>`<li>${escapeHTML(item)}</li>`).join("")}</ul><h2>Expected behavior</h2><p>${escapeHTML(challenge.expected)}</p><div class="challenge-validation"><strong>Validation status</strong><span id="challengeStatus">${attempts?`${attempts} attempt${attempts===1?"":"s"} · Run your program to validate`:"Not attempted yet"}</span></div><div class="detail-actions">${challenge.modes.map((mode)=>`<button class="button" data-transfer-mode="${mode}" data-transfer-code="${encodeURIComponent(challenge.starter)}" data-challenge-id="${challenge.id}">Open in ${mode==="blocks"?"Blockly":"Python"} Editor</button>`).join("")}<button class="button secondary" data-open="challenges">Return to Learn</button></div></article>`;
  }

  function achievementTile(achievement, unlocked) {
    const state=P.load();
    return `<article class="achievement-tile ${unlocked?"unlocked":"locked"}"><span class="achievement-icon">${iconSVG(achievement.icon)}</span><div><strong>${escapeHTML(achievement.name)}</strong><p>${escapeHTML(achievement.description)}</p>${unlocked&&state.achievements[achievement.id]?.completedAt?`<small>Unlocked ${new Date(state.achievements[achievement.id].completedAt).toLocaleDateString()}</small>`:""}</div></article>`;
  }

  function renderAchievements() {
    const earned=achievements.filter((item)=>P.isCompleted("achievements",item.id)).length;
    page.innerHTML=`<div class="page-heading"><div><span class="eyebrow">YOUR PROGRESS</span><h1>Achievements</h1><p>${earned} of ${achievements.length} unlocked.</p></div></div>${progressBar(achievements.length?Math.round(earned/achievements.length*100):0,"Achievement progress")}<div class="achievement-grid">${achievements.map((item)=>achievementTile(item,P.isCompleted("achievements",item.id))).join("")}</div><button class="button danger" id="resetProgress">Reset learning progress</button>`;
  }

  function navigate(name) {
    currentPage=name; route=null; setNav(name);
    switch(name){case"overview":renderOverview();break;case"courses":renderCourses();break;case"tutorials":renderTutorials();break;case"challenges":renderChallenges();break;case"achievements":renderAchievements();break;}
  }

  navButtons.forEach((button)=>button.addEventListener("click",()=>navigate(button.dataset.page)));

  page.addEventListener("click",(event)=>{
    const button=event.target.closest("button");
    if(!button)return;
    if(button.dataset.open)return navigate(button.dataset.open);
    if(button.dataset.course){const course=courses.find((item)=>item.id===button.dataset.course);if(course)renderCourse(course);return;}
    if(button.dataset.openLesson){const found=findLesson(button.dataset.openLesson);if(found)renderLesson(found.course,found.lesson);return;}
    if(button.dataset.tutorial){renderTutorial(button.dataset.tutorial);return;}
    if(button.dataset.challenge){renderChallenge(button.dataset.challenge);return;}
    if(button.dataset.transferMode){
      const code=decodeURIComponent(button.dataset.transferCode);
      const isBlocks=button.dataset.transferMode==="blocks";
      if(isBlocks) sessionStorage.setItem("plugcode.pending.blocks",JSON.stringify({code:null,starter:code}));
      else sessionStorage.setItem("plugcode.pending.python",code);
      if(button.dataset.challengeId) sessionStorage.setItem("plugcode.activeChallenge",button.dataset.challengeId);
      if(confirm("Open the editor and replace the current workspace with this example? Unsaved existing work will be replaced.")){
        window.location.href=isBlocks?"../blocks.html":"../python.html";
      }
      return;
    }
    if(button.dataset.copy){navigator.clipboard?.writeText(decodeURIComponent(button.dataset.copy)).then(()=>{button.textContent="Copied";setTimeout(()=>button.textContent="Copy code",1200);}).catch(()=>{});return;}
    if(button.dataset.quizOption!==undefined){
      const selected=decodeURIComponent(button.dataset.quizOption);
      const answer=decodeURIComponent(button.dataset.quizAnswer);
      const correct=selected===answer;
      const feedback=button.closest(".knowledge-check").querySelector(".quiz-feedback");
      feedback.textContent=correct?`Correct. ${route.lesson.quiz.explanation}`:`Not quite. ${route.lesson.quiz.explanation}`;
      feedback.className=`quiz-feedback ${correct?"correct":"incorrect"}`;
      button.closest(".quiz-options").querySelectorAll("button").forEach((item)=>item.disabled=true);
      if(correct)P.setQuizResult(route.lesson.id,true);
      return;
    }
    if(button.id==="completeLesson"){
      P.complete("lessons",route.lesson.id);
      if(route.course.lessons.every((lesson)=>P.isCompleted("lessons",lesson.id)))P.completeCourse(route.course.id);
      evaluateAchievements();
      renderLesson(route.course,route.lesson);
      return;
    }
    if(button.id==="completeTutorial"){
      P.complete("tutorials",route.tutorial.id);
      evaluateAchievements();
      renderTutorial(route.tutorial.id);
      return;
    }
    if(button.id==="resetProgress"){
      if(confirm("Reset all PLUGCode Learn progress on this device? This cannot be undone.")){P.reset();evaluateAchievements();navigate("overview");}
    }
  });

  page.addEventListener("input",(event)=>{
    if(event.target.id==="tutorialSearch"){
      const query=event.target.value.toLowerCase();
      document.querySelectorAll(".library-card").forEach((card)=>{
        card.hidden=!card.textContent.toLowerCase().includes(query);
      });
    }
  });
  page.addEventListener("click",(event)=>{
    const filter=event.target.closest("[data-tutorial-filter]");
    if(!filter)return;
    document.querySelectorAll("[data-tutorial-filter]").forEach((item)=>item.classList.toggle("active",item===filter));
    document.querySelectorAll(".library-card").forEach((card)=>{
      card.hidden=filter.dataset.tutorialFilter!=="All"&&card.dataset.tutorialCategory!==filter.dataset.tutorialFilter;
    });
  });

  window.addEventListener("storage",(event)=>{
    if(["plugcode.learn.progress.v1","plugcode.challengeResult"].includes(event.key)||event.key===null){
      evaluateAchievements();
      if(currentPage==="overview"||route?.type==="challenge")navigate(currentPage);
    }
  });
  window.addEventListener("plug:progress", () => {
    evaluateAchievements();

    if (!route) {
      if (currentPage === "overview") renderOverview();
      return;
    }

    if (route.type === "course") renderCourse(route.course);
    else if (route.type === "tutorial") renderTutorial(route.tutorial.id);
    else if (route.type === "challenge") renderChallenge(route.challenge.id);
  });
  window.addEventListener("plug:challenge-result",(event)=>{
    const result=event.detail;
    const status=document.getElementById("challengeStatus");
    if(status)status.textContent=result.success?(result.message||"Challenge passed"):result.message||"Challenge not passed";
  });

  evaluateAchievements();
  navigate("overview");
})();
