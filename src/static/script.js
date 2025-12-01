// =====================================================
// src/static/script.js
// Fixed loader logic: do NOT hide the whole result card
// =====================================================

// Helper: set initial UI state
function initUI() {
  // make sure the elements exist
  const card = document.getElementById("resultCard");
  const loader = document.getElementById("loader");
  const resultBody = document.getElementById("resultBody");

  if (!card || !loader || !resultBody) {
    console.warn("One or more UI elements missing: resultCard / loader / resultBody");
    return;
  }

  // ensure loader has spinner child (but hide initially)
  if (!loader.querySelector(".spinner")) {
    loader.innerHTML = '<div class="spinner" aria-hidden="true"></div>';
  }
  loader.classList.add("hidden");

  // hide result card initially
  card.classList.add("hidden");
  resultBody.classList.add("hidden");
  document.getElementById("confidenceValue").innerText = "N/A";
  document.getElementById("realNewsText").innerText = "No result yet.";
}

// Copy result to clipboard
function copyResult() {
  const text = document.getElementById("realNewsText").innerText.trim();
  if (!text) return alert("Nothing to copy.");
  navigator.clipboard.writeText(text).then(() => alert("Copied!"), () => alert("Copy failed"));
}

// Download result as .txt
function downloadResult() {
  const text = document.getElementById("realNewsText").innerText.trim();
  if (!text) return alert("Nothing to download.");
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "real_news.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Clear input and results
function clearInput() {
  document.getElementById("fakeInput").value = "";
  document.getElementById("realNewsText").innerText = "No result yet.";
  document.getElementById("confidenceValue").innerText = "N/A";
  document.getElementById("resultCard").classList.add("hidden");
  document.getElementById("resultBody").classList.add("hidden");
}

// Main transform function
async function transformNews() {
  const inputEl = document.getElementById("fakeInput");
  const loader = document.getElementById("loader");
  const card = document.getElementById("resultCard");
  const resultBody = document.getElementById("resultBody");
  const transformBtn = document.getElementById("transformBtn");

  const text = (inputEl && inputEl.value || "").trim();
  if (!text) {
    alert("Please enter some fake news text first.");
    return;
  }

  // Ensure loader has spinner element
  if (loader && !loader.querySelector(".spinner")) {
    loader.innerHTML = '<div class="spinner" aria-hidden="true"></div>';
  }

  // UI: show card (so loader can be visible), hide previous results, show loader
  if (card) card.classList.remove("hidden");
  if (resultBody) resultBody.classList.add("hidden");
  if (loader) loader.classList.remove("hidden");
  if (transformBtn) transformBtn.disabled = true;

  try {
    const resp = await fetch("/transform", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    if (!resp.ok) {
      const body = await resp.text();
      alert("Server error:\n" + (body || resp.statusText));
      // show result card with error text
      document.getElementById("realNewsText").innerText = "Server error: " + (body || resp.statusText);
      document.getElementById("confidenceValue").innerText = "N/A";
      return;
    }

    const data = await resp.json();

    // If backend returned structured error
    if (data.metadata && data.metadata.error) {
      document.getElementById("realNewsText").innerText =
        "Error: " + (data.metadata.error.message || JSON.stringify(data.metadata.error));
      document.getElementById("confidenceValue").innerText = "N/A";
      return;
    }

    // Normal success: fill result
    document.getElementById("realNewsText").innerText = data.real_news || "No result returned.";
    document.getElementById("confidenceValue").innerText =
      (data.metadata && data.metadata.confidence != null) ? data.metadata.confidence : "N/A";

  } catch (err) {
    console.error("Transform failed:", err);
    document.getElementById("realNewsText").innerText = "Network error: " + (err.message || err);
    document.getElementById("confidenceValue").innerText = "N/A";
    alert("Network error: " + (err.message || err));
  } finally {
    // Hide loader, show result body, re-enable button
    if (loader) loader.classList.add("hidden");
    if (resultBody) resultBody.classList.remove("hidden");
    if (transformBtn) transformBtn.disabled = false;
  }
}

// Run basic UI init on load
window.addEventListener("DOMContentLoaded", initUI);
