"use strict";

// Randomly cycle sidebar avatar every 5 seconds
(function () {
  const avatarImages = [
    "./assets/images/men/avatar-1.png",
    "./assets/images/men/avator- (4).png",
    "./assets/images/men/avator- (5).png",
    "./assets/images/men/avator- (6).png",
    "./assets/images/men/avator- (7).png",
    "./assets/images/men/avator- (8).png",
    "./assets/images/men/avator- (9).png",
    "./assets/images/men/avator-7.png",
    "./assets/images/men/my-avatar.png",
  ];
  let lastIndex = -1;
  function setRandomAvatar() {
    const avatarImg = document.querySelector(".avatar-box img");
    if (!avatarImg) return;
    let index;
    do { index = Math.floor(Math.random() * avatarImages.length); } while (index === lastIndex);
    lastIndex = index;
    avatarImg.src = avatarImages[index];
  }
  setRandomAvatar();
  setInterval(setRandomAvatar, 5000);
})();

// element toggle function
const elementToggleFunc = function (elem) {
  elem.classList.toggle("active");
};

// sidebar variables
const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");

// sidebar toggle functionality for mobile
sidebarBtn.addEventListener("click", function () {
  elementToggleFunc(sidebar);
});

// testimonials variables
const testimonialsList = document.querySelector("#collaborationTestimonials");
const modalContainer = document.querySelector("[data-modal-container]");
const modalCloseBtn = document.querySelector("[data-modal-close-btn]");
const overlay = document.querySelector("[data-overlay]");

// modal variable
const modalImg = document.querySelector("[data-modal-img]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalCompany = document.querySelector("[data-modal-company]");
const modalText = document.querySelector("[data-modal-text]");

// modal toggle function
const testimonialsModalFunc = function () {
  modalContainer.classList.toggle("active");
  overlay.classList.toggle("active");
};

// Delegate clicks because collaboration cards are loaded from the API.
if (testimonialsList) {
  testimonialsList.addEventListener("click", function (event) {
    const card = event.target.closest("[data-testimonials-item]");
    if (!card) return;

    const avatar = card.querySelector("[data-testimonials-avatar]");
    const title = card.querySelector("[data-testimonials-title]");
    const company = card.querySelector("[data-testimonials-company]");
    const text = card.querySelector("[data-testimonials-text]");

    modalImg.src = avatar.src;
    modalImg.alt = avatar.alt;
    modalTitle.textContent = title.textContent;
    modalCompany.textContent = company.textContent;
    modalText.textContent = text.textContent;
    testimonialsModalFunc();
  });
}

// add click event to modal close button
modalCloseBtn.addEventListener("click", testimonialsModalFunc);
overlay.addEventListener("click", testimonialsModalFunc);

// custom select variables
const select = document.querySelector("[data-select]");
const selectItems = document.querySelectorAll("[data-select-item]");
const selectValue = document.querySelector("[data-selecct-value]");
const filterBtn = document.querySelectorAll("[data-filter-btn]");

select.addEventListener("click", function () {
  elementToggleFunc(this);
});

// add event in all select items
for (let i = 0; i < selectItems.length; i++) {
  selectItems[i].addEventListener("click", function () {
    let selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    elementToggleFunc(select);
    filterFunc(selectedValue);
  });
}

// filter variables
const filterItems = document.querySelectorAll("[data-filter-item]");

const filterFunc = function (selectedValue) {
  for (let i = 0; i < filterItems.length; i++) {
    if (selectedValue === "all") {
      filterItems[i].classList.add("active");
    } else if (selectedValue === filterItems[i].dataset.category) {
      filterItems[i].classList.add("active");
    } else {
      filterItems[i].classList.remove("active");
    }
  }
};

// add event in all filter button items for large screen
let lastClickedBtn = filterBtn[0];

for (let i = 0; i < filterBtn.length; i++) {
  filterBtn[i].addEventListener("click", function () {
    let selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    filterFunc(selectedValue);
    lastClickedBtn.classList.remove("active");
    this.classList.add("active");
    lastClickedBtn = this;
  });
}

// contact form variables
const form = document.querySelector("[data-form]");
const formInputs = document.querySelectorAll("[data-form-input]");
const formBtn = document.querySelector("[data-form-btn]");

// add event to all form input field
for (let i = 0; i < formInputs.length; i++) {
  formInputs[i].addEventListener("input", function () {
    if (form.checkValidity()) {
      formBtn.removeAttribute("disabled");
    } else {
      formBtn.setAttribute("disabled", "");
    }
  });
}

// page navigation variables
const navigationLinks = document.querySelectorAll("[data-nav-link]");
const pages = document.querySelectorAll("[data-page]");

// add event to all nav link
navigationLinks.forEach((link) => {
  link.addEventListener("click", function () {
    const targetPage = this.innerHTML.toLowerCase();
    pages.forEach((page) => {
      if (page.dataset.page === targetPage) {
        page.classList.add("active");
        link.classList.add("active");
        window.scrollTo(0, 0);
        
        // Load feedback when contact page is active
        if (targetPage === 'feedback') {
          loadFeedbackData();
        }
      } else {
        page.classList.remove("active");
        navigationLinks.forEach((navLink) => {
          if (navLink !== link) navLink.classList.remove("active");
        });
      }
    });
  });
});

// ======================
// Feedback API Configuration
// ======================
const SALESFORCE_FEEDBACK_API_URL =
  "https://teja-adusumilli-dev-ed.my.salesforce-sites.com/services/apexrest/FeedbackAPI/";
const FEEDBACK_API_URL =
  window.location.hostname.endsWith(".netlify.app")
    ? "/.netlify/functions/salesforce-feedback"
    : SALESFORCE_FEEDBACK_API_URL;

// toast message
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) {
    console.warn('Toast element not found');
    return;
  }
  toast.textContent = message;
  toast.classList.add("show");
  toast.classList.remove("hidden");

  setTimeout(() => {
    toast.classList.remove("show");
    toast.classList.add("hidden");
  }, 3000);
}

