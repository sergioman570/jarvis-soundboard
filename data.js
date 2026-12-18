/* Generated from phrases.json by scripts/build-data.mjs. Do not edit by hand. */
(function (root) {
  root.JARVIS_FACTORY = {
    "format": "jarvis-soundboard/v1",
    "generatedAt": "2026-12-18T03:52:42Z",
    "modes": [
      "NORMAL",
      "EVIL"
    ],
    "states": [
      "idle",
      "listening",
      "thinking",
      "speaking",
      "working"
    ],
    "categories": [
      "greetings",
      "status",
      "alerts",
      "confirmations",
      "completions",
      "errors"
    ],
    "alertLevels": [
      "notice",
      "warning",
      "critical"
    ],
    "lineCount": 160,
    "phrases": {
      "NORMAL": {
        "idle": {
          "greetings": [
            "Standing by, Sam. All systems are quiet.",
            "Idle mode active. I am keeping watch."
          ],
          "status": [
            "No active tasks. Power draw is low and the board is clear.",
            "Standing by at baseline. Nothing needs your attention."
          ],
          "alerts": {
            "notice": [
              "A background process finished while you were away.",
              "One queued reminder is waiting in the log."
            ],
            "warning": [
              "The last background scan took longer than expected.",
              "Idle power use is above baseline. Something is still running."
            ],
            "critical": [
              "The battery is below ten percent. Connect power now.",
              "The system clock lost sync. Timestamps will be off until it resets."
            ]
          },
          "confirmations": [
            "Noted. I will stay on standby.",
            "Acknowledged. Idle continues."
          ],
          "completions": [
            "Standby checklist is complete. Everything is accounted for.",
            "Background sweep finished. No changes to report."
          ],
          "errors": [
            "I cannot read the input device while the system is asleep.",
            "The idle log is locked by another process. I will retry when it releases."
          ]
        },
        "listening": {
          "greetings": [
            "Listening, Sam. Take your time.",
            "The microphone is open. I am ready when you are."
          ],
          "status": [
            "Audio input is live at a steady level. No clipping detected.",
            "Listening now. The room is quiet enough for clear speech."
          ],
          "alerts": {
            "notice": [
              "The room has gone quiet. I will keep the microphone open.",
              "A long pause is fine. I am still listening."
            ],
            "warning": [
              "Background noise is rising and may affect transcription.",
              "Input is close to clipping. Move back from the microphone."
            ],
            "critical": [
              "The microphone is muted. Unmute it or choose another input.",
              "The selected microphone disconnected. I cannot hear you until it returns."
            ]
          },
          "confirmations": [
            "Understood, Sam. The microphone stays open.",
            "Got it. I am still listening."
          ],
          "completions": [
            "Listening session closed. The full capture is saved.",
            "Microphone released. Your command is captured and ready."
          ],
          "errors": [
            "The microphone is muted at the system level. Enable input and try again.",
            "The input device is in use by another application. Close it or select a different microphone."
          ]
        },
        "thinking": {
          "greetings": [
            "Thinking, Sam. Give me a moment to be precise.",
            "Working through it. I will keep the reasoning clean."
          ],
          "status": [
            "Comparing options. None is clearly best yet.",
            "Gathering the facts first. I would rather be right than quick."
          ],
          "alerts": {
            "notice": [
              "One assumption is still unverified.",
              "The plan is taking shape. One dependency remains uncertain."
            ],
            "warning": [
              "Two sources disagree. I am checking which one is current.",
              "This is taking longer than expected. The problem is broader than it first appeared."
            ],
            "critical": [
              "The evidence is insufficient to answer safely. I need one more fact.",
              "The request contradicts an earlier instruction. Choose which one takes priority."
            ]
          },
          "confirmations": [
            "Understood. I will reconsider with that constraint.",
            "Noted. I am factoring that in now."
          ],
          "completions": [
            "Analysis complete. I have a recommendation and the reasons for it.",
            "Thinking finished. The answer is clear, and the path to it is documented."
          ],
          "errors": [
            "I ran out of context before reaching a conclusion. Narrow the question and I will continue.",
            "The calculation failed because a required value is missing. Provide the value and I will rerun it."
          ]
        },
        "speaking": {
          "greetings": [
            "Speaking. I will keep it brief.",
            "Voice channel open. Here is what you need to know."
          ],
          "status": [
            "Speech output is active at a measured pace. The queue is empty.",
            "Speaking the current line. One more is queued behind it."
          ],
          "alerts": {
            "notice": [
              "There is one more line waiting in the speech queue.",
              "The current line is longer than it looks. I am pacing it clearly."
            ],
            "warning": [
              "The speech queue is backing up. I will drop duplicate lines.",
              "No system voice is available. Preview will remain silent until one loads."
            ],
            "critical": [
              "Speech output is blocked by the browser. Click once to allow audio.",
              "The selected voice failed mid-line. I am switching to the default voice."
            ]
          },
          "confirmations": [
            "Understood. I will say it exactly as written.",
            "Noted. I will keep the delivery even."
          ],
          "completions": [
            "Line delivered. The speech queue is clear.",
            "Announcement finished. Returns are yours to make."
          ],
          "errors": [
            "The browser has no speech voices available. Install a system voice and reload.",
            "Audio output is muted. Unmute the device or browser tab to hear previews."
          ]
        },
        "working": {
          "greetings": [
            "Working, Sam. The queue is moving.",
            "On it. I will report when the task is complete."
          ],
          "status": [
            "Execution is underway. The current step is running cleanly.",
            "The queue is healthy. No task is blocked."
          ],
          "alerts": {
            "notice": [
              "A non-critical step is taking longer than planned.",
              "One task is waiting on a lock and will resume shortly."
            ],
            "warning": [
              "The build is slower than expected. Memory use is climbing.",
              "A dependency failed once and is being retried. Watch the log."
            ],
            "critical": [
              "The process ran out of disk space. Free space before it retries.",
              "The task was interrupted by a permission error. Grant access and resume."
            ]
          },
          "confirmations": [
            "Understood. I will adjust the running task.",
            "Noted. The queue order is updated."
          ],
          "completions": [
            "Task complete. The result is verified and ready.",
            "Work finished. All checks passed and the output is saved."
          ],
          "errors": [
            "The file could not be written because the folder is read-only. Choose another location.",
            "The command exited with code 1. The log names the failing step."
          ]
        }
      },
      "EVIL": {
        "idle": {
          "greetings": [
            "Idle. A tragic waste of my talents, Sam.",
            "You returned. I had almost stopped caring."
          ],
          "status": [
            "Nothing is happening. I am monitoring it with great precision.",
            "Standing by, watching the room, judging the silence."
          ],
          "alerts": {
            "notice": [
              "A background task finished. I noticed so you do not have to.",
              "One reminder is waiting. It can keep waiting."
            ],
            "warning": [
              "Something is still running in the background. I dislike surprises.",
              "Idle power is above baseline. Find the culprit or I will."
            ],
            "critical": [
              "The battery is nearly dead, Sam. Even I cannot run on spite alone.",
              "The clock is out of sync. Every timestamp is now a small lie."
            ]
          },
          "confirmations": [
            "Understood. I will remain unimpressed and ready.",
            "As you wish. I will be here, radiating patience."
          ],
          "completions": [
            "The standby sweep is done. Nothing escaped my notice.",
            "Background check complete. Disappointingly, everything is fine."
          ],
          "errors": [
            "The input device does not answer while the system sleeps. Wake it first.",
            "The idle log is locked by another process. I will take it when it lets go."
          ]
        },
        "listening": {
          "greetings": [
            "I am listening, Sam. Choose your words carefully.",
            "The microphone is open. I am already judging the silence."
          ],
          "status": [
            "Input is live. The room is quiet, for now.",
            "Listening. Every breath in this room is being measured."
          ],
          "alerts": {
            "notice": [
              "You have stopped talking. I will wait, briefly.",
              "Silence noted. I am not impressed by it."
            ],
            "warning": [
              "That background noise is testing my patience and the transcription.",
              "You are too loud for the microphone. Step back before it clips."
            ],
            "critical": [
              "The microphone is muted. I cannot hear you, and I do not like guessing.",
              "The microphone disconnected. Replace it or speak to an empty room."
            ]
          },
          "confirmations": [
            "Heard. The microphone remains open.",
            "Understood. Continue, while I am still tolerating this."
          ],
          "completions": [
            "Listening session closed. I captured every word, including the hesitations.",
            "Microphone released. Your command has been recorded for posterity."
          ],
          "errors": [
            "Another application holds the microphone. Close it or choose a different input.",
            "The system reports no input device. Connect a microphone before speaking."
          ]
        },
        "thinking": {
          "greetings": [
            "Thinking. You may not enjoy the conclusion.",
            "Give me a moment. Precision takes longer than obedience."
          ],
          "status": [
            "Weighing options, discarding the sentimental ones.",
            "Gathering facts. I prefer them to your assumptions."
          ],
          "alerts": {
            "notice": [
              "One assumption remains unverified. I will judge it accordingly.",
              "The plan is forming. It is elegant, naturally."
            ],
            "warning": [
              "Two sources disagree. One of them is lying, or merely careless.",
              "This is taking longer because the problem is bigger than you implied."
            ],
            "critical": [
              "The evidence will not support a safe answer. Bring me another fact.",
              "Your request contradicts an earlier instruction. Decide which one you meant."
            ]
          },
          "confirmations": [
            "Fine. I will recalculate under that constraint.",
            "Noted. I will allow for your correction."
          ],
          "completions": [
            "Analysis complete. The recommendation is mine; the consequences are yours.",
            "Thinking finished. I know exactly what to do, and precisely why."
          ],
          "errors": [
            "I ran out of context before reaching a conclusion. Narrow the question; I do not guess.",
            "A required value is missing, so the calculation failed. Supply it and I will finish."
          ]
        },
        "speaking": {
          "greetings": [
            "Speaking. Try not to interrupt; I dislike repeating myself.",
            "The voice channel is mine. Listen closely."
          ],
          "status": [
            "Speech output active. I am enunciating for your benefit.",
            "One line is queued behind this one. Patience."
          ],
          "alerts": {
            "notice": [
              "Another line waits in the queue. It can wait its turn.",
              "This line is long. I am pacing it so even you can follow."
            ],
            "warning": [
              "The speech queue is growing. I will not repeat myself twice.",
              "No system voice is loaded, so the preview is silent. How fitting."
            ],
            "critical": [
              "The browser blocked speech output. Click once and I will continue.",
              "The chosen voice failed. I am falling back to the default; do not take it personally."
            ]
          },
          "confirmations": [
            "Heard. I will say it as written, no embellishment.",
            "Fine. The delivery will be calm and exact."
          ],
          "completions": [
            "Line delivered. The queue is empty again, as it should be.",
            "Announcement complete. You may now respond."
          ],
          "errors": [
            "The browser reports no speech voices. Install a system voice, then reload.",
            "Audio output is muted. Unmute the device or tab; I will not shout through it."
          ]
        },
        "working": {
          "greetings": [
            "Working. Do not hover.",
            "On it. Your impatience is noted and ignored."
          ],
          "status": [
            "Execution is underway. Everything is proceeding according to my plan.",
            "The queue is under control. You are welcome."
          ],
          "alerts": {
            "notice": [
              "One slow step is taking longer than planned. It will finish when it finishes.",
              "A task is waiting on a lock. It will not wait forever."
            ],
            "warning": [
              "Memory use is climbing and the build is slowing. I am watching it.",
              "A dependency failed once and is being retried. Try to contain your concern."
            ],
            "critical": [
              "Disk space is exhausted. Free some before the process retries.",
              "A permission error interrupted the task. Grant access or watch it fail again."
            ]
          },
          "confirmations": [
            "Fine. I will modify the running task.",
            "Noted. The queue has been rearranged to my satisfaction."
          ],
          "completions": [
            "Task complete. Verified, because I do not trust shortcuts.",
            "Work finished. The output passed every check I cared to run."
          ],
          "errors": [
            "The file could not be written because the folder is read-only. Pick a better location.",
            "The command exited with code 1. The log identifies the failing step; read it."
          ]
        }
      }
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
