import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// AI Coach Analysis endpoint using Gemini 3.5 Flash
app.post("/api/ai-coach", async (req, res) => {
  const { garminData, workouts, userMessage, userProfile, muscleFatigue } = req.body;

  try {
    const prompt = `
      You are an elite, dual-domain Exercise Physiologist and Athletic Trainer specializing in combining strength training metrics (progressive overload, muscular fatigue) with cardio telemetry and recovery metrics from Garmin (HRV, Sleep, Resting Heart Rate, Steps, Training Load).
      
      Analyze the following user data to provide an extremely detailed, high-fidelity physiological consultation. Your goal is to guide their training for today to maximize adaptation, avoid overtraining, and suggest progressive overload modifications.

      USER PROFILE:
      - Weight: ${userProfile?.weight || 75} kg
      - Height: ${userProfile?.height || 175} cm
      
      GARMIN RECOVERY TELEMETRY (TODAY/RECENT):
      ${JSON.stringify(garminData, null, 2)}
      
      MUSCLE GROUP FATIGUE ESTIMATE (Computed based on Hevy workout dates):
      ${JSON.stringify(muscleFatigue, null, 2)}
      
      RECENT HEVY WORKOUT HISTORIES:
      ${JSON.stringify(workouts?.slice(0, 5), null, 2)}

      USER'S CUSTOM MESSAGE OR QUESTION FOR TODAY:
      "${userMessage || "Give me my daily training and recovery blueprint."}"

      Please generate a response strictly conforming to the requested JSON schema.
      Your advice should be realistic, scientifically grounded (e.g. referencing supercompensation, glycogen depletion, neural fatigue, or parasympathetic vs sympathetic states if relevant based on their HRV/Sleep), and direct.
    `;

    let response;
    let lastError: any = null;
    const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite"];

    for (const modelName of modelsToTry) {
      let attempts = 0;
      const maxAttempts = 2;
      while (attempts < maxAttempts) {
        try {
          console.log(`Attempting generateContent with model: ${modelName} (Attempt ${attempts + 1}/${maxAttempts})`);
          response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              systemInstruction: `
                You are the ultimate Centralised Fitness Hub AI Coach.
                You deliver highly technical, direct, and actionable training insights that blend Garmin metrics with Hevy strength tracking.
                Do not speak in vague generalities. Give specific weight, rep, set, and exercise suggestions.
                For example: "Since you did 100kg Bench for 8 reps, and your sleep quality was 92% with a 75ms HRV, you are in a high-readiness state. We recommend aiming for 102.5kg for 6-8 reps on your first working set today."
              `,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  readinessScore: {
                    type: Type.INTEGER,
                    description: "A calculated readiness score from 0 to 100 based on sleep quality, HRV, recovery hours, steps, and muscle fatigue."
                  },
                  readinessTitle: {
                    type: Type.STRING,
                    description: "A short, catchy title representing their readiness (e.g., 'Fully Primed', 'High CNS Fatigue', 'Active Recovery Recommended')."
                  },
                  readinessExplanation: {
                    type: Type.STRING,
                    description: "A paragraph (3-4 sentences) explaining the biological and training-based reasons for their readiness score, drawing directly from their Garmin telemetry (sleep, HRV) and Hevy logs."
                  },
                  insights: {
                    type: Type.ARRAY,
                    description: "3 specific actionable insights across recovery, strength, cardio, or sleep categories.",
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        category: {
                          type: Type.STRING,
                          description: "Must be 'recovery', 'strength', 'cardio', or 'sleep'."
                        },
                        title: {
                          type: Type.STRING,
                          description: "A clear, concise insight title."
                        },
                        description: {
                          type: Type.STRING,
                          description: "The description of the insight, explaining what to change or monitor."
                        },
                        impact: {
                          type: Type.STRING,
                          description: "Must be 'positive', 'negative', or 'neutral'."
                        }
                      },
                      required: ["category", "title", "description", "impact"]
                    }
                  },
                  recommendedWorkout: {
                    type: Type.OBJECT,
                    description: "The ideal workout or activity recommended for the user today based on their readiness state.",
                    properties: {
                      title: {
                        type: Type.STRING,
                        description: "E.g., 'Lower Body Hypertrophy', 'Steady State Zone 2 Run', 'Active Recovery Mobility'."
                      },
                      reason: {
                        type: Type.STRING,
                        description: "A brief explanation of why this specific session fits their current recovery profiles."
                      },
                      suggestedExercises: {
                        type: Type.ARRAY,
                        description: "A list of 3-4 exercises suggested for the recommended workout.",
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            exerciseName: {
                              type: Type.STRING
                            },
                            sets: {
                              type: Type.INTEGER
                            },
                            reps: {
                              type: Type.STRING,
                              description: "E.g., '8-10', '5', 'Zone 2 Heart Rate (45 mins)'."
                            },
                            instructions: {
                              type: Type.STRING,
                              description: "Specific weight recommendations or progressive overload queues (e.g., 'Try adding 2.5kg to your last squat session' or 'Focus on dynamic range of motion')."
                            }
                          },
                          required: ["exerciseName", "sets", "reps", "instructions"]
                        }
                      }
                    },
                    required: ["title", "reason", "suggestedExercises"]
                  },
                  progressiveOverloadAdvice: {
                    type: Type.STRING,
                    description: "A summary sentence or two highlighting a specific progressive overload step they can take today on a primary lift based on their historical workouts."
                  }
                },
                required: ["readinessScore", "readinessTitle", "readinessExplanation", "insights", "recommendedWorkout", "progressiveOverloadAdvice"]
              }
            }
          });
          if (response && response.text) {
            break;
          }
        } catch (err: any) {
          console.error(`Error on model ${modelName} (Attempt ${attempts + 1}):`, err);
          lastError = err;
          attempts++;
          if (attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 1500));
          }
        }
      }
      if (response && response.text) {
        break;
      }
    }

    if (!response || !response.text) {
      throw lastError || new Error("Failed to get response from any Gemini model");
    }

    const text = response.text;

    res.json(JSON.parse(text.trim()));
  } catch (error) {
    console.error("AI Coach Error:", error);
    res.status(500).json({
      error: "Could not generate insights.",
      details: error instanceof Error ? error.message : String(error)
    });
  }
});

// Setup Vite Dev Server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
