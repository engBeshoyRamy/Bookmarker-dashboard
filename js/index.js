// ===== DOM Element Selection =====
const bookmarkName = document.querySelector("#bookmarkName");
const bookmarkURL = document.querySelector("#bookmarkURL");
const submitBtn = document.querySelector("#submitBtn");
const layerAlert = document.querySelector("#layerAlert");
const closeBtn = document.querySelector("#closeBtn");
const closeBtn2 = document.querySelector("#closeBtn2");
const modalBackdrop = document.querySelector("#modalBackdrop");
const tableContent = document.querySelector("#tableContent");
const emptyState = document.querySelector("#emptyState");
const viewBookmarksBtn = document.querySelector("#viewBookmarksBtn");
const backBtn = document.querySelector("#backBtn");
const addFirstBookmarkBtn = document.querySelector("#addFirstBookmarkBtn");
const bookmarkCountBadge = document.querySelector("#bookmarkCountBadge");
const totalBookmarks = document.querySelector("#totalBookmarks");

// Pages
const addBookmarkPage = document.querySelector("#addBookmarkPage");
const bookmarksPage = document.querySelector("#bookmarksPage");

// ===== Initialize Bookmarks from Storage =====
let bookmarkList = JSON.parse(localStorage.getItem("bookmarks")) || [];

// Update count on page load
updateBookmarkCount();

// Set current year in footer
document.addEventListener("DOMContentLoaded", function() {
  const currentYear = new Date().getFullYear();
  const yearElement = document.querySelector("#currentYear");
  const yearElement2 = document.querySelector("#currentYear2");
  if (yearElement) yearElement.textContent = currentYear;
  if (yearElement2) yearElement2.textContent = currentYear;
});

// ===== Event Listeners =====

// Submit button click
submitBtn.addEventListener("click", handleSubmit);

// View bookmarks button
viewBookmarksBtn.addEventListener("click", showBookmarksPage);

// Back button
backBtn.addEventListener("click", showAddBookmarkPage);

// Add first bookmark button (in empty state)
addFirstBookmarkBtn.addEventListener("click", showAddBookmarkPage);

// Close modal buttons
closeBtn.addEventListener("click", closeModal);
closeBtn2.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", closeModal);

// Real-time validation on input
bookmarkName.addEventListener("input", debounce(validName, 300));
bookmarkURL.addEventListener("input", debounce(validURL, 300));

// Enter key to submit
bookmarkName.addEventListener("keypress", handleEnterKey);
bookmarkURL.addEventListener("keypress", handleEnterKey);

// Escape key to close modal
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !layerAlert.classList.contains("d-none")) {
    closeModal();
  }
});

// ===== Page Navigation Functions =====

/**
 * Show bookmarks page
 */