// POST feedback form submission
document.addEventListener("DOMContentLoaded", function () {
  const feedbackForm = document.getElementById("feedbackForm");
  if (!feedbackForm) return;

  const submitButton = feedbackForm.querySelector('[type="submit"]');
  let isSubmitting = false;

  feedbackForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    // Prevent duplicate submissions while the current request is in progress.
    if (isSubmitting) return;
    isSubmitting = true;

    const formData = new FormData(feedbackForm);
    const data = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      phone: String(formData.get("phone") || "").trim(),
      comments: String(formData.get("comments") || "").trim()
    };

    const originalButtonText = submitButton?.textContent;
    const startedAt = performance.now();

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Submitting...";
    }

    try {
      const response = await fetch(FEEDBACK_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      console.info(
        `[Feedback] POST response time: ${Math.round(performance.now() - startedAt)} ms`
      );

      const responseText = await response.text();

      if (!response.ok) {
        console.error(
          "[Feedback] POST failed:",
          response.status,
          responseText
        );
        showToast("Failed to submit feedback. Please try again.");
        return;
      }

      showToast("Feedback submitted successfully!");
      feedbackForm.reset();

      // Refresh feedback cards in the background after the save succeeds.
      void loadFeedbackData({ refresh: true, showLoading: false });
    } catch (error) {
      console.error("[Feedback] Submission error:", error);
      showToast("Unable to submit feedback. Please check your connection and try again.");
    } finally {
      isSubmitting = false;

      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText || "Submit";
      }
    }
  });
});


// ======================
// GET Feedback and Display
// ======================

let cachedFeedbacks;
let feedbackRequest = null;
let feedbackRequestController = null;

function renderFeedbackMessage(container, message, { retry = false } = {}) {
  container.replaceChildren();

  const status = document.createElement("li");
  status.className = "testimonials-status";
  status.textContent = message;

  if (retry) {
    status.classList.add("error");

    const retryButton = document.createElement("button");
    retryButton.type = "button";
    retryButton.className = "feedback-retry-btn";
    retryButton.textContent = "Retry";
    retryButton.addEventListener("click", () => {
      void loadFeedbackData({ refresh: true });
    });
    status.appendChild(retryButton);
  }

  container.appendChild(status);
}

