const form = document.querySelector("#story-form");
const storyInput = document.querySelector("#story");
const generateButton = document.querySelector("#generate-button");
const emptyState = document.querySelector("#empty-state");
const result = document.querySelector("#result");
const statusMessage = document.querySelector("#status");

const outputFields = {
  suggested_interaction: document.querySelector("#suggested-interaction"),
  child_action: document.querySelector("#child-action"),
  system_response: document.querySelector("#system-response")
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const story = storyInput.value.trim();
  if (!story) {
    statusMessage.textContent = "Please enter a story first.";
    return;
  }

  generateButton.disabled = true;
  generateButton.querySelector("span:first-child").textContent = "Generating...";
  statusMessage.textContent = "";

  try {
    const response = await fetch("/api/suggest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ story })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Something went wrong. Please try again.");
    }

    outputFields.suggested_interaction.textContent = data.suggested_interaction;
    outputFields.child_action.textContent = data.child_action;
    outputFields.system_response.textContent = data.system_response;

    emptyState.hidden = true;
    result.hidden = false;
  } catch (error) {
    statusMessage.textContent = error.message;
  } finally {
    generateButton.disabled = false;
    generateButton.querySelector("span:first-child").textContent = "Generate interaction";
  }
});
