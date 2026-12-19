(() => {
  "use strict";

  function lesson(
    id,
    title,
    introduction,
    concepts,
    example,
    exercise,
    question,
    options,
    answer,
    explanation,
    mistakes = [],
  ) {
    return {
      id,
      title,
      introduction,
      concepts,
      example,
      exercise,
      mistakes,
      quiz: {
        question,
        options,
        answer: options[answer],
        explanation,
      },
    };
  }

  function course(id, title, category, difficulty, description, lessons) {
    return {
      id,
      title,
      category,
      difficulty,
      description,
      lessons: lessons.map((item, index) => ({
        ...item,

        mode: "python",

        duration: `${12 + (index % 3) * 3} min`,

        objectives: [
          ...item.concepts,
          `Complete the exercise: ${item.exercise}`,
        ],

        example: item.example,

        steps: [
          "Read the explanation and learning objectives.",
          "Open the Python IDE.",
          "Connect to the virtual robot.",
          "Create and run the example program.",
          "Observe the simulator and output panel.",
          "Complete the practical exercise.",
          "Answer the knowledge-check question.",
        ],

        mistakes: [
          ...item.mistakes,
          "Check capitalization, parentheses and indentation.",
        ],

        summary: item.quiz.explanation,
      })),
    };
  }

  // ==========================================
  // COURSE 1: INTRODUCTION TO PLUGCODE
  // ==========================================

  const introduction = course(
    "introduction",
    "Introduction to PLUGCode",
    "Getting started",
    "Beginner",
    "Discover virtual robotics and create your first programs.",

    [
      lesson(
        "intro-1",
        "Welcome to PLUGCode",
        "PLUGCode is a virtual robotics programming environment. You can write programs, execute commands and observe a simulated robot without requiring physical robotics equipment. Your first program will communicate with the output panel using Serial.",
        [
          "Understand the purpose of PLUGCode.",
          "Recognize the relationship between code and robot behavior.",
          "Use Serial to display a message.",
        ],
        `Serial("Welcome to PLUGCode!")`,
        "Change the message to introduce yourself.",
        "Which command displays a message in the output panel?",
        ["Motor(1)", 'Serial("Hello")', "LED(2)"],
        1,
        "Serial sends information to the output panel, allowing a program to communicate with its programmer.",
        [
          "Text messages must be enclosed in quotation marks.",
          "Serial is case-sensitive.",
        ],
      ),

      lesson(
        "intro-2",
        "Understanding virtual robotics",
        "A robot receives instructions from a program and performs actions using its components. PLUGCode simulates these components so you can observe their behavior. A virtual motor responds to commands that control its speed and movement.",
        [
          "Understand how software controls a robot.",
          "Create a motor object.",
          "Start and stop a virtual motor.",
        ],
        `motor = Motor(1)

motor.spin(30)
wait(1)
motor.stop()`,
        "Change the motor speed to 60 and run it for two seconds.",
        "Which method stops the motor?",
        ["spin()", "on()", "stop()"],
        2,
        "The stop() method sets the motor's speed to zero.",
        [
          "Do not confuse spin() with stop().",
          "Keep motor speeds within the supported range.",
        ],
      ),

      lesson(
        "intro-3",
        "Exploring the programming environment",
        "The PLUGCode editor contains a programming area, simulator, output panel and execution controls. The editor is where you create instructions. The simulator displays motor and LED behavior, while the output panel displays messages and errors.",
        [
          "Identify the programming editor.",
          "Observe component behavior in the simulator.",
          "Understand the purpose of the output panel.",
        ],
        `Serial("Turning LED on")

led = LED(2)
led.on()

wait(1)

led.off()
Serial("Finished")`,
        "Observe the LED in the simulator and identify both Serial messages.",
        "Where can you observe the virtual LED?",
        ["The simulator", "The file menu", "The metadata editor"],
        0,
        "The simulator visually represents the behavior of virtual robot components.",
      ),

      lesson(
        "intro-4",
        "Creating your first program",
        "A complete robotics program contains a sequence of instructions that work together. Commands are executed in order. By combining movement, lighting, delays and output messages, you can create predictable robot behavior.",
        [
          "Combine multiple robotics commands.",
          "Understand sequential execution.",
          "Finish a program with components stopped.",
        ],
        `motor = Motor(1)
led = LED(2)

Serial("Starting")

motor.spin(40)
led.on()

wait(2)

motor.stop()
led.off()

Serial("Finished")`,
        "Make the program run for three seconds at 70 percent motor speed.",
        "Why is wait() placed before motor.stop()?",
        [
          "To allow the motor to run for a duration",
          "To create another motor",
          "To delete the program",
        ],
        0,
        "The wait command delays subsequent instructions, allowing the motor to remain active for the requested duration.",
      ),
    ],
  );

  // ==========================================
  // COURSE 2: ROBOTICS WITH PYTHON
  // ==========================================

  const python = course(
    "robotics-python",
    "Robotics with Python",
    "Text programming",
    "Beginner to Intermediate",
    "Learn Python programming and control virtual robotics components.",

    [
      lesson(
        "python-1",
        "Introduction to Python",
        "Python programs use readable instructions, expressions and function calls. PLUGCode provides robotics commands for controlling simulated motors and LEDs.",
        [
          "Understand text-based programming.",
          "Recognize function calls.",
          "Use the PLUG runtime.",
        ],
        `Serial("Python is running")
Serial("Starting robotics")`,
        "Display three different messages.",
        "Which module provides PLUGCode robotics commands?",
        ["random", "plug", "html"],
        1,
        "The plug module provides the robotics programming interfaces.",
      ),

      lesson(
        "python-2",
        "Python syntax and indentation",
        "Python uses indentation to identify statements belonging to loops, functions and conditions. Incorrect indentation can change program behavior or cause an execution error.",
        [
          "Understand indentation.",
          "Recognize a Python code block.",
          "Use a simple for loop.",
        ],
        `for index in range(3):
    Serial(str(index))

Serial("Finished")`,
        "Modify the loop to display numbers from zero to four.",
        "How does Python identify statements inside a loop?",
        ["Curly braces", "Indentation", "HTML tags"],
        1,
        "Python uses indentation to define the body of a code block.",
        ["Use consistent indentation, preferably four spaces."],
      ),

      lesson(
        "python-3",
        "Serial output",
        "Serial allows a program to display information while it runs. Output messages are particularly useful for observing values, identifying execution stages and diagnosing problems.",
        [
          "Display strings.",
          "Convert numbers to strings.",
          "Report execution stages.",
        ],
        `speed = 50

Serial("System started")
Serial("Speed: " + str(speed))

wait(1)

Serial("Finished")`,
        "Create a variable named duration and display it using Serial.",
        "What does str() do?",
        ["Converts a value to text", "Stops a motor", "Creates a loop"],
        0,
        "The str() function converts a value into its string representation.",
      ),

      lesson(
        "python-4",
        "Variables and data types",
        "Variables associate names with values. Python supports integers, floating-point numbers, strings and booleans. Choosing an appropriate data type makes calculations and decisions easier.",
        [
          "Assign values to variables.",
          "Recognize common data types.",
          "Reuse variables in motor commands.",
        ],
        `speed = 50
duration = 2
message = "Running"
active = True

motor = Motor(1)

Serial(message)

motor.spin(speed)
wait(duration)
motor.stop()`,
        "Change the speed and duration variables without changing the motor instructions.",
        "What data type is True?",
        ["String", "Integer", "Boolean"],
        2,
        "True and False are Boolean values.",
      ),

      lesson(
        "python-5",
        "Motor programming",
        "A motor object represents a virtual motor connected to a numbered port. The spin method sets its commanded speed, while stop ends movement.",
        [
          "Create a motor object.",
          "Set a motor speed.",
          "Stop the motor after a delay.",
        ],
        `motor = Motor(1)

motor.spin(60)
wait(2)
motor.stop()`,
        "Run the motor at speed 25 for one second, then at speed 75 for another second.",
        "Which method changes the motor speed?",
        ["stop()", "spin()", "run()"],
        1,
        "The spin() method applies the requested motor speed.",
      ),

      lesson(
        "python-6",
        "LED programming",
        "An LED provides visual output. It can represent whether a robot is running, waiting or finished. You can control an LED independently of a motor when they use different ports.",
        [
          "Create an LED object.",
          "Enable and disable the LED.",
          "Create a timed visual signal.",
        ],
        `led = LED(2)

led.on()
wait(1)
led.off()`,
        "Create two LED flashes separated by a one-second delay.",
        "Which method disables the LED?",
        ["off()", "stop()", "spin()"],
        0,
        "The off() method switches the LED off.",
      ),

      lesson(
        "python-7",
        "Timing and delays",
        "Timing controls when instructions execute. The wait function pauses execution for a duration expressed in seconds. Fractional values allow shorter delays.",
        [
          "Use delays in seconds.",
          "Use fractional durations.",
          "Predict timed output.",
        ],
        `led = LED(2)

led.on()
wait(0.5)
led.off()

wait(1)

led.on()
wait(2)
led.off()`,
        "Create a short flash followed by a long flash.",
        "How long is wait(0.5)?",
        ["Half a second", "Five seconds", "Fifty seconds"],
        0,
        "The value 0.5 represents half a second.",
      ),

      lesson(
        "python-8",
        "Loops",
        "A for loop repeats instructions for each value in a sequence. The range function generates a sequence of integers, making it convenient for repeating robotics actions.",
        ["Use range().", "Create a for loop.", "Repeat component actions."],
        `led = LED(2)

for count in range(3):
    Serial("Flash " + str(count + 1))

    led.on()
    wait(0.5)

    led.off()
    wait(0.5)`,
        "Make the LED flash six times.",
        "How many iterations does range(3) produce?",
        ["2", "3", "4"],
        1,
        "range(3) generates the values 0, 1 and 2.",
      ),

      lesson(
        "python-9",
        "Conditional statements",
        "Conditional statements allow a program to choose between different actions. Python uses if, elif and else to execute instructions according to evaluated conditions.",
        [
          "Evaluate a comparison.",
          "Use if and else.",
          "Choose between motor speeds.",
        ],
        `speed = 60
motor = Motor(1)

if speed > 50:
    Serial("High speed")
else:
    Serial("Low speed")

motor.spin(speed)
wait(1)
motor.stop()`,
        "Add another condition that identifies a speed of zero.",
        "When does the else branch execute?",
        [
          "When the preceding condition is false",
          "Before the if statement",
          "Only when the program crashes",
        ],
        0,
        "An else branch executes when the preceding applicable conditions are false.",
      ),

      lesson(
        "python-10",
        "Functions and reusable code",
        "Functions group instructions into reusable operations. Parameters allow the same function to work with different values. Functions reduce repeated code and improve organization.",
        [
          "Define a function.",
          "Use a function parameter.",
          "Call a function multiple times.",
        ],
        `led = LED(2)

def blink(duration):
    led.on()
    wait(duration)
    led.off()
    wait(duration)

blink(0.5)
blink(1)
blink(0.25)`,
        "Create a function that performs a timed motor movement.",
        "Which keyword defines a Python function?",
        ["function", "def", "create"],
        1,
        "Python uses the def keyword to define a function.",
      ),
    ],
  );

  // ==========================================
  // COURSE 3: MOTORS AND LEDS
  // ==========================================

  const motorsAndLeds = course(
    "motors-leds",
    "Motors and LEDs",
    "Hardware output",
    "Intermediate",
    "Develop precise control over virtual motors and lighting.",

    [
      lesson(
        "motors-leds-1",
        "Understanding virtual motors",
        "Motor ports identify individual virtual components. Each port must be assigned consistently. A port assigned to a motor should not also be assigned to an LED during the same execution.",
        [
          "Understand component ports.",
          "Control two motor objects.",
          "Avoid conflicting port assignments.",
        ],
        `motor1 = Motor(1)
motor2 = Motor(2)

motor1.spin(40)
motor2.spin(40)

wait(1)

motor1.stop()
motor2.stop()`,
        "Run motor 1 at speed 30 and motor 2 at speed 60.",
        "Can the same port be assigned to both a motor and an LED?",
        ["Yes", "No", "Only during a wait"],
        1,
        "A component port must have a consistent component assignment during execution.",
      ),

      lesson(
        "motors-leds-2",
        "Motor direction and speed",
        "Positive and negative motor speeds represent opposite rotation directions. A speed of zero represents a stopped motor. Direction and speed can be changed while a program runs.",
        [
          "Understand signed motor speeds.",
          "Reverse a motor.",
          "Stop between movements.",
        ],
        `motor = Motor(1)

motor.spin(60)
wait(1)

motor.stop()
wait(0.5)

motor.spin(-60)
wait(1)

motor.stop()`,
        "Compare speeds of 30, -30, 80 and -80.",
        "What does a negative motor speed represent?",
        [
          "Opposite rotation direction",
          "An LED command",
          "A programming error",
        ],
        0,
        "Negative speeds command rotation in the opposite direction.",
      ),

      lesson(
        "motors-leds-3",
        "Coordinating motor actions",
        "Multiple motors can receive different instructions within the same program. Coordinating their speeds and timing allows you to create synchronized or opposing movements.",
        [
          "Control multiple motors.",
          "Coordinate motor timing.",
          "Stop all active motors.",
        ],
        `motor1 = Motor(1)
motor2 = Motor(2)

motor1.spin(50)
motor2.spin(50)

wait(1)

motor1.spin(-50)
motor2.spin(50)

wait(1)

motor1.stop()
motor2.stop()`,
        "Create a sequence containing synchronized and opposite motor directions.",
        "Why should both motors be stopped at the end?",
        [
          "To establish a predictable final state",
          "To change their port numbers",
          "To remove Python variables",
        ],
        0,
        "Stopping all active motors ensures the program finishes with predictable component states.",
      ),

      lesson(
        "motors-leds-4",
        "Understanding LED controls",
        "LEDs provide binary visual output: enabled or disabled. A program can use lighting to communicate important stages without relying exclusively on text output.",
        [
          "Understand binary output.",
          "Create visual status signals.",
          "Combine lighting with Serial messages.",
        ],
        `led = LED(2)

Serial("Active")
led.on()

wait(2)

Serial("Inactive")
led.off()`,
        "Create a visual signal that indicates the beginning and end of a task.",
        "Which states can a basic LED represent?",
        ["On and off", "Forward and reverse", "Fast and slow"],
        0,
        "A basic LED represents two output states: on and off.",
      ),

      lesson(
        "motors-leds-5",
        "Creating lighting sequences",
        "A lighting sequence consists of multiple LED states separated by delays. Different timing patterns can communicate different conditions, such as normal operation or a warning.",
        [
          "Create repeated light patterns.",
          "Control flash duration.",
          "Design recognizable visual signals.",
        ],
        `led = LED(2)

for count in range(3):
    led.on()
    wait(0.2)
    led.off()
    wait(0.2)

wait(1)

led.on()
wait(2)
led.off()`,
        "Create a pattern containing two short flashes and one long flash.",
        "What separates individual flashes?",
        ["An off state and a delay", "A motor port", "A metadata field"],
        0,
        "An off state followed by a delay makes individual flashes visually distinguishable.",
      ),

      lesson(
        "motors-leds-6",
        "Combining motors and LEDs",
        "A motor and LED can work together to communicate robot activity. Assign each component a different port and coordinate their instructions so the light reflects the motor's operating state.",
        [
          "Assign separate component ports.",
          "Synchronize motor and LED behavior.",
          "Create a complete cleanup sequence.",
        ],
        `motor = Motor(1)
led = LED(2)

led.on()
motor.spin(50)

wait(2)

motor.stop()
led.off()

Serial("Operation complete")`,
        "Make the LED flash twice after the motor stops.",
        "Why must the motor and LED use separate ports?",
        [
          "To avoid conflicting component assignments",
          "To increase Python execution speed",
          "To change the LED color",
        ],
        0,
        "Separate ports prevent conflicting component assignments.",
      ),
    ],
  );

  // ==========================================
  // COURSE 4: ADVANCED ROBOTICS
  // ==========================================

  const advanced = course(
    "advanced",
    "Advanced Robotics",
    "Engineering",
    "Advanced",
    "Develop organized, reusable and predictable robotics algorithms.",

    [
      lesson(
        "advanced-1",
        "Designing robot algorithms",
        "An algorithm is an ordered set of instructions designed to solve a problem. Before writing a robotics program, identify its inputs, required actions, timing and final component states.",
        [
          "Describe robot behavior before coding.",
          "Divide a task into smaller operations.",
          "Implement a timed movement algorithm.",
        ],
        `motor = Motor(1)

def move(speed, duration):
    motor.spin(speed)
    wait(duration)
    motor.stop()

move(40, 1)
wait(0.5)
move(-40, 1)`,
        "Design a movement algorithm containing three different speeds.",
        "What should you define before implementing an algorithm?",
        [
          "Its required behavior",
          "Its filename extension",
          "Its achievement icon",
        ],
        0,
        "Defining required behavior helps establish the instructions and conditions needed to solve the problem.",
      ),

      lesson(
        "advanced-2",
        "Combining conditions and loops",
        "Loops repeat a sequence of instructions, while conditions select which actions run. Use both together to create a timed pattern in the simulator.",
        [
          "Combine repeated execution with decisions.",
          "Use a remainder condition to alternate outputs.",
          "Return components to a predictable final state.",
        ],
        `led = LED(2)

for count in range(6):
    if count % 2 == 0:
        led.on()
    else:
        led.off()

    wait(0.3)

led.off()`,
        "Change the loop so the LED alternates for eight steps.",
        "What does count % 2 == 0 select?",
        [
          "Even count values",
          "Every two seconds",
          "Motor port 2",
        ],
        0,
        "The remainder is zero for even values, so the condition selects every other iteration.",
      ),

      lesson(
        "advanced-3",
        "Organizing reusable functions",
        "Reusable functions reduce duplication by grouping related instructions into named operations. A cleanup function is particularly useful when several components must return to their inactive states.",
        [
          "Organize related operations.",
          "Reuse cleanup instructions.",
          "Reduce duplicated code.",
        ],
        `motor = Motor(1)
led = LED(2)

def start_operation(speed):
    motor.spin(speed)
    led.on()

def stop_all():
    motor.stop()
    led.off()

start_operation(40)
wait(1)
stop_all()

wait(0.5)

start_operation(70)
wait(1)
stop_all()`,
        "Create another function that reverses the motor and activates the LED.",
        "Why is stop_all() useful?",
        [
          "It centralizes cleanup operations",
          "It executes automatically without being called",
          "It creates new hardware",
        ],
        0,
        "A shared cleanup function makes it easier to apply the same final state in multiple places.",
      ),

      lesson(
        "advanced-4",
        "Understanding program state",
        "Program state describes information that changes as a program runs. A Boolean variable can track whether an output should be active and help keep its behavior predictable.",
        [
          "Represent behavior using Boolean state.",
          "Update state during a sequence.",
          "Set an output from the current state.",
        ],
        `led = LED(2)

active = False

for count in range(4):
    active = not active

    if active:
        led.on()
    else:
        led.off()

    wait(0.5)

led.off()`,
        "Change the sequence so the LED finishes in the off state.",
        "What does active represent?",
        ["The current program state", "A component port", "A Python import"],
        0,
        "The active variable records whether the LED should currently be on.",
      ),

      lesson(
        "advanced-5",
        "Coordinating multiple robot components",
        "Component coordination requires consistent port assignments, predictable execution order and shared timing. A motor and LED can cooperate to represent movement and operational status.",
        [
          "Coordinate independent components.",
          "Design shared execution timing.",
          "Maintain consistent port assignments.",
        ],
        `motor = Motor(1)
led = LED(2)

for speed in [30, 60, 90]:
    Serial("Speed: " + str(speed))

    motor.spin(speed)
    led.on()

    wait(1)

    motor.stop()
    led.off()

    wait(0.5)

Serial("Sequence complete")`,
        "Create a coordinated sequence containing forward and reverse movement.",
        "What prevents component assignment conflicts?",
        [
          "Using separate ports",
          "Removing all delays",
          "Increasing motor speed",
        ],
        0,
        "Separate component ports prevent conflicting hardware assignments.",
      ),

      lesson(
        "advanced-6",
        "Debugging with PLUGCode Explainer",
        "Debugging is the process of identifying and correcting problems in a program. PLUGCode Explainer provides guidance for supported execution errors. Read the error information, identify the relevant instruction and make one correction at a time.",
        [
          "Identify programming errors.",
          "Use the output panel and Explainer.",
          "Test corrections systematically.",
        ],
        `motor = Motor(1)

Serial("Testing motor")

motor.spin(50)
wait(1)
motor.stop()

Serial("Test complete")`,
        "Temporarily change motor.spin(50) to motor.spinn(50). Run the program, inspect the error, and restore the correct method.",
        "What should you do first when a program reports an error?",
        [
          "Read the error information",
          "Delete the entire project",
          "Change every variable",
        ],
        0,
        "Reading the error information helps identify the cause before making unnecessary changes.",
      ),

      lesson(
        "advanced-7",
        "Developing an automated robot",
        "An automated program performs a planned sequence without requiring continuous manual input. Automation combines instructions, timing and feedback to achieve predictable behavior.",
        [
          "Design automated sequences.",
          "Reuse timed movement functions.",
          "Provide operational feedback.",
        ],
        `motor = Motor(1)
led = LED(2)

def operation(speed, duration):
    led.on()
    motor.spin(speed)

    wait(duration)

    motor.stop()
    led.off()

    wait(0.5)

Serial("Automation starting")

operation(40, 1)
operation(-40, 1)
operation(70, 2)

Serial("Automation complete")`,
        "Extend the automated sequence with two additional movement stages.",
        "What makes this program automated?",
        [
          "It performs a planned sequence independently",
          "It requires every button to be held",
          "It only displays text",
        ],
        0,
        "An automated program executes its planned instructions without continuous manual control.",
      ),

      lesson(
        "advanced-8",
        "Final robotics engineering project",
        "Bring together clear behavior, reusable functions, timed movement and component coordination in a complete robotics program.",
        [
          "Apply multiple programming concepts.",
          "Organize a complete robotics project.",
          "Test normal operation and final component states.",
        ],
        `motor = Motor(1)
led = LED(2)

def stop_all():
    motor.stop()
    led.off()

def operate(speed, duration):
    motor.spin(speed)
    led.on()
    wait(duration)
    stop_all()

Serial("Project starting")

operate(60, 1)
operate(-60, 1)

stop_all()
Serial("Project complete")`,
        "Add a third movement stage at a different speed and make sure all components finish in a safe state.",
        "What makes a complete robotics project reliable?",
        [
          "Predictable behavior, testing and cleanup",
          "Using as many commands as possible",
          "Avoiding all functions",
        ],
        0,
        "Reliable robotics programs have defined behavior, organized instructions, useful feedback and predictable final states.",
      ),
    ],
  );

  // ==========================================
  // EXPORT CURRICULUM
  // ==========================================

  window.PLUGCourses = [
    introduction,
    python,
    motorsAndLeds,
    advanced,
  ];

  // ==========================================
  // CURRICULUM DIAGNOSTICS
  // ==========================================

  const lessonIds = new Set();

  let lessonCount = 0;

  for (const currentCourse of window.PLUGCourses) {
    for (const currentLesson of currentCourse.lessons) {
      lessonCount++;

      if (lessonIds.has(currentLesson.id)) {
        console.error(
          "[PLUGCode::Curriculum] ERR_DUPLICATE_LESSON_ID:",
          currentLesson.id,
        );
      }

      lessonIds.add(currentLesson.id);

      if (!currentLesson.quiz.options.includes(currentLesson.quiz.answer)) {
        console.error(
          "[PLUGCode::Curriculum] ERR_INVALID_QUIZ_REFERENCE:",
          currentLesson.id,
        );
      }

      if (!currentLesson.example.trim()) {
        console.error(
          "[PLUGCode::Curriculum] ERR_EMPTY_PROGRAM_EXAMPLE:",
          currentLesson.id,
        );
      }
    }
  }

  console.info(
    `[PLUGCode::Curriculum] Loaded ${window.PLUGCourses.length} courses and ${lessonCount} lessons.`,
  );
})();
