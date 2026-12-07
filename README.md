# Storytelling Test

A small web prototype for an Interaction Suggestion Agent for children's interactive digital stories.

## What it does

1. Enter a story in the browser.
2. Send it to the Node.js backend.
3. Ask Gemini to suggest one screen-based interaction.
4. Display the response as three structured fields: suggested interaction, child action, and system response.

## Run locally

1. Install Node.js.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the project root:

   ```env
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open http://localhost:3000

The API key stays on the server and is not included in browser code. Do not commit your `.env` file.