function showBookmarksPage() {
  addBookmarkPage.classList.add("d-none");
  bookmarksPage.classList.remove("d-none");
  showBookmarks();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/**
 * Show add bookmark page
 */
function showAddBookmarkPage() {
  bookmarksPage.classList.add("d-none");
  addBookmarkPage.classList.remove("d-none");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/**
 * Update bookmark count badge
 */
function updateBookmarkCount() {
  const count = bookmarkList.length;
  bookmarkCountBadge.textContent = count;
  totalBookmarks.textContent = `${count} Total`;
  
  // Add animation
  bookmarkCountBadge.style.animation = "none";
  setTimeout(() => {
    bookmarkCountBadge.style.animation = "scale-bounce 0.5s ease-out";
  }, 10);
}

// ===== Main Functions =====

/**
 * Handle form submission
 */
function handleSubmit() {
  const bookmarkNameVal = bookmarkName.value.trim();
  const bookmarkURLVal = bookmarkURL.value.trim();

  // Check if fields are empty
  if (!bookmarkNameVal || !bookmarkURLVal) {
    showModal();
    shakeInputs();
    return;
  }

  // Validate data
  if (!validData()) {
    showModal();
    shakeInputs();
    return;
  }

  // Create bookmark object
  const bookmark = {
    name: bookmarkNameVal,
    url: bookmarkURLVal,
    id: Date.now(), // Unique identifier
    timestamp: new Date().toISOString(),
  };

  // Add to list and save
  bookmarkList.push(bookmark);
  saveToLocalStorage();
  
  // Show success feedback
  showSuccessFeedback();
  
  // Clear form and update display
  clearForm();
  updateBookmarkCount();

  console.log("Bookmark added:", bookmark);
}

/**
 * Validate all input data
 */
function validData() {
  return validName() && validURL();
}

/**
 * Validate bookmark name
 * Rules: At least 3 characters, alphanumeric and underscores
 */
function validName() {
  const regexName = /^\w{3,}$/;
  const value = bookmarkName.value.trim();

  if (regexName.test(value)) {
    setInputValid(bookmarkName);
    return true;
  }
  
  setInputInvalid(bookmarkName);
  return false;
}

/**
 * Validate bookmark URL
 * Rules: Must be a valid URL format
 */
function validURL() {
  const regexUrl = /(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})/;
  const value = bookmarkURL.value.trim();

  if (regexUrl.test(value)) {
    setInputValid(bookmarkURL);
    return true;
  }
  
  setInputInvalid(bookmarkURL);
  return false;
}

/**
 * Display all bookmarks in the table
 */
function showBookmarks() {
  // Check if list is empty
  if (bookmarkList.length === 0) {
    tableContent.innerHTML = "";
    emptyState.classList.remove("d-none");
    return;
  }

  emptyState.classList.add("d-none");

  // Generate table rows with animation
  let rows = "";
  bookmarkList.forEach((bookmark, index) => {
    rows += `
      <tr class="bookmark-row" style="animation-delay: ${index * 0.05}s">
        <td class="text-center fw-bold">${index + 1}</td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <i class="fa-solid fa-bookmark text-primary"></i>
            <span class="fw-semibold">${escapeHtml(bookmark.name)}</span>
          </div>
        </td>
        <td class="text-center">
          <button 
            class="btn btn-visit" 
            onclick="visitUrl('${escapeHtml(bookmark.url)}')"
            aria-label="Visit ${escapeHtml(bookmark.name)}"
          >
            <i class="fa-solid fa-arrow-up-right-from-square me-1"></i>
            Visit
          </button>
        </td>
        <td class="text-center">
          <button 
            class="btn btn-delete" 
            onclick="deleteBookmark(${index})"
            aria-label="Delete ${escapeHtml(bookmark.name)}"
          >
            <i class="fa-solid fa-trash-can me-1"></i>
            Delete
          </button>
        </td>
      </tr>
    `;
  });

  tableContent.innerHTML = rows;
  
  // Add fade-in animation to rows
  animateTableRows();
}

/**
 * Visit bookmark URL in new tab
 */
function visitUrl(url) {
  // Ensure URL has protocol
  const fullUrl = url.startsWith("http") ? url : `https://${url}`;
  window.open(fullUrl, "_blank", "noopener,noreferrer");
}

/**
 * Delete bookmark with confirmation
 */
function deleteBookmark(index) {
  const bookmark = bookmarkList[index];
  
  // Optional: Add confirmation dialog
  if (confirm(`Are you sure you want to delete "${bookmark.name}"?`)) {
    // Add delete animation
    const row = tableContent.children[index];
    if (row) {
      row.style.animation = "slide-out 0.3s ease-out forwards";
      
      setTimeout(() => {
        bookmarkList.splice(index, 1);
        saveToLocalStorage();
        showBookmarks();
        updateBookmarkCount();
        showDeleteFeedback();
      }, 300);
    } else {
      bookmarkList.splice(index, 1);
      saveToLocalStorage();
      showBookmarks();
      updateBookmarkCount();
      showDeleteFeedback();
    }
  }
}

/**
 * Clear form inputs and validation states
 */
function clearForm() {
  bookmarkName.value = "";
  bookmarkURL.value = "";
  bookmarkName.classList.remove("is-valid", "is-invalid");
  bookmarkURL.classList.remove("is-valid", "is-invalid");
}

/**
 * Save bookmarks to localStorage
 */
function saveToLocalStorage() {
  localStorage.setItem("bookmarks", JSON.stringify(bookmarkList));
}

// ===== Modal Functions =====

/**
 * Show validation error modal
 */
function showModal() {
  layerAlert.classList.remove("d-none");
  document.body.style.overflow = "hidden";
}

/**
 * Close validation error modal
 */
function closeModal() {
  layerAlert.classList.add("d-none");
  document.body.style.overflow = "auto";
}

// ===== Helper Functions =====

/**
 * Set input to valid state
 */
function setInputValid(input) {
  input.classList.add("is-valid");
  input.classList.remove("is-invalid");
}

/**
 * Set input to invalid state
 */
function setInputInvalid(input) {
  input.classList.add("is-invalid");
  input.classList.remove("is-valid");
}

/**
 * Shake inputs for error feedback
 */
function shakeInputs() {
  if (bookmarkName.classList.contains("is-invalid")) {
    bookmarkName.style.animation = "shake 0.5s";
    setTimeout(() => (bookmarkName.style.animation = ""), 500);
  }
  if (bookmarkURL.classList.contains("is-invalid")) {
    bookmarkURL.style.animation = "shake 0.5s";
    setTimeout(() => (bookmarkURL.style.animation = ""), 500);
  }
}

/**
 * Animate table rows on load
 */
function animateTableRows() {
  const rows = document.querySelectorAll(".bookmark-row");
  rows.forEach((row, index) => {
    row.style.opacity = "0";
    row.style.animation = `fade-in-up 0.4s ease-out ${index * 0.05}s forwards`;
  });
}

/**
 * Handle Enter key press to submit
 */
function handleEnterKey(e) {
  if (e.key === "Enter") {
    e.preventDefault();
    handleSubmit();
  }
}

/**
 * Debounce function for performance
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Escape HTML to prevent XSS attacks
 */
function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

/**
 * Show success feedback after adding bookmark
 */
function showSuccessFeedback() {
  // Create success message
  const successMsg = document.createElement("div");
  successMsg.className = "success-toast";
  successMsg.innerHTML = `
    <i class="fa-solid fa-circle-check me-2"></i>
    Bookmark added successfully!
  `;
  document.body.appendChild(successMsg);

  // Add animation
  setTimeout(() => successMsg.classList.add("show"), 10);

  // Remove after 3 seconds
  setTimeout(() => {
    successMsg.classList.remove("show");
    setTimeout(() => successMsg.remove(), 300);
  }, 3000);
}

/**
 * Show feedback after deleting bookmark
 */
function showDeleteFeedback() {
  const deleteMsg = document.createElement("div");
  deleteMsg.className = "success-toast delete-toast";
  deleteMsg.innerHTML = `
    <i class="fa-solid fa-trash-can me-2"></i>
    Bookmark deleted
  `;
  document.body.appendChild(deleteMsg);

  setTimeout(() => deleteMsg.classList.add("show"), 10);

  setTimeout(() => {
    deleteMsg.classList.remove("show");
    setTimeout(() => deleteMsg.remove(), 300);
  }, 3000);
}

console.log("Bookmarker initialized with", bookmarkList.length, "bookmarks");