async function fetchFeedbackWithRetry(signal) {
  const maxRetries = 1;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const attemptController = new AbortController();
    const abortAttempt = () => attemptController.abort();
    signal.addEventListener("abort", abortAttempt, { once: true });

    let timeoutId;

    try {
      return await Promise.race([
        (async () => {
          const response = await fetch(FEEDBACK_API_URL, {
            method: "GET",
            signal: attemptController.signal,
            // Respect the server's cache headers instead of forcing no-store.
            cache: "default"
          });

          if (!response.ok) {
            const error = new Error(`HTTP ${response.status}`);
            error.retryable = response.status === 429 || response.status >= 500;
            throw error;
          }

          const feedbacks = await response.json();
          if (!Array.isArray(feedbacks)) {
            throw new Error("Unexpected feedback API response; expected an array.");
          }

          return feedbacks;
        })(),
        new Promise((resolve, reject) => {
          timeoutId = setTimeout(() => {
            attemptController.abort();
            const error = new Error("Feedback request timed out.");
            error.name = "TimeoutError";
            reject(error);
          }, 8000);
        })
      ]);
    } catch (error) {
      const retryable = error.name === "TimeoutError" ||
        error.name === "AbortError" ||
        error.name === "TypeError" ||
        error.retryable;

      if (signal.aborted || !retryable || attempt === maxRetries) {
        throw error;
      }

      console.warn(`[Feedback] GET attempt ${attempt + 1} failed; retrying.`, error);
      await new Promise((resolve) => setTimeout(resolve, 350));
    } finally {
      clearTimeout(timeoutId);
      signal.removeEventListener("abort", abortAttempt);
    }
  }
}

async function loadFeedbackData({
  refresh = false,
  showLoading = true
} = {}) {
  const container = document.getElementById("feedbackContainer");
  if (!container) return null;

  // Re-render cached data immediately unless a refresh was requested.
  if (!refresh && Array.isArray(cachedFeedbacks)) {
    renderCollaborationCards(cachedFeedbacks);
    renderFeedbackCards(cachedFeedbacks);
    return cachedFeedbacks;
  }

  if (showLoading) {
    renderFeedbackMessage(container, "Loading feedback...");
  }

  // Reuse the active request to prevent duplicate GET calls.
  if (feedbackRequest && !refresh) {
    return feedbackRequest;
  }

  // Cancel an older request only when an explicit refresh is requested.
  if (refresh) {
    feedbackRequestController?.abort();
  }

  const controller = new AbortController();
  feedbackRequestController = controller;

  const startedAt = performance.now();

  const request = (async () => {
    try {
      const feedbacks = await fetchFeedbackWithRetry(controller.signal);

      console.info(
        `[Feedback] GET response time: ${Math.round(performance.now() - startedAt)} ms`
      );

      if (feedbackRequestController !== controller || controller.signal.aborted) {
        return null;
      }

      cachedFeedbacks = feedbacks;
      renderCollaborationCards(feedbacks);
      renderFeedbackCards(feedbacks);

      console.info(
        `[Feedback] GET total time: ${Math.round(performance.now() - startedAt)} ms; records: ${feedbacks.length}`
      );

      return feedbacks;
    } catch (error) {
      if (feedbackRequestController !== controller) {
        return null;
      }

      if (error.name === "AbortError" || error.name === "TimeoutError") {
        console.warn("[Feedback] GET request was cancelled or timed out.");
        renderFeedbackMessage(
          container,
          "Feedback is taking longer than expected. Please try again.",
          { retry: true }
        );
        renderCollaborationStatus(
          "Collaboration feedback is taking longer than expected. Please try again.",
          { retry: true }
        );
      } else {
        console.error("[Feedback] Loading failed:", error);

        renderFeedbackMessage(
          container,
          "Unable to load feedback. Please try again.",
          { retry: true }
        );

        renderCollaborationStatus(
          "Unable to load collaboration feedback. Please try again.",
          { retry: true }
        );
      }

      return null;
    }
  })();

  feedbackRequest = request;

  try {
    return await request;
  } finally {
    if (feedbackRequest === request) {
      feedbackRequest = null;
      feedbackRequestController = null;
    }
  }
}

// Preload feedback while visitors browse other sections.
setTimeout(() => {
  void loadFeedbackData({ showLoading: false });
}, 0);

