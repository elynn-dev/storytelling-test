import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const currentDirectory = fileURLToPath(new URL(".", import.meta.url));
const publicDirectory = join(currentDirectory, "public");
const port = process.env.PORT || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
};

async function handleSuggestion(request, response) {
  if (!process.env.GEMINI_API_KEY) {
    response.writeHead(500, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ error: "GEMINI_API_KEY is missing. Add it to your .env file." }));
    return;
  }

  let body = "";

  for await (const chunk of request) {
    body += chunk;
    if (body.length > 20_000) {
      response.writeHead(413, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ error: "The story is too long. Please shorten it and try again." }));
      return;
    }
  }

  try {
    const { story } = JSON.parse(body);

    if (typeof story !== "string" || !story.trim()) {
      response.writeHead(400, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ error: "Please enter a story first." }));
      return;
    }

    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `
You are an Interaction Suggestion Agent for an interactive digital storybook for children.

PRODUCT CONTEXT:
- The story is presented on a digital screen.
- Children interact with story elements using touch.
- Every suggested activity must be possible inside the app.
- Do not suggest physical objects, real-world activities, or interactions requiring senses other than sight and touch on the screen.

TASK:
Suggest one meaningful digital interaction based on the story.

Return these three fields:
- suggested_interaction: Explain what the interaction is about.
- child_action: Give the child a clear instruction using imperative wording, such as "Tap the basket" or "Drag the berries into the basket." Do not describe an action as already completed.
- system_response: Describe what the app or story does after the child acts.

Story:
${story.trim()}
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "OBJECT",
          properties: {
            suggested_interaction: { type: "STRING" },
            child_action: { type: "STRING" },
            system_response: { type: "STRING" }
          },
          required: ["suggested_interaction", "child_action", "system_response"]
        }
      }
    });

    const suggestion = JSON.parse(result.text);

    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(JSON.stringify(suggestion));
  } catch (error) {
    console.error("Suggestion error:", error);
    response.writeHead(500, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ error: "Gemini could not generate a suggestion. Please try again." }));
  }
}

const server = createServer(async (request, response) => {
  if (request.method === "POST" && request.url === "/api/suggest") {
    await handleSuggestion(request, response);
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405);
    response.end("Method not allowed");
    return;
  }

  const requestedPath = request.url === "/" ? "index.html" : decodeURIComponent(request.url.split("?")[0].slice(1));
  const safePath = normalize(requestedPath).replace(/^(..(\/|\\|$))+/, "");
  const filePath = join(publicDirectory, safePath);

  try {
    const file = await readFile(filePath);
    response.writeHead(200, {
      "Content-Type": mimeTypes[extname(filePath)] || "application/octet-stream"
    });
    response.end(request.method === "HEAD" ? undefined : file);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
});

server.listen(port, () => {
  console.log(`Storytelling app is running at http://localhost:${port}`);
});