const feedbackAvatars = {
  men: [
    'avatar-1.png',
    'avator- (4).png',
    'avator- (5).png',
    'avator- (6).png',
    'avator- (7).png',
    'avator- (8).png',
    'avator- (9).png',
    'avator-7.png',
    'my-avatar.png',
  ],
  female: [
    'avatar-2.png',
    'avatar-3.png',
    'avator- (1).png',
    'avator- (2).png',
    'avator- (3).png',
    'avator- (10).png',
    'avator- (11).png',
    'avator- (12).png',
    'avator- (13).png',
    'avator- (14).png',
    'avator- (15).png',
    'avator- (16).png',
    'avator- (17).png',
    'avator- (18).png',
    'avator- (19).png',
  ],
};

function getFeedbackAvatarSrc(feedback, index) {
  const gender = typeof feedback.gender__c === 'string'
    ? feedback.gender__c.trim().toUpperCase()
    : '';
  const folder = gender === 'FEMALE' ? 'female' : 'men';
  const avatars = feedbackAvatars[folder];
  const filename = avatars[index % avatars.length];
  return `./assets/images/${folder}/${filename}`;
}

function renderCollaborationStatus(message, options = {}) {
  const container = document.getElementById('collaborationTestimonials');
  if (!container) return;
  renderFeedbackMessage(container, message, options);
}

function renderCollaborationCards(feedbacks) {
  const container = document.getElementById("collaborationTestimonials");
  if (!container) return;

  container.replaceChildren();

  const companyFeedbacks = feedbacks.filter(
    (feedback) =>
      typeof feedback.Company__c === "string" &&
      feedback.Company__c.trim()
  );

  if (companyFeedbacks.length === 0) {
    renderCollaborationStatus("No collaboration feedback available yet.");
    return;
  }

  const fragment = document.createDocumentFragment();

  companyFeedbacks.forEach((feedback, index) => {
    const card = document.createElement("li");
    card.className = "testimonials-item";

    const content = document.createElement("div");
    content.className = "content-card";
    content.dataset.testimonialsItem = "";

    const avatarBox = document.createElement("figure");
    avatarBox.className = "testimonials-avatar-box";

    const avatar = document.createElement("img");
    const name = feedback.Name || "Anonymous";
    avatar.src = getFeedbackAvatarSrc(feedback, index);
    avatar.alt = name;
    avatar.width = 60;
    avatar.loading = "lazy";
    avatar.dataset.testimonialsAvatar = "";
    avatarBox.appendChild(avatar);

    const title = document.createElement("h4");
    title.className = "h4 testimonials-item-title";
    title.dataset.testimonialsTitle = "";
    title.textContent = name;

    const company = document.createElement("p");
    company.className = "testimonials-item-company";
    company.dataset.testimonialsCompany = "";
    company.textContent = feedback.Company__c || "";

    const text = document.createElement("div");
    text.className = "testimonials-text";
    text.dataset.testimonialsText = "";

    const comment = document.createElement("p");
    comment.textContent = feedback.Comments__c || "No comments";
    text.appendChild(comment);

    content.append(avatarBox, title, company, text);
    card.appendChild(content);
    fragment.appendChild(card);
  });

  container.appendChild(fragment);
}

function renderFeedbackCards(feedbacks) {
  const container = document.getElementById("feedbackContainer");
  if (!container) return;

  container.replaceChildren();

  const generalFeedbacks = feedbacks.filter(
    (feedback) =>
      typeof feedback.Company__c !== "string" ||
      !feedback.Company__c.trim()
  );

  if (generalFeedbacks.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "no-feedback";
    emptyMessage.textContent = "No feedback available yet.";
    container.appendChild(emptyMessage);
    return;
  }

  const fragment = document.createDocumentFragment();

  generalFeedbacks.forEach((feedback, index) => {
    const card = document.createElement("li");
    card.className = "testimonials-item";

    const avatarSrc = getFeedbackAvatarSrc(feedback, index);
    const name = feedback.Name || "Anonymous";
    const comments = feedback.Comments__c || "No comments";

    const content = document.createElement("div");
    content.className = "content-card";
    content.dataset.feedbackItem = "";

    const avatarBox = document.createElement("figure");
    avatarBox.className = "testimonials-avatar-box";

    const avatar = document.createElement("img");
    avatar.src = avatarSrc;
    avatar.alt = name;
    avatar.width = 60;
    avatar.loading = "lazy";
    avatar.dataset.feedbackAvatar = "";
    avatarBox.appendChild(avatar);

    const title = document.createElement("h4");
    title.className = "h4 testimonials-item-title";
    title.dataset.feedbackTitle = "";
    title.textContent = name;

    const text = document.createElement("div");
    text.className = "testimonials-text";
    text.dataset.feedbackText = "";

    const paragraph = document.createElement("p");
    paragraph.textContent = truncateText(comments, 150);
    text.appendChild(paragraph);

    content.append(avatarBox, title, text);
    card.appendChild(content);

    content.addEventListener("click", () => {
      openFeedbackModal(feedback, avatarSrc);
    });

    fragment.appendChild(card);
  });

  container.appendChild(fragment);
}

function truncateText(text, maxLength) {
  if (!text) return '';
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

function openFeedbackModal(feedback, avatarSrc) {
  const modalContainer = document.getElementById('feedbackModalContainer');
  const modalImg = document.getElementById('feedback-modal-img');
  const modalName = document.getElementById('feedback-modal-name');
  const modalEmail = document.getElementById('feedback-modal-email');
  const modalPhone = document.getElementById('feedback-modal-phone');
  const modalDate = document.getElementById('feedback-modal-date');
  const modalComment = document.getElementById('feedback-modal-comment');

  if (!modalContainer) return;

  const name = feedback.Name || 'Anonymous';
  const email = feedback.Email__c || '';
  const phone = feedback.Phone__c || '';
  const comments = feedback.Comments__c || 'No comments provided.';
  const createdDate = feedback.CreatedDate ? new Date(feedback.CreatedDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }) : '';

  modalImg.src = avatarSrc;
  modalImg.alt = name;
  modalName.textContent = name;
  setFeedbackContact(modalEmail, email, 'envelope');
  setFeedbackContact(modalPhone, phone, 'mobile-screen-button');
  modalDate.textContent = createdDate;
  modalComment.textContent = comments;

  modalContainer.style.display = 'flex';
  modalContainer.classList.add('active');
}

function setFeedbackContact(element, value, iconName) {
  element.replaceChildren();
  if (!value) return;

  const icon = document.createElement('i');
  icon.className = `icon-${iconName}`;
  icon.setAttribute('aria-hidden', 'true');
  element.append(icon, document.createTextNode(` ${value}`));
}

function closeFeedbackModal() {
  const modalContainer = document.getElementById('feedbackModalContainer');
  if (modalContainer) {
    modalContainer.classList.remove('active');
    setTimeout(() => {
      modalContainer.style.display = 'none';
    }, 300);
  }
}

// Expose globally
window.closeFeedbackModal = closeFeedbackModal;

// ======================
// Quiz Attempt -> Salesforce (POST)
// ======================

const QUIZ_API_URL = "https://teja-adusumilli-dev-ed.my.salesforce-sites.com/services/apexrest/QuizAttemptAPI/";

const MAIN_QUIZ_SECTIONS = [
  { number: 1, title: "Apex Fundamentals & OOP Concepts" },
  { number: 2, title: "Salesforce Triggers" },
  { number: 3, title: "Asynchronous Apex" },
  { number: 4, title: "Lightning Web Components" },
  { number: 5, title: "Aura Components & Migration to LWC" },
  { number: 6, title: "Visualforce" },
  { number: 7, title: "SOQL & SOSL" },
  { number: 8, title: "Integration" },
  { number: 9, title: "OmniStudio" },
  { number: 10, title: "Sales Cloud" },
  { number: 11, title: "Service Cloud" },
  { number: 12, title: "Experience Cloud" },
  { number: 13, title: "Security & Sharing" },
  { number: 14, title: "Deployment & DevOps" },
  { number: 15, title: "Governor Limits & Performance Tuning" },
  { number: 16, title: "Testing" },
  { number: 17, title: "Design Patterns & Frameworks" },
  { number: 18, title: "Advanced Topics" },
];

const MAIN_SECTION_TITLE_MAP = new Map(
  MAIN_QUIZ_SECTIONS.map((section) => [section.number, section.title])
);

const MAIN_SECTION_SAMPLE_CORRECT = [
  9, 8, 9, 8, 7, 8, 9, 8, 9, 8, 8, 8, 8, 8, 8, 9, 9, 9,
];

const SALESFORCE_PAYLOAD_MOCKS = {
  main: {
    name: "Participant - 2024-01-01 - Main",
    testType: "Main",
    status: "Completed",
    totalQuestions: 180,
    totalCorrect: 150,
    totalScore: 150,
    sections: MAIN_QUIZ_SECTIONS.map(({ number, title }, index) => ({
      number,
      title,
      correct: MAIN_SECTION_SAMPLE_CORRECT[index] ?? 0,
    })),
  },
  mini: {
    name: "Participant - 2024-01-01 - Mini",
    testType: "Mini",
    status: "Completed",
    totalQuestions: 10,
    totalCorrect: 8,
    totalScore: 8,
  },
};

function deepFreeze(object) {
  Object.freeze(object);
  Object.getOwnPropertyNames(object).forEach((prop) => {
    const value = object[prop];
    if (value && typeof value === "object" && !Object.isFrozen(value)) {
      deepFreeze(value);
    }
  });
  return object;
}

deepFreeze(SALESFORCE_PAYLOAD_MOCKS);

function normalizeNumber(value) {
  if (value === "" || value === null || value === undefined) return undefined;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function normalizeStatus(status) {
  if (typeof status === "string") {
    const trimmed = status.trim();
    if (trimmed) return trimmed;
  }
  return "Completed";
}

async function postQuizAttemptToSalesforce(result = {}) {
  try {
    const payload = {
      name: result.name || "Anonymous - Unknown",
      testType: result.testType || "Main",
      status: normalizeStatus(result.status),
      totalQuestions: normalizeNumber(result.totalQuestions) ?? 0,
      totalCorrect: normalizeNumber(result.totalCorrect) ?? 0,
      totalScore: normalizeNumber(result.totalScore ?? result.totalCorrect) ?? 0,
    };

    if (Array.isArray(result.sections) && result.sections.length > 0) {
      payload.sections = result.sections.map((s) => ({
        number: normalizeNumber(s.number) ?? 0,
        title: s.title || "Unknown Section",
        correct: normalizeNumber(s.correct) ?? 0,
      }));
    }

    const response = await fetch(QUIZ_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[postQuizAttemptToSalesforce] HTTP ${response.status}: ${errorText}`);
      throw new Error(`Salesforce API returned ${response.status}`);
    }

    const responseData = await response.json();
    return responseData;
  } catch (err) {
    console.error("[postQuizAttemptToSalesforce] Error:", err);
    throw err;
  }
}

function cloneMockPayload(payload) {
  return JSON.parse(JSON.stringify(payload));
}

function getSalesforceQuizMockPayload(testType = "Main") {
  const normalizedType = typeof testType === "string" ? testType.trim().toLowerCase() : "";
  const source = normalizedType === "mini" ? SALESFORCE_PAYLOAD_MOCKS.mini : SALESFORCE_PAYLOAD_MOCKS.main;
  return cloneMockPayload(source);
}

function toggleQuizSections(mode) {
  const quizButtons = document.querySelector('.quiz-buttons');
  const quizBlock = document.querySelector('.quiz-block');
  const quizRoot = document.getElementById('quiz-root');
  const miniQuizRoot = document.getElementById('mini-quiz-root');

  if (mode === 'full') {
    if (quizButtons) quizButtons.style.display = 'none';
    if (quizBlock) quizBlock.style.display = 'block';
    if (quizRoot) quizRoot.style.display = 'block';
    if (miniQuizRoot) miniQuizRoot.style.display = 'none';
  } else if (mode === 'mini') {
    if (quizButtons) quizButtons.style.display = 'none';
    if (quizBlock) quizBlock.style.display = 'block';
    if (quizRoot) quizRoot.style.display = 'none';
    if (miniQuizRoot) miniQuizRoot.style.display = 'block';
  } else if (mode === 'exit') {
    if (quizButtons) quizButtons.style.display = 'flex';
    if (quizBlock) quizBlock.style.display = 'none';
    if (quizRoot) quizRoot.style.display = 'none';
    if (miniQuizRoot) miniQuizRoot.style.display = 'none';
  }
}

window.toggleQuizSections = toggleQuizSections;
window.postQuizAttemptToSalesforce = postQuizAttemptToSalesforce;
window.getSalesforceQuizMockPayload = getSalesforceQuizMockPayload;
window.salesforceQuizPayloadMocks = {
  main: cloneMockPayload(SALESFORCE_PAYLOAD_MOCKS.main),
  mini: cloneMockPayload(SALESFORCE_PAYLOAD_MOCKS.mini),
};

// Testimonials slider
function scrollTestimonials(direction) {
  const container = document.querySelector(".testimonials-wrapper .testimonials-list");
  const card = container.querySelector(".testimonials-item");
  if (!container || !card) return;
  const gap = parseFloat(getComputedStyle(container).gap || 0);
  const cardWidth = card.getBoundingClientRect().width;
  const scrollAmount = cardWidth + gap;
  container.scrollBy({ left: direction * scrollAmount, behavior: "smooth" });
}

function updateArrowVisibilityTestimonials() {
  const container = document.querySelector(".testimonials-wrapper .testimonials-list");
  const prevBtn = document.querySelector(".testimonial-nav-btn.left");
  const nextBtn = document.querySelector(".testimonial-nav-btn.right");
  if (!container || !prevBtn || !nextBtn) return;
  prevBtn.style.visibility = container.scrollLeft <= 0 ? "hidden" : "visible";
  nextBtn.style.visibility = container.scrollLeft + container.clientWidth >= container.scrollWidth - 1 ? "hidden" : "visible";
}

// Certifications slider
function scrollCertifications(direction) {
  const container = document.querySelector(".certificate-wrapper .certificate-list");
  const card = container.querySelector(".certificate-item");
  if (!container || !card) return;
  const gap = parseFloat(getComputedStyle(container).gap || 0);
  const cardWidth = card.getBoundingClientRect().width;
  const scrollAmount = cardWidth + gap;
  container.scrollBy({ left: direction * scrollAmount, behavior: "smooth" });
}

function updateArrowVisibilityCertificates() {
  const container = document.querySelector(".certificate-wrapper .certificate-list");
  const prevBtn = document.querySelector(".certificate-nav-btn.left");
  const nextBtn = document.querySelector(".certificate-nav-btn.right");
  if (!container || !prevBtn || !nextBtn) return;
  prevBtn.style.visibility = container.scrollLeft <= 0 ? "hidden" : "visible";
  nextBtn.style.visibility = container.scrollLeft + container.clientWidth >= container.scrollWidth - 1 ? "hidden" : "visible";
}
// Add event listeners for feedback modal
document.addEventListener('DOMContentLoaded', () => {
  const feedbackModalCloseBtn = document.querySelector('[data-feedback-modal-close-btn]');
  const feedbackOverlay = document.querySelector('[data-feedback-overlay]');

  if (feedbackModalCloseBtn) {
    feedbackModalCloseBtn.addEventListener('click', closeFeedbackModal);
  }

  if (feedbackOverlay) {
    feedbackOverlay.addEventListener('click', closeFeedbackModal);
  }
});
document.addEventListener("DOMContentLoaded", () => {
  const testimonialsContainer = document.querySelector(".testimonials-wrapper .testimonials-list");
  if (testimonialsContainer) {
    updateArrowVisibilityTestimonials();
    testimonialsContainer.addEventListener("scroll", updateArrowVisibilityTestimonials);
  }
  
  const testimonialLeftBtn = document.querySelector(".testimonial-nav-btn.left");
  const testimonialRightBtn = document.querySelector(".testimonial-nav-btn.right");
  if (testimonialLeftBtn) testimonialLeftBtn.addEventListener("click", () => scrollTestimonials(-1));
  if (testimonialRightBtn) testimonialRightBtn.addEventListener("click", () => scrollTestimonials(1));

  const certificateContainer = document.querySelector(".certificate-wrapper .certificate-list");
  if (certificateContainer) {
    updateArrowVisibilityCertificates();
    certificateContainer.addEventListener("scroll", updateArrowVisibilityCertificates);
  }
  
  const certLeftBtn = document.querySelector(".certificate-nav-btn.left");
  const certRightBtn = document.querySelector(".certificate-nav-btn.right");
  if (certLeftBtn) certLeftBtn.addEventListener("click", () => scrollCertifications(-1));
  if (certRightBtn) certRightBtn.addEventListener("click", () => scrollCertifications(1));
});
